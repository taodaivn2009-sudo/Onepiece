package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Material;
import org.bukkit.NamespacedKey;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.entity.EntityType;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.entity.CreatureSpawnEvent;
import org.bukkit.event.entity.EntityDeathEvent;
import org.bukkit.event.world.LootGenerateEvent;
import org.bukkit.inventory.ItemStack;
import org.bukkit.persistence.PersistentDataContainer;
import org.bukkit.persistence.PersistentDataType;

import java.util.concurrent.ThreadLocalRandom;

public final class WorldLootListener implements Listener {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final ItemFactory itemFactory;
    private final ProgressionManager progressionManager;
    private final NamespacedKey keyFromSpawner;
    private final NamespacedKey keyLastSkillCaster;
    private final NamespacedKey keyLastSkillTime;
    private final NamespacedKey keyNpcRole;

    public WorldLootListener(OnePiecePlugin plugin, FruitManager fruitManager,
                             ItemFactory itemFactory, ProgressionManager progressionManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.itemFactory = itemFactory;
        this.progressionManager = progressionManager;
        this.keyFromSpawner = new NamespacedKey(plugin, "from_spawner");
        this.keyLastSkillCaster = new NamespacedKey(plugin, "last_skill_caster");
        this.keyLastSkillTime = new NamespacedKey(plugin, "last_skill_time");
        this.keyNpcRole = new NamespacedKey(plugin, "op_npc_role");
    }

    /**
     * Đánh dấu quái sinh ra từ lồng Spawner để giảm 90% điểm Thông Thạo Trái (chống máy farm AFK).
     */
    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void onCreatureSpawn(CreatureSpawnEvent event) {
        if (event.getSpawnReason() == CreatureSpawnEvent.SpawnReason.SPAWNER) {
            event.getEntity().getPersistentDataContainer().set(keyFromSpawner, PersistentDataType.BYTE, (byte) 1);
        }
    }

