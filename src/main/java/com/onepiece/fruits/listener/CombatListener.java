package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.WeaponManager;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import com.onepiece.fruits.fruit.SkillEffects;
import org.bukkit.Material;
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
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.projectiles.ProjectileSource;
import org.bukkit.util.Vector;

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

            // Nội tại & Buff tấn công của 10 Chủng Tộc
            RaceType atkRace = RaceType.fromId(attackerProfile.getRaceId());
            if (atkRace != null) {
                double raceDmgMult = 1.0;
                if (directMelee) {
                    if (atkRace == RaceType.FISHMAN && attacker.isInWater()) {
                        raceDmgMult *= 1.10;
                    } else if (atkRace == RaceType.GIANT) {
                        raceDmgMult *= attackerProfile.isTitanFormActive() ? 1.16 : 1.08;
                    } else if (atkRace == RaceType.BUCCANEER) {
                        raceDmgMult *= attackerProfile.isAncientBloodActive() ? 1.18 : 1.10;
                    } else if (atkRace == RaceType.ONI) {
                        raceDmgMult *= 1.08;
                    }
                }
                if (attackerProfile.isAdaptationActive()) raceDmgMult *= 1.10;
                if (attackerProfile.isLimitBreakActive()) raceDmgMult *= 1.10;
                if (attackerProfile.isOniRageActive()) raceDmgMult *= 1.15;
                if (attackerProfile.isAwakenedDemonActive()) raceDmgMult *= 1.10;
                if (raceDmgMult > 1.0) {
                    event.setDamage(event.getDamage() * raceDmgMult);
                }

                // Nội tại Electro Body của Tộc Mink: xác suất giật điện + làm chậm ngắn
                if (atkRace == RaceType.MINK && directMelee && event.getEntity() instanceof LivingEntity target && !target.equals(attacker)) {
                    double procChance = attackerProfile.isSulongActive() ? 0.38 : 0.22;
                    if (Math.random() < procChance) {
                        double electroBonus = attackerProfile.isSulongActive() ? 4.0 : 2.5;
                        event.setDamage(event.getDamage() + electroBonus);
                        target.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 30, 0));
                        target.getWorld().spawnParticle(Particle.ELECTRIC_SPARK, target.getLocation().add(0, 1.0, 0), 12, 0.35, 0.45, 0.35, 0.06, null, true);
                        target.getWorld().playSound(target.getLocation(), Sound.ENTITY_LIGHTNING_BOLT_IMPACT, 0.35f, 1.85f);
                    }
                }
                if (plugin.getRaceManager() != null && event.getEntity() instanceof LivingEntity && !event.getEntity().equals(attacker)) {
                    plugin.getRaceManager().recordCombatDamageAndHit(attacker, attackerProfile, event.getDamage());
                }
            }

            // Nội tại tấn công đặc trưng của các Trái Ác Quỷ (khi không bị khóa bởi nước / Yami)
            if (directMelee && !attackerProfile.isSubmergedInDeepWater() && !attackerProfile.isFruitNullified()
                    && event.getEntity() instanceof LivingEntity target && !target.equals(attacker)) {
                String atkFruit = attackerProfile.getFruitId();
                if ("gomu_gomu".equalsIgnoreCase(atkFruit)) {
                    int g = attackerProfile.getActiveGomuGear();
                    if (g == 2) event.setDamage(event.getDamage() * 1.12);
                    else if (g == 3) {
                        event.setDamage(event.getDamage() * 1.24);
                        target.setVelocity(attacker.getLocation().getDirection().normalize().multiply(0.95).setY(0.35));
                    } else if (g == 4) {
                        event.setDamage(event.getDamage() * (attackerProfile.isGomuSnakeman() ? 1.22 : 1.30));
                        if (!attackerProfile.isGomuSnakeman()) {
                            target.setVelocity(attacker.getLocation().getDirection().normalize().multiply(1.15).setY(0.4));
                        }
                    } else if (g == 5) {
                        event.setDamage(event.getDamage() * 1.38);
                        target.setVelocity(attacker.getLocation().getDirection().normalize().multiply(1.25).setY(0.55));
                        target.getWorld().spawnParticle(Particle.CLOUD, target.getLocation().add(0, 1, 0), 10, 0.35, 0.35, 0.35, 0.05, null, true);
                    }
                } else if ("mera_mera".equalsIgnoreCase(atkFruit) || "magu_magu".equalsIgnoreCase(atkFruit)) {
                    target.setFireTicks(Math.max(target.getFireTicks(), "magu_magu".equalsIgnoreCase(atkFruit) ? 90 : 60));
                } else if ("goro_goro".equalsIgnoreCase(atkFruit) && Math.random() < 0.25) {
                    event.setDamage(event.getDamage() + 2.5);
                    target.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 35, 1));
                    target.getWorld().spawnParticle(Particle.ELECTRIC_SPARK, target.getLocation().add(0, 1, 0), 10, 0.35, 0.45, 0.35, 0.06, null, true);
                } else if ("suna_suna".equalsIgnoreCase(atkFruit)) {
                    Material below = attacker.getLocation().clone().add(0, -0.5, 0).getBlock().getType();
                    if (below == Material.SAND || below == Material.RED_SAND || below == Material.SANDSTONE) {
                        event.setDamage(event.getDamage() * 1.15);
                    }
                } else if ("yami_yami".equalsIgnoreCase(atkFruit)) {
                    attackerProfile.addStamina(8.0);
                    if (target instanceof Player vp) {
                        PlayerProfile vpProf = fruitManager.getCachedProfile(vp.getUniqueId());
                        if (vpProf != null) vpProf.nullifyFruitForSeconds(3);
                    }
                } else if ("gura_gura".equalsIgnoreCase(atkFruit) && Math.random() < 0.25) {
                    event.setDamage(event.getDamage() + 3.0);
                    target.getWorld().spawnParticle(Particle.EXPLOSION, target.getLocation().add(0, 1, 0), 1, 0.1, 0.1, 0.1, 0, null, true);
                    target.getWorld().playSound(target.getLocation(), Sound.BLOCK_GLASS_BREAK, 0.65f, 0.75f);
                    target.setVelocity(attacker.getLocation().getDirection().normalize().multiply(0.85).setY(0.32));
                } else if ("bomu_bomu".equalsIgnoreCase(atkFruit) && Math.random() < 0.25) {
                    event.setDamage(event.getDamage() + 3.0);
                    target.getWorld().spawnParticle(Particle.EXPLOSION, target.getLocation().add(0, 1, 0), 1, 0.15, 0.15, 0.15, 0, null, true);
                    target.getWorld().playSound(target.getLocation(), Sound.ENTITY_GENERIC_EXPLODE, 0.55f, 1.35f);
                } else if ("yuki_yuki".equalsIgnoreCase(atkFruit) && "yuki_monster".equals(attackerProfile.getActiveFruitForm())) {
                    target.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 50, 2));
                }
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

        // 1b. Kiểm tra tỷ lệ né đòn từ Chủng Tộc (Mink Sulong, Tộc Dài Body Control, Tộc Ba Mắt Mind Focus)
        RaceType defRace = RaceType.fromId(defenderProfile.getRaceId());
        if (defRace != null) {
            double dodgeChance = 0.0;
            if (defRace == RaceType.MINK && defenderProfile.isSulongActive()) dodgeChance += 0.18;
            if (defRace == RaceType.LONG_TRIBE) dodgeChance += defenderProfile.isBodyControlActive() ? 0.18 : 0.06;
            if (defRace == RaceType.THREE_EYE && defenderProfile.isMindFocusActive()) dodgeChance += 0.14;
            if (dodgeChance > 0.0 && Math.random() < Math.min(0.35, dodgeChance)) {
                event.setCancelled(true);
                defender.getWorld().spawnParticle(Particle.CLOUD, defender.getLocation().add(0, 1.0, 0), 10, 0.35, 0.4, 0.35, 0.04, null, true);
                defender.getWorld().playSound(defender.getLocation(), Sound.ENTITY_PHANTOM_FLAP, 0.7f, 1.55f);
                defender.sendActionBar(Component.text("★ Phản xạ Chủng Tộc: Né đòn thành công!", defRace.getColor()));
                return;
            }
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

        // 3b. Nội tại phòng thủ & phản đòn của các Trái Ác Quỷ (Mochi né, Nikyu phản, Bari giáp, Magu gai lửa, Gomu Gear 4/5)
        if (defenderFruit != null && !defenderProfile.isSubmergedInDeepWater() && !defenderProfile.isFruitNullified()) {
            String defFruitId = defenderFruit.getId();
            if ("mochi_mochi".equalsIgnoreCase(defFruitId) && Math.random() < 0.18) {
                event.setCancelled(true);
                defender.getWorld().spawnParticle(Particle.CLOUD, defender.getLocation().add(0, 1.0, 0), 12, 0.4, 0.45, 0.4, 0.04, null, true);
                defender.getWorld().playSound(defender.getLocation(), Sound.ENTITY_SLIME_SQUISH, 0.8f, 1.35f);
                defender.sendActionBar(Component.text("★ Mochi Biến Dạng: Đã né đòn bằng Paramecia Đặc Biệt!", NamedTextColor.WHITE));
                return;
            }
            if ("gomu_gomu".equalsIgnoreCase(defFruitId)) {
                int gear = defenderProfile.getActiveGomuGear();
                if (gear == 4 && defenderProfile.isGomuSnakeman() && Math.random() < 0.18) {
                    event.setCancelled(true);
                    defender.getWorld().spawnParticle(Particle.CLOUD, defender.getLocation().add(0, 1.0, 0), 10, 0.35, 0.4, 0.35, 0.05, null, true);
                    defender.sendActionBar(Component.text("★ Gear 4 Snakeman: Né đòn siêu tốc!", NamedTextColor.LIGHT_PURPLE));
                    return;
                }
                if (gear == 4 && !defenderProfile.isGomuSnakeman()) {
                    event.setDamage(event.getDamage() * 0.80); // Boundman đàn hồi giảm 20%
                } else if (gear == 5) {
                    event.setDamage(event.getDamage() * 0.78); // Nika cơ thể hoạt hình đàn hồi giảm 22%
                }
            }
            if ("bari_bari".equalsIgnoreCase(defFruitId)) {
                event.setDamage(event.getDamage() * 0.88); // -12% sát thương vật lý nội tại
            }
            if ("magu_magu".equalsIgnoreCase(defFruitId) && event.getDamager() instanceof LivingEntity meleeAtk && !meleeAtk.equals(defender)) {
                meleeAtk.setFireTicks(Math.max(meleeAtk.getFireTicks(), 60));
            }
            if ("nikyu_nikyu".equalsIgnoreCase(defFruitId) && event.getDamager() instanceof LivingEntity meleeAtk && !meleeAtk.equals(defender) && Math.random() < 0.20) {
                Vector repel = meleeAtk.getLocation().toVector().subtract(defender.getLocation().toVector());
                if (repel.lengthSquared() < 0.01) repel = defender.getLocation().getDirection();
                meleeAtk.setVelocity(repel.normalize().multiply(1.15).setY(0.35));
                meleeAtk.damage(Math.min(4.0, event.getDamage() * 0.25), defender);
                defender.getWorld().playSound(defender.getLocation(), Sound.ENTITY_WARDEN_SONIC_BOOM, 0.45f, 1.6f);
            }
        }

        // 4. Giảm sát thương nhận vào khi người phòng thủ bật Haki Vũ Trang
        if (defenderProfile.isArmamentActive()) {
            double reduction = plugin.getConfig().getDouble("haki.armament.damage-reduction", 0.25);
            event.setDamage(event.getDamage() * (1.0 - reduction));
        }

        // 5. Phòng thủ & nội tại giảm sát thương của Chủng Tộc (không bao giờ miễn nhiễm 100%)
        if (defRace != null) {
            double defMult = 1.0;
            if (defRace == RaceType.LUNARIAN) {
                if (!defenderProfile.isLunarianSpeedMode()) defMult *= 0.80; // Defense Mode -20%
                if (defenderProfile.isFlameGuardActive()) defMult *= 0.75;   // Flame Guard -25%
            } else if (defRace == RaceType.BUCCANEER) {
                defMult *= 0.92; // -8% physical
                if (defenderProfile.isIronWillActive()) defMult *= 0.80;
            } else if (defRace == RaceType.GIANT) {
                if (defenderProfile.isIronBodyActive()) defMult *= 0.80;
                if (defenderProfile.isTitanFormActive()) defMult *= 0.88;
            } else if (defRace == RaceType.ONI) {
                if (defenderProfile.isOniRageActive()) defMult *= 1.10; // Nhận thêm +10% dmg khi cuồng nộ
                if (defenderProfile.isDemonSpiritActive()) {
                    AttributeInstance maxAttr = defender.getAttribute(Attribute.MAX_HEALTH);
                    double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                    defMult *= (defender.getHealth() / Math.max(1.0, maxHp) <= 0.35) ? 0.65 : 0.75;
                }
            } else if (defRace == RaceType.LONG_TRIBE) {
                if (defenderProfile.isBodyControlActive()) defMult *= 0.85;
            }
            defMult = Math.max(0.35, defMult);
            event.setDamage(event.getDamage() * defMult);
        }
    }

    @EventHandler(priority = EventPriority.HIGH, ignoreCancelled = true)
    public void onGeneralDamage(EntityDamageEvent event) {
        if (!(event.getEntity() instanceof Player player)) return;
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return;
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());

        EntityDamageEvent.DamageCause cause = event.getCause();

        // Nội tại môi trường Chủng Tộc: Lunarian kháng lửa/dung nham, Skypiean giảm sát thương rơi
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race == RaceType.LUNARIAN && (cause == EntityDamageEvent.DamageCause.FIRE
                || cause == EntityDamageEvent.DamageCause.FIRE_TICK
                || cause == EntityDamageEvent.DamageCause.LAVA)) {
            event.setCancelled(true);
            return;
        }
        if (race == RaceType.SKYPIEAN && cause == EntityDamageEvent.DamageCause.FALL) {
            event.setDamage(event.getDamage() * 0.55);
        }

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
            if (cause == EntityDamageEvent.DamageCause.FALL) {
                if (fruit.isImmuneToFall()
                        || "gasu_gasu".equals(fruit.getId())
                        || "tori_falcon".equals(fruit.getId())
                        || "ryu_pteranodon".equals(fruit.getId())
                        || "tori_phoenix".equals(fruit.getId())
                        || ("gomu_gomu".equals(fruit.getId()) && profile.getActiveGomuGear() == 5)
                        || profile.isFruitFlightActive()) {
                    event.setCancelled(true);
                    return;
                }
                if ("gomu_gomu".equals(fruit.getId())) {
                    event.setDamage(event.getDamage() * 0.25);
                } else if ("zushi_zushi".equals(fruit.getId())) {
                    event.setDamage(event.getDamage() * 0.50);
                }
            }

            // Nội tại Goro Goro no Mi: Tự kích tim bằng điện (Enel Heart Restart) khi nhận đòn chí tử (hồi chiêu 240s)
            if ("goro_goro".equals(fruit.getId())
                    && !profile.isSubmergedInDeepWater()
                    && !profile.isFruitNullified()
                    && profile.canUseGoroRevive()
                    && player.getHealth() - event.getFinalDamage() <= 0.0) {
                event.setCancelled(true);
                profile.markGoroReviveUsed(240);
                AttributeInstance maxAttr = player.getAttribute(Attribute.MAX_HEALTH);
                double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                player.setHealth(Math.max(4.0, maxHp * 0.35));
                player.getWorld().strikeLightningEffect(player.getLocation());
                player.getWorld().spawnParticle(Particle.ELECTRIC_SPARK, player.getLocation().add(0, 1, 0), 36, 0.7, 1.0, 0.7, 0.08, null, true);
                player.getWorld().playSound(player.getLocation(), Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 1.0f, 1.3f);
                player.sendMessage(plugin.prefix().append(
                        Component.text("★ Goro Goro no Mi: Tự kích nhịp tim bằng dòng điện 200 triệu vôn! (Hồi chiêu 240s)", NamedTextColor.AQUA)
                ));
                return;
            }

            // Nội tại Tori Phoenix: Tự bùng lửa xanh tái sinh hồi 40% máu khi tụt xuống dưới 25% HP (hồi chiêu 45s)
            if ("tori_phoenix".equals(fruit.getId())
                    && !profile.isSubmergedInDeepWater()
                    && !profile.isFruitNullified()
                    && profile.canUsePhoenixAutoHeal()) {
                AttributeInstance maxAttr = player.getAttribute(Attribute.MAX_HEALTH);
                double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                double afterHp = player.getHealth() - event.getFinalDamage();
                if (afterHp > 0.0 && afterHp <= maxHp * 0.25) {
                    profile.markPhoenixAutoHealUsed(45);
                    player.setHealth(Math.min(maxHp, Math.max(4.0, afterHp) + (maxHp * 0.40)));
                    player.addPotionEffect(new PotionEffect(PotionEffectType.REGENERATION, 80, 2, true, false));
                    SkillEffects.spawnRing(player.getWorld(), player.getLocation(), 3.2, 22, Particle.SOUL_FIRE_FLAME, null);
                    player.getWorld().playSound(player.getLocation(), Sound.ENTITY_BLAZE_SHOOT, 0.9f, 1.4f);
                    player.sendActionBar(Component.text("★ Ngọn Lửa Tái Sinh Phượng Hoàng tự chữa lành!", NamedTextColor.AQUA));
                }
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
