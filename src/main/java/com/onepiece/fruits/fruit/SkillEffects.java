package com.onepiece.fruits.fruit;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.Color;
import org.bukkit.FluidCollisionMode;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.World;
import org.bukkit.block.Block;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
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
        double mult = 1.0;
        if (profile.isArmamentActive()) {
            mult *= plugin.getConfig().getDouble("haki.armament.damage-multiplier", 1.35);
            mult += (profile.getArmamentLevel() - 1) * 0.05;
        }
        return baseDamage * mult;
    }

    public static void dealSkillDamage(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                       LivingEntity target, double baseDamage, double knockback,
                                       PotionEffect... effects) {
        if (target == null || target.equals(caster) || target.isDead()) return;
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

    /**
     * Phóng tia năng lượng / nắm đấm tầm xa theo hướng nhìn.
     */
    public static boolean fireBeam(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                   double range, double hitRadius, double baseDamage, double knockback,
                                   Particle particle, Color dustColor, Sound sound, int fireTicks,
                                   boolean lightningStrike, PotionEffect... effects) {
        Location start = caster.getEyeLocation();
        Vector direction = start.getDirection().normalize();
        World world = caster.getWorld();
        world.playSound(start, sound, 1.0f, 1.0f);

        Set<UUID> hitTargets = new HashSet<>();
        Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.4f) : null;

        for (double d = 1.0; d <= range; d += 0.6) {
            Location point = start.clone().add(direction.clone().multiply(d));
            if (point.getBlock().getType().isSolid()) {
                world.spawnParticle(Particle.EXPLOSION, point, 1, 0, 0, 0, 0);
                if (lightningStrike) {
                    world.strikeLightningEffect(point);
                }
                break;
            }
            if (particle == Particle.DUST && dust != null) {
                world.spawnParticle(Particle.DUST, point, 4, 0.15, 0.15, 0.15, 0, dust);
            } else {
                world.spawnParticle(particle, point, 3, 0.15, 0.15, 0.15, 0.02);
            }

            for (Entity entity : world.getNearbyEntities(point, hitRadius, hitRadius, hitRadius)) {
                if (entity instanceof LivingEntity target && !target.equals(caster) && hitTargets.add(target.getUniqueId())) {
                    dealSkillDamage(plugin, caster, profile, target, baseDamage, knockback, effects);
                    if (fireTicks > 0) {
                        target.setFireTicks(Math.max(target.getFireTicks(), fireTicks));
                    }
                    if (lightningStrike) {
                        world.strikeLightningEffect(target.getLocation());
                    }
                }
            }
        }
        return true;
    }

    /**
     * Tung đòn liên hoàn nhiều đợt (Gatling, Yasakani, Yuki Rabi, Mochi Barrage, Kaifu...).
     */
    public static boolean fireBarrage(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                      int waves, int periodTicks, double range, double damagePerWave,
                                      Particle particle, Color dustColor, Sound sound, PotionEffect... effects) {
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
                Vector jitter = new Vector(
                        (Math.random() - 0.5) * 0.22,
                        (Math.random() - 0.5) * 0.18,
                        (Math.random() - 0.5) * 0.22
                );
                Vector dir = baseDir.add(jitter).normalize();
                World world = caster.getWorld();
                world.playSound(eye, sound, 0.7f, 1.15f + (float) (Math.random() * 0.25));
                Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.2f) : null;

                Set<UUID> hitThisWave = new HashSet<>();
                for (double d = 1.2; d <= range; d += 0.9) {
                    Location pt = eye.clone().add(dir.clone().multiply(d));
                    if (pt.getBlock().getType().isSolid()) break;
                    if (particle == Particle.DUST && dust != null) {
                        world.spawnParticle(Particle.DUST, pt, 2, 0.1, 0.1, 0.1, 0, dust);
                    } else {
                        world.spawnParticle(particle, pt, 2, 0.12, 0.12, 0.12, 0.02);
                    }
                    for (Entity e : world.getNearbyEntities(pt, 1.35, 1.35, 1.35)) {
                        if (e instanceof LivingEntity target && !target.equals(caster) && hitThisWave.add(target.getUniqueId())) {
                            target.setNoDamageTicks(0);
                            dealSkillDamage(plugin, caster, profile, target, damagePerWave, 0.28, effects);
                        }
                    }
                }
                count++;
            }
        }.runTaskTimer(plugin, 0L, periodTicks);
        return true;
    }

    /**
     * Sóng xung kích / Cột nguyên tố diện rộng quanh bản thân.
     */
    public static boolean areaWave(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                   double radius, double baseDamage, double knockback,
                                   Particle particle, Color dustColor, Sound sound, int fireTicks,
                                   boolean upwardPillar, PotionEffect... effects) {
        Location center = caster.getLocation();
        World world = caster.getWorld();
        world.playSound(center, sound, 1.1f, 0.95f);
        Particle.DustOptions dust = dustColor != null ? new Particle.DustOptions(dustColor, 1.5f) : null;

        int points = (int) (radius * 8);
        for (int i = 0; i < points; i++) {
            double angle = (2 * Math.PI * i) / points;
            double x = Math.cos(angle) * radius * 0.85;
            double z = Math.sin(angle) * radius * 0.85;
            int maxH = upwardPillar ? 5 : 1;
            for (int y = 0; y < maxH; y++) {
                Location pt = center.clone().add(x, 0.3 + y * 0.9, z);
                if (particle == Particle.DUST && dust != null) {
                    world.spawnParticle(Particle.DUST, pt, 2, 0.15, 0.15, 0.15, 0, dust);
                } else {
                    world.spawnParticle(particle, pt, 2, 0.2, 0.2, 0.2, 0.03);
                }
            }
        }

        for (Entity entity : world.getNearbyEntities(center, radius, radius * 0.8, radius)) {
            if (entity instanceof LivingEntity target && !target.equals(caster)) {
                dealSkillDamage(plugin, caster, profile, target, baseDamage, knockback, effects);
                if (fireTicks > 0) {
                    target.setFireTicks(Math.max(target.getFireTicks(), fireTicks));
                }
                if (upwardPillar) {
                    Vector v = target.getVelocity();
                    v.setY(Math.max(v.getY(), 0.72));
                    target.setVelocity(v);
                }
            }
        }
        return true;
    }

    /**
     * Lao lướt / Dịch chuyển an toàn kèm sát thương tại đường lướt.
     */
    public static boolean dashOrBlink(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                      double distance, boolean teleportInstant, double damage,
                                      Particle particle, Sound sound, PotionEffect... effects) {
        Location origin = caster.getLocation();
        World world = caster.getWorld();
        Vector dir = origin.getDirection().normalize();
        world.playSound(origin, sound, 1.0f, 1.15f);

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
            for (double d = 0.5; d < origin.distance(dest); d += 0.8) {
                world.spawnParticle(particle, origin.clone().add(0, 1, 0).add(dir.clone().multiply(d)), 3, 0.2, 0.2, 0.2, 0.01);
            }
            caster.teleport(dest);
            world.spawnParticle(particle, dest.clone().add(0, 1, 0), 18, 0.5, 0.6, 0.5, 0.04);
            if (damage > 0) {
                for (Entity e : world.getNearbyEntities(dest, 3.2, 2.5, 3.2)) {
                    if (e instanceof LivingEntity target && !target.equals(caster)) {
                        dealSkillDamage(plugin, caster, profile, target, damage, 0.6, effects);
                    }
                }
            }
        } else {
            Vector vel = dir.clone().multiply(Math.min(2.3, distance * 0.2));
            vel.setY(Math.max(0.32, vel.getY() + 0.18));
            caster.setVelocity(vel);
            world.spawnParticle(particle, origin.clone().add(0, 1, 0), 20, 0.4, 0.4, 0.4, 0.05);
            if (damage > 0) {
                Bukkit.getScheduler().runTaskLater(plugin, () -> {
                    if (!caster.isOnline() || caster.isDead()) return;
                    Location now = caster.getLocation();
                    world.spawnParticle(Particle.SWEEP_ATTACK, now.clone().add(0, 1, 0), 5, 1.0, 0.4, 1.0, 0);
                    world.playSound(now, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 1.0f, 0.9f);
                    for (Entity e : world.getNearbyEntities(now, 3.6, 2.5, 3.6)) {
                        if (e instanceof LivingEntity target && !target.equals(caster)) {
                            dealSkillDamage(plugin, caster, profile, target, damage, 0.75, effects);
                        }
                    }
                }, 7L);
            }
        }
        return true;
    }

    /**
     * Gọi thiên thạch / mưa dung nham giáng xuống vị trí ngắm (không phá địa hình server).
     */
    public static boolean summonMeteor(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                       int count, double damage, double radius, Particle trailParticle) {
        Block targetBlock = caster.getTargetBlockExact(28, FluidCollisionMode.NEVER);
        Location impactBase = targetBlock != null
                ? targetBlock.getLocation().add(0.5, 1.0, 0.5)
                : caster.getEyeLocation().add(caster.getEyeLocation().getDirection().multiply(14));
        World world = caster.getWorld();
        world.playSound(caster.getLocation(), Sound.ENTITY_ENDER_DRAGON_GROWL, 0.8f, 0.7f);

        for (int m = 0; m < count; m++) {
            final int idx = m;
            Location impact = impactBase.clone().add(
                    count > 1 ? (Math.random() - 0.5) * 6.0 : 0,
                    0,
                    count > 1 ? (Math.random() - 0.5) * 6.0 : 0
            );
            Location start = impact.clone().add(0, 16, 0);

            new BukkitRunnable() {
                double yOffset = 16.0;

                @Override
                public void run() {
                    if (yOffset <= 0.5) {
                        world.spawnParticle(Particle.EXPLOSION_EMITTER, impact, 2, 0.6, 0.6, 0.6, 0);
                        world.spawnParticle(trailParticle, impact, 35, 1.6, 1.2, 1.6, 0.08);
                        world.playSound(impact, Sound.ENTITY_GENERIC_EXPLODE, 1.2f, 0.75f);
                        for (Entity e : world.getNearbyEntities(impact, radius, radius, radius)) {
                            if (e instanceof LivingEntity target && !target.equals(caster)) {
                                dealSkillDamage(plugin, caster, profile, target, damage, 0.95,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 1));
                                target.setFireTicks(80);
                            }
                        }
                        cancel();
                        return;
                    }
                    Location cur = impact.clone().add(0, yOffset, 0);
                    world.spawnParticle(trailParticle, cur, 14, 0.7, 0.7, 0.7, 0.03);
                    world.spawnParticle(Particle.LARGE_SMOKE, cur, 6, 0.5, 0.5, 0.5, 0.02);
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
     * Hoán đổi vị trí Shambles cho Ope Ope no Mi.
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
        caster.teleport(targetLoc);
        found.teleport(casterLoc);
        world.playSound(targetLoc, Sound.ENTITY_ENDERMAN_TELEPORT, 1.0f, 1.4f);
        world.spawnParticle(Particle.END_ROD, targetLoc.clone().add(0, 1, 0), 15, 0.4, 0.6, 0.4, 0.04);
        world.spawnParticle(Particle.END_ROD, casterLoc.clone().add(0, 1, 0), 15, 0.4, 0.6, 0.4, 0.04);
        dealSkillDamage(plugin, caster, profile, found, 4.0, 0.15);
        return true;
    }

    /**
     * Bật / Tắt dạng Bán Thú Zoan.
     */
    public static boolean toggleZoanForm(OnePiecePlugin plugin, Player caster, PlayerProfile profile,
                                         String formName, Sound sound, Particle particle) {
        boolean next = !profile.isZoanHybridActive();
        profile.setZoanHybridActive(next);
        caster.getWorld().playSound(caster.getLocation(), sound, 1.0f, next ? 1.0f : 0.7f);
        caster.getWorld().spawnParticle(particle, caster.getLocation().add(0, 1, 0), 25, 0.5, 0.8, 0.5, 0.06);
        caster.sendMessage(plugin.prefix().append(
                Component.text(next ? "Đã kích hoạt " + formName + "!" : "Đã trở về dạng người thường.",
                        next ? NamedTextColor.GREEN : NamedTextColor.GRAY)
        ));
        return true;
    }
}