    @EventHandler(priority = EventPriority.NORMAL)
    public void onEntityDeath(EntityDeathEvent event) {
        LivingEntity victim = event.getEntity();
        Player killer = victim.getKiller();
        if (killer == null || killer.equals(victim)) {
            return;
        }
        PlayerProfile profile = fruitManager.getCachedProfile(killer.getUniqueId());
        if (profile == null) return;

        PersistentDataContainer pdc = victim.getPersistentDataContainer();
        boolean fromSpawner = pdc.has(keyFromSpawner, PersistentDataType.BYTE);
        EntityType type = victim.getType();
        ThreadLocalRandom rng = ThreadLocalRandom.current();

        // 1. Tính Kinh Nghiệm Nhân Vật & Đếm quái hạ gục (Mở khóa Haki Vũ Trang)
        double charXp = computeCharacterXp(victim);
        progressionManager.addCharacterXp(killer, profile, charXp);
        if (!(victim instanceof Player)) {
            progressionManager.recordMobKill(killer, profile);
        }

        // 2. Cấp Thông Thạo Trái: CHỈ TĂNG khi kết liễu bằng chiêu thức của Trái Ác Quỷ (giảm 90% nếu từ Spawner)
        String lastCaster = pdc.get(keyLastSkillCaster, PersistentDataType.STRING);
        Long lastTime = pdc.get(keyLastSkillTime, PersistentDataType.LONG);
        if (lastCaster != null && lastTime != null
                && lastCaster.equals(killer.getUniqueId().toString())
                && (System.currentTimeMillis() - lastTime) <= 4_500L) {
            double masteryXp = computeMasteryXp(victim);
            progressionManager.addFruitMasteryXp(killer, profile, masteryXp, fromSpawner);
        }

        // 2a. Ghi nhận tiêu diệt quái / Boss / PvP cho Nhiệm Vụ Chủng Tộc & rơi Nguyên Liệu Tiến Hóa Tộc
        if (plugin.getRaceManager() != null) {
            plugin.getRaceManager().recordMobOrBossKill(killer, profile, victim);
            if (!fromSpawner && profile.hasRace()) {
                com.onepiece.fruits.race.RaceType activeRace = com.onepiece.fruits.race.RaceType.fromId(profile.getRaceId());
                if (activeRace != null) {
                    boolean majorBoss = type == EntityType.WITHER || type == EntityType.WARDEN || type == EntityType.ELDER_GUARDIAN;
                    if (majorBoss) {
                        event.getDrops().add(itemFactory.createRaceMaterialItem(activeRace.getMaterialId(), activeRace.getMaterialName(), rng.nextInt(2, 5)));
                    } else if (!(victim instanceof Player) && rng.nextDouble() < 0.18) {
                        event.getDrops().add(itemFactory.createRaceMaterialItem(activeRace.getMaterialId(), activeRace.getMaterialName(), 1));
                    }
                }
            }
        }

        // 2b. Xử lý NPC Cướp Biển & Hải Quân (Thưởng Bounty + Rơi Dao, Súng & Đạn CỰC HIẾM)
        String npcRole = pdc.get(keyNpcRole, PersistentDataType.STRING);
        if (npcRole != null) {
            event.getDrops().clear();
            handleOnePieceNpcDrops(event, killer, profile, npcRole, rng);
            if (profile.hasRace() && ("pirate_captain".equals(npcRole) || "marine_captain".equals(npcRole))) {
                com.onepiece.fruits.race.RaceType activeRace = com.onepiece.fruits.race.RaceType.fromId(profile.getRaceId());
                if (activeRace != null) {
                    event.getDrops().add(itemFactory.createRaceMaterialItem(activeRace.getMaterialId(), activeRace.getMaterialName(), rng.nextInt(2, 4)));
                }
            }
            return;
        }

        // 3. Rơi Trái Ác Quỷ, Cuộn Haki Bá Vương, Tinh Chất Đá Biển & Tiền Truy Nã từ Boss / Quái Biển / PvP
        if (type == EntityType.WITHER) {
            if (rng.nextDouble() < plugin.getConfig().getDouble("world-loot.boss-drops.wither-fruit-chance", 0.35)) {
                event.getDrops().add(itemFactory.createPhysicalFruitItem(fruitManager.getWeightedRandomFruit()));
            }
            if (rng.nextDouble() < plugin.getConfig().getDouble("world-loot.boss-drops.wither-conqueror-chance", 0.25)) {
                event.getDrops().add(itemFactory.createConquerorScrollItem());
            }
            long reward = plugin.getConfig().getLong("bounty.wither-reward", 50_000_000L);
            progressionManager.awardBounty(killer, profile, reward, "Hạ gục Boss Wither");
        } else if (type == EntityType.WARDEN) {
            if (rng.nextDouble() < plugin.getConfig().getDouble("world-loot.boss-drops.warden-fruit-chance", 0.35)) {
                event.getDrops().add(itemFactory.createPhysicalFruitItem(fruitManager.getWeightedRandomFruit()));
            }
            if (rng.nextDouble() < plugin.getConfig().getDouble("world-loot.boss-drops.warden-conqueror-chance", 0.30)) {
                event.getDrops().add(itemFactory.createConquerorScrollItem());
            }
            long reward = plugin.getConfig().getLong("bounty.warden-reward", 75_000_000L);
            progressionManager.awardBounty(killer, profile, reward, "Hạ gục Boss Warden");
        } else if (type == EntityType.ELDER_GUARDIAN) {
            if (rng.nextDouble() < plugin.getConfig().getDouble("world-loot.boss-drops.elder-guardian-fruit-chance", 0.25)) {
                event.getDrops().add(itemFactory.createPhysicalFruitItem(fruitManager.getWeightedRandomFruit()));
            }
            if (rng.nextDouble() < plugin.getConfig().getDouble("world-loot.boss-drops.elder-guardian-conqueror-chance", 0.15)) {
                event.getDrops().add(itemFactory.createConquerorScrollItem());
            }
            if (rng.nextDouble() < plugin.getConfig().getDouble("world-loot.boss-drops.elder-guardian-seaprism-chance", 0.45)) {
                event.getDrops().add(itemFactory.createSeaPrismEssenceItem());
            }
            long reward = plugin.getConfig().getLong("bounty.elder-guardian-reward", 30_000_000L);
            progressionManager.awardBounty(killer, profile, reward, "Hạ gục Elder Guardian");
        } else if (type == EntityType.DROWNED) {
            if (!fromSpawner && rng.nextDouble() < plugin.getConfig().getDouble("world-loot.boss-drops.drowned-seaprism-chance", 0.03)) {
                event.getDrops().add(itemFactory.createSeaPrismEssenceItem());
            }
        } else if (victim instanceof Player defeatedPlayer) {
            long basePvp = plugin.getConfig().getLong("bounty.pvp-base-reward", 10_000_000L);
            PlayerProfile victimProfile = fruitManager.getCachedProfile(defeatedPlayer.getUniqueId());
            long bonus = victimProfile != null ? Math.min(50_000_000L, victimProfile.getBounty() / 10L) : 0L;
            progressionManager.awardBounty(killer, profile, basePvp + bonus, "Chiến thắng PvP trước " + defeatedPlayer.getName());
        }
    }

