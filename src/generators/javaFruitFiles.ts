import { ProjectFile } from './javaCoreFiles';

export function generateFruitFiles(): ProjectFile[] {
  return [
    {
      path: 'src/main/java/com/onepiece/fruits/fruit/Skill.java',
      language: 'java',
      category: 'java',
      description: 'Interface OOP chuẩn cho từng chiêu thức Trái Ác Quỷ.',
      content: `package com.onepiece.fruits.fruit;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Material;
import org.bukkit.entity.Player;

public interface Skill {

    String getId();

    String getDisplayName();

    String getDescription();

    double getCooldownSeconds();

    double getStaminaCost();

    Material getIconMaterial();

    /**
     * Thực thi chiêu thức. Trả về true nếu tung chiêu thành công (trừ stamina & kích hoạt cooldown).
     */
    boolean execute(OnePiecePlugin plugin, Player player, PlayerProfile profile);
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/fruit/DevilFruit.java',
      language: 'java',
      category: 'java',
      description: 'Lớp trừu tượng DevilFruit làm nền tảng mở rộng dễ dàng cho mọi Trái Ác Quỷ mới.',
      content: `package com.onepiece.fruits.fruit;

import com.onepiece.fruits.model.FruitType;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.entity.Player;

import java.util.Collections;
import java.util.List;

public abstract class DevilFruit {

    private final String id;
    private final String japaneseName;
    private final String vietnameseName;
    private final String canonOwner;
    private final FruitType type;
    private final Material iconMaterial;
    private final String passiveSummary;
    private final List<Skill> skills;

    protected DevilFruit(String id, String japaneseName, String vietnameseName, String canonOwner,
                         FruitType type, Material iconMaterial, String passiveSummary, List<Skill> skills) {
        this.id = id;
        this.japaneseName = japaneseName;
        this.vietnameseName = vietnameseName;
        this.canonOwner = canonOwner;
        this.type = type;
        this.iconMaterial = iconMaterial;
        this.passiveSummary = passiveSummary;
        this.skills = Collections.unmodifiableList(skills);
    }

    public String getId() {
        return id;
    }

    public String getJapaneseName() {
        return japaneseName;
    }

    public String getVietnameseName() {
        return vietnameseName;
    }

    public String getCanonOwner() {
        return canonOwner;
    }

    public FruitType getType() {
        return type;
    }

    public Material getIconMaterial() {
        return iconMaterial;
    }

    public String getPassiveSummary() {
        return passiveSummary;
    }

    public List<Skill> getSkills() {
        return skills;
    }

    public Skill getSkillById(String skillId) {
        for (Skill skill : skills) {
            if (skill.getId().equalsIgnoreCase(skillId)) {
                return skill;
            }
        }
        return null;
    }

    /**
     * Hệ Logia miễn nhiễm sát thương vật lý nếu kẻ địch không bật Haki Vũ Trang (trừ Yami Yami dị biệt).
     */
    public boolean isLogiaIntangible() {
        return type == FruitType.LOGIA && !"yami_yami".equals(id);
    }

    public Particle getLogiaParticle() {
        return Particle.CLOUD;
    }

    public boolean takesExtraDamageAsYami() {
        return "yami_yami".equals(id);
    }

    public boolean isImmuneToPoison() {
        return "doku_doku".equals(id) || "gasu_gasu".equals(id);
    }

    public boolean isImmuneToExplosion() {
        return "bomu_bomu".equals(id);
    }

    public boolean isImmuneToLightning() {
        return "gomu_gomu".equals(id) || "goro_goro".equals(id);
    }

    public boolean isImmuneToFire() {
        return "mera_mera".equals(id) || "magu_magu".equals(id) || "tori_phoenix".equals(id);
    }

    /**
     * Gọi định kỳ mỗi 10 tick khi người dùng Zoan đang bật Dạng Bán Thú / Thú.
     */
    public void onZoanHybridTick(Player player, PlayerProfile profile) {
        // Override ở lớp con Zoan
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/fruit/SkillEffects.java',
      language: 'java',
      category: 'java',
      description: 'Bộ động cơ chiến đấu chuẩn hóa (Tia năng lượng, Đấm liên hoàn, Sóng AOE, Cột nguyên tố, Dịch chuyển, Thiên thạch, ROOM, Hố Đen, Biến hình Zoan).',
      content: `package com.onepiece.fruits.fruit;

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
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
      language: 'java',
      category: 'java',
      description: 'Triển khai đầy đủ 10 Trái Ác Quỷ hệ Logia (Mera, Goro, Hie, Pika, Magu, Moku, Suna, Yami, Gasu, Yuki).',
      content: `package com.onepiece.fruits.fruit;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.FruitType;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Color;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.entity.Player;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;

import java.util.List;

public final class LogiaFruits {

    private LogiaFruits() {
    }

    public static List<DevilFruit> createAll() {
        return List.of(
                createMeraMera(),
                createGoroGoro(),
                createHieHie(),
                createPikaPika(),
                createMaguMagu(),
                createMokuMoku(),
                createSunaSuna(),
                createYamiYami(),
                createGasuGasu(),
                createYukiYuki()
        );
    }

    private static DevilFruit createMeraMera() {
        return new SimpleLogia("mera_mera", "Mera Mera no Mi", "Trái Lửa", "Portgas D. Ace → Sabo",
                Material.BLAZE_POWDER, Particle.FLAME,
                "Miễn nhiễm sát thương vật lý nếu đối thủ không dùng Haki Vũ Trang + Kháng lửa.",
                List.of(
                        new SimpleSkill("mera_hiken", "Hỏa Quyền (Hiken)", "Phóng nắm đấm lửa tầm xa 18 block.", 6, 22, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.5, 9.0, 0.85,
                                        Particle.FLAME, null, Sound.ENTITY_BLAZE_SHOOT, 100, false)),
                        new SimpleSkill("mera_pillar", "Cột Lửa (Fire Pillar)", "Tạo cột lửa xoáy hất tung kẻ địch xung quanh.", 12, 35, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 5.5, 11.0, 0.9,
                                        Particle.FLAME, null, Sound.ENTITY_GENERIC_EXPLODE, 120, true)),
                        new SimpleSkill("mera_entei", "Hỏa Đế (Entei)", "Phóng cầu mặt trời phát nổ diện rộng.", 20, 50, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> SkillEffects.summonMeteor(plugin, p, prof, 1, 14.0, 6.5, Particle.FLAME))
                ));
    }

    private static DevilFruit createGoroGoro() {
        return new SimpleLogia("goro_goro", "Goro Goro no Mi", "Trái Sấm Sét", "Enel",
                Material.LIGHTNING_ROD, Particle.ELECTRIC_SPARK,
                "Miễn nhiễm vật lý Logia + Miễn nhiễm sát thương sét đánh.",
                List.of(
                        new SimpleSkill("goro_elthor", "Sét Đánh (El Thor)", "Giáng cột thiên lôi từ trên trời.", 9, 28, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 22, 2.0, 11.0, 0.6,
                                        Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 40, true,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2))),
                        new SimpleSkill("goro_vari", "Lôi Long (Vari)", "Bắn tia điện 200 triệu vôn xuyên mục tiêu.", 6, 22, Material.AMETHYST_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 20, 1.4, 9.5, 0.55,
                                        Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0, false,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("goro_flash", "Dịch Chuyển Sấm Sét", "Hóa tia sét dịch chuyển tức thời 12 block.", 10, 25, Material.FEATHER,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 12, true, 4.0,
                                        Particle.ELECTRIC_SPARK, Sound.ENTITY_LIGHTNING_BOLT_THUNDER))
                ));
    }

    private static DevilFruit createHieHie() {
        return new SimpleLogia("hie_hie", "Hie Hie no Mi", "Trái Băng", "Kuzan (Aokiji)",
                Material.BLUE_ICE, Particle.SNOWFLAKE,
                "Miễn nhiễm vật lý Logia + Khả năng đóng băng mặt nước tạm thời.",
                List.of(
                        new SimpleSkill("hie_partisan", "Lao Băng (Partisan)", "Phóng giáo băng làm chậm cực mạnh.", 5, 20, Material.PRISMARINE_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 19, 1.4, 8.5, 0.45,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 2))),
                        new SimpleSkill("hie_iceage", "Thời Đại Băng Hà (Ice Age)", "Đóng băng diện rộng 8 block & mặt nước.", 15, 40, Material.PACKED_ICE,
                                (plugin, p, prof) -> {
                                    SkillEffects.freezeNearbyWaterTemporary(plugin, p.getLocation(), 7);
                                    return SkillEffects.areaWave(plugin, p, prof, 8.0, 10.5, 0.35,
                                            Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK, 0, false,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 90, 4),
                                            new PotionEffect(PotionEffectType.WEAKNESS, 90, 1));
                                }),
                        new SimpleSkill("hie_iceball", "Cầu Băng (Ice Ball)", "Phong ấn mục tiêu tầm xa bằng băng giá.", 10, 24, Material.SNOWBALL,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.8, 7.5, 0.2,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_SNOW_BREAK, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 4),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 50, 0)))
                ));
    }

    private static DevilFruit createPikaPika() {
        return new SimpleLogia("pika_pika", "Pika Pika no Mi", "Trái Ánh Sáng", "Borsalino (Kizaru)",
                Material.GLOWSTONE_DUST, Particle.END_ROD,
                "Miễn nhiễm vật lý Logia + Tấn công tốc độ ánh sáng.",
                List.of(
                        new SimpleSkill("pika_yasakani", "Mưa Laser (Yasakani)", "Xả 6 tia laser ánh sáng liên tiếp.", 8, 26, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 22, 3.5,
                                        Particle.END_ROD, null, Sound.ENTITY_BLAZE_SHOOT)),
                        new SimpleSkill("pika_mirror", "Bước Ánh Sáng (Yata Mirror)", "Dịch chuyển tốc độ ánh sáng 16 block.", 9, 24, Material.SPECTRAL_ARROW,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 16, true, 7.0,
                                        Particle.END_ROD, Sound.ENTITY_ENDERMAN_TELEPORT,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 40, 0))),
                        new SimpleSkill("pika_sword", "Kiếm Ánh Sáng", "Vung chém quang tử sắc bén tầm trung.", 7, 22, Material.GOLDEN_SWORD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 10, 2.0, 10.5, 0.7,
                                        Particle.DUST, Color.fromRGB(255, 235, 90), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false))
                ));
    }

    private static DevilFruit createMaguMagu() {
        return new SimpleLogia("magu_magu", "Magu Magu no Mi", "Trái Dung Nham", "Sakazuki (Akainu)",
                Material.MAGMA_BLOCK, Particle.LAVA,
                "Miễn nhiễm vật lý Logia + Kháng lửa và dung nham cực đại.",
                List.of(
                        new SimpleSkill("magu_daifunka", "Đại Phun Trào (Dai Funka)", "Tung nắm đấm dung nham nóng chảy.", 7, 26, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 16, 1.7, 11.5, 0.9,
                                        Particle.LAVA, null, Sound.ENTITY_GENERIC_EXPLODE, 140, false)),
                        new SimpleSkill("magu_ryusei", "Mưa Thiên Thạch Dung Nham", "Gọi 4 thiên thạch dung nham giáng xuống.", 16, 42, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.summonMeteor(plugin, p, prof, 4, 8.5, 4.5, Particle.LAVA))
                ));
    }

    private static DevilFruit createMokuMoku() {
        return new SimpleLogia("moku_moku", "Moku Moku no Mi", "Trái Khói", "Smoker",
                Material.GRAY_DYE, Particle.LARGE_SMOKE,
                "Miễn nhiễm vật lý Logia + Làm mờ tầm nhìn đối thủ.",
                List.of(
                        new SimpleSkill("moku_whiteblow", "Đấm Khói (White Blow)", "Phóng nắm đấm khói đẩy lùi mạnh.", 5, 18, Material.FEATHER,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 17, 1.6, 8.0, 1.0,
                                        Particle.LARGE_SMOKE, null, Sound.ENTITY_PHANTOM_FLAP, 0, false,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 40, 0))),
                        new SimpleSkill("moku_whiteout", "Bão Khói (White Out)", "Hút và trói kẻ địch trong làn khói đặc.", 12, 30, Material.CAMPFIRE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 7.0, 9.0, -0.75,
                                        Particle.LARGE_SMOKE, null, Sound.ENTITY_PHANTOM_FLAP, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 3),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 60, 0)))
                ));
    }

    private static DevilFruit createSunaSuna() {
        return new SimpleLogia("suna_suna", "Suna Suna no Mi", "Trái Cát", "Crocodile",
                Material.SAND, Particle.DUST,
                "Miễn nhiễm vật lý Logia + Khả năng hút sinh lực bằng cát khô.",
                List.of(
                        new SimpleSkill("suna_spada", "Kiếm Cát (Desert Spada)", "Chém dải lưỡi cát dài 18 block.", 6, 22, Material.SANDSTONE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.6, 9.5, 0.7,
                                        Particle.DUST, Color.fromRGB(218, 185, 120), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false)),
                        new SimpleSkill("suna_sables", "Bão Cát (Sables)", "Tạo lốc xoáy cát hất văng kẻ địch lên trời.", 12, 32, Material.DEAD_BUSH,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 7.0, 10.0, 0.8,
                                        Particle.DUST, Color.fromRGB(205, 170, 100), Sound.ENTITY_PHANTOM_FLAP, 0, true,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1))),
                        new SimpleSkill("suna_grounddeath", "Hút Độ Ẩm (Ground Death)", "Rút sinh lực đối thủ xung quanh (Wither).", 16, 36, Material.RED_SAND,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.REGENERATION, 60, 1));
                                    return SkillEffects.areaWave(plugin, p, prof, 7.5, 9.0, 0.25,
                                            Particle.DUST, Color.fromRGB(180, 140, 80), Sound.ENTITY_WITHER_SHOOT, 0, false,
                                            new PotionEffect(PotionEffectType.WITHER, 80, 1),
                                            new PotionEffect(PotionEffectType.SLOWNESS, 80, 1));
                                })
                ));
    }

    private static DevilFruit createYamiYami() {
        return new SimpleLogia("yami_yami", "Yami Yami no Mi", "Trái Bóng Tối", "Marshall D. Teach (Râu Đen)",
                Material.OBSIDIAN, Particle.SQUID_INK,
                "Logia dị biệt: Nhận 1.35x sát thương nhưng mọi đòn đánh khóa Trái Ác Quỷ đối thủ trong 4 giây!",
                List.of(
                        new SimpleSkill("yami_blackhole", "Hố Đen (Black Hole)", "Hút mọi kẻ địch trong 9 block vào tâm và khóa chiêu 4 giây.", 12, 34, Material.CRYING_OBSIDIAN,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 9.0, 10.0, -1.1,
                                        Particle.SQUID_INK, null, Sound.ENTITY_WITHER_SHOOT, 0, false,
                                        new PotionEffect(PotionEffectType.DARKNESS, 80, 0),
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 2))),
                        new SimpleSkill("yami_liberation", "Giải Phóng (Liberation)", "Phóng bùng nổ bóng tối đẩy văng và khóa chiêu.", 14, 38, Material.ENDER_EYE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 2.1, 12.5, 1.25,
                                        Particle.SQUID_INK, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 60, 0)))
                ));
    }

    private static DevilFruit createGasuGasu() {
        return new SimpleLogia("gasu_gasu", "Gasu Gasu no Mi", "Trái Khí Gas", "Caesar Clown",
                Material.DRAGON_BREATH, Particle.DRAGON_BREATH,
                "Miễn nhiễm vật lý Logia + Miễn nhiễm hoàn toàn với Độc tố.",
                List.of(
                        new SimpleSkill("gasu_gastille", "Tia Khí Cháy (Gastille)", "Bắn tia khí độc cháy nổ tầm xa.", 7, 24, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.5, 9.5, 0.5,
                                        Particle.DRAGON_BREATH, null, Sound.ENTITY_BLAZE_SHOOT, 60, false,
                                        new PotionEffect(PotionEffectType.POISON, 80, 1))),
                        new SimpleSkill("gasu_karakuni", "Rút Cạn Oxy (Karakuni)", "Rút sạch không khí làm kẻ địch ngạt thở trong 8 block.", 15, 38, Material.GLASS_BOTTLE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 8.0, 10.5, 0.2,
                                        Particle.DRAGON_BREATH, null, Sound.ENTITY_WITHER_SHOOT, 0, false,
                                        new PotionEffect(PotionEffectType.WITHER, 80, 1),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 100, 1),
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 2)))
                ));
    }

    private static DevilFruit createYukiYuki() {
        return new SimpleLogia("yuki_yuki", "Yuki Yuki no Mi", "Trái Tuyết", "Monet",
                Material.SNOW_BLOCK, Particle.WHITE_ASH,
                "Miễn nhiễm vật lý Logia + Bão tuyết hạ thân nhiệt đối thủ.",
                List.of(
                        new SimpleSkill("yuki_rabi", "Thỏ Tuyết (Yuki Rabi)", "Xả liên hoàn 5 đợt cầu tuyết nén.", 6, 20, Material.SNOWBALL,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 3, 18, 3.2,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_SNOW_BREAK,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 1))),
                        new SimpleSkill("yuki_kamakura", "Bão Tuyết (Kamakura)", "Tạo bão tuyết mù mịt bán kính 8 block.", 13, 32, Material.POWDER_SNOW_BUCKET,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 8.0, 9.5, 0.35,
                                        Particle.WHITE_ASH, null, Sound.BLOCK_SNOW_BREAK, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 90, 3),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 60, 0)))
                ));
    }

    @FunctionalInterface
    public interface SkillAction {
        boolean run(OnePiecePlugin plugin, Player player, PlayerProfile profile);
    }

    public static final class SimpleSkill implements Skill {
        private final String id;
        private final String displayName;
        private final String description;
        private final double cooldown;
        private final double staminaCost;
        private final Material icon;
        private final SkillAction action;

        public SimpleSkill(String id, String displayName, String description, double cooldown,
                           double staminaCost, Material icon, SkillAction action) {
            this.id = id;
            this.displayName = displayName;
            this.description = description;
            this.cooldown = cooldown;
            this.staminaCost = staminaCost;
            this.icon = icon;
            this.action = action;
        }

        @Override public String getId() { return id; }
        @Override public String getDisplayName() { return displayName; }
        @Override public String getDescription() { return description; }
        @Override public double getCooldownSeconds() { return cooldown; }
        @Override public double getStaminaCost() { return staminaCost; }
        @Override public Material getIconMaterial() { return icon; }
        @Override public boolean execute(OnePiecePlugin plugin, Player player, PlayerProfile profile) {
            return action.run(plugin, player, profile);
        }
    }

    private static final class SimpleLogia extends DevilFruit {
        private final Particle logiaParticle;

        SimpleLogia(String id, String jp, String vi, String owner, Material icon,
                    Particle logiaParticle, String passive, List<Skill> skills) {
            super(id, jp, vi, owner, FruitType.LOGIA, icon, passive, skills);
            this.logiaParticle = logiaParticle;
        }

        @Override
        public Particle getLogiaParticle() {
            return logiaParticle;
        }
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
      language: 'java',
      category: 'java',
      description: 'Triển khai đầy đủ 10 Trái Ác Quỷ hệ Zoan (4 Thường, 2 Cổ Đại, 4 Thần Thoại) kèm chế độ biến hình Bán Thú/Thú.',
      content: `package com.onepiece.fruits.fruit;

import com.onepiece.fruits.fruit.LogiaFruits.SimpleSkill;
import com.onepiece.fruits.model.FruitType;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Color;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.entity.Entity;
import org.bukkit.entity.Player;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;

import java.util.List;
import java.util.function.Consumer;

public final class ZoanFruits {

    private ZoanFruits() {
    }

    public static List<DevilFruit> createAll() {
        return List.of(
                // 4 Zoan Thường
                createNekoLeopard(),
                createToriFalcon(),
                createInuWolf(),
                createUshiGiraffe(),
                // 2 Zoan Cổ Đại
                createRyuPteranodon(),
                createZouMammoth(),
                // 4 Zoan Thần Thoại
                createToriPhoenix(),
                createUoSeiryu(),
                createHitoDaibutsu(),
                createInuOkuchi()
        );
    }

    private static DevilFruit createNekoLeopard() {
        return new SimpleZoan("neko_leopard", "Neko Neko no Mi, Model: Leopard", "Trái Mèo – Báo Đốm", "Rob Lucci",
                FruitType.ZOAN_NORMAL, Material.OCELOT_SPAWN_EGG,
                "Dạng Bán Báo tăng Tốc độ II, Sức mạnh II, Nhảy cao II kèm hạt hiệu ứng.",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 1, true, false));
                    p.getWorld().spawnParticle(Particle.CRIT, p.getLocation().add(0, 1, 0), 4, 0.35, 0.4, 0.35, 0.02);
                },
                List.of(
                        new SimpleSkill("neko_hybrid", "Dạng Bán Báo (Hybrid)", "Bật/tắt biến hình Báo Đốm tăng tốc độ, sức mạnh & nhảy cao.", 2, 10, Material.RABBIT_FOOT,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Bán Báo", Sound.ENTITY_CAT_HISS, Particle.CRIT)),
                        new SimpleSkill("neko_pounce", "Vồ Cào Sát Thủ", "Lao vọt tới trước và cào diện rộng gây sát thương cao.", 6, 22, Material.IRON_SWORD,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 9, false, 10.0,
                                        Particle.SWEEP_ATTACK, Sound.ENTITY_CAT_HISS,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 40, 1))),
                        new SimpleSkill("neko_rokuogan", "Lục Vương Súng (Rokuogan)", "Tung sóng xung kích nội công cực mạnh cự ly gần.", 15, 40, Material.NETHER_STAR,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 9, 2.2, 13.5, 1.35,
                                        Particle.SONIC_BOOM, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1)))
                ));
    }

    private static DevilFruit createToriFalcon() {
        return new SimpleZoan("tori_falcon", "Tori Tori no Mi, Model: Falcon", "Trái Chim – Chim Ưng", "Pell",
                FruitType.ZOAN_NORMAL, Material.FEATHER,
                "Dạng Chim Ưng giúp nhảy cực cao, tốc độ nhanh và giảm tốc rơi tự do.",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 2, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 30, 0, true, false));
                    p.getWorld().spawnParticle(Particle.CLOUD, p.getLocation().add(0, 0.5, 0), 3, 0.4, 0.2, 0.4, 0.01);
                },
                List.of(
                        new SimpleSkill("falcon_hybrid", "Dạng Chim Ưng", "Bật/tắt dạng Chim Ưng bay lượn linh hoạt.", 2, 10, Material.FEATHER,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Chim Ưng", Sound.ENTITY_PHANTOM_FLAP, Particle.CLOUD)),
                        new SimpleSkill("falcon_dive", "Không Kích Chim Ưng", "Lao vút cực nhanh theo hướng nhìn chém diện rộng.", 7, 24, Material.PHANTOM_MEMBRANE,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 12, false, 9.5,
                                        Particle.CLOUD, Sound.ENTITY_PHANTOM_FLAP))
                ));
    }

    private static DevilFruit createInuWolf() {
        return new SimpleZoan("inu_wolf", "Inu Inu no Mi, Model: Wolf", "Trái Chó – Sói", "Jabra",
                FruitType.ZOAN_NORMAL, Material.BONE,
                "Dạng Bán Sói tăng Tốc độ II và Sức mạnh II cận chiến.",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.getWorld().spawnParticle(Particle.LARGE_SMOKE, p.getLocation().add(0, 0.9, 0), 3, 0.3, 0.3, 0.3, 0.01);
                },
                List.of(
                        new SimpleSkill("wolf_hybrid", "Dạng Bán Sói", "Bật/tắt biến hình Sói hung dữ.", 2, 10, Material.BONE,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Bán Sói", Sound.ENTITY_WOLF_GROWL, Particle.CRIT)),
                        new SimpleSkill("wolf_claw", "Thập Chỉ Súng (Jusshigan)", "Liên hoàn 5 cú đâm móng vuốt tốc độ cao.", 7, 24, Material.FLINT,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 3, 10, 3.4,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP))
                ));
    }

    private static DevilFruit createUshiGiraffe() {
        return new SimpleZoan("ushi_giraffe", "Ushi Ushi no Mi, Model: Giraffe", "Trái Bò – Hươu Cao Cổ", "Kaku",
                FruitType.ZOAN_NORMAL, Material.LEATHER,
                "Dạng Bán Thú tăng phòng thủ (Resistance I) và sức đá Lục Thức.",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 0, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 1, true, false));
                },
                List.of(
                        new SimpleSkill("giraffe_hybrid", "Dạng Bán Thú Hươu", "Bật/tắt dạng Hươu Cao Cổ tăng độ cứng.", 2, 10, Material.LEATHER,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Hươu Cao Cổ", Sound.ENTITY_IRON_GOLEM_ATTACK, Particle.CLOUD)),
                        new SimpleSkill("giraffe_amanedachi", "Lam Cước Chu Vi (Amanedachi)", "Xoay người tung trảm khí 360 độ cắt ngang mọi mục tiêu.", 10, 30, Material.IRON_AXE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 7.0, 11.0, 0.85,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false))
                ));
    }

    private static DevilFruit createRyuPteranodon() {
        return new SimpleZoan("ryu_pteranodon", "Ryu Ryu no Mi, Model: Pteranodon", "Trái Khủng Long – Thằn Lằn Bay", "King",
                FruitType.ZOAN_ANCIENT, Material.COAL,
                "Zoan Cổ Đại: Da vảy siêu bền (Resistance II), tốc độ cao và hỏa lực mạnh.",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 30, 0, true, false));
                    p.getWorld().spawnParticle(Particle.FLAME, p.getLocation().add(0, 1.2, 0), 4, 0.35, 0.4, 0.35, 0.02);
                },
                List.of(
                        new SimpleSkill("ptera_hybrid", "Dạng Thằn Lằn Bay", "Bật/tắt dạng Cổ Đại siêu bền và lướt gió.", 2, 12, Material.PHANTOM_MEMBRANE,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Thằn Lằn Bay", Sound.ENTITY_ENDER_DRAGON_GROWL, Particle.FLAME)),
                        new SimpleSkill("ptera_tempura", "Bắn Mỏ Siêu Tốc", "Phóng cú đâm siêu thanh xuyên 20 block.", 8, 26, Material.ARROW,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 20, 1.5, 11.5, 1.0,
                                        Particle.CRIT, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false)),
                        new SimpleSkill("ptera_karyudon", "Hỏa Long Hoàng (Karyudon)", "Phóng rồng lửa dung nham bùng nổ dữ dội.", 16, 42, Material.BLAZE_POWDER,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 20, 2.2, 13.5, 1.1,
                                        Particle.LAVA, null, Sound.ENTITY_ENDER_DRAGON_GROWL, 120, false))
                ));
    }

    private static DevilFruit createZouMammoth() {
        return new SimpleZoan("zou_mammoth", "Zou Zou no Mi, Model: Mammoth", "Trái Voi – Voi Ma Mút", "Jack",
                FruitType.ZOAN_ANCIENT, Material.BONE_BLOCK,
                "Zoan Cổ Đại: Độ bền khủng khiếp (Resistance II + Strength II).",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.getWorld().spawnParticle(Particle.CLOUD, p.getLocation().add(0, 0.4, 0), 4, 0.5, 0.2, 0.5, 0.02);
                },
                List.of(
                        new SimpleSkill("mammoth_hybrid", "Dạng Voi Ma Mút", "Bật/tắt dạng Ma Mút tăng giáp và sức mạnh.", 2, 12, Material.BONE_BLOCK,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Voi Ma Mút", Sound.ENTITY_IRON_GOLEM_ATTACK, Particle.CLOUD)),
                        new SimpleSkill("mammoth_stampede", "Càn Lướt Quét Vòi", "Ủi mạnh về trước hất tung toàn bộ kẻ địch.", 9, 28, Material.ANVIL,
                                (plugin, p, prof) -> {
                                    SkillEffects.dashOrBlink(plugin, p, prof, 8, false, 0, Particle.CLOUD, Sound.ENTITY_IRON_GOLEM_ATTACK);
                                    return SkillEffects.areaWave(plugin, p, prof, 6.0, 12.0, 1.15,
                                            Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true);
                                })
                ));
    }

    private static DevilFruit createToriPhoenix() {
        return new SimpleZoan("tori_phoenix", "Tori Tori no Mi, Model: Phoenix", "Trái Chim – Phượng Hoàng", "Marco",
                FruitType.ZOAN_MYTHICAL, Material.SOUL_TORCH,
                "Zoan Thần Thoại: Ngọn lửa xanh tái tạo (Regeneration II + Kháng lửa + Lướt không trung).",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.REGENERATION, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 30, 0, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.FIRE_RESISTANCE, 30, 0, true, false));
                    p.getWorld().spawnParticle(Particle.SOUL_FIRE_FLAME, p.getLocation().add(0, 1.0, 0), 6, 0.45, 0.5, 0.45, 0.02);
                },
                List.of(
                        new SimpleSkill("phoenix_hybrid", "Hóa Phượng Hoàng Lửa Xanh", "Bật/tắt dạng Phượng Hoàng hồi máu liên tục.", 2, 12, Material.SOUL_LANTERN,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Phượng Hoàng Lửa Xanh", Sound.ENTITY_BLAZE_SHOOT, Particle.SOUL_FIRE_FLAME)),
                        new SimpleSkill("phoenix_heal", "Ngọn Lửa Tái Tạo", "Chữa lành tức thì 8 máu cho bản thân và người chơi gần đó.", 12, 30, Material.GOLDEN_APPLE,
                                (plugin, p, prof) -> {
                                    AttributeInstance pMax = p.getAttribute(Attribute.MAX_HEALTH);
                                    double pCap = pMax != null ? pMax.getValue() : 20.0;
                                    p.setHealth(Math.min(pCap, p.getHealth() + 8.0));
                                    p.getWorld().spawnParticle(Particle.SOUL_FIRE_FLAME, p.getLocation().add(0, 1, 0), 30, 1.5, 1.0, 1.5, 0.04);
                                    p.getWorld().spawnParticle(Particle.HEART, p.getLocation().add(0, 1.8, 0), 8, 0.6, 0.4, 0.6, 0.02);
                                    p.getWorld().playSound(p.getLocation(), Sound.ENTITY_PLAYER_LEVELUP, 0.9f, 1.4f);
                                    for (Entity e : p.getWorld().getNearbyEntities(p.getLocation(), 5.0, 4.0, 5.0)) {
                                        if (e instanceof Player ally && !ally.equals(p)) {
                                            AttributeInstance aMax = ally.getAttribute(Attribute.MAX_HEALTH);
                                            double aCap = aMax != null ? aMax.getValue() : 20.0;
                                            ally.setHealth(Math.min(aCap, ally.getHealth() + 6.0));
                                        }
                                    }
                                    return true;
                                }),
                        new SimpleSkill("phoenix_bluebird", "Xung Kích (Blue Bird)", "Lao như chớp kèm sóng lửa xanh đánh văng đối thủ.", 9, 28, Material.SOUL_CAMPFIRE,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 11, false, 11.5,
                                        Particle.SOUL_FIRE_FLAME, Sound.ENTITY_BLAZE_SHOOT))
                ));
    }

    private static DevilFruit createUoSeiryu() {
        return new SimpleZoan("uo_seiryu", "Uo Uo no Mi, Model: Seiryu", "Trái Cá – Thanh Long", "Kaido",
                FruitType.ZOAN_MYTHICAL, Material.PRISMARINE_CRYSTALS,
                "Zoan Thần Thoại: Vảy Thanh Long siêu cứng (Resistance II + Strength II + Jump II).",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 1, true, false));
                    p.getWorld().spawnParticle(Particle.DUST, p.getLocation().add(0, 1.1, 0), 5, 0.45, 0.5, 0.45, 0,
                            new Particle.DustOptions(Color.fromRGB(45, 200, 195), 1.3f));
                },
                List.of(
                        new SimpleSkill("seiryu_hybrid", "Dạng Bán Long", "Bật/tắt dạng Thanh Long tăng vảy giáp và sức mạnh.", 2, 14, Material.HEART_OF_THE_SEA,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Bán Long", Sound.ENTITY_ENDER_DRAGON_GROWL, Particle.FLAME)),
                        new SimpleSkill("seiryu_bolo", "Hơi Thở Nhiệt (Bolo Breath)", "Phun tia nhiệt hỏa long tầm 24 block nổ cực mạnh.", 14, 42, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 24, 2.2, 14.5, 1.2,
                                        Particle.FLAME, null, Sound.ENTITY_ENDER_DRAGON_GROWL, 140, false)),
                        new SimpleSkill("seiryu_kaifu", "Lưỡi Gió (Kaifu)", "Bắn liên hoàn 5 lưỡi gió chém xuyên mục tiêu.", 8, 26, Material.WIND_CHARGE,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 3, 20, 3.8,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP))
                ));
    }

    private static DevilFruit createHitoDaibutsu() {
        return new SimpleZoan("hito_daibutsu", "Hito Hito no Mi, Model: Daibutsu", "Trái Người – Đại Phật", "Sengoku",
                FruitType.ZOAN_MYTHICAL, Material.GOLD_BLOCK,
                "Zoan Thần Thoại: Tượng Đại Phật Vàng tăng phòng thủ tối đa (Resistance III + Strength II).",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 2, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.getWorld().spawnParticle(Particle.DUST, p.getLocation().add(0, 1.2, 0), 6, 0.5, 0.6, 0.5, 0,
                            new Particle.DustOptions(Color.fromRGB(255, 210, 50), 1.5f));
                },
                List.of(
                        new SimpleSkill("daibutsu_hybrid", "Hóa Đại Phật Vàng", "Bật/tắt dạng Đại Phật tăng giáp cực đại.", 2, 14, Material.GOLD_INGOT,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Đại Phật Vàng", Sound.BLOCK_AMETHYST_BLOCK_CHIME, Particle.END_ROD)),
                        new SimpleSkill("daibutsu_shockwave", "Sóng Xung Kích Đại Phật", "Phóng sóng xung kích vàng khổng lồ thổi bay kẻ địch.", 11, 36, Material.BELL,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 2.8, 13.5, 1.4,
                                        Particle.DUST, Color.fromRGB(255, 215, 65), Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2)))
                ));
    }

    private static DevilFruit createInuOkuchi() {
        return new SimpleZoan("inu_okuchi", "Inu Inu no Mi, Model: Okuchi no Makami", "Trái Chó – Thần Sói", "Yamato",
                FruitType.ZOAN_MYTHICAL, Material.ICE,
                "Zoan Thần Thoại: Thần Sói bảo hộ tăng Tốc độ II, Sức mạnh II và giáp băng.",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 0, true, false));
                    p.getWorld().spawnParticle(Particle.SNOWFLAKE, p.getLocation().add(0, 1.0, 0), 5, 0.4, 0.5, 0.4, 0.02);
                },
                List.of(
                        new SimpleSkill("okuchi_hybrid", "Dạng Thần Sói", "Bật/tắt dạng Thần Sói băng giá.", 2, 12, Material.BLUE_ICE,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Thần Sói", Sound.ENTITY_WOLF_GROWL, Particle.SNOWFLAKE)),
                        new SimpleSkill("okuchi_glacier", "Hơi Thở Băng (Glacier Fang)", "Phun tia băng thần sói đóng băng đối thủ.", 8, 26, Material.PRISMARINE_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.8, 11.0, 0.65,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3))),
                        new SimpleSkill("okuchi_raimei", "Lôi Minh Bát Quái", "Lao vút 11 block giáng cú đập lôi băng cực uy lực.", 13, 36, Material.IRON_SHOVEL,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 11, false, 13.0,
                                        Particle.ELECTRIC_SPARK, Sound.ENTITY_LIGHTNING_BOLT_THUNDER,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2)))
                ));
    }

    private static final class SimpleZoan extends DevilFruit {
        private final Consumer<Player> hybridTicker;

        SimpleZoan(String id, String jp, String vi, String owner, FruitType type, Material icon,
                   String passive, Consumer<Player> hybridTicker, List<Skill> skills) {
            super(id, jp, vi, owner, type, icon, passive, skills);
            this.hybridTicker = hybridTicker;
        }

        @Override
        public void onZoanHybridTick(Player player, PlayerProfile profile) {
            if (profile.isZoanHybridActive() && hybridTicker != null) {
                hybridTicker.accept(player);
            }
        }
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
      language: 'java',
      category: 'java',
      description: 'Triển khai đầy đủ 12 Trái Ác Quỷ hệ Paramecia (Gomu, Ope, Gura, Ito, Zushi, Mochi, Nikyu, Bari, Doku, Bomu, Mero, Yomi).',
      content: `package com.onepiece.fruits.fruit;

import com.onepiece.fruits.fruit.LogiaFruits.SimpleSkill;
import com.onepiece.fruits.model.FruitType;
import org.bukkit.Color;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;

import java.util.List;

public final class ParameciaFruits {

    private ParameciaFruits() {
    }

    public static List<DevilFruit> createAll() {
        return List.of(
                createGomuGomu(),
                createOpeOpe(),
                createGuraGura(),
                createItoIto(),
                createZushiZushi(),
                createMochiMochi(),
                createNikyuNikyu(),
                createBariBari(),
                createDokuDoku(),
                createBomuBomu(),
                createMeroMero(),
                createYomiYomi()
        );
    }

    private static DevilFruit createGomuGomu() {
        return new SimpleParamecia("gomu_gomu", "Gomu Gomu no Mi (Hito Hito: Nika)", "Trái Cao Su", "Monkey D. Luffy",
                Material.SLIME_BALL,
                "Cơ thể cao su miễn nhiễm sát thương sét đánh, linh hoạt cận chiến và tầm trung.",
                List.of(
                        new SimpleSkill("gomu_pistol", "Gomu Gomu no Pistol", "Vươn tay cao su đấm xa 16 block đẩy lùi mạnh.", 4, 16, Material.SLIME_BALL,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 16, 1.5, 8.5, 1.05,
                                        Particle.CLOUD, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false)),
                        new SimpleSkill("gomu_gatling", "Gomu Gomu no Gatling", "Tung 7 cú đấm cao su liên hoàn tốc độ cao.", 8, 26, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 7, 2, 12, 2.8,
                                        Particle.CRIT, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP)),
                        new SimpleSkill("gomu_gear2", "Gear 2 / Bứt Tốc Cao Su", "Bơm máu tăng Tốc độ III, Sức mạnh II & Nhảy cao II trong 10 giây.", 18, 30, Material.REDSTONE,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 200, 2));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 200, 1));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 200, 1));
                                    p.getWorld().spawnParticle(Particle.CLOUD, p.getLocation().add(0, 1, 0), 30, 0.6, 0.8, 0.6, 0.05);
                                    p.getWorld().playSound(p.getLocation(), Sound.ENTITY_BLAZE_SHOOT, 0.9f, 1.35f);
                                    return true;
                                })
                ));
    }

    private static DevilFruit createOpeOpe() {
        return new SimpleParamecia("ope_ope", "Ope Ope no Mi", "Trái Phẫu Thuật", "Trafalgar D. Water Law",
                Material.HEART_OF_THE_SEA,
                "Tạo không gian ROOM, hoán đổi vị trí Shambles và nhát đâm Gamma Knife xuyên giáp.",
                List.of(
                        new SimpleSkill("ope_room", "Không Gian ROOM", "Triển khai mái vòm xanh lam 12 block gây sát thương cắt.", 10, 24, Material.ENDER_PEARL,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 12.0, 6.0, 0.2,
                                        Particle.DUST, Color.fromRGB(60, 185, 255), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 1))),
                        new SimpleSkill("ope_shambles", "Hoán Đổi (Shambles)", "Hoán đổi tức thời vị trí với mục tiêu trong tầm nhìn.", 8, 22, Material.CHORUS_FRUIT,
                                (plugin, p, prof) -> SkillEffects.shamblesSwap(plugin, p, prof, 18.0)),
                        new SimpleSkill("ope_gamma", "Dao Xung Điện (Gamma Knife)", "Lao tới đâm nhát năng lượng xanh sát thương cực lớn.", 16, 40, Material.DIAMOND_SWORD,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 10, false, 13.5,
                                        Particle.ELECTRIC_SPARK, Sound.ENTITY_WARDEN_SONIC_BOOM,
                                        new PotionEffect(PotionEffectType.WITHER, 80, 1)))
                ));
    }

    private static DevilFruit createGuraGura() {
        return new SimpleParamecia("gura_gura", "Gura Gura no Mi", "Trái Chấn Động", "Edward Newgate (Râu Trắng)",
                Material.NETHER_STAR,
                "Tạo sóng chấn động phá vỡ không gian với sức công phá cực đại.",
                List.of(
                        new SimpleSkill("gura_punch", "Đấm Nứt Không Gian", "Đấm vỡ không khí tạo sóng chấn động tầm 14 block.", 8, 28, Material.QUARTZ,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 14, 2.5, 11.5, 1.35,
                                        Particle.SONIC_BOOM, null, Sound.BLOCK_GLASS_BREAK, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2))),
                        new SimpleSkill("gura_seaquake", "Đại Chấn Động (Seaquake)", "Gây địa chấn 10 block hất tung toàn bộ kẻ địch.", 18, 48, Material.ECHO_SHARD,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 10.0, 14.5, 1.25,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 3),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1)))
                ));
    }

    private static DevilFruit createItoIto() {
        return new SimpleParamecia("ito_ito", "Ito Ito no Mi", "Trái Tơ", "Donquixote Doflamingo",
                Material.STRING,
                "Điều khiển tơ siêu sắc để chém tầm xa, đu tơ trên không và khống chế diện rộng.",
                List.of(
                        new SimpleSkill("ito_fivecolor", "Tơ Ngũ Sắc (Goshikito)", "Quất 5 sợi tơ siêu sắc chém xuyên 16 block.", 6, 22, Material.STRING,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 16, 1.6, 9.5, 0.65,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false)),
                        new SimpleSkill("ito_skywalk", "Đu Tơ Trên Mây", "Bắn tơ móc lên không trung phóng bản thân về trước.", 7, 18, Material.COBWEB,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 12, false, 0,
                                        Particle.CLOUD, Sound.ENTITY_PHANTOM_FLAP)),
                        new SimpleSkill("ito_birdcage", "Lồng Tơ Khống Chế", "Tạo lưới tơ trói chặt và chém kẻ địch trong 7 block.", 15, 36, Material.WHITE_WOOL,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 7.0, 11.0, 0.15,
                                        Particle.CRIT, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 4)))
                ));
    }

    private static DevilFruit createZushiZushi() {
        return new SimpleParamecia("zushi_zushi", "Zushi Zushi no Mi", "Trái Trọng Lực", "Issho (Fujitora)",
                Material.AMETHYST_SHARD,
                "Thao túng trường trọng lực ghim chặt đối thủ và gọi thiên thạch từ vũ trụ.",
                List.of(
                        new SimpleSkill("zushi_press", "Đè Trọng Lực (Gravity Press)", "Ép trọng lực cực đại ghim kẻ địch xuống đất.", 9, 26, Material.AMETHYST_SHARD,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 8.0, 9.5, 0.05,
                                        Particle.PORTAL, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 90, 4),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 90, 1))),
                        new SimpleSkill("zushi_meteor", "Gọi Thiên Thạch (Meteor)", "Kéo thiên thạch rực lửa giáng thẳng xuống điểm ngắm.", 20, 48, Material.MAGMA_BLOCK,
                                (plugin, p, prof) -> SkillEffects.summonMeteor(plugin, p, prof, 1, 15.0, 7.0, Particle.FLAME))
                ));
    }

    private static DevilFruit createMochiMochi() {
        return new SimpleParamecia("mochi_mochi", "Mochi Mochi no Mi (Đặc biệt)", "Trái Bánh Dày", "Charlotte Katakuri",
                Material.SUGAR,
                "Paramecia Đặc biệt: Liên hoàn quyền Mochi, trói dính và né đòn linh hoạt.",
                List.of(
                        new SimpleSkill("mochi_barrage", "Liên Hoàn Quyền Mochi", "Xả 6 cú đấm mochi tầm xa liên tiếp.", 7, 24, Material.SUGAR,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 14, 3.1,
                                        Particle.CLOUD, null, Sound.ENTITY_SLIME_SQUISH)),
                        new SimpleSkill("mochi_trap", "Trói Mochi Dẻo Dính", "Phủ mochi dính làm bất động kẻ địch trong 7 block.", 11, 28, Material.WHITE_DYE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 7.0, 7.5, 0.1,
                                        Particle.ITEM_SLIME, null, Sound.ENTITY_SLIME_SQUISH, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 5))),
                        new SimpleSkill("mochi_dodge", "Lách Mochi Tức Thời", "Biến dạng cơ thể lướt né nhanh 8 block.", 6, 16, Material.FEATHER,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 50, 1));
                                    return SkillEffects.dashOrBlink(plugin, p, prof, 8, true, 0,
                                            Particle.CLOUD, Sound.ENTITY_SLIME_SQUISH);
                                })
                ));
    }

    private static DevilFruit createNikyuNikyu() {
        return new SimpleParamecia("nikyu_nikyu", "Nikyu Nikyu no Mi", "Trái Đệm Chân Gấu", "Bartholomew Kuma",
                Material.PINK_DYE,
                "Đệm chân gấu đẩy lùi không khí và mục tiêu ở tốc độ siêu thanh.",
                List.of(
                        new SimpleSkill("nikyu_padcannon", "Đạn Áp Suất (Pad Cannon)", "Bắn sóng áp suất tầm xa 20 block hất văng mạnh.", 5, 20, Material.PINK_DYE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 20, 1.6, 9.0, 1.35,
                                        Particle.CLOUD, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false)),
                        new SimpleSkill("nikyu_repel", "Đẩy Lùi Ánh Sáng", "Dịch chuyển chớp nhoáng 14 block kèm đẩy văng kẻ địch.", 9, 22, Material.WIND_CHARGE,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 14, true, 6.0,
                                        Particle.CLOUD, Sound.ENTITY_ENDERMAN_TELEPORT)),
                        new SimpleSkill("nikyu_ursus", "Bom Khí (Ursus Shock)", "Kích nổ sóng áp suất bán kính 10 block cực uy lực.", 19, 46, Material.END_CRYSTAL,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 10.0, 14.5, 1.45,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true))
                ));
    }

    private static DevilFruit createBariBari() {
        return new SimpleParamecia("bari_bari", "Bari Bari no Mi", "Trái Kết Giới", "Bartolomeo",
                Material.LIGHT_BLUE_STAINED_GLASS,
                "Tạo khiên kết giới bất khả xâm phạm chống chịu cực mạnh.",
                List.of(
                        new SimpleSkill("bari_shield", "Khiên Kết Giới", "Bọc kết giới (Resistance IV) 4.5 giây và phản đẩy kẻ địch gần.", 14, 28, Material.SHIELD,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 90, 3));
                                    return SkillEffects.areaWave(plugin, p, prof, 5.0, 4.0, 1.3,
                                            Particle.DUST, Color.fromRGB(120, 240, 200), Sound.ITEM_SHIELD_BLOCK, 0, false);
                                }),
                        new SimpleSkill("bari_crash", "Đập Kết Giới (Barrier Crash)", "Phóng tường kết giới đẩy ủi và nghiền nát kẻ địch.", 8, 24, Material.GLASS,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 14, 2.2, 10.5, 1.25,
                                        Particle.DUST, Color.fromRGB(110, 235, 220), Sound.ITEM_SHIELD_BLOCK, 0, false))
                ));
    }

    private static DevilFruit createDokuDoku() {
        return new SimpleParamecia("doku_doku", "Doku Doku no Mi", "Trái Độc Dược", "Magellan",
                Material.FERMENTED_SPIDER_EYE,
                "Miễn nhiễm hoàn toàn với hiệu ứng Độc (Poison) và Wither.",
                List.of(
                        new SimpleSkill("doku_hydra", "Tam Đầu Xà Độc (Hydra)", "Phóng luồng độc tím gây Poison II và Wither.", 7, 24, Material.FERMENTED_SPIDER_EYE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.7, 9.0, 0.55,
                                        Particle.WITCH, null, Sound.ENTITY_WITHER_SHOOT, 0, false,
                                        new PotionEffect(PotionEffectType.POISON, 100, 1),
                                        new PotionEffect(PotionEffectType.WITHER, 60, 0))),
                        new SimpleSkill("doku_venom", "Vũng Độc Chết Người", "Phun mây độc bán kính 7 block rút máu liên tục.", 13, 34, Material.SPIDER_EYE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 7.0, 8.5, 0.3,
                                        Particle.WITCH, null, Sound.ENTITY_SLIME_SQUISH, 0, false,
                                        new PotionEffect(PotionEffectType.POISON, 120, 1),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 100, 1)))
                ));
    }

    private static DevilFruit createBomuBomu() {
        return new SimpleParamecia("bomu_bomu", "Bomu Bomu no Mi", "Trái Bom", "Gem (Mr. 5)",
                Material.GUNPOWDER,
                "Miễn nhiễm hoàn toàn với sát thương từ mọi vụ nổ (TNT, Creeper, chiêu nổ).",
                List.of(
                        new SimpleSkill("bomu_breath", "Đạn Bom Hơi Thở", "Bắn tia kích nổ (không phá block) tầm 18 block.", 6, 22, Material.GUNPOWDER,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 2.0, 10.0, 1.0,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 40, false)),
                        new SimpleSkill("bomu_kick", "Bộc Phá Toàn Thân", "Kích nổ sóng xung kích quanh người bán kính 7 block.", 13, 34, Material.TNT,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 7.0, 12.5, 1.3,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 60, true))
                ));
    }

    private static DevilFruit createMeroMero() {
        return new SimpleParamecia("mero_mero", "Mero Mero no Mi", "Trái Mê Hoặc", "Boa Hancock",
                Material.ROSE_BUSH,
                "Chuyên gia khống chế hóa đá làm bất động đối thủ.",
                List.of(
                        new SimpleSkill("mero_mellow", "Tia Hóa Đá (Mero Mellow)", "Bắn chùm tia trái tim hóa đá làm bất động 3.5 giây.", 11, 28, Material.RED_TULIP,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 2.0, 8.0, 0.1,
                                        Particle.HEART, null, Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 5),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 70, 2))),
                        new SimpleSkill("mero_arrow", "Mũi Tên Nô Lệ (Slave Arrow)", "Xả loạt 5 mũi tên hồng xuyên thấu tầm xa.", 7, 22, Material.ARROW,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 3, 20, 3.3,
                                        Particle.DUST, Color.fromRGB(255, 105, 180), Sound.ENTITY_PLAYER_ATTACK_SWEEP,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 40, 1)))
                ));
    }

    private static DevilFruit createYomiYomi() {
        return new SimpleParamecia("yomi_yomi", "Yomi Yomi no Mi", "Trái Hồi Sinh", "Brook",
                Material.SOUL_SAND,
                "Nội tại Hồi Sinh Linh Hồn: Tự cứu sống 1 lần khi nhận đòn chí tử (hồi 50% máu, hồi chiêu 180s)!",
                List.of(
                        new SimpleSkill("yomi_soulsolid", "Nhát Chém Cõi Âm (Soul Solid)", "Lao lướt 10 block chém băng cõi âm làm chậm nặng.", 7, 24, Material.IRON_SWORD,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 10, false, 10.5,
                                        Particle.SOUL_FIRE_FLAME, Sound.ENTITY_PLAYER_ATTACK_SWEEP,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3))),
                        new SimpleSkill("yomi_lullaby", "Khúc Hồn Ca Cõi Âm", "Giải phóng sóng linh hồn ru ngủ kẻ địch trong 8 block.", 14, 32, Material.MUSIC_DISC_13,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 8.0, 8.5, 0.25,
                                        Particle.SOUL_FIRE_FLAME, null, Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0, false,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 70, 0),
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 3),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1)))
                ));
    }

    private static final class SimpleParamecia extends DevilFruit {
        SimpleParamecia(String id, String jp, String vi, String owner, Material icon,
                        String passive, List<Skill> skills) {
            super(id, jp, vi, owner, FruitType.PARAMECIA, icon, passive, skills);
        }
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/manager/FruitManager.java',
      language: 'java',
      category: 'java',
      description: 'Quản lý đăng ký 32 Trái Ác Quỷ, bộ nhớ đệm RAM, đồng bộ SQLite và cấp phát Item Chiêu lên Hotbar.',
      content: `package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.LogiaFruits;
import com.onepiece.fruits.fruit.ParameciaFruits;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.fruit.ZoanFruits;
import com.onepiece.fruits.model.HakiType;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.storage.SQLiteStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.title.Title;
import org.bukkit.Bukkit;
import org.bukkit.GameMode;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.entity.Player;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.PlayerInventory;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

public final class FruitManager {

    public static final String NO_FRUIT_ID = "none";

    private final OnePiecePlugin plugin;
    private final SQLiteStorage storage;
    private final ItemFactory itemFactory;
    private final Map<String, DevilFruit> registeredFruits = new LinkedHashMap<>();
    private final Map<UUID, PlayerProfile> profiles = new ConcurrentHashMap<>();

    public FruitManager(OnePiecePlugin plugin, SQLiteStorage storage, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.storage = storage;
        this.itemFactory = itemFactory;
        registerAllFruits();
    }

    private void registerAllFruits() {
        for (DevilFruit f : LogiaFruits.createAll()) {
            registeredFruits.put(f.getId(), f);
        }
        for (DevilFruit f : ZoanFruits.createAll()) {
            registeredFruits.put(f.getId(), f);
        }
        for (DevilFruit f : ParameciaFruits.createAll()) {
            registeredFruits.put(f.getId(), f);
        }
    }

    public int getRegisteredFruitCount() {
        return registeredFruits.size();
    }

    public DevilFruit getFruit(String id) {
        if (id == null) return null;
        return registeredFruits.get(id.toLowerCase());
    }

    public Collection<DevilFruit> getAllFruits() {
        return Collections.unmodifiableCollection(registeredFruits.values());
    }

    public List<String> getAllFruitIds() {
        return new ArrayList<>(registeredFruits.keySet());
    }

    public DevilFruit getRandomFruit() {
        List<DevilFruit> list = new ArrayList<>(registeredFruits.values());
        return list.get(ThreadLocalRandom.current().nextInt(list.size()));
    }

    public PlayerProfile getCachedProfile(UUID uuid) {
        return profiles.get(uuid);
    }

    public void loadProfileForOnlinePlayer(Player player) {
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        double maxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);

        storage.loadProfileAsync(player.getUniqueId(), maxDodges).thenAccept(opt ->
                Bukkit.getScheduler().runTask(plugin, () -> {
                    if (!player.isOnline()) return;
                    if (opt.isPresent()) {
                        PlayerProfile loaded = opt.get();
                        String savedId = loaded.getFruitId();
                        if (!NO_FRUIT_ID.equalsIgnoreCase(savedId) && getFruit(savedId) == null) {
                            loaded.setFruitId(getRandomFruit().getId());
                            storage.saveProfileAsync(loaded);
                        }
                        profiles.put(player.getUniqueId(), loaded);
                        syncPlayerPluginItems(player, loaded);
                    } else {
                        // Người chơi mới: tự động random 1 trong 32 Trái Ác Quỷ
                        DevilFruit picked = getRandomFruit();
                        PlayerProfile created = new PlayerProfile(
                                player.getUniqueId(),
                                picked.getId(),
                                1, 1, 1,
                                maxStamina, maxStamina,
                                maxDodges
                        );
                        profiles.put(player.getUniqueId(), created);
                        storage.saveProfileAsync(created);
                        syncPlayerPluginItems(player, created);
                        announceFruitReceived(player, picked, true);
                    }
                })
        );
    }

    public void assignFruit(Player target, DevilFruit fruit, boolean isFirstJoin) {
        PlayerProfile profile = profiles.get(target.getUniqueId());
        double maxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        if (profile == null) {
            profile = new PlayerProfile(target.getUniqueId(), fruit.getId(), 1, 1, 1, maxStamina, maxStamina, maxDodges);
            profiles.put(target.getUniqueId(), profile);
        } else {
            profile.setFruitId(fruit.getId());
        }
        storage.saveProfileAsync(profile);
        syncPlayerPluginItems(target, profile);
        announceFruitReceived(target, fruit, isFirstJoin);
    }

    public void announceFruitReceived(Player player, DevilFruit fruit, boolean firstJoin) {
        Title title = Title.title(
                Component.text(fruit.getVietnameseName(), fruit.getType().getColor()),
                Component.text(fruit.getJapaneseName() + " • " + fruit.getType().getDisplayName(), NamedTextColor.GRAY),
                Title.Times.times(Duration.ofMillis(400), Duration.ofSeconds(3), Duration.ofMillis(600))
        );
        player.showTitle(title);
        player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 0.9f, 1.0f);

        String intro = firstJoin
                ? "Chào mừng tới Đại Hải Trình! Bạn vừa nhận ngẫu nhiên Trái Ác Quỷ: "
                : "Bạn đã sở hữu sức mạnh mới: ";
        player.sendMessage(plugin.prefix()
                .append(Component.text(intro, NamedTextColor.WHITE))
                .append(Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ")", fruit.getType().getColor())));
        player.sendMessage(plugin.prefix()
                .append(Component.text("Nội tại: ", NamedTextColor.YELLOW))
                .append(Component.text(fruit.getPassiveSummary(), NamedTextColor.GRAY)));
    }

    /**
     * Xóa Trái Ác Quỷ hiện tại của người chơi (dùng cho Đá Hải Lâu Creative hoặc lệnh /fruit clear).
     */
    public boolean clearFruit(Player target, boolean notifySelf) {
        PlayerProfile profile = profiles.get(target.getUniqueId());
        double maxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        if (profile == null) {
            profile = new PlayerProfile(target.getUniqueId(), NO_FRUIT_ID, 1, 1, 1, maxStamina, maxStamina, maxDodges);
            profiles.put(target.getUniqueId(), profile);
        }
        boolean hadFruit = !NO_FRUIT_ID.equalsIgnoreCase(profile.getFruitId()) && getFruit(profile.getFruitId()) != null;
        profile.setFruitId(NO_FRUIT_ID);
        profile.setZoanHybridActive(false);
        profile.setSubmergedInDeepWater(false);
        storage.saveProfileAsync(profile);
        syncPlayerPluginItems(target, profile);

        target.getWorld().playSound(target.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 1.0f, 0.85f);
        target.getWorld().spawnParticle(Particle.CLOUD, target.getLocation().add(0, 1.0, 0), 22, 0.5, 0.6, 0.5, 0.04);

        if (notifySelf) {
            if (hadFruit) {
                target.sendMessage(plugin.prefix().append(
                        Component.text("Đã xóa sạch Trái Ác Quỷ bằng Đá Hải Lâu! Bạn không còn bị yếu khi xuống nước sâu.", NamedTextColor.AQUA)
                ));
                target.sendActionBar(Component.text("Đã xóa Trái Ác Quỷ hiện tại!", NamedTextColor.AQUA));
            } else {
                target.sendActionBar(Component.text("Bạn hiện không mang Trái Ác Quỷ nào.", NamedTextColor.GRAY));
            }
        }
        return hadFruit;
    }

    public void giveFruitRemoverItem(Player player) {
        PlayerInventory inv = player.getInventory();
        for (int slot = 0; slot < inv.getSize(); slot++) {
            if ("REMOVER".equals(itemFactory.getItemRole(inv.getItem(slot)))) {
                inv.setItem(slot, null);
            }
        }
        giveOrDropSafe(player, itemFactory.createFruitRemoverItem());
    }

    /**
     * Xóa item chiêu cũ (định danh qua PDC) và cấp lại đầy đủ 2-3 Item Chiêu + Item Haki + Sách Tra Cứu (+ Đá Hải Lâu nếu đang ở Creative).
     */
    public void syncPlayerPluginItems(Player player, PlayerProfile profile) {
        PlayerInventory inv = player.getInventory();
        for (int slot = 0; slot < inv.getSize(); slot++) {
            ItemStack item = inv.getItem(slot);
            if (itemFactory.isPluginProtectedItem(item)) {
                inv.setItem(slot, null);
            }
        }

        DevilFruit fruit = NO_FRUIT_ID.equalsIgnoreCase(profile.getFruitId())
                ? null
                : getFruit(profile.getFruitId());
        if (fruit != null) {
            for (Skill skill : fruit.getSkills()) {
                giveOrDropSafe(player, itemFactory.createSkillItem(fruit, skill));
            }
        }

        if (plugin.getConfig().getBoolean("general.give-haki-toggle-items-on-join", true)) {
            giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.ARMAMENT));
            giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.OBSERVATION));
            giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.CONQUEROR));
        }

        if (plugin.getConfig().getBoolean("general.give-encyclopedia-book-on-join", true)) {
            giveOrDropSafe(player, itemFactory.createEncyclopediaBookItem());
        }

        if (player.getGameMode() == GameMode.CREATIVE
                && plugin.getConfig().getBoolean("general.give-creative-remover-in-creative", true)) {
            giveOrDropSafe(player, itemFactory.createFruitRemoverItem());
        }
    }

    private void giveOrDropSafe(Player player, ItemStack stack) {
        PlayerInventory inv = player.getInventory();
        int emptySlot = inv.firstEmpty();
        if (emptySlot != -1) {
            inv.setItem(emptySlot, stack);
        } else {
            inv.addItem(stack);
        }
    }

    public void saveProfileAsync(PlayerProfile profile) {
        if (profile != null) {
            storage.saveProfileAsync(profile);
        }
    }

    public PlayerProfile resetPlayerProfile(Player target) {
        double maxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        PlayerProfile fresh = new PlayerProfile(
                target.getUniqueId(),
                NO_FRUIT_ID,
                1, 1, 1,
                maxStamina, maxStamina,
                maxDodges
        );
        profiles.put(target.getUniqueId(), fresh);
        storage.saveProfileAsync(fresh);
        syncPlayerPluginItems(target, fresh);
        return fresh;
    }

    public void unloadAndSavePlayer(UUID uuid) {
        PlayerProfile profile = profiles.remove(uuid);
        if (profile != null) {
            storage.saveProfileAsync(profile);
        }
    }

    public void saveAllOnlineProfilesAsync() {
        storage.saveAllAsync(new ArrayList<>(profiles.values()));
    }

    public void saveAllOnlineProfilesBlocking() {
        for (PlayerProfile profile : profiles.values()) {
            storage.saveProfileSync(profile);
        }
    }
}
`,
    },
  ];
}
