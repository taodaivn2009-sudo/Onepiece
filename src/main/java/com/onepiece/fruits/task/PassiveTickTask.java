package com.onepiece.fruits.task;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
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
            boolean hasDevilFruit = fruitManager.getFruit(profile.getFruitId()) != null;
            boolean deepWater = waterEnabled && hasDevilFruit && isInDeepWater(player);
            profile.setSubmergedInDeepWater(deepWater);
            if (deepWater) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.WEAKNESS, 30, 2, true, false));
                profile.setZoanHybridActive(false);
                Vector v = player.getVelocity();
                if (v.getY() > -sinkVel) {
                    v.setY(-sinkVel);
                    player.setVelocity(v);
                }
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

            // 4. Hiệu ứng Zoan Bán Thú định kỳ
            if (profile.isZoanHybridActive() && !deepWater && !profile.isFruitNullified()) {
                DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
                if (fruit != null) {
                    fruit.onZoanHybridTick(player, profile);
                }
            }

            // 5. Cập nhật BossBar Stamina + ActionBar Radar + Bảng chỉ số & đếm ngược hồi chiêu cạnh phải
            hakiManager.updateStaminaHud(player, profile);
            if (plugin.getScoreboardManager() != null) {
                plugin.getScoreboardManager().updatePlayer(player, profile);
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
