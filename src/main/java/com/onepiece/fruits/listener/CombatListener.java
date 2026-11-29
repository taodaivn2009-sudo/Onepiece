package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.WeaponManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.NamespacedKey;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.entity.Projectile;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.entity.EntityCombustEvent;
import org.bukkit.event.entity.EntityDamageByEntityEvent;
import org.bukkit.event.entity.EntityDamageEvent;
import org.bukkit.inventory.ItemStack;
import org.bukkit.persistence.PersistentDataType;
import org.bukkit.projectiles.ProjectileSource;

public final class CombatListener implements Listener {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final ProgressionManager progressionManager;
    private final NamespacedKey keyNpcRole;

    public CombatListener(OnePiecePlugin plugin, FruitManager fruitManager,
                          HakiManager hakiManager, ProgressionManager progressionManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.progressionManager = progressionManager;
        this.keyNpcRole = new NamespacedKey(plugin, "op_npc_role");
    }

    /**
     * Ngăn NPC Cướp Biển & Hải Quân bị cháy dưới ánh nắng ban ngày.
     */
    @EventHandler(priority = EventPriority.HIGH, ignoreCancelled = true)
    public void onNpcCombust(EntityCombustEvent event) {
        if (event.getEntity().getPersistentDataContainer().has(keyNpcRole, PersistentDataType.STRING)) {
            event.setCancelled(true);
        }
    }

    @EventHandler(priority = EventPriority.HIGH, ignoreCancelled = true)
    public void onEntityDamageByEntity(EntityDamageByEntityEvent event) {
        // Sát thương từ đạn súng đã xử lý sẵn Haki Vũ Trang, Né Quan Sát & Miễn nhiễm Logia bên WeaponManager
        if (WeaponManager.isProcessingBulletDamage()) {
            return;
        }

        Player attacker = resolvePlayerAttacker(event.getDamager());
        PlayerProfile attackerProfile = attacker != null ? fruitManager.getCachedProfile(attacker.getUniqueId()) : null;

        boolean directMelee = event.getDamager() instanceof Player
                && (event.getCause() == EntityDamageEvent.DamageCause.ENTITY_ATTACK
                || event.getCause() == EntityDamageEvent.DamageCause.ENTITY_SWEEP_ATTACK);

        // Cộng sát thương Dao Hải Tặc, Thuộc Tính Cận Chiến (Melee) & Haki Vũ Trang
        if (attackerProfile != null) {
            if (directMelee && plugin.getItemFactory() != null) {
                ItemStack hand = attacker.getInventory().getItemInMainHand();
                if ("PIRATE_DAGGER".equalsIgnoreCase(plugin.getItemFactory().getWeaponType(hand))) {
                    event.setDamage(event.getDamage() + 1.5);
                }
            }
            if (directMelee && attackerProfile.getMeleeStat() > 0) {
                event.setDamage(event.getDamage() + (attackerProfile.getMeleeStat() * 0.8));
            }
            if (attackerProfile.isArmamentActive()) {
                double mult = plugin.getConfig().getDouble("haki.armament.damage-multiplier", 1.35);
                double meleeHakiBonus = attackerProfile.getMeleeStat() * 0.35;
                event.setDamage((event.getDamage() * mult) + meleeHakiBonus);
            }
            // Tích lũy sát thương cận chiến để tự mở khóa Haki Vũ Trang
            if (directMelee && event.getEntity() instanceof LivingEntity && !event.getEntity().equals(attacker)) {
                progressionManager.recordMeleeDamage(attacker, attackerProfile, event.getDamage());
            }
        }

        if (!(event.getEntity() instanceof Player defender)) {
            return;
        }
        PlayerProfile defenderProfile = fruitManager.getCachedProfile(defender.getUniqueId());
        if (defenderProfile == null) return;

        // 1. Kiểm tra né đòn Haki Quan Sát
        if (hakiManager.tryObservationDodge(defender, defenderProfile)) {
            event.setCancelled(true);
            return;
        }

        DevilFruit defenderFruit = fruitManager.getFruit(defenderProfile.getFruitId());
        boolean attackerHasArmament = attackerProfile != null && attackerProfile.isArmamentActive();

        // 2. Hệ Logia miễn nhiễm sát thương vật lý nếu kẻ địch không bật Haki Vũ Trang (và không bị nước/Yami khóa)
        if (defenderFruit != null && defenderFruit.isLogiaIntangible()
                && !defenderProfile.isSubmergedInDeepWater()
                && !defenderProfile.isFruitNullified()) {
            boolean isPhysical = event.getCause() == EntityDamageEvent.DamageCause.ENTITY_ATTACK
                    || event.getCause() == EntityDamageEvent.DamageCause.ENTITY_SWEEP_ATTACK
                    || event.getCause() == EntityDamageEvent.DamageCause.PROJECTILE;
            if (isPhysical && !attackerHasArmament) {
                event.setCancelled(true);
                Particle p = defenderFruit.getLogiaParticle();
                if (p == Particle.DUST) {
                    defender.getWorld().spawnParticle(Particle.CLOUD, defender.getLocation().add(0, 1, 0), 14, 0.4, 0.6, 0.4, 0.03);
                } else {
                    defender.getWorld().spawnParticle(p, defender.getLocation().add(0, 1, 0), 16, 0.4, 0.6, 0.4, 0.04);
                }
                defender.getWorld().playSound(defender.getLocation(), Sound.ENTITY_BLAZE_SHOOT, 0.55f, 1.5f);
                if (attacker != null) {
                    attacker.sendActionBar(Component.text("Đòn đánh xuyên qua cơ thể Logia! Hãy bật Haki Vũ Trang.", NamedTextColor.RED));
                }
                return;
            }
        }

        // 3. Yami Yami dị biệt chịu thêm sát thương
        if (defenderFruit != null && defenderFruit.takesExtraDamageAsYami()) {
            event.setDamage(event.getDamage() * 1.35);
        }

        // 4. Giảm sát thương nhận vào khi người phòng thủ bật Haki Vũ Trang
        if (defenderProfile.isArmamentActive()) {
            double reduction = plugin.getConfig().getDouble("haki.armament.damage-reduction", 0.25);
            event.setDamage(event.getDamage() * (1.0 - reduction));
        }
    }

