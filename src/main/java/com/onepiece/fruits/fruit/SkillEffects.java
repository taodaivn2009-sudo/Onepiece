package com.onepiece.fruits.fruit;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.Color;
import org.bukkit.FluidCollisionMode;
import org.bukkit.GameMode;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.NamespacedKey;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.World;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.block.Block;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.persistence.PersistentDataContainer;
import org.bukkit.persistence.PersistentDataType;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.scheduler.BukkitRunnable;
import org.bukkit.util.RayTraceResult;
import org.bukkit.util.Vector;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

public final class SkillEffects {

    private SkillEffects() {
    }

    public static double scaledDamage(OnePiecePlugin plugin, PlayerProfile profile, double baseDamage) {
        double mult = profile.getMasteryDamageMultiplier() * profile.getActiveSkillDamageBonus();
        if (profile.isArmamentActive()) {
            mult *= plugin.getConfig().getDouble("haki.armament.damage-multiplier", 1.35);
            mult += (profile.getArmamentLevel() - 1) * 0.05;
        }
        if (profile.isAdaptationActive()) {
            mult *= 1.10;
        }
        if (profile.isLimitBreakActive()) {
            mult *= 1.10;
        }
        if (profile.isOniRageActive()) {
            mult *= 1.15;
        }
        // Cường hóa sát thương theo Gear (Gomu), ROOM (Ope) & Hình thái đặc biệt (32 Trái)
        if ("gomu_gomu".equalsIgnoreCase(profile.getFruitId())) {
            int gear = profile.getActiveGomuGear();
            if (gear == 2) mult *= 1.15;
            else if (gear == 3) mult *= 1.25;
            else if (gear == 4) mult *= 1.32;
            else if (gear == 5) mult *= 1.42;
        } else if ("ope_ope".equalsIgnoreCase(profile.getFruitId()) && profile.isOpeRoomActive()) {
            mult *= 1.20;
        }
        String activeForm = profile.getActiveFruitForm();
        if (activeForm != null && !activeForm.isEmpty()) {
            mult *= 1.20;
        }
        return baseDamage * mult;
    }

