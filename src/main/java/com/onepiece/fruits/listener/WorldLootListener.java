package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.model.PlayerProfile;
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

    public WorldLootListener(OnePiecePlugin plugin, FruitManager fruitManager,
                             ItemFactory itemFactory, ProgressionManager progressionManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.itemFactory = itemFactory;
        this.progressionManager = progressionManager;
        this.keyFromSpawner = new NamespacedKey(plugin, "from_spawner");
        this.keyLastSkillCaster = new NamespacedKey(plugin, "last_skill_caster");
        this.keyLastSkillTime = new NamespacedKey(plugin, "last_skill_time");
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
