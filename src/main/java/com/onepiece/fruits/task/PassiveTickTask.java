package com.onepiece.fruits.task;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.SkillEffects;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.GameMode;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.block.Block;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.scheduler.BukkitRunnable;
import org.bukkit.util.Vector;

public final class PassiveTickTask extends BukkitRunnable {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private int tickCycle = 0;

    public PassiveTickTask(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
    }

    @Override
    public void run() {
        tickCycle++;
        boolean waterEnabled = plugin.getConfig().getBoolean("water-weakness.enabled", true);
        double sinkVel = plugin.getConfig().getDouble("water-weakness.sink-velocity", 0.14);
        double baseRegenPerSec = plugin.getConfig().getDouble("stamina.regen-per-second", 8.0);
        double armamentDrainHalfSec = plugin.getConfig().getDouble("haki.armament.drain-per-second", 5.0) * 0.5;
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        long rechargeMs = plugin.getConfig().getLong("haki.observation.dodge-recharge-seconds", 12L) * 1000L;

        long now = System.currentTimeMillis();

        for (Player player : Bukkit.getOnlinePlayers()) {
            PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
            if (profile == null) continue;

            // 1. Nhược điểm nước sâu > 1 block (chỉ áp dụng nếu người chơi đang sở hữu Trái Ác Quỷ)
            // LƯU Ý CANON: Người Cá ăn Trái Ác Quỷ vẫn thở được dưới nước nhưng VẪN CHỊU lời nguyền biển (yếu, chậm, khóa chiêu, chìm)!
            boolean hasDevilFruit = fruitManager.getFruit(profile.getFruitId()) != null;
            boolean deepWater = waterEnabled && hasDevilFruit && isInDeepWater(player);
            profile.setSubmergedInDeepWater(deepWater);
            if (deepWater) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.WEAKNESS, 30, 2, true, false));
                if (profile.isZoanHybridActive() || profile.getActiveGomuGear() > 1 || !profile.getActiveFruitForm().isEmpty()) {
                    profile.setZoanHybridActive(false);
                    profile.clearFruitFormStates();
                    if (plugin.getVisualAuraManager() != null) {
                        plugin.getVisualAuraManager().updatePlayerScale(player, profile);
                    }
                }
                if (profile.isFruitFlightGranted()) {
                    profile.setFruitFlightGranted(false);
                    if (!profile.isFlameFlightActive()
                            && player.getGameMode() != GameMode.CREATIVE
                            && player.getGameMode() != GameMode.SPECTATOR) {
                        player.setFlying(false);
                        player.setAllowFlight(false);
                    }
                }
                Vector v = player.getVelocity();
                if (v.getY() > -sinkVel) {
                    v.setY(-sinkVel);
                    player.setVelocity(v);
                }
            }

            // 1a. Quản lý hết giờ bay của Trái Ác Quỷ (an toàn tuyệt đối, không ảnh hưởng Creative hay Lunarian)
            if (profile.isFruitFlightGranted() && !profile.isFruitFlightActive()) {
                profile.setFruitFlightGranted(false);
                if (!profile.isFlameFlightActive()
                        && player.getGameMode() != GameMode.CREATIVE
                        && player.getGameMode() != GameMode.SPECTATOR) {
                    player.setFlying(false);
                    player.setAllowFlight(false);
                }
            } else if (profile.isFruitFlightActive() && !deepWater && !profile.isFruitNullified()) {
                if (!player.getAllowFlight()) {
                    player.setAllowFlight(true);
                }
            }

            // 1b. Nội tại & nhiệm vụ di chuyển của 10 Chủng Tộc (chạy mỗi 0.5 giây)
            if (plugin.getRaceManager() != null) {
                plugin.getRaceManager().tickRacePassives(player, profile, hasDevilFruit);
            }

            // 2. Quản lý Stamina (tốc độ hồi tăng theo Thuộc Tính Thể Lực)
            double drain = 0.0;
            if (profile.isArmamentActive()) {
                drain += armamentDrainHalfSec;
            }
            if (profile.isZoanHybridActive()) {
                drain += 1.5;
            }

            if (drain > 0.0) {
                if (!profile.consumeStamina(drain)) {
                    if (profile.isArmamentActive()) {
                        profile.setArmamentActive(false);
                        player.sendMessage(plugin.prefix().append(
                                Component.text("Cạn Stamina! Haki Vũ Trang đã tự tắt.", NamedTextColor.RED)));
                    }
                    if (profile.isZoanHybridActive()) {
                        profile.setZoanHybridActive(false);
                        if (plugin.getVisualAuraManager() != null) {
                            plugin.getVisualAuraManager().updatePlayerScale(player, profile);
                        }
                        player.sendMessage(plugin.prefix().append(
                                Component.text("Cạn Stamina! Đã trở về dạng người thường.", NamedTextColor.RED)));
                    }
                }
            } else if (!deepWater) {
                double regenHalfSec = (baseRegenPerSec + (profile.getStaminaStat() * 0.8)) * 0.5;
                profile.addStamina(regenHalfSec);
            }

            // 2b. Hồi máu thưởng từ Thuộc Tính Thể Chất (mỗi 1 giây khi không ở dưới nước sâu)
            if (tickCycle % 2 == 0 && !deepWater && !player.isDead() && profile.getVitality() > 0 && player.getFoodLevel() >= 10) {
                AttributeInstance maxHpAttr = player.getAttribute(Attribute.MAX_HEALTH);
                double maxHp = maxHpAttr != null ? maxHpAttr.getValue() : 20.0;
                if (player.getHealth() > 0.0 && player.getHealth() < maxHp) {
                    double heal = Math.min(2.0, profile.getVitality() * 0.08);
                    player.setHealth(Math.min(maxHp, player.getHealth() + heal));
                }
            }

            // 3. Hồi lượt né đòn Haki Quan Sát
            if (profile.getObservationDodges() < maxDodges && (now - profile.getLastDodgeRechargeMs()) >= rechargeMs) {
                profile.setObservationDodges(profile.getObservationDodges() + 1);
                profile.setLastDodgeRechargeMs(now);
            }

            // 4. Hiệu ứng Zoan Bán Thú & Nội tại định kỳ của 32 Trái Ác Quỷ
            DevilFruit activeFruit = fruitManager.getFruit(profile.getFruitId());
            if (activeFruit != null && !deepWater && !profile.isFruitNullified()) {
                if (profile.isZoanHybridActive()) {
                    activeFruit.onZoanHybridTick(player, profile);
                }
                tickDevilFruitPassives(player, profile, activeFruit);
            }

            // 5. Cập nhật BossBar Stamina + ActionBar Radar + Bảng chỉ số & đếm ngược hồi chiêu cạnh phải
            hakiManager.updateStaminaHud(player, profile);
            if (plugin.getScoreboardManager() != null) {
                plugin.getScoreboardManager().updatePlayer(player, profile);
            }
        }
    }

    private void tickDevilFruitPassives(Player player, PlayerProfile profile, DevilFruit fruit) {
        String id = fruit.getId();
        Location loc = player.getLocation();

        // 1. Gomu Gear 2/3/4/5 buffs định kỳ
        if ("gomu_gomu".equalsIgnoreCase(id)) {
            int gear = profile.getActiveGomuGear();
            if (gear == 2) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 1, true, false));
            } else if (gear == 3) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 0, true, false));
            } else if (gear == 4) {
                if (profile.isGomuSnakeman()) {
                    player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 3, true, false));
                    player.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 1, true, false));
                } else {
                    player.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 2, true, false));
                    player.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 1, true, false));
                    player.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 2, true, false));
                }
            } else if (gear == 5) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 1, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.REGENERATION, 30, 1, true, false));
                // Nhịp Trống Giải Phóng: tự hồi thêm +3 Stamina/0.5s
                profile.addStamina(3.0);
            }
            return;
        }

        // 2. Hie Hie no Mi: Ice Walk — đóng băng mặt nước dưới chân khi đi trên biển (chỉ khi không lặn sâu)
        if ("hie_hie".equalsIgnoreCase(id) && !player.isSneaking()) {
            Block below = loc.clone().add(0, -1.0, 0).getBlock();
            if (below.getType() == Material.WATER && loc.getBlock().getType() != Material.WATER) {
                SkillEffects.freezeNearbyWaterTemporary(plugin, loc, 2);
            }
        }

        // 3. Pika Pika: Tốc độ ánh sáng thường trực
        if ("pika_pika".equalsIgnoreCase(id)) {
            player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 0, true, false));
        }

        // 4. Magu Magu: Bơi cực nhanh trong dung nham + Mera hồi stamina gần lửa/lava
        if ("magu_magu".equalsIgnoreCase(id)) {
            player.addPotionEffect(new PotionEffect(PotionEffectType.FIRE_RESISTANCE, 40, 0, true, false));
            if (loc.getBlock().getType() == Material.LAVA) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 1, true, false));
            }
        } else if ("mera_mera".equalsIgnoreCase(id)) {
            Material cur = loc.getBlock().getType();
            Material below = loc.clone().add(0, -1.0, 0).getBlock().getType();
            if (cur == Material.FIRE || cur == Material.LAVA || below == Material.MAGMA_BLOCK || below == Material.CAMPFIRE) {
                profile.addStamina(3.5);
            }
        }

        // 5. Suna Suna: Tăng tốc độ khi đứng trên cát / sa mạc
        if ("suna_suna".equalsIgnoreCase(id)) {
            Material below = loc.clone().add(0, -0.5, 0).getBlock().getType();
            if (below == Material.SAND || below == Material.RED_SAND || below == Material.SANDSTONE) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 0, true, false));
            }
        }

        // 6. Yomi Yomi: Chạy trên mặt nước khi đang nước rút (Brook's lightweight sprint)
        if ("yomi_yomi".equalsIgnoreCase(id) && player.isSprinting() && !player.isSneaking()) {
            Block below = loc.clone().add(0, -0.45, 0).getBlock();
            if (below.getType() == Material.WATER && loc.getBlock().getType() != Material.WATER) {
                Vector v = player.getVelocity();
                if (v.getY() < 0.08) {
                    v.setY(0.10);
                    player.setVelocity(v);
                }
                player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 25, 1, true, false));
                player.getWorld().spawnParticle(Particle.SPLASH, loc.clone().add(0, 0.1, 0), 4, 0.25, 0.05, 0.25, 0.02, null, true);
            }
        }

        // 7. Hào quang chiến đấu định kỳ cho các Hình Thái Đặc Biệt (mỗi 1 giây)
        String form = profile.getActiveFruitForm();
        if (tickCycle % 2 == 0 && !form.isEmpty()) {
            if ("doku_demon".equals(form)) {
                for (Entity e : player.getWorld().getNearbyEntities(loc, 4.2, 3.0, 4.2)) {
                    if (e instanceof LivingEntity target && !target.equals(player)) {
                        SkillEffects.dealSkillDamage(plugin, player, profile, target, 2.5, 0.15,
                                new PotionEffect(PotionEffectType.POISON, 60, 1),
                                new PotionEffect(PotionEffectType.WITHER, 45, 0));
                    }
                }
            } else if ("seiryu_flame_dragon".equals(form)) {
                for (Entity e : player.getWorld().getNearbyEntities(loc, 4.8, 3.5, 4.8)) {
                    if (e instanceof LivingEntity target && !target.equals(player)) {
                        SkillEffects.dealSkillDamage(plugin, player, profile, target, 3.2, 0.35);
                        target.setFireTicks(Math.max(target.getFireTicks(), 80));
                    }
                }
            } else if ("gasu_shinokuni".equals(form)) {
                for (Entity e : player.getWorld().getNearbyEntities(loc, 4.0, 3.0, 4.0)) {
                    if (e instanceof LivingEntity target && !target.equals(player)) {
                        target.addPotionEffect(new PotionEffect(PotionEffectType.POISON, 50, 1));
                        target.addPotionEffect(new PotionEffect(PotionEffectType.WEAKNESS, 50, 0));
                    }
                }
            }
        }
    }

    /**
     * Kiểm tra người chơi có đang đứng trong nước sâu hơn 1 block hay không.
     */
    private boolean isInDeepWater(Player player) {
        Location loc = player.getLocation();
        Material feet = loc.getBlock().getType();
        Material body = loc.clone().add(0, 1.0, 0).getBlock().getType();
        Material below = loc.clone().add(0, -1.0, 0).getBlock().getType();
        if (feet != Material.WATER) {
            return false;
        }
        return body == Material.WATER || below == Material.WATER;
    }
}