    /**
     * Kích hoạt kỹ năng đặc biệt khi người chơi sử dụng các chiêu đã nâng cấp mở khóa (Chiêu 3, 4, 5).
     */
    public static void triggerSpecialSkillEffect(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                                 DevilFruit fruit, int skillIndex) {
        if (skillIndex < 2 || fruit == null) return;

        Location origin = caster.getLocation().add(0, 1.0, 0);
        World world = caster.getWorld();

        if (skillIndex == 2) {
            // ★ CHIÊU ĐẶC BIỆT I (Mở Lv.1): Kỹ năng đặc trưng theo hệ Trái Ác Quỷ
            switch (fruit.getType()) {
                case LOGIA -> {
                    Particle elemParticle = fruit.getLogiaParticle();
                    spawnFx(world, origin, elemParticle, null, 36, 2.2, 0.8, 2.2, 0.08);
                    spawnRing(world, origin, 3.8, 24, elemParticle, null);
                    world.playSound(origin, Sound.ENTITY_BLAZE_SHOOT, 0.85f, 1.25f);
                    for (Entity ent : world.getNearbyEntities(origin, 5.5, 4.0, 5.5)) {
                        if (ent instanceof LivingEntity target && !target.equals(caster)) {
                            dealSkillDamage(plugin, caster, profile, target, 4.0, 0.65,
                                    new PotionEffect(PotionEffectType.SLOWNESS, 50, 1));
                            if (fruit.isImmuneToFire()) {
                                target.setFireTicks(Math.max(target.getFireTicks(), 80));
                            } else if ("yami_yami".equals(fruit.getId()) && target instanceof Player tp) {
                                PlayerProfile tpProf = plugin.getFruitManager().getCachedProfile(tp.getUniqueId());
                                if (tpProf != null) tpProf.nullifyFruitForSeconds(3);
                            } else if ("goro_goro".equals(fruit.getId()) || "pika_pika".equals(fruit.getId())) {
                                world.strikeLightningEffect(target.getLocation());
                                caster.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 60, 1, false, false));
                            }
                        }
                    }
                    caster.sendActionBar(Component.text("★ KỸ NĂNG ĐẶC BIỆT: Bùng Nổ Nguyên Tố!", NamedTextColor.GOLD));
                }
                case ZOAN_NORMAL, ZOAN_ANCIENT, ZOAN_MYTHICAL -> {
                    caster.addPotionEffect(new PotionEffect(PotionEffectType.ABSORPTION, 100, 0, false, false));
                    caster.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 100, 1, false, false));
                    caster.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 80, 0, false, false));
                    world.spawnParticle(Particle.CRIT, origin, 32, 1.8, 0.8, 1.8, 0.12);
                    world.playSound(origin, Sound.ENTITY_RAVAGER_ROAR, 0.75f, 1.15f);
                    for (Entity ent : world.getNearbyEntities(origin, 5.0, 3.5, 5.0)) {
                        if (ent instanceof LivingEntity target && !target.equals(caster)) {
                            dealSkillDamage(plugin, caster, profile, target, 3.5, 0.9);
                        }
                    }
                    caster.sendActionBar(Component.text("★ KỸ NĂNG ĐẶC BIỆT: Cuồng Nộ Thú Vương!", NamedTextColor.GOLD));
                }
                default -> {
                    world.spawnParticle(Particle.WITCH, origin, 32, 2.2, 0.8, 2.2, 0.08);
                    world.playSound(origin, Sound.BLOCK_BEACON_ACTIVATE, 0.8f, 1.4f);
                    int hits = 0;
                    for (Entity ent : world.getNearbyEntities(origin, 5.5, 4.0, 5.5)) {
                        if (ent instanceof LivingEntity target && !target.equals(caster)) {
                            dealSkillDamage(plugin, caster, profile, target, 3.5, 0.55,
                                    new PotionEffect(PotionEffectType.WEAKNESS, 80, 1));
                            hits++;
                        }
                    }
                    if (hits > 0) {
                        profile.addStamina(12.0);
                    }
                    caster.sendActionBar(Component.text("★ KỸ NĂNG ĐẶC BIỆT: Trường Lực Dị Năng!", NamedTextColor.AQUA));
                }
            }
            return;
        }

        if (skillIndex == 3) {
            // ★★ SIÊU KỸ NĂNG (Mở Lv.2): Xuyên giáp +25%, vòng hào quang 3D, làm chậm nặng & hút sinh lực
            spawnRing(world, origin, 3.0, 22, Particle.ENCHANTED_HIT, null);
            spawnRing(world, origin, 6.0, 36, Particle.ENCHANTED_HIT, null);
            world.playSound(origin, Sound.ENTITY_EVOKER_CAST_SPELL, 0.9f, 0.85f);
            double healed = 0.0;
            for (Entity ent : world.getNearbyEntities(origin, 6.5, 4.5, 6.5)) {
                if (ent instanceof LivingEntity target && !target.equals(caster)) {
                    dealSkillDamage(plugin, caster, profile, target, 4.5, 0.75,
                            new PotionEffect(PotionEffectType.SLOWNESS, 70, 2),
                            new PotionEffect(PotionEffectType.WEAKNESS, 70, 0));
                    healed = Math.min(6.0, healed + 2.0);
                }
            }
            if (healed > 0.0) {
                var maxAttr = caster.getAttribute(org.bukkit.attribute.Attribute.MAX_HEALTH);
                double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                caster.setHealth(Math.min(maxHp, caster.getHealth() + healed));
            }
            caster.sendActionBar(Component.text("★★ SIÊU KỸ NĂNG: Xuyên Giáp & Hút Sinh Lực!", NamedTextColor.LIGHT_PURPLE));
            return;
        }

        // ★★★ TUYỆT KỸ THỨC TỈNH (Mở Lv.3): Chấn động áp đảo 8 block + Giáp Thức Tỉnh 4s
        spawnRing(world, origin, 4.5, 28, Particle.TOTEM_OF_UNDYING, null);
        spawnRing(world, origin, 8.0, 44, Particle.TOTEM_OF_UNDYING, null);
        world.spawnParticle(Particle.EXPLOSION_EMITTER, origin, 1, 0, 0, 0, 0);
        world.playSound(origin, Sound.ENTITY_WARDEN_SONIC_BOOM, 0.9f, 1.05f);
        caster.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 80, 1, false, false));
        caster.addPotionEffect(new PotionEffect(PotionEffectType.ABSORPTION, 80, 1, false, false));
        for (Entity ent : world.getNearbyEntities(origin, 8.0, 5.0, 8.0)) {
            if (ent instanceof LivingEntity target && !target.equals(caster)) {
                dealSkillDamage(plugin, caster, profile, target, 6.5, 1.15,
                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 3),
                        new PotionEffect(PotionEffectType.BLINDNESS, 40, 0));
            }
        }
        caster.sendActionBar(Component.text("★★★ TUYỆT KỸ THỨC TỈNH: Chấn Động Áp Đảo!", NamedTextColor.GOLD));
    }

    public static void dealSkillDamage(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                       LivingEntity target, double baseDamage, double knockback,
                                       PotionEffect... effects) {
        if (target == null || target.equals(caster) || target.isDead()) return;
        // Gắn dấu PDC để xác nhận quái bị kết liễu bởi chiêu Trái Ác Quỷ (tính điểm Thông Thạo)
        PersistentDataContainer pdc = target.getPersistentDataContainer();
        pdc.set(new NamespacedKey(plugin, "last_skill_caster"), PersistentDataType.STRING, caster.getUniqueId().toString());
        pdc.set(new NamespacedKey(plugin, "last_skill_time"), PersistentDataType.LONG, System.currentTimeMillis());

        double finalDamage = scaledDamage(plugin, profile, baseDamage);
        target.damage(finalDamage, caster);

        if (knockback != 0.0) {
            Vector dir = target.getLocation().toVector().subtract(caster.getLocation().toVector());
            if (dir.lengthSquared() < 0.001) {
                dir = caster.getLocation().getDirection();
            }
            dir.normalize().multiply(Math.abs(knockback));
            if (knockback > 0) {
                dir.setY(Math.min(0.85, Math.max(0.22, dir.getY() + 0.25)));
            } else {
                dir.multiply(-1.0);
                dir.setY(0.18);
            }
            target.setVelocity(dir);
        }

        if (effects != null) {
            for (PotionEffect effect : effects) {
                if (effect != null) {
                    target.addPotionEffect(effect);
                }
            }
        }

        // Yami Yami khóa chiêu đối thủ khi trúng đòn
        if ("yami_yami".equals(profile.getFruitId()) && target instanceof Player victim) {
            PlayerProfile victimProfile = plugin.getFruitManager().getCachedProfile(victim.getUniqueId());
            if (victimProfile != null) {
                victimProfile.nullifyFruitForSeconds(4);
                victim.sendMessage(plugin.prefix().append(
                        Component.text("Bóng tối Yami đã vô hiệu hóa Trái Ác Quỷ của bạn trong 4 giây!", NamedTextColor.DARK_PURPLE)
                ));
            }
        }
    }

    public static void spawnFx(World world, Location loc, Particle particle, Particle.DustOptions dust,
                               int count, double ox, double oy, double oz, double speed) {
        if (particle == Particle.DUST) {
            Particle.DustOptions safeDust = dust != null ? dust : new Particle.DustOptions(Color.WHITE, 1.45f);
            world.spawnParticle(Particle.DUST, loc, count, ox, oy, oz, 0, safeDust, true);
        } else {
            world.spawnParticle(particle, loc, count, ox, oy, oz, speed, null, true);
        }
    }

    public static void spawnRing(World world, Location center, double radius, int points,
                                 Particle particle, Particle.DustOptions dust) {
        for (int i = 0; i < points; i++) {
            double angle = (2.0 * Math.PI * i) / points;
            double x = Math.cos(angle) * radius;
            double z = Math.sin(angle) * radius;
            spawnFx(world, center.clone().add(x, 0.15, z), particle, dust, 1, 0.04, 0.04, 0.04, 0.01);
        }
    }

    private static Vector orthonormalRight(Vector forward) {
        Vector ref = Math.abs(forward.getY()) > 0.92 ? new Vector(1, 0, 0) : new Vector(0, 1, 0);
        Vector right = forward.clone().crossProduct(ref);
        if (right.lengthSquared() < 1e-6) {
            return new Vector(1, 0, 0);
        }
        return right.normalize();
    }

    /**
     * Phóng đạn năng lượng / nắm đấm bay thật theo từng tick (Visible Flying Projectile + Double-Helix Trail)
     * hiển thị rõ ràng đường đạn bay trên cả PC & PE/Bedrock.
     */
    public static boolean fireBeam(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                   double range, double hitRadius, double baseDamage, double knockback,
                                   Particle particle, Color dustColor, Sound sound, int fireTicks,
                                   boolean lightningStrike, PotionEffect... effects) {
        Location start = caster.getEyeLocation().clone();
        Vector direction = start.getDirection().normalize();
        Vector right = orthonormalRight(direction);
        Vector up = right.clone().crossProduct(direction).normalize();
        World world = caster.getWorld();
        world.playSound(start, sound, 1.05f, 1.0f);

        final double damageWithBonus = baseDamage * profile.getActiveSkillDamageBonus();
        final Set<UUID> hitTargets = new HashSet<>();
        final Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.65f) : null;
        final double speedPerTick = 1.65;
        final double safeHitRadius = Math.max(1.35, hitRadius);

        // Vòng tụ lực + tia phóng khởi đầu trước mặt người tung chiêu
        Location muzzle = start.clone().add(direction.clone().multiply(1.15));
        for (int i = 0; i < 12; i++) {
            double a = (2.0 * Math.PI * i) / 12.0;
            Vector ringOff = right.clone().multiply(Math.cos(a) * 0.65).add(up.clone().multiply(Math.sin(a) * 0.65));
            spawnFx(world, muzzle.clone().add(ringOff), particle, dust, 1, 0.02, 0.02, 0.02, 0.01);
        }
        spawnFx(world, muzzle, particle, dust, 8, 0.2, 0.2, 0.2, 0.04);
        world.spawnParticle(Particle.END_ROD, muzzle, 3, 0.1, 0.1, 0.1, 0.02, null, true);

        new BukkitRunnable() {
            double traveled = 1.15;

            @Override
            public void run() {
                if (!caster.isOnline() || traveled > range) {
                    Location endLoc = start.clone().add(direction.clone().multiply(Math.min(traveled, range)));
                    spawnRing(world, endLoc, 1.6, 14, particle, dust);
                    cancel();
                    return;
                }

                // Nội suy 3 điểm trong 1 tick để đầu đạn bay mượt, không xuyên tường/quái
                double stepStart = traveled;
                double stepEnd = Math.min(range, traveled + speedPerTick);
                int subSteps = 3;
                for (int s = 1; s <= subSteps; s++) {
                    double d = stepStart + ((stepEnd - stepStart) * s) / subSteps;
                    Location point = start.clone().add(direction.clone().multiply(d));

                    if (point.getBlock().getType().isSolid()) {
                        world.spawnParticle(Particle.EXPLOSION, point, 2, 0.2, 0.2, 0.2, 0, null, true);
                        spawnFx(world, point, particle, dust, 18, 0.45, 0.45, 0.45, 0.06);
                        spawnRing(world, point, 2.0, 18, particle, dust);
                        world.playSound(point, Sound.ENTITY_GENERIC_EXPLODE, 0.65f, 1.25f);
                        if (lightningStrike) {
                            world.strikeLightningEffect(point);
                        }
                        cancel();
                        return;
                    }

                    // Đuôi xoắn ốc kép theo sau viên đạn
                    spawnFx(world, point, particle, dust, 3, 0.1, 0.1, 0.1, 0.01);
                    double theta = d * 1.45;
                    double helixR = Math.min(0.65, 0.24 + (d / Math.max(1.0, range)) * 0.42);
                    Vector h1 = right.clone().multiply(Math.cos(theta) * helixR).add(up.clone().multiply(Math.sin(theta) * helixR));
                    Vector h2 = h1.clone().multiply(-1.0);
                    spawnFx(world, point.clone().add(h1), particle, dust, 1, 0.03, 0.03, 0.03, 0.01);
                    spawnFx(world, point.clone().add(h2), particle, dust, 1, 0.03, 0.03, 0.03, 0.01);

                    // Đầu đạn cầu năng lượng nổi bật ở điểm dẫn đầu của tick
                    if (s == subSteps) {
                        spawnFx(world, point, particle, dust, 8, 0.22, 0.22, 0.22, 0.03);
                        world.spawnParticle(Particle.END_ROD, point, 2, 0.08, 0.08, 0.08, 0.01, null, true);
                        for (int k = 0; k < 6; k++) {
                            double a = (2.0 * Math.PI * k) / 6.0 + theta;
                            Vector shell = right.clone().multiply(Math.cos(a) * 0.36).add(up.clone().multiply(Math.sin(a) * 0.36));
                            spawnFx(world, point.clone().add(shell), particle, dust, 1, 0.02, 0.02, 0.02, 0.01);
                        }
                    }

                    for (Entity entity : world.getNearbyEntities(point, safeHitRadius, safeHitRadius, safeHitRadius)) {
                        if (entity instanceof LivingEntity target && !target.equals(caster) && hitTargets.add(target.getUniqueId())) {
                            dealSkillDamage(plugin, caster, profile, target, damageWithBonus, knockback, effects);
                            Location hitLoc = target.getLocation().add(0, 1.0, 0);
                            world.spawnParticle(Particle.EXPLOSION, hitLoc, 1, 0.15, 0.15, 0.15, 0, null, true);
                            world.spawnParticle(Particle.CRIT, hitLoc, 10, 0.35, 0.4, 0.35, 0.08, null, true);
                            spawnRing(world, target.getLocation().add(0, 0.8, 0), 1.6, 14, particle, dust);
                            world.playSound(hitLoc, sound, 0.85f, 1.25f);
                            if (fireTicks > 0) {
                                target.setFireTicks(Math.max(target.getFireTicks(), fireTicks));
                            }
                            if (lightningStrike) {
                                world.strikeLightningEffect(target.getLocation());
                            }
                        }
                    }
                }

                traveled += speedPerTick;
            }
        }.runTaskTimer(plugin, 1L, 1L);
        return true;
    }

    /**
     * Tung loạt đạn năng lượng liên hoàn bay thật qua không trung luân phiên trái/phải
     * (Gatling, Yasakani, Hotarubi, Mochi Barrage...).
     */
    public static boolean fireBarrage(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                      int waves, int periodTicks, double range, double damagePerWave,
                                      Particle particle, Color dustColor, Sound sound, PotionEffect... effects) {
        final double damageWithBonus = damagePerWave * profile.getActiveSkillDamageBonus();
        final Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.45f) : null;

        new BukkitRunnable() {
            int count = 0;

            @Override
            public void run() {
                if (!caster.isOnline() || caster.isDead() || count >= waves) {
                    cancel();
                    return;
                }
                Location eye = caster.getEyeLocation();
                Vector baseDir = eye.getDirection().normalize();
                Vector right = orthonormalRight(baseDir);
                double side = (count % 2 == 0) ? 0.55 : -0.55;
                Location origin = eye.clone().add(right.clone().multiply(side)).add(0, -0.15 + (Math.random() - 0.5) * 0.25, 0);

                Vector jitter = new Vector(
                        (Math.random() - 0.5) * 0.16,
                        (Math.random() - 0.5) * 0.12,
                        (Math.random() - 0.5) * 0.16
                );
                Vector dir = baseDir.clone().add(jitter).normalize();
                World world = caster.getWorld();
                float pitch = 1.05f + (count * 0.06f);
                world.playSound(origin, sound, 0.72f, Math.min(1.85f, pitch));
                spawnFx(world, origin.clone().add(dir.clone().multiply(0.8)), particle, dust, 5, 0.14, 0.14, 0.14, 0.03);

                // Mỗi phát bắn là 1 viên đạn bay thật theo từng tick (tốc độ 1.9 block/tick)
                final Set<UUID> hitThisBolt = new HashSet<>();
                new BukkitRunnable() {
                    double dist = 0.9;
                    final double boltSpeed = 1.9;

                    @Override
                    public void run() {
                        if (!caster.isOnline() || dist > range) {
                            cancel();
                            return;
                        }
                        for (int sub = 1; sub <= 2; sub++) {
                            double d = Math.min(range, dist + (boltSpeed * sub) / 2.0);
                            Location pt = origin.clone().add(dir.clone().multiply(d));
                            if (pt.getBlock().getType().isSolid()) {
                                spawnFx(world, pt, particle, dust, 10, 0.28, 0.28, 0.28, 0.05);
                                world.spawnParticle(Particle.CRIT, pt, 4, 0.15, 0.15, 0.15, 0.05, null, true);
                                cancel();
                                return;
                            }
                            spawnFx(world, pt, particle, dust, sub == 2 ? 6 : 3, 0.14, 0.14, 0.14, 0.02);
                            if (sub == 2) {
                                world.spawnParticle(Particle.END_ROD, pt, 1, 0.05, 0.05, 0.05, 0.01, null, true);
                            }
                            for (Entity e : world.getNearbyEntities(pt, 1.45, 1.45, 1.45)) {
                                if (e instanceof LivingEntity target && !target.equals(caster) && hitThisBolt.add(target.getUniqueId())) {
                                    target.setNoDamageTicks(0);
                                    dealSkillDamage(plugin, caster, profile, target, damageWithBonus, 0.3, effects);
                                    Location hitPt = target.getLocation().add(0, 1.0, 0);
                                    spawnFx(world, hitPt, particle, dust, 8, 0.25, 0.25, 0.25, 0.05);
                                    world.spawnParticle(Particle.CRIT, hitPt, 6, 0.25, 0.3, 0.25, 0.05, null, true);
                                    cancel();
                                    return;
                                }
                            }
                        }
                        dist += boltSpeed;
                    }
                }.runTaskTimer(plugin, 1L, 1L);

                count++;
            }
        }.runTaskTimer(plugin, 0L, periodTicks);
        return true;
    }

    /**
     * Sóng xung kích lan tỏa nhiều nhịp kèm cột nguyên tố xoắn ốc dâng cao quanh bản thân.
     */
    public static boolean areaWave(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                   double radius, double baseDamage, double knockback,
                                   Particle particle, Color dustColor, Sound sound, int fireTicks,
                                   boolean upwardPillar, PotionEffect... effects) {
        Location center = caster.getLocation().clone();
        World world = caster.getWorld();
        world.playSound(center, sound, 1.15f, 0.92f);
        Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.55f) : null;

        // Vòng sóng xung kích lan rộng hoạt ảnh 6 nhịp
        new BukkitRunnable() {
            int step = 1;

            @Override
            public void run() {
                if (step > 6) {
                    cancel();
                    return;
                }
                double curR = (radius * step) / 6.0;
                int points = Math.max(16, (int) (curR * 7));
                spawnRing(world, center, curR, points, particle, dust);
                if (upwardPillar) {
                    double spiralBase = step * 0.7;
                    for (int arm = 0; arm < 4; arm++) {
                        double a = spiralBase + (arm * Math.PI / 2.0);
                        double x = Math.cos(a) * Math.max(1.2, curR * 0.75);
                        double z = Math.sin(a) * Math.max(1.2, curR * 0.75);
                        for (double y = 0.2; y <= 4.5; y += 0.65) {
                            double twist = a + y * 0.45;
                            Location pt = center.clone().add(Math.cos(twist) * curR * 0.72, y, Math.sin(twist) * curR * 0.72);
                            spawnFx(world, pt, particle, dust, 2, 0.14, 0.14, 0.14, 0.03);
                        }
                        spawnFx(world, center.clone().add(x, step * 0.75, z), Particle.FIREWORK, null, 1, 0.1, 0.1, 0.1, 0.02);
                    }
                }
                step++;
            }
        }.runTaskTimer(plugin, 0L, 1L);

        for (Entity entity : world.getNearbyEntities(center, radius, radius * 0.85, radius)) {
            if (entity instanceof LivingEntity target && !target.equals(caster)) {
                dealSkillDamage(plugin, caster, profile, target, baseDamage, knockback, effects);
                world.spawnParticle(Particle.CRIT, target.getLocation().add(0, 1.0, 0), 8, 0.35, 0.35, 0.35, 0.06);
                if (fireTicks > 0) {
                    target.setFireTicks(Math.max(target.getFireTicks(), fireTicks));
                }
                if (upwardPillar) {
                    Vector v = target.getVelocity();
                    v.setY(Math.max(v.getY(), 0.78));
                    target.setVelocity(v);
                }
            }
        }
        return true;
    }

    /**
     * Lao lướt / Dịch chuyển tức thời kèm vòng xung kích xuất phát, dư ảnh dọc đường và bùng nổ điểm đến.
     */
    public static boolean dashOrBlink(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                      double distance, boolean teleportInstant, double damage,
                                      Particle particle, Sound sound, PotionEffect... effects) {
        Location origin = caster.getLocation().clone();
        World world = caster.getWorld();
        Vector dir = origin.getDirection().normalize();
        world.playSound(origin, sound, 1.05f, 1.15f);
        spawnRing(world, origin, 1.5, 16, particle, null);

        if (teleportInstant) {
            RayTraceResult ray = world.rayTraceBlocks(caster.getEyeLocation(), dir, distance, FluidCollisionMode.NEVER, true);
            Location dest;
            if (ray != null && ray.getHitPosition() != null) {
                dest = ray.getHitPosition().toLocation(world).subtract(dir.clone().multiply(1.0));
            } else {
                dest = origin.clone().add(dir.clone().multiply(distance));
            }
            dest.setYaw(origin.getYaw());
            dest.setPitch(origin.getPitch());
            if (dest.getBlock().getType().isSolid()) {
                dest.add(0, 1.1, 0);
            }
            double dist = origin.distance(dest);
            for (double d = 0.4; d < dist; d += 0.55) {
                Location trail = origin.clone().add(0, 1.0, 0).add(dir.clone().multiply(d));
                spawnFx(world, trail, particle, null, 3, 0.18, 0.25, 0.18, 0.02);
                world.spawnParticle(Particle.END_ROD, trail, 1, 0.08, 0.08, 0.08, 0.01);
            }
            caster.teleport(dest);
            spawnRing(world, dest, 2.4, 22, particle, null);
            spawnFx(world, dest.clone().add(0, 1.0, 0), particle, null, 24, 0.55, 0.65, 0.55, 0.06);
            if (damage > 0) {
                world.spawnParticle(Particle.SWEEP_ATTACK, dest.clone().add(0, 1.1, 0), 4, 1.1, 0.35, 1.1, 0);
                for (Entity e : world.getNearbyEntities(dest, 3.5, 2.6, 3.5)) {
                    if (e instanceof LivingEntity target && !target.equals(caster)) {
                        dealSkillDamage(plugin, caster, profile, target, damage, 0.65, effects);
                    }
                }
            }
        } else {
            Vector vel = dir.clone().multiply(Math.min(2.35, Math.max(1.25, distance * 0.21)));
            vel.setY(Math.max(0.32, vel.getY() + 0.18));
            caster.setVelocity(vel);
            spawnFx(world, origin.clone().add(0, 1.0, 0), particle, null, 22, 0.45, 0.45, 0.45, 0.06);

            Set<UUID> hitAlongDash = new HashSet<>();
            new BukkitRunnable() {
                int tick = 0;

                @Override
                public void run() {
                    if (!caster.isOnline() || caster.isDead() || tick >= 8) {
                        if (caster.isOnline() && !caster.isDead() && damage > 0) {
                            Location end = caster.getLocation();
                            spawnRing(world, end, 2.8, 22, particle, null);
                            world.spawnParticle(Particle.SWEEP_ATTACK, end.clone().add(0, 1.0, 0), 6, 1.2, 0.4, 1.2, 0);
                            world.playSound(end, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 1.05f, 0.9f);
                            for (Entity e : world.getNearbyEntities(end, 3.8, 2.6, 3.8)) {
                                if (e instanceof LivingEntity target && !target.equals(caster) && hitAlongDash.add(target.getUniqueId())) {
                                    dealSkillDamage(plugin, caster, profile, target, damage, 0.85, effects);
                                }
                            }
                        }
                        cancel();
                        return;
                    }
                    Location cur = caster.getLocation().add(0, 0.95, 0);
                    spawnFx(world, cur, particle, null, 8, 0.35, 0.35, 0.35, 0.03);
                    if (damage > 0) {
                        for (Entity e : world.getNearbyEntities(cur, 2.4, 2.0, 2.4)) {
                            if (e instanceof LivingEntity target && !target.equals(caster) && hitAlongDash.add(target.getUniqueId())) {
                                dealSkillDamage(plugin, caster, profile, target, damage, 0.8, effects);
                                world.spawnParticle(Particle.CRIT, target.getLocation().add(0, 1.0, 0), 10, 0.35, 0.4, 0.35, 0.08);
                            }
                        }
                    }
                    tick++;
                }
            }.runTaskTimer(plugin, 1L, 1L);
        }
        return true;
    }

    /**
     * Phóng lốc xoáy nguyên tố di động cuốn phăng và hất tung kẻ địch dọc đường (Sables, Tatsumaki, Pheasant Beak...).
     */
    public static boolean fireSpiralVortex(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                           double range, double funnelRadius, double baseDamage, double liftY,
                                           Particle particle, Color dustColor, Sound sound, int fireTicks,
                                           PotionEffect... effects) {
        Location start = caster.getLocation().clone();
        Vector forward = caster.getEyeLocation().getDirection().setY(0);
        if (forward.lengthSquared() < 0.001) {
            forward = new Vector(1, 0, 0);
        }
        forward.normalize();
        World world = caster.getWorld();
        world.playSound(start, sound, 1.15f, 0.85f);
        Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.5f) : null;
        Set<UUID> hitTargets = new HashSet<>();
        Vector stepDir = forward.clone();

        new BukkitRunnable() {
            int step = 0;
            final int totalSteps = 16;

            @Override
            public void run() {
                if (step >= totalSteps) {
                    cancel();
                    return;
                }
                double dist = 1.5 + (range * step) / totalSteps;
                Location base = start.clone().add(stepDir.clone().multiply(dist));

                for (double y = 0.2; y <= 5.2; y += 0.65) {
                    double r = 0.55 + (y / 5.2) * funnelRadius;
                    double spin = step * 0.9 + y * 1.1;
                    for (int arm = 0; arm < 3; arm++) {
                        double a = spin + (arm * 2.0 * Math.PI / 3.0);
                        Location pt = base.clone().add(Math.cos(a) * r, y, Math.sin(a) * r);
                        spawnFx(world, pt, particle, dust, 2, 0.08, 0.08, 0.08, 0.02);
                    }
                }
                if (step % 4 == 0) {
                    world.playSound(base, sound, 0.65f, 1.05f);
                }

                for (Entity e : world.getNearbyEntities(base.clone().add(0, 2.0, 0), funnelRadius + 0.6, 3.2, funnelRadius + 0.6)) {
                    if (e instanceof LivingEntity target && !target.equals(caster)) {
                        if (hitTargets.add(target.getUniqueId())) {
                            dealSkillDamage(plugin, caster, profile, target, baseDamage, 0.45, effects);
                            if (fireTicks > 0) {
                                target.setFireTicks(Math.max(target.getFireTicks(), fireTicks));
                            }
                        }
                        Vector pull = base.toVector().subtract(target.getLocation().toVector()).multiply(0.18);
                        pull.setY(Math.max(0.35, liftY));
                        target.setVelocity(pull);
                    }
                }
                step++;
            }
        }.runTaskTimer(plugin, 0L, 1L);
        return true;
    }

    /**
     * Vung làn sóng trảm khí hình trăng khuyết bay tới trước (Rankyaku, Barjan, Sango, Hanauta, Meigo...).
     */
    public static boolean fireSlashArc(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                       double range, double arcWidthDeg, double baseDamage, double knockback,
                                       Particle particle, Color dustColor, Sound sound, int fireTicks,
                                       PotionEffect... effects) {
        Location start = caster.getEyeLocation().clone();
        Vector forward = start.getDirection().normalize();
        Vector right = orthonormalRight(forward);
        World world = caster.getWorld();
        world.playSound(start, sound, 1.1f, 1.05f);
        Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.55f) : null;
        Set<UUID> hitTargets = new HashSet<>();
        double halfRad = Math.toRadians(arcWidthDeg * 0.5);

        new BukkitRunnable() {
            int step = 1;
            final int totalSteps = 10;

            @Override
            public void run() {
                if (step > totalSteps) {
                    cancel();
                    return;
                }
                double dist = 1.4 + (range * step) / totalSteps;
                Location center = start.clone().add(forward.clone().multiply(dist));
                double arcR = 1.6 + (step * 0.24);

                for (int i = -6; i <= 6; i++) {
                    double ratio = i / 6.0;
                    double angle = ratio * halfRad;
                    Vector offset = right.clone().multiply(Math.sin(angle) * arcR)
                            .add(forward.clone().multiply((Math.cos(angle) - 1.0) * arcR * 0.55));
                    Location pt = center.clone().add(offset);
                    spawnFx(world, pt, particle, dust, 2, 0.06, 0.12, 0.06, 0.01);
                    if (i % 3 == 0) {
                        world.spawnParticle(Particle.SWEEP_ATTACK, pt, 1, 0, 0, 0, 0);
                    }
                }

                for (Entity e : world.getNearbyEntities(center, arcR * 0.95, 2.2, arcR * 0.95)) {
                    if (e instanceof LivingEntity target && !target.equals(caster) && hitTargets.add(target.getUniqueId())) {
                        dealSkillDamage(plugin, caster, profile, target, baseDamage, knockback, effects);
                        world.spawnParticle(Particle.SWEEP_ATTACK, target.getLocation().add(0, 1.1, 0), 3, 0.4, 0.3, 0.4, 0);
                        if (fireTicks > 0) {
                            target.setFireTicks(Math.max(target.getFireTicks(), fireTicks));
                        }
                    }
                }
                step++;
            }
        }.runTaskTimer(plugin, 0L, 1L);
        return true;
    }

    /**
     * Triển khai Mái Vòm Lãnh Địa 3D duy trì theo thời gian (ROOM, Birdcage, Ice Age, Karakuni, Dark Matter, Soul King...).
     */
    public static boolean castDomainDome(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                         double radius, int durationTicks, double damagePerPulse, double pullStrength,
                                         Particle particle, Color dustColor, Sound sound, PotionEffect... effects) {
        Location center = caster.getLocation().clone();
        World world = caster.getWorld();
        world.playSound(center, sound, 1.2f, 0.9f);
        Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.45f) : null;

        new BukkitRunnable() {
            int elapsed = 0;

            @Override
            public void run() {
                if (elapsed >= durationTicks || !caster.isOnline()) {
                    cancel();
                    return;
                }
                // Vẽ vòng chân + 3 tầng mái vòm bán cầu 3D
                int basePts = Math.max(24, (int) (radius * 5));
                spawnRing(world, center, radius, basePts, particle, dust);
                for (int layer = 1; layer <= 3; layer++) {
                    double elev = (Math.PI / 2.0) * (layer / 3.5);
                    double layerR = Math.cos(elev) * radius;
                    double layerY = Math.sin(elev) * radius;
                    int pts = Math.max(12, (int) (layerR * 3.5));
                    for (int i = 0; i < pts; i++) {
                        double a = (2.0 * Math.PI * i) / pts + (elapsed * 0.04);
                        Location pt = center.clone().add(Math.cos(a) * layerR, layerY, Math.sin(a) * layerR);
                        spawnFx(world, pt, particle, dust, 1, 0.05, 0.05, 0.05, 0.01);
                    }
                }

                // Gây sát thương & hiệu ứng mỗi 20 tick (1 giây)
                if (elapsed % 20 == 0) {
                    world.playSound(center, sound, 0.55f, 1.15f);
                    for (Entity e : world.getNearbyEntities(center, radius, radius * 0.9, radius)) {
                        if (e instanceof LivingEntity target && !target.equals(caster)) {
                            dealSkillDamage(plugin, caster, profile, target, damagePerPulse, 0.0, effects);
                            if (pullStrength != 0.0) {
                                Vector vec = center.toVector().subtract(target.getLocation().toVector());
                                if (vec.lengthSquared() > 0.2) {
                                    vec.normalize().multiply(pullStrength);
                                    vec.setY(0.15);
                                    target.setVelocity(vec);
                                }
                            }
                        }
                    }
                }
                elapsed += 10;
            }
        }.runTaskTimer(plugin, 0L, 10L);
        return true;
    }

    /**
     * Oanh tạc thiên không theo nhịp (Raigo, Pika Laser, Puncture Wille, Bomu Breeze...) kèm vòng cảnh báo mặt đất.
     */
    public static boolean castOrbitalStrike(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                            int strikes, double spreadRadius, double damage,
                                            Particle particle, Color dustColor, Sound sound,
                                            boolean lightningStrike, int fireTicks, PotionEffect... effects) {
        Block targetBlock = caster.getTargetBlockExact(30, FluidCollisionMode.NEVER);
        Location impactBase = targetBlock != null
                ? targetBlock.getLocation().add(0.5, 1.0, 0.5)
                : caster.getEyeLocation().add(caster.getEyeLocation().getDirection().multiply(15));
        World world = caster.getWorld();
        Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.6f) : null;
        world.playSound(caster.getLocation(), Sound.BLOCK_BEACON_ACTIVATE, 1.0f, 1.3f);

        for (int i = 0; i < strikes; i++) {
            final int idx = i;
            double ox = strikes > 1 ? (Math.random() - 0.5) * spreadRadius * 2.0 : 0.0;
            double oz = strikes > 1 ? (Math.random() - 0.5) * spreadRadius * 2.0 : 0.0;
            Location strikeLoc = impactBase.clone().add(ox, 0, oz);

            // Vòng cảnh báo trước khi tia giáng xuống
            Bukkit.getScheduler().runTaskLater(plugin, () -> {
                spawnRing(world, strikeLoc, 2.8, 22, particle, dust);
                world.spawnParticle(Particle.END_ROD, strikeLoc.clone().add(0, 0.5, 0), 10, 1.2, 0.2, 1.2, 0.02);
            }, idx * 5L);

            // Cột năng lượng giáng từ bầu trời xuống
            Bukkit.getScheduler().runTaskLater(plugin, () -> {
                for (double y = 0.0; y <= 18.0; y += 0.7) {
                    Location col = strikeLoc.clone().add(0, y, 0);
                    spawnFx(world, col, particle, dust, 4, 0.35, 0.2, 0.35, 0.02);
                }
                world.spawnParticle(Particle.EXPLOSION_EMITTER, strikeLoc, 1, 0.3, 0.3, 0.3, 0);
                spawnRing(world, strikeLoc, 4.0, 28, particle, dust);
                world.playSound(strikeLoc, sound, 1.25f, 0.85f);
                if (lightningStrike) {
                    world.strikeLightningEffect(strikeLoc);
                }
                for (Entity e : world.getNearbyEntities(strikeLoc, 4.2, 4.5, 4.2)) {
                    if (e instanceof LivingEntity target && !target.equals(caster)) {
                        target.setNoDamageTicks(0);
                        dealSkillDamage(plugin, caster, profile, target, damage, 0.9, effects);
                        if (fireTicks > 0) {
                            target.setFireTicks(Math.max(target.getFireTicks(), fireTicks));
                        }
                    }
                }
            }, idx * 5L + 8L);
        }
        return true;
    }

    /**
     * Khiên hộ thể 3D xoay quanh bản thân giúp tăng giáp/hồi máu và phản đẩy kẻ địch tiếp cận.
     */
    public static boolean castDefenseShield(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                            int durationTicks, double radius, double reflectDamage,
                                            Particle particle, Color dustColor, Sound sound,
                                            PotionEffect... selfEffects) {
        World world = caster.getWorld();
        world.playSound(caster.getLocation(), sound, 1.1f, 1.15f);
        Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.4f) : null;
        if (selfEffects != null) {
            for (PotionEffect effect : selfEffects) {
                if (effect != null) {
                    caster.addPotionEffect(effect);
                }
            }
        }

        new BukkitRunnable() {
            int elapsed = 0;

            @Override
            public void run() {
                if (!caster.isOnline() || caster.isDead() || elapsed >= durationTicks) {
                    cancel();
                    return;
                }
                Location center = caster.getLocation().add(0, 1.0, 0);
                double rot = elapsed * 0.25;
                for (int i = 0; i < 16; i++) {
                    double a = rot + (2.0 * Math.PI * i) / 16.0;
                    double r = 1.45;
                    spawnFx(world, center.clone().add(Math.cos(a) * r, Math.sin(a * 2.0) * 0.55, Math.sin(a) * r),
                            particle, dust, 1, 0.03, 0.03, 0.03, 0.01);
                }
                if (elapsed % 12 == 0) {
                    for (Entity e : world.getNearbyEntities(center, radius, 2.8, radius)) {
                        if (e instanceof LivingEntity target && !target.equals(caster)) {
                            dealSkillDamage(plugin, caster, profile, target, reflectDamage, 1.15);
                            world.playSound(center, sound, 0.75f, 1.3f);
                        }
                    }
                }
                elapsed += 4;
            }
        }.runTaskTimer(plugin, 0L, 4L);
        return true;
    }

    /**
     * Gọi thiên thạch / cầu mặt trời / Bajrang Gun giáng xuống điểm ngắm kèm vòng cảnh báo & 2 tầng sóng nổ.
     */
    public static boolean summonMeteor(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                       int count, double damage, double radius, Particle trailParticle) {
        Block targetBlock = caster.getTargetBlockExact(28, FluidCollisionMode.NEVER);
        Location impactBase = targetBlock != null
                ? targetBlock.getLocation().add(0.5, 1.0, 0.5)
                : caster.getEyeLocation().add(caster.getEyeLocation().getDirection().multiply(14));
        World world = caster.getWorld();
        world.playSound(caster.getLocation(), Sound.ENTITY_ENDER_DRAGON_GROWL, 0.85f, 0.72f);

        for (int m = 0; m < count; m++) {
            final int idx = m;
            Location impact = impactBase.clone().add(
                    count > 1 ? (Math.random() - 0.5) * 6.5 : 0,
                    0,
                    count > 1 ? (Math.random() - 0.5) * 6.5 : 0
            );

            new BukkitRunnable() {
                double yOffset = 16.0;

                @Override
                public void run() {
                    if (yOffset <= 0.5) {
                        world.spawnParticle(Particle.EXPLOSION_EMITTER, impact, 2, 0.7, 0.7, 0.7, 0, null, true);
                        spawnFx(world, impact, trailParticle, null, 42, 1.8, 1.3, 1.8, 0.09);
                        spawnRing(world, impact, radius * 0.65, 24, trailParticle, null);
                        spawnRing(world, impact, radius, 34, Particle.FLAME, null);
                        world.playSound(impact, Sound.ENTITY_GENERIC_EXPLODE, 1.3f, 0.72f);
                        for (Entity e : world.getNearbyEntities(impact, radius, radius, radius)) {
                            if (e instanceof LivingEntity target && !target.equals(caster)) {
                                dealSkillDamage(plugin, caster, profile, target, damage, 1.05,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 1));
                                target.setFireTicks(90);
                            }
                        }
                        cancel();
                        return;
                    }
                    // Vòng cảnh báo đỏ rực trên mặt đất
                    spawnRing(world, impact, Math.max(1.8, radius * 0.65), 18, Particle.DUST,
                            new Particle.DustOptions(Color.fromRGB(255, 70, 30), 1.4f));

                    Location cur = impact.clone().add(Math.cos(yOffset * 0.5) * 0.7, yOffset, Math.sin(yOffset * 0.5) * 0.7);
                    spawnFx(world, cur, trailParticle, null, 16, 0.75, 0.75, 0.75, 0.04);
                    world.spawnParticle(Particle.LARGE_SMOKE, cur, 8, 0.55, 0.55, 0.55, 0.02, null, true);
                    yOffset -= 1.6;
                }
            }.runTaskTimer(plugin, idx * 6L, 2L);
        }
        return true;
    }

    /**
     * Đóng băng mặt nước tạm thời xung quanh cho Hie Hie no Mi.
     */
    public static void freezeNearbyWaterTemporary(OnePiecePlugin plugin, Location center, int radius) {
        Set<Block> changed = new HashSet<>();
        World world = center.getWorld();
        int cx = center.getBlockX();
        int cy = center.getBlockY();
        int cz = center.getBlockZ();

        for (int x = -radius; x <= radius; x++) {
            for (int z = -radius; z <= radius; z++) {
                if (x * x + z * z > radius * radius) continue;
                for (int y = -2; y <= 0; y++) {
                    Block b = world.getBlockAt(cx + x, cy + y, cz + z);
                    if (b.getType() == Material.WATER) {
                        b.setType(Material.FROSTED_ICE, false);
                        changed.add(b);
                    }
                }
            }
        }
        if (!changed.isEmpty()) {
            Bukkit.getScheduler().runTaskLater(plugin, () -> {
                for (Block b : changed) {
                    if (b.getType() == Material.FROSTED_ICE) {
                        b.setType(Material.WATER, false);
                    }
                }
            }, 20L * 8L);
        }
    }

    /**
     * Hoán đổi vị trí Shambles cho Ope Ope no Mi kèm tia nối không gian và vòng dịch chuyển đôi.
     */
    public static boolean shamblesSwap(OnePiecePlugin plugin, Player caster, PlayerProfile profile, double range) {
        Location eye = caster.getEyeLocation();
        Vector dir = eye.getDirection().normalize();
        World world = caster.getWorld();
        LivingEntity found = null;
        double closest = range + 1.0;

        for (Entity e : world.getNearbyEntities(eye, range, range, range)) {
            if (e instanceof LivingEntity living && !living.equals(caster)) {
                Vector toTarget = living.getEyeLocation().toVector().subtract(eye.toVector());
                double dist = toTarget.length();
                if (dist <= range && toTarget.normalize().dot(dir) > 0.90 && dist < closest) {
                    closest = dist;
                    found = living;
                }
            }
        }
        if (found == null) {
            caster.sendActionBar(Component.text("Không tìm thấy mục tiêu trong tầm nhìn Shambles!", NamedTextColor.RED));
            return false;
        }
        Location casterLoc = caster.getLocation().clone();
        Location targetLoc = found.getLocation().clone();
        Particle.DustOptions cyan = new Particle.DustOptions(Color.fromRGB(60, 210, 255), 1.4f);

        // Dải tia không gian nối liền 2 vị trí hoán đổi
        Vector link = targetLoc.toVector().subtract(casterLoc.toVector());
        double dist = link.length();
        if (dist > 0.2) {
            Vector unit = link.normalize();
            for (double d = 0.0; d <= dist; d += 0.5) {
                spawnFx(world, casterLoc.clone().add(0, 1.0, 0).add(unit.clone().multiply(d)), Particle.DUST, cyan, 2, 0.08, 0.08, 0.08, 0);
            }
        }

        caster.teleport(targetLoc);
        found.teleport(casterLoc);
        world.playSound(targetLoc, Sound.ENTITY_ENDERMAN_TELEPORT, 1.0f, 1.4f);
        world.playSound(casterLoc, Sound.BLOCK_BEACON_ACTIVATE, 0.8f, 1.6f);
        spawnRing(world, targetLoc, 1.8, 18, Particle.END_ROD, null);
        spawnRing(world, casterLoc, 1.8, 18, Particle.END_ROD, null);
        world.spawnParticle(Particle.END_ROD, targetLoc.clone().add(0, 1, 0), 18, 0.4, 0.6, 0.4, 0.05);
        world.spawnParticle(Particle.END_ROD, casterLoc.clone().add(0, 1, 0), 18, 0.4, 0.6, 0.4, 0.05);
        dealSkillDamage(plugin, caster, profile, found, 4.5, 0.15);
        return true;
    }

    /**
     * Bật / Tắt dạng Bán Thú Zoan kèm xoáy khí biến hình 3D dâng cao quanh cơ thể.
     */
    public static boolean toggleZoanForm(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                         String formName, Sound sound, Particle particle) {
        boolean next = !profile.isZoanHybridActive();
        profile.setZoanHybridActive(next);
        if (plugin.getVisualAuraManager() != null) {
            plugin.getVisualAuraManager().updatePlayerScale(caster, profile);
        }
        World world = caster.getWorld();
        world.playSound(caster.getLocation(), sound, 1.05f, next ? 1.05f : 0.7f);
        spawnRing(world, caster.getLocation(), 2.2, 20, particle, null);

        if (next) {
            new BukkitRunnable() {
                int step = 0;

                @Override
                public void run() {
                    if (!caster.isOnline() || step >= 8) {
                        cancel();
                        return;
                    }
                    Location base = caster.getLocation();
                    double y = step * 0.32;
                    double a = step * 0.9;
                    spawnFx(world, base.clone().add(Math.cos(a) * 1.15, y, Math.sin(a) * 1.15), particle, null, 3, 0.08, 0.08, 0.08, 0.02);
                    spawnFx(world, base.clone().add(-Math.cos(a) * 1.15, y, -Math.sin(a) * 1.15), particle, null, 3, 0.08, 0.08, 0.08, 0.02);
                    step++;
                }
            }.runTaskTimer(plugin, 0L, 1L);
        } else {
            world.spawnParticle(particle, caster.getLocation().add(0, 1, 0), 18, 0.5, 0.7, 0.5, 0.05);
        }

        caster.sendMessage(plugin.prefix().append(
                Component.text(next ? "Đã kích hoạt " + formName + "!" : "Đã trở về dạng người thường.",
                        next ? NamedTextColor.GREEN : NamedTextColor.GRAY)
        ));
        return true;
    }

    /**
     * Cấp bay thật tạm thời cho các Trái Ác Quỷ có năng lực phi hành (Moku, Gasu, Pika, Falcon, Ptera, Phoenix, Seiryu, Zushi, Gomu Gear 4/5).
     */
    public static boolean grantTemporaryFruitFlight(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                                    long durationMs, String label, Particle particle, Color dustColor,
                                                    Sound sound, PotionEffect... selfEffects) {
        profile.grantFruitFlight(durationMs);
        GameMode gm = caster.getGameMode();
        if (gm != GameMode.CREATIVE && gm != GameMode.SPECTATOR) {
            if (!caster.getAllowFlight()) {
                caster.setAllowFlight(true);
            }
            profile.setFruitFlightGranted(true);
            caster.setFlying(true);
        }
        Vector lift = caster.getLocation().getDirection().multiply(0.35);
        lift.setY(Math.max(0.55, lift.getY() + 0.45));
        caster.setVelocity(lift);

        if (selfEffects != null) {
            for (PotionEffect effect : selfEffects) {
                if (effect != null) {
                    caster.addPotionEffect(effect);
                }
            }
        }
        World world = caster.getWorld();
        Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.45f) : null;
        world.playSound(caster.getLocation(), sound, 1.05f, 1.15f);
        spawnRing(world, caster.getLocation(), 2.4, 22, particle, dust);
        spawnFx(world, caster.getLocation().add(0, 1.0, 0), particle, dust, 28, 0.7, 0.8, 0.7, 0.05);
        caster.sendActionBar(Component.text("✦ " + label + " (" + (durationMs / 1000L) + "s)", NamedTextColor.AQUA));
        return true;
    }

    /**
     * Kích hoạt Hình Thái / Thức Tỉnh đặc biệt kèm thay đổi kích thước 3D & sóng xung kích mở màn.
     */
    public static boolean activateFruitFormWithVisual(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                                      String formId, long durationMs, String displayLabel,
                                                      Particle particle, Color dustColor, Sound sound,
                                                      double burstRadius, double burstDamage,
                                                      PotionEffect... selfEffects) {
        profile.activateFruitForm(formId, durationMs);
        if (plugin.getVisualAuraManager() != null) {
            plugin.getVisualAuraManager().updatePlayerScale(caster, profile);
        }
        if (selfEffects != null) {
            for (PotionEffect effect : selfEffects) {
                if (effect != null) {
                    caster.addPotionEffect(effect);
                }
            }
        }
        World world = caster.getWorld();
        Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.6f) : null;
        world.playSound(caster.getLocation(), sound, 1.15f, 0.95f);
        spawnRing(world, caster.getLocation(), 2.8, 24, particle, dust);
        spawnFx(world, caster.getLocation().add(0, 1.1, 0), particle, dust, 38, 0.85, 1.0, 0.85, 0.06);
        if (burstRadius > 0 && burstDamage > 0) {
            areaWave(plugin, caster, profile, burstRadius, burstDamage, 1.0, particle, dustColor, sound, 0, true);
        }
        caster.sendActionBar(Component.text("★ " + displayLabel + " (" + (durationMs / 1000L) + "s)!", NamedTextColor.GOLD));
        return true;
    }

    /**
     * Ope Ope no Mi — Takt & Scan: Nhấc bổng toàn bộ kẻ địch trong bán kính rồi giáng mạnh xuống đất + tự hồi máu phẫu thuật.
     */
    public static boolean castTaktLift(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                       double radius, double slamDamage, double selfHeal) {
        Location center = caster.getLocation().clone();
        World world = caster.getWorld();
        Particle.DustOptions cyan = new Particle.DustOptions(Color.fromRGB(65, 225, 255), 1.55f);
        world.playSound(center, Sound.BLOCK_AMETHYST_BLOCK_CHIME, 1.1f, 1.25f);
        spawnRing(world, center, radius * 0.75, 28, Particle.DUST, cyan);

        AttributeInstance maxHp = caster.getAttribute(Attribute.MAX_HEALTH);
        double cap = maxHp != null ? maxHp.getValue() : 20.0;
        caster.setHealth(Math.min(cap, caster.getHealth() + selfHeal));
        world.spawnParticle(Particle.HEART, caster.getLocation().add(0, 1.8, 0), 8, 0.5, 0.3, 0.5, 0.02);

        Set<LivingEntity> lifted = new HashSet<>();
        for (Entity e : world.getNearbyEntities(center, radius, radius * 0.8, radius)) {
            if (e instanceof LivingEntity target && !target.equals(caster) && !target.isDead()) {
                lifted.add(target);
                target.setVelocity(new Vector(0, 1.05, 0));
                target.addPotionEffect(new PotionEffect(PotionEffectType.LEVITATION, 16, 1));
                spawnRing(world, target.getLocation(), 1.6, 14, Particle.DUST, cyan);
            }
        }
        if (!lifted.isEmpty()) {
            Bukkit.getScheduler().runTaskLater(plugin, () -> {
                for (LivingEntity target : lifted) {
                    if (!target.isValid() || target.isDead()) continue;
                    target.removePotionEffect(PotionEffectType.LEVITATION);
                    target.setVelocity(new Vector(0, -1.35, 0));
                    dealSkillDamage(plugin, caster, profile, target, slamDamage, 0.2,
                            new PotionEffect(PotionEffectType.SLOWNESS, 60, 2));
                    world.spawnParticle(Particle.EXPLOSION, target.getLocation(), 1, 0.2, 0.2, 0.2, 0);
                    world.playSound(target.getLocation(), Sound.ENTITY_GENERIC_EXPLODE, 0.75f, 1.1f);
                }
            }, 18L);
        }
        caster.sendActionBar(Component.text("✚ TAKT & SCAN: Phẫu thuật hồi +" + (int) selfHeal + " HP & Đập Trọng Không!", NamedTextColor.AQUA));
        return true;
    }

    /**
     * Nikyu Nikyu no Mi — Bong Bóng Đau Đớn (Pain Repel): Hồi máu + giải hiệu ứng xấu rồi phóng bong bóng đau đớn nổ vào địch.
     */
    public static boolean castPainBubble(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                         double healAmount, double damage) {
        AttributeInstance maxHp = caster.getAttribute(Attribute.MAX_HEALTH);
        double cap = maxHp != null ? maxHp.getValue() : 20.0;
        caster.setHealth(Math.min(cap, caster.getHealth() + healAmount));
        caster.removePotionEffect(PotionEffectType.POISON);
        caster.removePotionEffect(PotionEffectType.WITHER);
        caster.removePotionEffect(PotionEffectType.SLOWNESS);
        caster.removePotionEffect(PotionEffectType.WEAKNESS);
        caster.removePotionEffect(PotionEffectType.BLINDNESS);
        caster.setFireTicks(0);

        World world = caster.getWorld();
        world.spawnParticle(Particle.HEART, caster.getLocation().add(0, 1.7, 0), 10, 0.5, 0.4, 0.5, 0.02);
        caster.sendActionBar(Component.text("✦ PAIN REPEL: Đẩy thương tích (+" + (int) healAmount + " HP) & Giải độc!", NamedTextColor.LIGHT_PURPLE));
        return fireBeam(plugin, caster, profile, 20, 2.0, damage, 1.25,
                Particle.DUST, Color.fromRGB(255, 85, 130), Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                new PotionEffect(PotionEffectType.WITHER, 80, 1),
                new PotionEffect(PotionEffectType.SLOWNESS, 60, 2));
    }
}