    private void handleOnePieceNpcDrops(EntityDeathEvent event, Player killer, PlayerProfile profile,
                                        String role, ThreadLocalRandom rng) {
        // Nguyên liệu & lương thực cơ bản từ chiến đấu
        if (rng.nextDouble() < 0.45) {
            event.getDrops().add(new ItemStack(rng.nextBoolean() ? Material.BREAD : Material.COOKED_COD, rng.nextInt(1, 3)));
        }
        if (rng.nextDouble() < 0.35) {
            event.getDrops().add(new ItemStack(rng.nextBoolean() ? Material.IRON_NUGGET : Material.GOLD_NUGGET, rng.nextInt(2, 6)));
        }

        double daggerChance = plugin.getConfig().getDouble("weapons.loot.npc-pirate-dagger-chance", 0.14);
        double bulletChance = plugin.getConfig().getDouble("weapons.loot.npc-bullet-chance", 0.08);
        double capBulletChance = plugin.getConfig().getDouble("weapons.loot.npc-captain-bullet-chance", 0.15);

        switch (role) {
            case "pirate_dagger" -> {
                progressionManager.awardBounty(killer, profile, 1_500_000L, "Hạ gục Cướp Biển");
                if (rng.nextDouble() < daggerChance) {
                    event.getDrops().add(itemFactory.createPirateDaggerItem());
                }
            }
            case "pirate_gunner" -> {
                progressionManager.awardBounty(killer, profile, 2_500_000L, "Hạ gục Xạ Thủ Cướp Biển");
                if (rng.nextDouble() < plugin.getConfig().getDouble("weapons.loot.npc-gunner-pistol-chance", 0.02)) {
                    event.getDrops().add(itemFactory.createFlintlockPistolItem());
                }
                if (rng.nextDouble() < bulletChance) {
                    event.getDrops().add(itemFactory.createLeadBulletItem(rng.nextInt(1, 3)));
                }
            }
            case "pirate_captain" -> {
                progressionManager.awardBounty(killer, profile, 18_000_000L, "Hạ gục Thuyền Trưởng Hải Tặc");
                event.getDrops().add(new ItemStack(Material.GOLD_INGOT, rng.nextInt(3, 8)));
                if (rng.nextDouble() < 0.30) {
                    event.getDrops().add(itemFactory.createPirateDaggerItem());
                }
                if (rng.nextDouble() < plugin.getConfig().getDouble("weapons.loot.npc-captain-pistol-chance", 0.055)) {
                    event.getDrops().add(itemFactory.createFlintlockPistolItem());
                }
                if (rng.nextDouble() < capBulletChance) {
                    event.getDrops().add(itemFactory.createLeadBulletItem(rng.nextInt(2, 5)));
                }
                if (rng.nextDouble() < 0.18) {
                    event.getDrops().add(itemFactory.createPhysicalFruitItem(fruitManager.getWeightedRandomFruit()));
                }
                if (rng.nextDouble() < 0.20) {
                    event.getDrops().add(itemFactory.createSeaPrismEssenceItem());
                }
            }
            case "marine_rifleman" -> {
                progressionManager.awardBounty(killer, profile, 2_500_000L, "Hạ gục Lính Hải Quân");
                if (rng.nextDouble() < plugin.getConfig().getDouble("weapons.loot.npc-marine-musket-chance", 0.02)) {
                    event.getDrops().add(itemFactory.createMarineMusketItem());
                }
                if (rng.nextDouble() < bulletChance) {
                    event.getDrops().add(itemFactory.createLeadBulletItem(rng.nextInt(1, 3)));
                }
            }
            case "marine_officer" -> {
                progressionManager.awardBounty(killer, profile, 6_000_000L, "Hạ gục Sĩ Quan Hải Quân");
                event.getDrops().add(new ItemStack(Material.IRON_INGOT, rng.nextInt(2, 5)));
                if (rng.nextDouble() < plugin.getConfig().getDouble("weapons.loot.npc-officer-musket-chance", 0.035)) {
                    event.getDrops().add(itemFactory.createMarineMusketItem());
                }
                if (rng.nextDouble() < bulletChance * 1.4) {
                    event.getDrops().add(itemFactory.createLeadBulletItem(rng.nextInt(1, 4)));
                }
                if (rng.nextDouble() < 0.12) {
                    event.getDrops().add(itemFactory.createSeaPrismEssenceItem());
                }
            }
            case "marine_captain" -> {
                progressionManager.awardBounty(killer, profile, 22_000_000L, "Hạ gục Đại Tá Hải Quân");
                event.getDrops().add(new ItemStack(Material.DIAMOND, rng.nextInt(1, 4)));
                if (rng.nextDouble() < plugin.getConfig().getDouble("weapons.loot.npc-marine-captain-musket-chance", 0.06)) {
                    event.getDrops().add(itemFactory.createMarineMusketItem());
                }
                if (rng.nextDouble() < capBulletChance) {
                    event.getDrops().add(itemFactory.createLeadBulletItem(rng.nextInt(2, 6)));
                }
                if (rng.nextDouble() < 0.32) {
                    event.getDrops().add(itemFactory.createSeaPrismEssenceItem());
                }
                if (rng.nextDouble() < 0.15) {
                    event.getDrops().add(itemFactory.createPhysicalFruitItem(fruitManager.getWeightedRandomFruit()));
                }
            }
            default -> {
            }
        }
    }