    @EventHandler(priority = EventPriority.HIGH, ignoreCancelled = true)
    public void onGeneralDamage(EntityDamageEvent event) {
        if (!(event.getEntity() instanceof Player player)) return;
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return;
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());

        EntityDamageEvent.DamageCause cause = event.getCause();

        // Miễn nhiễm nguyên tố theo từng Trái Ác Quỷ
        if (fruit != null) {
            if (fruit.isImmuneToFire() && (cause == EntityDamageEvent.DamageCause.FIRE
                    || cause == EntityDamageEvent.DamageCause.FIRE_TICK
                    || cause == EntityDamageEvent.DamageCause.LAVA)) {
                event.setCancelled(true);
                return;
            }
            if (fruit.isImmuneToPoison() && (cause == EntityDamageEvent.DamageCause.POISON
                    || cause == EntityDamageEvent.DamageCause.WITHER)) {
                event.setCancelled(true);
                return;
            }
            if (fruit.isImmuneToExplosion() && (cause == EntityDamageEvent.DamageCause.BLOCK_EXPLOSION
                    || cause == EntityDamageEvent.DamageCause.ENTITY_EXPLOSION)) {
                event.setCancelled(true);
                return;
            }
            if (fruit.isImmuneToLightning() && cause == EntityDamageEvent.DamageCause.LIGHTNING) {
                event.setCancelled(true);
                return;
            }
            if ("gomu_gomu".equals(fruit.getId()) && cause == EntityDamageEvent.DamageCause.FALL) {
                event.setDamage(event.getDamage() * 0.25);
            }

            // Nội tại Yomi Yomi no Mi: Tự hồi sinh 1 lần khi nhận đòn chí tử (cooldown 180s)
            if ("yomi_yomi".equals(fruit.getId())
                    && !profile.isSubmergedInDeepWater()
                    && profile.canUseYomiRevive()
                    && player.getHealth() - event.getFinalDamage() <= 0.0) {
                event.setCancelled(true);
                profile.markYomiReviveUsed(180);
                AttributeInstance maxAttr = player.getAttribute(Attribute.MAX_HEALTH);
                double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                player.setHealth(Math.max(4.0, maxHp * 0.5));
                player.getWorld().spawnParticle(Particle.SOUL_FIRE_FLAME, player.getLocation().add(0, 1, 0), 35, 0.7, 1.0, 0.7, 0.06);
                player.getWorld().playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.2f);
                player.sendMessage(plugin.prefix().append(
                        Component.text("Yomi Yomi no Mi: Linh hồn bạn đã quay trở lại thân xác! (Hồi chiêu 180s)", NamedTextColor.AQUA)
                ));
                return;
            }
        }

        // Tích lũy sát thương sống sót để tự mở khóa Haki Quan Sát
        if (!event.isCancelled() && player.getHealth() - event.getFinalDamage() > 0.0) {
            progressionManager.recordDamageTaken(player, profile, Math.min(20.0, event.getFinalDamage()));
        }
    }

    private Player resolvePlayerAttacker(Entity damager) {
        if (damager instanceof Player p) return p;
        if (damager instanceof Projectile proj) {
            ProjectileSource src = proj.getShooter();
            if (src instanceof Player p) return p;
        }
        return null;
    }
}