    /**
     * Rương tự nhiên độ khó cao: End City, Bastion, Ancient City, Trial Chambers (KHÔNG chèn vào rương làng).
     */
    @EventHandler(priority = EventPriority.NORMAL, ignoreCancelled = true)
    public void onLootGenerate(LootGenerateEvent event) {
        String key = event.getLootTable().getKey().getKey().toLowerCase();
        if (key.contains("village")) {
            return;
        }
        boolean highTierChest = key.contains("end_city_treasure")
                || key.contains("bastion_")
                || key.contains("ancient_city")
                || key.contains("trial_chambers");
        if (!highTierChest) {
            return;
        }
        double chance = plugin.getConfig().getDouble("world-loot.structure-chest-fruit-chance", 0.08);
        if (ThreadLocalRandom.current().nextDouble() < chance) {
            DevilFruit fruit = fruitManager.getWeightedRandomFruit();
            event.getLoot().add(itemFactory.createPhysicalFruitItem(fruit));
        }
    }

    private double computeCharacterXp(LivingEntity victim) {
        return switch (victim.getType()) {
            case WITHER -> 450.0;
            case WARDEN -> 600.0;
            case ELDER_GUARDIAN -> 300.0;
            case ENDER_DRAGON -> 800.0;
            case PLAYER -> 120.0;
            default -> {
                AttributeInstance attr = victim.getAttribute(Attribute.MAX_HEALTH);
                double hp = attr != null ? attr.getValue() : 20.0;
                yield Math.max(12.0, Math.min(85.0, hp * 0.9));
            }
        };
    }

    private double computeMasteryXp(LivingEntity victim) {
        return switch (victim.getType()) {
            case WITHER -> 280.0;
            case WARDEN -> 360.0;
            case ELDER_GUARDIAN -> 200.0;
            case ENDER_DRAGON -> 420.0;
            case PLAYER -> 90.0;
            default -> {
                AttributeInstance attr = victim.getAttribute(Attribute.MAX_HEALTH);
                double hp = attr != null ? attr.getValue() : 20.0;
                yield Math.max(10.0, Math.min(65.0, hp * 0.75));
            }
        };
    }
}
