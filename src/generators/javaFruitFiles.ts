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

import com.onepiece.fruits.model.FruitRarity;
import com.onepiece.fruits.model.FruitType;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.entity.Player;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;

public abstract class DevilFruit {

    private static final Set<String> LEGENDARY_IDS = Set.of(
            "gura_gura", "ope_ope", "yami_yami", "pika_pika", "magu_magu", "gomu_gomu"
    );

    private static final Set<String> RARE_PARAMECIA_IDS = Set.of(
            "zushi_zushi", "mochi_mochi", "ito_ito", "nikyu_nikyu", "yomi_yomi"
    );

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
        // Giữ đúng thứ tự chiêu thức đã sắp đặt theo tiến trình canon (VD: Gomu Gear 1 -> 2 -> 3 -> 4 -> 5)
        this.skills = Collections.unmodifiableList(new ArrayList<>(skills));
    }

    /**
     * Chiêu cơ bản (Chiêu 1 & 2 mở sẵn Lv.0) có thời gian hồi ngắn (2.0s - 5.0s).
     * Chiêu đặc biệt mở khóa sau (Chiêu 3, 4, 5) giữ hồi chiêu tiêu chuẩn tương ứng sức mạnh.
     */
    public static double getTierAdjustedBaseCooldown(Skill skill, int skillIndex) {
        double raw = skill.getCooldownSeconds();
        if (skillIndex == 0) {
            return Math.min(3.5, Math.max(2.0, Math.round(raw * 0.45 * 2.0) / 2.0));
        }
        if (skillIndex == 1) {
            return Math.min(5.0, Math.max(3.5, Math.round(raw * 0.55 * 2.0) / 2.0));
        }
        return raw;
    }

    public static double getTierAdjustedStamina(Skill skill, int skillIndex) {
        double raw = skill.getStaminaCost();
        if (skillIndex == 0) {
            return Math.min(16.0, raw);
        }
        if (skillIndex == 1) {
            return Math.min(20.0, raw);
        }
        return raw;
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

    public FruitRarity getRarity() {
        if (type == FruitType.ZOAN_MYTHICAL || LEGENDARY_IDS.contains(id)) {
            return FruitRarity.LEGENDARY;
        }
        if (type == FruitType.LOGIA || type == FruitType.ZOAN_ANCIENT || RARE_PARAMECIA_IDS.contains(id)) {
            return FruitRarity.RARE;
        }
        return FruitRarity.COMMON;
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

    public int getSkillIndex(String skillId) {
        for (int i = 0; i < skills.size(); i++) {
            if (skills.get(i).getId().equalsIgnoreCase(skillId)) {
                return i;
            }
        }
        return -1;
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

    public boolean isImmuneToFall() {
        return "moku_moku".equals(id) || "ito_ito".equals(id);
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
      description: 'Động cơ chiến đấu & hiệu ứng 3D nâng cao (Tia xoắn ốc, Đấm liên hoàn, Sóng xung kích, Lốc xoáy di động, Chém trăng khuyết, Mái vòm Lãnh Địa, Oanh tạc thiên không, Khiên hộ thể 3D, Thiên thạch, Shambles, Biến hình Zoan).',
      content: `package com.onepiece.fruits.fruit;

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
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
      language: 'java',
      category: 'java',
      description: 'Triển khai đầy đủ 10 Trái Ác Quỷ hệ Logia (5-6 chiêu mỗi trái, tổng 51 chiêu thức kèm biến hình & phi hành 3D).',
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
                "Miễn nhiễm vật lý Logia + Kháng lửa/dung nham + Đòn đánh thường thiêu đốt mục tiêu & hồi nhanh Stamina gần lửa.",
                List.of(
                        new SimpleSkill("mera_hiken", "Hỏa Quyền (Hiken)", "Phóng luồng nắm đấm lửa xoắn ốc xuyên thẳng 18 block.", 6, 22, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.6, 9.0, 0.85,
                                        Particle.FLAME, null, Sound.ENTITY_BLAZE_SHOOT, 100, false)),
                        new SimpleSkill("mera_hotarubi", "Đom Đóm Lửa (Hotarubi)", "Xả liên hoàn 6 cầu đom đóm lửa phát sáng bùng nổ.", 8, 24, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 20, 3.6,
                                        Particle.FLAME, null, Sound.ENTITY_BLAZE_SHOOT)),
                        new SimpleSkill("mera_kagero", "Diệm Ảnh Bộ (Kagero)", "Hóa ngọn lửa lao vút 12 block thiêu rụi kẻ địch trên đường lướt.", 9, 24, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 12, false, 9.5,
                                        Particle.FLAME, Sound.ENTITY_BLAZE_SHOOT)),
                        new SimpleSkill("mera_pillar", "Cột Lửa (Fire Pillar)", "Tạo cột lửa xoáy cao quanh người hất tung kẻ địch.", 12, 35, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 6.0, 11.0, 0.9,
                                        Particle.FLAME, null, Sound.ENTITY_GENERIC_EXPLODE, 120, true)),
                        new SimpleSkill("mera_entei", "Hỏa Đế (Entei)", "Triệu hồi quả cầu mặt trời phát nổ diện rộng.", 20, 50, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> SkillEffects.summonMeteor(plugin, p, prof, 1, 14.0, 6.5, Particle.FLAME))
                ));
    }

    private static DevilFruit createGoroGoro() {
        return new SimpleLogia("goro_goro", "Goro Goro no Mi", "Trái Sấm Sét", "Enel",
                Material.LIGHTNING_ROD, Particle.ELECTRIC_SPARK,
                "Miễn nhiễm Logia & sét + Đòn đánh thường 25% giật sét + Mantra (+50% tầm Radar Quan Sát) + Tự kích tim hồi sinh 1 lần (35% máu, hồi 210s)!",
                List.of(
                        new SimpleSkill("goro_vari", "Lôi Long (Vari)", "Bắn tia điện áp 200 triệu vôn xoắn ốc xuyên mục tiêu.", 6, 22, Material.AMETHYST_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 20, 1.5, 9.5, 0.55,
                                        Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0, false,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("goro_sango", "Lôi Pháo Trảm (Sango)", "Vung làn sóng hồ quang hình trăng khuyết quét rộng 18 block.", 8, 26, Material.PRISMARINE_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 18, 70, 10.5, 0.75,
                                        Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 45, 2))),
                        new SimpleSkill("goro_elthor", "Sét Đánh (El Thor)", "Giáng cột thiên lôi xuống điểm ngắm gây tê liệt.", 9, 28, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 22, 2.0, 11.0, 0.6,
                                        Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 40, true,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2))),
                        new SimpleSkill("goro_flash", "Dịch Chuyển Sấm Sét", "Hóa tia sét dịch chuyển tức thời 12 block.", 10, 25, Material.FEATHER,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 12, true, 5.0,
                                        Particle.ELECTRIC_SPARK, Sound.ENTITY_LIGHTNING_BOLT_THUNDER)),
                        new SimpleSkill("goro_raigo", "Lôi Nghênh Thiên Phạt (Raigo)", "Gọi 6 cột thiên lôi giáng liên tiếp oanh tạc khu vực ngắm.", 18, 46, Material.LIGHTNING_ROD,
                                (plugin, p, prof) -> SkillEffects.castOrbitalStrike(plugin, p, prof, 6, 5.5, 8.5,
                                        Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, true, 30,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 40, 2))),
                        new SimpleSkill("goro_amaru", "200 Triệu Vôn: Lôi Thần Amaru", "Biến hình Lôi Thần Khổng Lồ trong 12 giây (phồng 1.45x + vòng trống Taiko sét 3D), tăng mạnh tốc độ, sát thương & giáng sóng sét 8 block!", 22, 48, Material.BEACON,
                                (plugin, p, prof) -> {
                                    p.getWorld().strikeLightningEffect(p.getLocation());
                                    return SkillEffects.activateFruitFormWithVisual(plugin, p, prof,
                                            "goro_amaru", 12_000L, "200 TRIỆU VÔN: LÔI THẦN AMARU",
                                            Particle.ELECTRIC_SPARK, Color.fromRGB(95, 220, 255), Sound.ENTITY_LIGHTNING_BOLT_THUNDER,
                                            8.0, 13.0,
                                            new PotionEffect(PotionEffectType.SPEED, 240, 2, false, false),
                                            new PotionEffect(PotionEffectType.STRENGTH, 240, 1, false, false),
                                            new PotionEffect(PotionEffectType.RESISTANCE, 240, 1, false, false));
                                })
                ));
    }

    private static DevilFruit createHieHie() {
        return new SimpleLogia("hie_hie", "Hie Hie no Mi", "Trái Băng", "Kuzan (Aokiji)",
                Material.BLUE_ICE, Particle.SNOWFLAKE,
                "Miễn nhiễm Logia + Kháng lạnh + Nội tại Đi Bộ Trên Biển (tự đóng băng tạm mặt nước dưới chân khi đi sát biển!).",
                List.of(
                        new SimpleSkill("hie_partisan", "Lao Băng (Partisan)", "Phóng giáo băng sắc nhọn làm chậm cực mạnh.", 5, 20, Material.PRISMARINE_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 19, 1.5, 8.5, 0.45,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 2))),
                        new SimpleSkill("hie_iceball", "Cầu Băng (Ice Ball)", "Phong ấn mục tiêu tầm xa bằng băng giá.", 10, 24, Material.SNOWBALL,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.8, 7.5, 0.2,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_SNOW_BREAK, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 4),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 50, 0))),
                        new SimpleSkill("hie_iceblock", "Kiếm Băng & Giáp Băng (Ice Saber)", "Vung cánh cung kiếm băng 15 block đóng băng cứng mục tiêu đồng thời bọc giáp băng Resistance II trong 6 giây.", 11, 28, Material.DIAMOND_SWORD,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 120, 1));
                                    SkillEffects.freezeNearbyWaterTemporary(plugin, p.getLocation(), 5);
                                    return SkillEffects.fireSlashArc(plugin, p, prof, 15, 75, 10.5, 0.75,
                                            Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK, 0,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 80, 3));
                                }),
                        new SimpleSkill("hie_pheasant", "Băng Trĩ Xung Kích (Pheasant Beak)", "Phóng lốc xoáy chim trĩ băng lao về trước đóng băng mục tiêu.", 13, 34, Material.PACKED_ICE,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 20, 2.4, 12.5, 0.55,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 3))),
                        new SimpleSkill("hie_iceage", "Thời Đại Băng Hà (Ice Age)", "Triển khai lãnh địa băng giá 8 block & đóng băng mặt nước.", 15, 40, Material.PACKED_ICE,
                                (plugin, p, prof) -> {
                                    SkillEffects.freezeNearbyWaterTemporary(plugin, p.getLocation(), 8);
                                    return SkillEffects.castDomainDome(plugin, p, prof, 8.0, 100, 3.8, 0.0,
                                            Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 80, 4),
                                            new PotionEffect(PotionEffectType.WEAKNESS, 80, 1));
                                })
                ));
    }

    private static DevilFruit createPikaPika() {
        return new SimpleLogia("pika_pika", "Pika Pika no Mi", "Trái Ánh Sáng", "Borsalino (Kizaru)",
                Material.GLOWSTONE_DUST, Particle.END_ROD,
                "Miễn nhiễm Logia + Tốc Độ Ánh Sáng (tự động tăng Speed I thường trực trên cạn).",
                List.of(
                        new SimpleSkill("pika_sword", "Thiên Tùng Vân Kiếm", "Vung nhát chém quang tử hình cánh cung tầm trung.", 7, 22, Material.GOLDEN_SWORD,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 14, 75, 11.0, 0.7,
                                        Particle.DUST, Color.fromRGB(255, 235, 90), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 35, 0))),
                        new SimpleSkill("pika_yasakani", "Mưa Laser (Yasakani)", "Xả 6 tia laser ánh sáng liên tiếp.", 8, 26, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 22, 3.6,
                                        Particle.END_ROD, null, Sound.ENTITY_BLAZE_SHOOT)),
                        new SimpleSkill("pika_mirror", "Bước Ánh Sáng (Yata Mirror)", "Dịch chuyển tốc độ ánh sáng 16 block.", 9, 24, Material.SPECTRAL_ARROW,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 16, true, 7.5,
                                        Particle.END_ROD, Sound.ENTITY_ENDERMAN_TELEPORT,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 40, 0))),
                        new SimpleSkill("pika_lightform", "Quang Hóa Siêu Tốc (Light Form)", "Kích hoạt Quang Hóa 10 giây: hào quang vàng rực 3D, Speed IV, bay lượn ánh sáng 4 giây & miễn làm chậm!", 16, 34, Material.GLOWSTONE_DUST,
                                (plugin, p, prof) -> {
                                    p.removePotionEffect(PotionEffectType.SLOWNESS);
                                    SkillEffects.grantTemporaryFruitFlight(plugin, p, prof, 4_000L, "QUANG HÓA PHI HÀNH",
                                            Particle.END_ROD, Color.fromRGB(255, 240, 110), Sound.ENTITY_ENDERMAN_TELEPORT);
                                    return SkillEffects.activateFruitFormWithVisual(plugin, p, prof,
                                            "pika_lightform", 10_000L, "QUANG HÓA SIÊU TỐC",
                                            Particle.END_ROD, Color.fromRGB(255, 235, 95), Sound.BLOCK_BEACON_ACTIVATE,
                                            6.0, 8.5,
                                            new PotionEffect(PotionEffectType.SPEED, 200, 3, false, false),
                                            new PotionEffect(PotionEffectType.HASTE, 200, 1, false, false));
                                }),
                        new SimpleSkill("pika_laser", "Quang Tiễn Hủy Diệt (Light Kick)", "Gọi 5 tia laser trời giáng bùng nổ rực sáng quanh mục tiêu.", 15, 38, Material.SPECTRAL_ARROW,
                                (plugin, p, prof) -> SkillEffects.castOrbitalStrike(plugin, p, prof, 5, 5.0, 9.0,
                                        Particle.END_ROD, null, Sound.ENTITY_GENERIC_EXPLODE, false, 40,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 45, 0)))
                ));
    }

    private static DevilFruit createMaguMagu() {
        return new SimpleLogia("magu_magu", "Magu Magu no Mi", "Trái Dung Nham", "Sakazuki (Akainu)",
                Material.MAGMA_BLOCK, Particle.LAVA,
                "Miễn nhiễm Logia + Kháng lửa/dung nham + Bơi nhanh trong Dung Nham + Phản bỏng 2 sát thương khi bị đánh cận chiến.",
                List.of(
                        new SimpleSkill("magu_daifunka", "Đại Phun Trào (Dai Funka)", "Tung nắm đấm dung nham nóng chảy xuyên 16 block.", 7, 26, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 16, 1.8, 11.5, 0.9,
                                        Particle.LAVA, null, Sound.ENTITY_GENERIC_EXPLODE, 140, false)),
                        new SimpleSkill("magu_meigo", "Minh Cẩu (Meigo)", "Chém cánh cung dung nham xuyên giáp và thiêu cháy mục tiêu.", 11, 32, Material.NETHERITE_SWORD,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 13, 65, 13.0, 0.85,
                                        Particle.LAVA, null, Sound.ENTITY_GENERIC_EXPLODE, 140,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("magu_inugami", "Khuyển Giảo Hồng Liên", "Phóng lốc xoáy đầu chó dung nham nghiền nát hàng loạt kẻ địch.", 14, 36, Material.MAGMA_BLOCK,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 18, 2.3, 12.5, 0.65,
                                        Particle.LAVA, null, Sound.ENTITY_ENDER_DRAGON_GROWL, 120)),
                        new SimpleSkill("magu_ryusei", "Mưa Thiên Thạch Dung Nham", "Gọi 5 thiên thạch dung nham giáng xuống khu vực ngắm.", 16, 42, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.summonMeteor(plugin, p, prof, 5, 9.0, 4.8, Particle.LAVA)),
                        new SimpleSkill("magu_volcano", "Núi Lửa Phun Trào (Kazan)", "Triển khai lãnh địa núi lửa dung nham 8.5 block phun trào thiêu rụi mọi kẻ địch trong 5 giây!", 19, 46, Material.MAGMA_BLOCK,
                                (plugin, p, prof) -> {
                                    SkillEffects.areaWave(plugin, p, prof, 8.5, 9.0, 0.85,
                                            Particle.LAVA, null, Sound.ENTITY_GENERIC_EXPLODE, 140, true);
                                    return SkillEffects.castDomainDome(plugin, p, prof, 8.5, 100, 4.2, 0.0,
                                            Particle.LAVA, null, Sound.ENTITY_BLAZE_SHOOT,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 60, 2),
                                            new PotionEffect(PotionEffectType.WEAKNESS, 60, 1));
                                })
                ));
    }

    private static DevilFruit createMokuMoku() {
        return new SimpleLogia("moku_moku", "Moku Moku no Mi", "Trái Khói", "Smoker",
                Material.GRAY_DYE, Particle.LARGE_SMOKE,
                "Miễn nhiễm Logia + Miễn nhiễm sát thương rơi (cơ thể khói) + Kháng hiệu ứng mù.",
                List.of(
                        new SimpleSkill("moku_whiteblow", "Đấm Khói (White Blow)", "Phóng nắm đấm khói đẩy lùi mạnh và làm mờ mắt.", 5, 18, Material.FEATHER,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 17, 1.6, 8.0, 1.0,
                                        Particle.LARGE_SMOKE, null, Sound.ENTITY_PHANTOM_FLAP, 0, false,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 40, 0))),
                        new SimpleSkill("moku_whitelauncher", "Bạch Tiễn Đột Kích (White Launcher)", "Hóa tên lửa khói lao vọt 13 block húc văng mục tiêu.", 8, 22, Material.WIND_CHARGE,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 13, false, 10.0,
                                        Particle.LARGE_SMOKE, Sound.ENTITY_PHANTOM_FLAP,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 50, 0))),
                        new SimpleSkill("moku_whitevine", "Dây Leo Khói (White Vine)", "Phóng xoáy dây khói đặc 18 block kéo giật và trói cứng đối thủ trong 3.5 giây.", 10, 26, Material.LEAD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.8, 9.5, -1.15,
                                        Particle.LARGE_SMOKE, null, Sound.ENTITY_PHANTOM_FLAP, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 4),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 50, 0))),
                        new SimpleSkill("moku_smokejet", "Phi Hành Khói (Smoke Flight)", "Hóa thân dưới thành cột khói bay lượn tự do 6 giây kèm tốc độ cao & cột khói 3D dưới chân!", 14, 26, Material.WHITE_WOOL,
                                (plugin, p, prof) -> SkillEffects.grantTemporaryFruitFlight(plugin, p, prof, 6_000L, "PHI HÀNH KHÓI (SMOKE JET)",
                                        Particle.LARGE_SMOKE, null, Sound.ENTITY_PHANTOM_FLAP,
                                        new PotionEffect(PotionEffectType.SPEED, 120, 1, false, false))),
                        new SimpleSkill("moku_whiteout", "Bão Khói Trói Chân (White Out)", "Triển khai màn khói đặc 7 block hút và trói chân kẻ địch.", 12, 30, Material.CAMPFIRE,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 7.0, 80, 3.2, 0.35,
                                        Particle.LARGE_SMOKE, null, Sound.ENTITY_PHANTOM_FLAP,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 60, 0)))
                ));
    }

    private static DevilFruit createSunaSuna() {
        return new SimpleLogia("suna_suna", "Suna Suna no Mi", "Trái Cát", "Crocodile",
                Material.SAND, Particle.DUST,
                "Miễn nhiễm Logia + Tăng +15% sát thương & Speed I khi chiến đấu trên Cát/Sa mạc + Hút độ ẩm.",
                List.of(
                        new SimpleSkill("suna_spada", "Kiếm Cát (Desert Spada)", "Chém dải lưỡi cát dài 18 block xuyên tuyến.", 6, 22, Material.SANDSTONE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.6, 9.5, 0.7,
                                        Particle.DUST, Color.fromRGB(218, 185, 120), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false)),
                        new SimpleSkill("suna_barjan", "Trăng Khuyết Bão Cát (Barjan)", "Vung lưỡi đao cát hình trăng khuyết rút cạn độ ẩm.", 8, 24, Material.SANDSTONE,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 16, 70, 10.0, 0.65,
                                        Particle.DUST, Color.fromRGB(220, 180, 110), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("suna_sables", "Bão Cát (Sables)", "Phóng lốc xoáy cát khổng lồ di chuyển hất tung kẻ địch.", 12, 32, Material.DEAD_BUSH,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 19, 2.5, 10.5, 0.85,
                                        Particle.DUST, Color.fromRGB(205, 170, 100), Sound.ENTITY_PHANTOM_FLAP, 0,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1))),
                        new SimpleSkill("suna_desertlapis", "Sa Mạc Kim Cương (Desert La Spada)", "Xả 5 lưỡi kiếm cát sắc lẹm quạt rộng xé toạc mặt đất trước mặt 20 block!", 13, 32, Material.RED_SAND,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 2, 20, 4.2,
                                        Particle.DUST, Color.fromRGB(230, 190, 115), Sound.ENTITY_PLAYER_ATTACK_SWEEP,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("suna_grounddeath", "Hút Độ Ẩm (Ground Death)", "Rút sinh lực đối thủ xung quanh (Wither) và hồi máu.", 16, 36, Material.RED_SAND,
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
                "Logia dị biệt: chịu 1.35x sát thương, đổi lại mọi đòn đánh & chiêu đều KHÓA Trái Ác Quỷ đối thủ (2.5s-5s) và hút Stamina!",
                List.of(
                        new SimpleSkill("yami_kurouzu", "Ám Thủy Hút Mạng (Kurouzu)", "Phóng luồng hấp dẫn kéo giật đối thủ lại gần và khóa trái.", 8, 24, Material.CRYING_OBSIDIAN,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.9, 8.5, -1.25,
                                        Particle.REVERSE_PORTAL, null, Sound.ENTITY_WITHER_SHOOT, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2))),
                        new SimpleSkill("yami_blackhole", "Hố Đen (Black Hole)", "Hút mọi kẻ địch trong 9 block vào tâm và khóa chiêu 4 giây.", 12, 34, Material.CRYING_OBSIDIAN,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 9.0, 10.0, -1.1,
                                        Particle.SQUID_INK, null, Sound.ENTITY_WITHER_SHOOT, 0, false,
                                        new PotionEffect(PotionEffectType.DARKNESS, 80, 0),
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 2))),
                        new SimpleSkill("yami_liberation", "Giải Phóng (Liberation)", "Phóng bùng nổ bóng tối đẩy văng và khóa chiêu.", 14, 38, Material.ENDER_EYE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 2.1, 12.5, 1.25,
                                        Particle.SQUID_INK, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 60, 0))),
                        new SimpleSkill("yami_darkvortex", "Vòng Xoáy Ám Hủy (Dark Vortex)", "Triệu hồi siêu lốc bóng tối 12 block hút gom mọi kẻ địch rồi bùng nổ nghiền nát & khóa trái 5 giây!", 16, 42, Material.RESPAWN_ANCHOR,
                                (plugin, p, prof) -> {
                                    SkillEffects.areaWave(plugin, p, prof, 10.5, 6.0, -1.2,
                                            Particle.REVERSE_PORTAL, null, Sound.ENTITY_WITHER_SHOOT, 0, false,
                                            new PotionEffect(PotionEffectType.DARKNESS, 80, 0));
                                    return SkillEffects.fireSpiralVortex(plugin, p, prof, 14, 2.8, 13.5, 0.7,
                                            Particle.SQUID_INK, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 80, 3),
                                            new PotionEffect(PotionEffectType.WEAKNESS, 80, 1));
                                }),
                        new SimpleSkill("yami_darkmatter", "Lãnh Địa Ám Giới", "Trải rộng mái vòm bóng tối 9 block trong 5 giây rút máu & áp chế.", 18, 44, Material.OBSIDIAN,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 9.0, 100, 3.8, 0.3,
                                        Particle.SQUID_INK, null, Sound.ENTITY_WITHER_SHOOT,
                                        new PotionEffect(PotionEffectType.DARKNESS, 70, 0),
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2)))
                ));
    }

    private static DevilFruit createGasuGasu() {
        return new SimpleLogia("gasu_gasu", "Gasu Gasu no Mi", "Trái Khí Gas", "Caesar Clown",
                Material.DRAGON_BREATH, Particle.DRAGON_BREATH,
                "Miễn nhiễm Logia + Miễn nhiễm Độc/Wither + Giảm 50% sát thương rơi nhờ cơ thể khí nhẹ.",
                List.of(
                        new SimpleSkill("gasu_gastille", "Tia Khí Cháy (Gastille)", "Bắn tia khí độc cháy nổ tầm xa.", 7, 24, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.5, 9.5, 0.5,
                                        Particle.DRAGON_BREATH, null, Sound.ENTITY_BLAZE_SHOOT, 60, false,
                                        new PotionEffect(PotionEffectType.POISON, 80, 1))),
                        new SimpleSkill("gasu_bluesword", "Lam Hỏa Kiếm (Blue Sword)", "Vung cánh cung kiếm lửa xanh oxy cực nóng 15 block đốt cháy và đầu độc nặng mục tiêu!", 9, 26, Material.SOUL_TORCH,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 15, 75, 11.0, 0.8,
                                        Particle.SOUL_FIRE_FLAME, null, Sound.ENTITY_BLAZE_SHOOT, 100,
                                        new PotionEffect(PotionEffectType.POISON, 80, 1))),
                        new SimpleSkill("gasu_shinokuni", "Khí Độc Tử Thần (Gas Robe)", "Phóng lốc xoáy khí độc tím bao trùm và hạ độc mục tiêu.", 11, 30, Material.LINGERING_POTION,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 18, 2.4, 10.0, 0.5,
                                        Particle.DRAGON_BREATH, null, Sound.ENTITY_WITHER_SHOOT, 0,
                                        new PotionEffect(PotionEffectType.POISON, 100, 1),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 50, 0))),
                        new SimpleSkill("gasu_gasflight", "Hóa Khí Shinokuni & Phi Hành", "Hóa thân khí độc 10 giây (phồng 1.25x + bay lượn 6 giây + vòng khí độc 3D đầu độc kẻ đến gần)!", 15, 32, Material.DRAGON_BREATH,
                                (plugin, p, prof) -> {
                                    SkillEffects.grantTemporaryFruitFlight(plugin, p, prof, 6_000L, "HÓA KHÍ PHI HÀNH",
                                            Particle.DRAGON_BREATH, null, Sound.ENTITY_PHANTOM_FLAP);
                                    return SkillEffects.activateFruitFormWithVisual(plugin, p, prof,
                                            "gasu_shinokuni", 10_000L, "SHINOKUNI KHÍ ĐỘC",
                                            Particle.DRAGON_BREATH, Color.fromRGB(165, 90, 235), Sound.ENTITY_WITHER_SHOOT,
                                            0, 0,
                                            new PotionEffect(PotionEffectType.SPEED, 200, 1, false, false),
                                            new PotionEffect(PotionEffectType.RESISTANCE, 200, 0, false, false));
                                }),
                        new SimpleSkill("gasu_karakuni", "Rút Cạn Oxy (Karakuni)", "Triển khai vùng chân không 8 block khiến kẻ địch ngạt thở.", 15, 38, Material.GLASS_BOTTLE,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 8.0, 90, 3.6, 0.15,
                                        Particle.DRAGON_BREATH, null, Sound.ENTITY_WITHER_SHOOT,
                                        new PotionEffect(PotionEffectType.WITHER, 60, 1),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1),
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2)))
                ));
    }

    private static DevilFruit createYukiYuki() {
        return new SimpleLogia("yuki_yuki", "Yuki Yuki no Mi", "Trái Tuyết", "Monet",
                Material.SNOW_BLOCK, Particle.WHITE_ASH,
                "Miễn nhiễm Logia + Kháng lạnh tuyệt đối + Đòn đánh thường làm chậm mục tiêu khi hóa Yêu Quái Tuyết.",
                List.of(
                        new SimpleSkill("yuki_rabi", "Thỏ Tuyết (Yuki Rabi)", "Xả liên hoàn 5 đợt cầu tuyết nén.", 6, 20, Material.SNOWBALL,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 3, 18, 3.4,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_SNOW_BREAK,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 1))),
                        new SimpleSkill("yuki_tabira", "Tuyết Đao Trảm (Tabira Yuki)", "Lao vút 12 block vung đôi cánh đao tuyết chém băng làm chậm nặng & mù mắt đối thủ!", 9, 24, Material.FEATHER,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 12, false, 10.5,
                                        Particle.SNOWFLAKE, Sound.BLOCK_GLASS_BREAK,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 40, 0))),
                        new SimpleSkill("yuki_kamakura", "Mái Vòm Tuyết (Kamakura)", "Bọc mái vòm tuyết hộ thể kháng sát thương và đẩy lùi kẻ địch.", 13, 28, Material.POWDER_SNOW_BUCKET,
                                (plugin, p, prof) -> SkillEffects.castDefenseShield(plugin, p, prof, 90, 4.0, 3.5,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_SNOW_BREAK,
                                        new PotionEffect(PotionEffectType.RESISTANCE, 90, 2))),
                        new SimpleSkill("yuki_mannen_monster", "Yêu Quái Tuyết (Mannen Form)", "Biến hình Yêu Quái Tuyết 12 giây (phồng 1.32x + hào quang bão tuyết 3D + Speed II + Strength II)!", 16, 34, Material.BLUE_ICE,
                                (plugin, p, prof) -> SkillEffects.activateFruitFormWithVisual(plugin, p, prof,
                                        "yuki_monster", 12_000L, "YÊU QUÁI TUYẾT (MANNEN)",
                                        Particle.SNOWFLAKE, Color.fromRGB(220, 245, 255), Sound.BLOCK_GLASS_BREAK,
                                        6.5, 9.0,
                                        new PotionEffect(PotionEffectType.SPEED, 240, 1, false, false),
                                        new PotionEffect(PotionEffectType.STRENGTH, 240, 1, false, false),
                                        new PotionEffect(PotionEffectType.RESISTANCE, 240, 1, false, false))),
                        new SimpleSkill("yuki_mannenyuki", "Bão Tuyết Vạn Niên (Fubuki)", "Gọi lãnh địa bão tuyết 8 block trong 5 giây làm mù và đóng băng.", 15, 36, Material.SNOW_BLOCK,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 8.0, 100, 3.5, 0.0,
                                        Particle.WHITE_ASH, null, Sound.BLOCK_SNOW_BREAK,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 3),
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
      description: 'Triển khai đầy đủ 10 Trái Ác Quỷ hệ Zoan (5-6 chiêu mỗi trái, tổng 51 chiêu thức kèm biến hình 3D, Thức Tỉnh & Bay Thật).',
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
                "Hệ Zoan Sát Thủ: Dạng Bán Báo (scale 1.18x) tăng Tốc độ II, Sức mạnh II, Nhảy cao II & Thức Tỉnh dải mây đen Hagoromo!",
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
                        new SimpleSkill("neko_rankyaku", "Lam Cước Báo Đốm (Rankyaku)", "Vung lưỡi đao gió hình trăng khuyết chém xuyên 18 block.", 8, 24, Material.IRON_SWORD,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 18, 65, 10.5, 0.8,
                                        Particle.DUST, Color.fromRGB(165, 225, 255), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0)),
                        new SimpleSkill("neko_rokuogan", "Lục Vương Súng (Rokuogan)", "Tung sóng xung kích nội công cực mạnh cự ly gần.", 15, 40, Material.NETHER_STAR,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 9, 2.2, 13.5, 1.35,
                                        Particle.SONIC_BOOM, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("neko_awakening", "Thức Tỉnh Báo Đốm (Awakened)", "Thức Tỉnh Zoan 14 giây: dải mây đen Hagoromo 3D sau vai, phồng 1.30x, Speed IV + Strength III & sóng cào sát thủ!", 20, 44, Material.NETHERITE_SWORD,
                                (plugin, p, prof) -> {
                                    prof.setZoanHybridActive(true);
                                    return SkillEffects.activateFruitFormWithVisual(plugin, p, prof,
                                            "neko_awakened", 14_000L, "THỨC TỈNH BÁO ĐỐM (AWAKENED)",
                                            Particle.SQUID_INK, Color.fromRGB(30, 30, 38), Sound.ENTITY_RAVAGER_ROAR,
                                            6.5, 12.0,
                                            new PotionEffect(PotionEffectType.SPEED, 280, 3, false, false),
                                            new PotionEffect(PotionEffectType.STRENGTH, 280, 2, false, false),
                                            new PotionEffect(PotionEffectType.JUMP_BOOST, 280, 2, false, false));
                                })
                ));
    }

    private static DevilFruit createToriFalcon() {
        return new SimpleZoan("tori_falcon", "Tori Tori no Mi, Model: Falcon", "Trái Chim – Chim Ưng", "Pell",
                FruitType.ZOAN_NORMAL, Material.FEATHER,
                "Hệ Zoan Chim Ưng: Dạng Bán Thú miễn nhiễm sát thương rơi, nhảy cao, lướt gió & bay thật trên bầu trời!",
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
                                        Particle.CLOUD, Sound.ENTITY_PHANTOM_FLAP)),
                        new SimpleSkill("falcon_talon", "Ưng Trảo Liên Kích", "Tung 6 đợt trảm gió móng vuốt sắc bén từ trên không xuyên 18 block!", 9, 24, Material.FLINT,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 18, 3.8,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PHANTOM_FLAP)),
                        new SimpleSkill("falcon_gale", "Phong Dực Cuồng Phong", "Vỗ cánh tạo lốc xoáy gió lao tới hất tung kẻ địch.", 11, 28, Material.FEATHER,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 18, 2.3, 10.5, 0.85,
                                        Particle.CLOUD, null, Sound.ENTITY_ENDER_DRAGON_FLAP, 0)),
                        new SimpleSkill("falcon_flight", "Đôi Cánh Tự Do (Falcon Flight)", "Giang rộng đôi cánh ưng bay lượn tự do 7 giây trên không trung kèm tốc độ gió!", 15, 28, Material.WIND_CHARGE,
                                (plugin, p, prof) -> SkillEffects.grantTemporaryFruitFlight(plugin, p, prof, 7_000L, "ĐÔI CÁNH CHIM ƯNG",
                                        Particle.CLOUD, null, Sound.ENTITY_ENDER_DRAGON_FLAP,
                                        new PotionEffect(PotionEffectType.SPEED, 140, 2, false, false)))
                ));
    }

    private static DevilFruit createInuWolf() {
        return new SimpleZoan("inu_wolf", "Inu Inu no Mi, Model: Wolf", "Trái Chó – Sói", "Jabra",
                FruitType.ZOAN_NORMAL, Material.BONE,
                "Hệ Zoan Sói: Dạng Bán Sói tăng Tốc độ II, Sức mạnh II và khả năng hút máu khi xé xác mục tiêu.",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.getWorld().spawnParticle(Particle.LARGE_SMOKE, p.getLocation().add(0, 0.9, 0), 3, 0.3, 0.3, 0.3, 0.01);
                },
                List.of(
                        new SimpleSkill("wolf_hybrid", "Dạng Bán Sói", "Bật/tắt biến hình Sói hung dữ.", 2, 10, Material.BONE,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Bán Sói", Sound.ENTITY_WOLF_GROWL, Particle.CRIT)),
                        new SimpleSkill("wolf_claw", "Thập Chỉ Súng (Jusshigan)", "Liên hoàn 5 cú đâm móng vuốt tốc độ cao.", 7, 24, Material.FLINT,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 3, 11, 3.6,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP)),
                        new SimpleSkill("wolf_fang", "Sói Điên Xé Xác (Garo Fang)", "Lao vọt 11 block cắn xé gây chảy máu (Wither) đồng thời hồi ngay 3 máu cho bản thân!", 10, 26, Material.IRON_SWORD,
                                (plugin, p, prof) -> {
                                    AttributeInstance maxHp = p.getAttribute(Attribute.MAX_HEALTH);
                                    double cap = maxHp != null ? maxHp.getValue() : 20.0;
                                    p.setHealth(Math.min(cap, p.getHealth() + 3.0));
                                    p.getWorld().spawnParticle(Particle.HEART, p.getLocation().add(0, 1.6, 0), 5, 0.4, 0.3, 0.4, 0.02);
                                    return SkillEffects.dashOrBlink(plugin, p, prof, 11, false, 11.0,
                                            Particle.CRIT, Sound.ENTITY_WOLF_GROWL,
                                            new PotionEffect(PotionEffectType.WITHER, 60, 1));
                                }),
                        new SimpleSkill("wolf_howl", "Sói Tru Thiết Khối (Tekkai Kenpo)", "Gầm hú làm yếu đối thủ và bật giáp Thiết Khối hộ thể 4 giây.", 13, 30, Material.BONE_BLOCK,
                                (plugin, p, prof) -> {
                                    SkillEffects.areaWave(plugin, p, prof, 6.0, 8.5, 0.75,
                                            Particle.CRIT, null, Sound.ENTITY_WOLF_GROWL, 0, false,
                                            new PotionEffect(PotionEffectType.WEAKNESS, 70, 1));
                                    return SkillEffects.castDefenseShield(plugin, p, prof, 80, 3.5, 3.0,
                                            Particle.LARGE_SMOKE, null, Sound.ITEM_SHIELD_BLOCK,
                                            new PotionEffect(PotionEffectType.RESISTANCE, 80, 2));
                                }),
                        new SimpleSkill("wolf_moonrush", "Cuồng Phong Lang Tộc (Lupus Fall)", "Phóng cầu xung kích đầu sói nổ tung diện rộng 7 block đẩy văng toàn bộ kẻ địch!", 16, 36, Material.NETHER_STAR,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 19, 2.3, 13.0, 1.25,
                                        Particle.SONIC_BOOM, null, Sound.ENTITY_WOLF_GROWL, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1)))
                ));
    }

    private static DevilFruit createUshiGiraffe() {
        return new SimpleZoan("ushi_giraffe", "Ushi Ushi no Mi, Model: Giraffe", "Trái Bò – Hươu Cao Cổ", "Kaku",
                FruitType.ZOAN_NORMAL, Material.LEATHER,
                "Hệ Zoan Hươu Cao Cổ: Kết hợp Lục Thức, tăng Kháng sát thương, Sức mạnh & Thức Tỉnh dải mây đen!",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 0, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 1, true, false));
                },
                List.of(
                        new SimpleSkill("giraffe_hybrid", "Dạng Bán Thú Hươu", "Bật/tắt dạng Hươu Cao Cổ tăng độ cứng.", 2, 10, Material.LEATHER,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Hươu Cao Cổ", Sound.ENTITY_IRON_GOLEM_ATTACK, Particle.CLOUD)),
                        new SimpleSkill("giraffe_bigan", "Tỵ Thương Xuyên Phá (Bigan)", "Phóng cú đâm mũi siêu tốc xuyên thủng 18 block.", 8, 24, Material.POINTED_DRIPSTONE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.4, 11.5, 1.0,
                                        Particle.CRIT, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false)),
                        new SimpleSkill("giraffe_rankyaku_rain", "Mưa Lam Cước (Kirimanjaro)", "Xả liên hoàn 6 lưỡi đao gió Lục Thức chém xuyên 20 block!", 9, 26, Material.IRON_SWORD,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 20, 3.9,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP)),
                        new SimpleSkill("giraffe_amanedachi", "Lam Cước Chu Vi (Amanedachi)", "Xoay người tung trảm khí 360 độ cắt ngang mọi mục tiêu.", 10, 30, Material.IRON_AXE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 7.0, 11.0, 0.85,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false)),
                        new SimpleSkill("giraffe_awakening", "Thức Tỉnh Hươu Cao Cổ (Awakened)", "Thức Tỉnh Zoan 12 giây: mây đen Hagoromo 3D, phồng 1.42x, Resistance III + Strength III & sóng trảm 360 độ!", 19, 42, Material.NETHERITE_AXE,
                                (plugin, p, prof) -> {
                                    prof.setZoanHybridActive(true);
                                    return SkillEffects.activateFruitFormWithVisual(plugin, p, prof,
                                            "giraffe_awakened", 12_000L, "THỨC TỈNH HƯƠU CAO CỔ (AWAKENED)",
                                            Particle.SWEEP_ATTACK, Color.fromRGB(45, 45, 55), Sound.ENTITY_IRON_GOLEM_ATTACK,
                                            7.5, 12.5,
                                            new PotionEffect(PotionEffectType.RESISTANCE, 240, 2, false, false),
                                            new PotionEffect(PotionEffectType.STRENGTH, 240, 2, false, false),
                                            new PotionEffect(PotionEffectType.SPEED, 240, 1, false, false));
                                })
                ));
    }

    private static DevilFruit createRyuPteranodon() {
        return new SimpleZoan("ryu_pteranodon", "Ryu Ryu no Mi, Model: Pteranodon", "Trái Khủng Long – Thằn Lằn Bay", "King",
                FruitType.ZOAN_ANCIENT, Material.COAL,
                "Zoan Cổ Đại: Da vảy siêu bền (Resistance II), miễn nhiễm rơi & kháng lửa kết hợp không chiến bùng nổ!",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 30, 0, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.FIRE_RESISTANCE, 30, 0, true, false));
                    p.getWorld().spawnParticle(Particle.FLAME, p.getLocation().add(0, 1.2, 0), 4, 0.35, 0.4, 0.35, 0.02);
                },
                List.of(
                        new SimpleSkill("ptera_hybrid", "Dạng Thằn Lằn Bay", "Bật/tắt dạng Cổ Đại siêu bền và lướt gió.", 2, 12, Material.PHANTOM_MEMBRANE,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Thằn Lằn Bay", Sound.ENTITY_ENDER_DRAGON_GROWL, Particle.FLAME)),
                        new SimpleSkill("ptera_tempura", "Bắn Mỏ Siêu Tốc (Tempuraudon)", "Phóng cú đâm siêu thanh xuyên 20 block.", 8, 26, Material.ARROW,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 20, 1.5, 11.5, 1.0,
                                        Particle.CRIT, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false)),
                        new SimpleSkill("ptera_barizodon", "Vũ Tiễn Bão Lửa (Tankyudon)", "Tung 6 đợt trảm khí rực lửa oanh tạc mục tiêu phía trước.", 10, 28, Material.BLAZE_POWDER,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 21, 4.0,
                                        Particle.FLAME, null, Sound.ENTITY_BLAZE_SHOOT)),
                        new SimpleSkill("ptera_skyflight", "Không Chiến Hỏa Dực (Sky Flight)", "Bay thật 7 giây bằng đôi cánh Cổ Đại bốc lửa kèm tốc độ không chiến siêu hạng!", 14, 30, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> {
                                    SkillEffects.areaWave(plugin, p, prof, 5.5, 8.0, 0.85,
                                            Particle.FLAME, null, Sound.ENTITY_ENDER_DRAGON_FLAP, 80, true);
                                    return SkillEffects.grantTemporaryFruitFlight(plugin, p, prof, 7_000L, "KHÔNG CHIẾN HỎA DỰC",
                                            Particle.FLAME, null, Sound.ENTITY_ENDER_DRAGON_FLAP,
                                            new PotionEffect(PotionEffectType.SPEED, 140, 2, false, false),
                                            new PotionEffect(PotionEffectType.RESISTANCE, 140, 1, false, false));
                                }),
                        new SimpleSkill("ptera_karyudon", "Hỏa Long Hoàng (Karyudon)", "Phóng rồng lửa dung nham xoáy lao tới bùng nổ dữ dội.", 16, 42, Material.BLAZE_POWDER,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 21, 2.5, 13.5, 0.65,
                                        Particle.LAVA, null, Sound.ENTITY_ENDER_DRAGON_GROWL, 120))
                ));
    }

    private static DevilFruit createZouMammoth() {
        return new SimpleZoan("zou_mammoth", "Zou Zou no Mi, Model: Mammoth", "Trái Voi – Voi Ma Mút", "Jack",
                FruitType.ZOAN_ANCIENT, Material.BONE_BLOCK,
                "Zoan Cổ Đại: Độ bền khủng khiếp (Resistance II + Strength II + scale 1.52x) khi bật dạng Voi Ma Mút.",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 1, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.getWorld().spawnParticle(Particle.CLOUD, p.getLocation().add(0, 0.4, 0), 4, 0.5, 0.2, 0.5, 0.02);
                },
                List.of(
                        new SimpleSkill("mammoth_hybrid", "Dạng Voi Ma Mút", "Bật/tắt dạng Ma Mút tăng giáp và sức mạnh.", 2, 12, Material.BONE_BLOCK,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Dạng Voi Ma Mút", Sound.ENTITY_IRON_GOLEM_ATTACK, Particle.CLOUD)),
                        new SimpleSkill("mammoth_stampede", "Địa Chấn Voi Ma Mút", "Ủi mạnh về trước hất tung toàn bộ kẻ địch và giáng địa chấn.", 9, 28, Material.ANVIL,
                                (plugin, p, prof) -> {
                                    SkillEffects.dashOrBlink(plugin, p, prof, 8, false, 0, Particle.CLOUD, Sound.ENTITY_IRON_GOLEM_ATTACK);
                                    return SkillEffects.areaWave(plugin, p, prof, 6.5, 12.0, 1.15,
                                            Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true);
                                }),
                        new SimpleSkill("mammoth_trunk", "Vòi Voi Quét Hoang", "Vung cánh cung chấn động cực rộng thổi bay kẻ địch phía trước.", 11, 30, Material.ANVIL,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 13, 95, 11.5, 1.35,
                                        Particle.CLOUD, null, Sound.ENTITY_IRON_GOLEM_ATTACK, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2))),
                        new SimpleSkill("mammoth_roar", "Tiếng Rống Cổ Đại (Mammoth Roar)", "Gầm vang 9 block làm choáng & suy yếu địch đồng thời bật Resistance III + Absorption II trong 8 giây!", 15, 34, Material.BELL,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 160, 2));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.ABSORPTION, 160, 1));
                                    return SkillEffects.areaWave(plugin, p, prof, 9.0, 9.0, 1.0,
                                            Particle.SONIC_BOOM, null, Sound.ENTITY_RAVAGER_ROAR, 0, false,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 80, 3),
                                            new PotionEffect(PotionEffectType.WEAKNESS, 80, 1));
                                }),
                        new SimpleSkill("mammoth_meteor_stomp", "Giẫm Nát Đại Địa (Quake Stomp)", "Bật cao rồi giáng siêu địa chấn 9 block hất tung toàn bộ kẻ địch xung quanh!", 18, 42, Material.POLISHED_BLACKSTONE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 9.0, 14.5, 1.35,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 3)))
                ));
    }

    private static DevilFruit createToriPhoenix() {
        return new SimpleZoan("tori_phoenix", "Tori Tori no Mi, Model: Phoenix", "Trái Chim – Phượng Hoàng", "Marco",
                FruitType.ZOAN_MYTHICAL, Material.SOUL_TORCH,
                "Zoan Thần Thoại: Lửa xanh tái tạo (Regen II + Kháng lửa + Miễn rơi) + Tự hồi 6 máu khi HP dưới 25% (hồi 45s) + Bay Phượng Hoàng!",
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
                        new SimpleSkill("phoenix_bluebird", "Xung Kích (Blue Bird)", "Lao như chớp kèm sóng lửa xanh đánh văng đối thủ.", 9, 28, Material.SOUL_CAMPFIRE,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 11, false, 11.5,
                                        Particle.SOUL_FIRE_FLAME, Sound.ENTITY_BLAZE_SHOOT)),
                        new SimpleSkill("phoenix_heal", "Ngọn Lửa Tái Tạo", "Chữa lành tức thì 8 máu cho bản thân và đồng minh gần đó.", 12, 30, Material.GOLDEN_APPLE,
                                (plugin, p, prof) -> {
                                    AttributeInstance pMax = p.getAttribute(Attribute.MAX_HEALTH);
                                    double pCap = pMax != null ? pMax.getValue() : 20.0;
                                    p.setHealth(Math.min(pCap, p.getHealth() + 8.0));
                                    SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 3.2, 24, Particle.SOUL_FIRE_FLAME, null);
                                    p.getWorld().spawnParticle(Particle.SOUL_FIRE_FLAME, p.getLocation().add(0, 1, 0), 34, 1.5, 1.0, 1.5, 0.04);
                                    p.getWorld().spawnParticle(Particle.HEART, p.getLocation().add(0, 1.8, 0), 10, 0.7, 0.4, 0.7, 0.02);
                                    p.getWorld().playSound(p.getLocation(), Sound.ENTITY_PLAYER_LEVELUP, 0.9f, 1.4f);
                                    for (Entity e : p.getWorld().getNearbyEntities(p.getLocation(), 5.5, 4.0, 5.5)) {
                                        if (e instanceof Player ally && !ally.equals(p)) {
                                            AttributeInstance aMax = ally.getAttribute(Attribute.MAX_HEALTH);
                                            double aCap = aMax != null ? aMax.getValue() : 20.0;
                                            ally.setHealth(Math.min(aCap, ally.getHealth() + 6.0));
                                            ally.getWorld().spawnParticle(Particle.HEART, ally.getLocation().add(0, 1.6, 0), 6, 0.4, 0.3, 0.4, 0.02);
                                        }
                                    }
                                    return true;
                                }),
                        new SimpleSkill("phoenix_brand", "Khiên Lửa Bất Tử (Fuji Azami)", "Tạo vòng xoay lửa xanh hộ thể 4.5 giây chống chịu và phản đẩy.", 15, 34, Material.SOUL_LANTERN,
                                (plugin, p, prof) -> SkillEffects.castDefenseShield(plugin, p, prof, 90, 4.2, 3.5,
                                        Particle.SOUL_FIRE_FLAME, null, Sound.ENTITY_BLAZE_SHOOT,
                                        new PotionEffect(PotionEffectType.RESISTANCE, 90, 2),
                                        new PotionEffect(PotionEffectType.REGENERATION, 90, 2))),
                        new SimpleSkill("phoenix_flight", "Phượng Hoàng Tái Sinh (Phoenix Flight)", "Bay thật 8 giây trên bầu trời với đôi cánh lửa xanh rực sáng, liên tục hồi máu cho bản thân & đồng minh!", 17, 32, Material.SOUL_TORCH,
                                (plugin, p, prof) -> {
                                    for (Entity e : p.getWorld().getNearbyEntities(p.getLocation(), 6.0, 4.0, 6.0)) {
                                        if (e instanceof Player ally && !ally.equals(p)) {
                                            ally.addPotionEffect(new PotionEffect(PotionEffectType.REGENERATION, 120, 1));
                                            ally.getWorld().spawnParticle(Particle.HEART, ally.getLocation().add(0, 1.5, 0), 4, 0.3, 0.3, 0.3, 0.02);
                                        }
                                    }
                                    return SkillEffects.grantTemporaryFruitFlight(plugin, p, prof, 8_000L, "PHƯỢNG HOÀNG LỬA XANH PHI HÀNH",
                                            Particle.SOUL_FIRE_FLAME, null, Sound.ENTITY_BLAZE_SHOOT,
                                            new PotionEffect(PotionEffectType.REGENERATION, 160, 2, false, false),
                                            new PotionEffect(PotionEffectType.SPEED, 160, 1, false, false));
                                })
                ));
    }

    private static DevilFruit createUoSeiryu() {
        return new SimpleZoan("uo_seiryu", "Uo Uo no Mi, Model: Seiryu", "Trái Cá – Thanh Long", "Kaido",
                FruitType.ZOAN_MYTHICAL, Material.PRISMARINE_CRYSTALS,
                "Zoan Thần Thoại: Vảy Thanh Long siêu cứng (Resistance II + Strength II + scale 1.48x) & Mây Lửa Hỏa Long Đại Cự!",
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
                        new SimpleSkill("seiryu_kaifu", "Lưỡi Gió (Kaifu)", "Bắn liên hoàn 5 lưỡi gió chém xuyên mục tiêu.", 8, 26, Material.WIND_CHARGE,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 3, 20, 3.8,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP)),
                        new SimpleSkill("seiryu_bolo", "Hơi Thở Nhiệt (Bolo Breath)", "Phun tia nhiệt hỏa long xoắn ốc tầm 24 block nổ cực mạnh.", 14, 42, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 24, 2.2, 14.5, 1.2,
                                        Particle.FLAME, null, Sound.ENTITY_ENDER_DRAGON_GROWL, 140, false)),
                        new SimpleSkill("seiryu_raimei", "Lôi Minh Bát Quái (Thunder Bagua)", "Lao vút tốc độ sấm sét 13 block giáng đòn chùy lôi điện hủy diệt.", 14, 38, Material.NETHERITE_AXE,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 13, false, 15.0,
                                        Particle.ELECTRIC_SPARK, Sound.ENTITY_LIGHTNING_BOLT_THUNDER,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2))),
                        new SimpleSkill("seiryu_tatsumaki", "Long Quyển Phong (Tatsumaki)", "Triệu hồi siêu lốc xoáy Thanh Long cuốn phăng kẻ địch.", 16, 40, Material.HEART_OF_THE_SEA,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 22, 3.0, 13.0, 0.95,
                                        Particle.DUST, Color.fromRGB(45, 210, 205), Sound.ENTITY_ENDER_DRAGON_FLAP, 0,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("seiryu_flameclouds", "Hỏa Long Đại Cự (Flaming Drum Dragon)", "Triệu hồi Mây Lửa bay 8 giây & hóa Hỏa Long Đại Cự 12 giây (scale 1.72x + hào quang dung nham thiêu đốt kẻ địch xung quanh)!", 24, 52, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> {
                                    prof.setZoanHybridActive(true);
                                    SkillEffects.grantTemporaryFruitFlight(plugin, p, prof, 8_000L, "MÂY LỬA THANH LONG",
                                            Particle.FLAME, null, Sound.ENTITY_ENDER_DRAGON_GROWL);
                                    return SkillEffects.activateFruitFormWithVisual(plugin, p, prof,
                                            "seiryu_flame_dragon", 12_000L, "HỎA LONG ĐẠI CỰ (FLAMING DRUM DRAGON)",
                                            Particle.LAVA, Color.fromRGB(255, 85, 25), Sound.ENTITY_ENDER_DRAGON_GROWL,
                                            8.5, 15.5,
                                            new PotionEffect(PotionEffectType.RESISTANCE, 240, 2, false, false),
                                            new PotionEffect(PotionEffectType.STRENGTH, 240, 2, false, false),
                                            new PotionEffect(PotionEffectType.FIRE_RESISTANCE, 240, 0, false, false));
                                })
                ));
    }

    private static DevilFruit createHitoDaibutsu() {
        return new SimpleZoan("hito_daibutsu", "Hito Hito no Mi, Model: Daibutsu", "Trái Người – Đại Phật", "Sengoku",
                FruitType.ZOAN_MYTHICAL, Material.GOLD_BLOCK,
                "Zoan Thần Thoại: Hóa tượng Đại Phật vàng (scale 1.75x) tăng giáp tối đa (Resistance III) và sức mạnh.",
                p -> {
                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 2, true, false));
                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                    p.getWorld().spawnParticle(Particle.DUST, p.getLocation().add(0, 1.2, 0), 6, 0.5, 0.6, 0.5, 0,
                            new Particle.DustOptions(Color.fromRGB(255, 210, 50), 1.5f));
                },
                List.of(
                        new SimpleSkill("daibutsu_hybrid", "Hóa Đại Phật Vàng", "Bật/tắt dạng Đại Phật tăng giáp cực đại.", 2, 14, Material.GOLD_INGOT,
                                (plugin, p, prof) -> SkillEffects.toggleZoanForm(plugin, p, prof, "Đại Phật Vàng", Sound.BLOCK_AMETHYST_BLOCK_CHIME, Particle.END_ROD)),
                        new SimpleSkill("daibutsu_palm", "Như Lai Thần Chưởng", "Vung cánh cung kim quang chưởng lực quét sạch 18 block.", 9, 30, Material.GOLD_BLOCK,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 18, 85, 12.0, 1.2,
                                        Particle.DUST, Color.fromRGB(255, 220, 70), Sound.ENTITY_WARDEN_SONIC_BOOM, 0)),
                        new SimpleSkill("daibutsu_shockwave", "Sóng Xung Kích Đại Phật", "Phóng sóng xung kích vàng khổng lồ thổi bay kẻ địch.", 11, 36, Material.BELL,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 2.8, 13.5, 1.4,
                                        Particle.DUST, Color.fromRGB(255, 215, 65), Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2))),
                        new SimpleSkill("daibutsu_sanctuary", "Kim Thân Hộ Thể", "Triển khai pháp giới ánh vàng 8 block trong 5 giây chấn áp liên tục.", 17, 42, Material.BELL,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 100, 2));
                                    return SkillEffects.castDomainDome(plugin, p, prof, 8.0, 100, 3.6, 0.0,
                                            Particle.DUST, Color.fromRGB(255, 215, 60), Sound.BLOCK_BEACON_ACTIVATE,
                                            new PotionEffect(PotionEffectType.WEAKNESS, 60, 1));
                                }),
                        new SimpleSkill("daibutsu_buddha_wrath", "Phật Nộ Hàng Ma (Golden Wrath)", "Xả liên hoàn 5 sóng xung kích kim quang oanh tạc & bọc giáp Absorption II hộ thể!", 18, 44, Material.ENCHANTED_GOLDEN_APPLE,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.ABSORPTION, 160, 1));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 120, 2));
                                    return SkillEffects.fireBarrage(plugin, p, prof, 5, 4, 22, 5.2,
                                            Particle.DUST, Color.fromRGB(255, 218, 70), Sound.ENTITY_WARDEN_SONIC_BOOM,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 50, 2));
                                })
                ));
    }

    private static DevilFruit createInuOkuchi() {
        return new SimpleZoan("inu_okuchi", "Inu Inu no Mi, Model: Okuchi no Makami", "Trái Chó – Thần Sói", "Yamato",
                FruitType.ZOAN_MYTHICAL, Material.ICE,
                "Zoan Thần Thoại: Thần Sói bảo hộ Wano tăng Tốc độ II, Sức mạnh II, giáp băng & dải lụa Hagoromo 3D.",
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
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2))),
                        new SimpleSkill("okuchi_mirror", "Kính Sơn Hộ Giá (Kagamiyama)", "Bao phủ lớp băng pha lê 4.5 giây chống chịu và phản đóng băng.", 14, 30, Material.AMETHYST_CLUSTER,
                                (plugin, p, prof) -> SkillEffects.castDefenseShield(plugin, p, prof, 90, 4.0, 3.8,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK,
                                        new PotionEffect(PotionEffectType.RESISTANCE, 90, 2))),
                        new SimpleSkill("okuchi_frost_wolf", "Thần Sói Lãnh Địa Băng (Namuji)", "Triển khai lãnh địa băng tuyết Thần Sói 9 block trong 5 giây đóng băng toàn bộ kẻ địch & tăng giáp băng!", 18, 42, Material.PACKED_ICE,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 120, 1));
                                    SkillEffects.freezeNearbyWaterTemporary(plugin, p.getLocation(), 8);
                                    return SkillEffects.castDomainDome(plugin, p, prof, 9.0, 100, 4.0, 0.0,
                                            Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 80, 4),
                                            new PotionEffect(PotionEffectType.WEAKNESS, 80, 1));
                                })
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
      description: 'Triển khai đầy đủ 12 Trái Ác Quỷ hệ Paramecia (5-8 chiêu mỗi trái, tổng 64 chiêu thức — đủ bộ Gear 1-2-3-4-5 cho Gomu).',
      content: `package com.onepiece.fruits.fruit;

import com.onepiece.fruits.fruit.LogiaFruits.SimpleSkill;
import com.onepiece.fruits.model.FruitType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Color;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.util.Vector;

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
        return new SimpleParamecia("gomu_gomu", "Hito Hito no Mi, Model: Nika (Gomu Gomu)", "Trái Cao Su (Thần Mặt Trời Nika)", "Monkey D. Luffy",
                Material.SLIME_BALL,
                "Đủ bộ Gear 1 → 2 → 3 → 4 (Boundman/Snakeman) → 5 (Thần Mặt Trời Nika): Miễn nhiễm sét đánh, giảm 75% sát thương rơi & tự cường hóa Pistol/Gatling theo Gear đang bật!",
                List.of(
                        // Slot 0 (Lv.0) — Gear 1: Pistol (tự động biến hóa theo Gear 1/2/3/4 Boundman/4 Snakeman/5 Nika!)
                        new SimpleSkill("gomu_pistol", "Gear 1: Gomu Gomu no Pistol", "Vươn tay cao su đấm xa 16 block; tự biến hóa theo Gear đang bật (Jet Pistol → Gigant Pistol → Kong Gun → Dawn Pistol)!", 4, 16, Material.SLIME_BALL,
                                (plugin, p, prof) -> {
                                    int gear = prof.getActiveGomuGear();
                                    if (gear == 2) {
                                        p.sendActionBar(Component.text("★ GEAR 2: GOMU GOMU NO JET PISTOL!", NamedTextColor.RED));
                                        return SkillEffects.fireBeam(plugin, p, prof, 20, 1.7, 10.5, 1.2,
                                                Particle.DUST, Color.fromRGB(255, 110, 130), Sound.ENTITY_BLAZE_SHOOT, 0, false);
                                    }
                                    if (gear == 3) {
                                        p.sendActionBar(Component.text("★ GEAR 3: GOMU GOMU NO GIGANT PISTOL!", NamedTextColor.GOLD));
                                        return SkillEffects.fireBeam(plugin, p, prof, 19, 2.5, 12.5, 1.5,
                                                Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, false,
                                                new PotionEffect(PotionEffectType.SLOWNESS, 50, 2));
                                    }
                                    if (gear == 4) {
                                        if (prof.isGomuSnakeman()) {
                                            p.sendActionBar(Component.text("★ GEAR 4 SNAKEMAN: GOMU GOMU NO CULVERIN!", NamedTextColor.DARK_RED));
                                            return SkillEffects.fireBeam(plugin, p, prof, 24, 1.8, 12.0, 1.25,
                                                    Particle.DUST, Color.fromRGB(220, 25, 45), Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                                    new PotionEffect(PotionEffectType.WEAKNESS, 50, 1));
                                        }
                                        p.sendActionBar(Component.text("★ GEAR 4 BOUNDMAN: GOMU GOMU NO KONG GUN!", NamedTextColor.DARK_RED));
                                        return SkillEffects.fireBeam(plugin, p, prof, 22, 2.6, 13.5, 1.7,
                                                Particle.SONIC_BOOM, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                                new PotionEffect(PotionEffectType.SLOWNESS, 60, 2));
                                    }
                                    if (gear == 5) {
                                        p.sendActionBar(Component.text("☀ GEAR 5 NIKA: GOMU GOMU NO DAWN PISTOL!", NamedTextColor.WHITE));
                                        return SkillEffects.fireBeam(plugin, p, prof, 24, 2.5, 14.5, 1.65,
                                                Particle.END_ROD, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0, true,
                                                new PotionEffect(PotionEffectType.SLOWNESS, 60, 2));
                                    }
                                    return SkillEffects.fireBeam(plugin, p, prof, 16, 1.5, 8.5, 1.05,
                                            Particle.CLOUD, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false);
                                }),
                        // Slot 1 (Lv.0) — Gear 1: Gatling (tự động nâng cấp theo Gear 1/2/3/4/5!)
                        new SimpleSkill("gomu_gatling", "Gear 1: Gomu Gomu no Gatling", "Tung 7 cú đấm cao su liên hoàn; tự nâng cấp theo Gear (Jet Gatling → Elephant Gatling → Kong Organ/Mamba → Dawn Gatling)!", 8, 26, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> {
                                    int gear = prof.getActiveGomuGear();
                                    if (gear == 2) {
                                        p.sendActionBar(Component.text("★ GEAR 2: GOMU GOMU NO JET GATLING!", NamedTextColor.RED));
                                        return SkillEffects.fireBarrage(plugin, p, prof, 9, 2, 16, 3.4,
                                                Particle.DUST, Color.fromRGB(255, 120, 140), Sound.ENTITY_BLAZE_SHOOT);
                                    }
                                    if (gear == 3) {
                                        p.sendActionBar(Component.text("★ GEAR 3: GOMU GOMU NO ELEPHANT GATLING!", NamedTextColor.GOLD));
                                        return SkillEffects.fireBarrage(plugin, p, prof, 8, 3, 17, 4.4,
                                                Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE,
                                                new PotionEffect(PotionEffectType.SLOWNESS, 40, 1));
                                    }
                                    if (gear == 4) {
                                        if (prof.isGomuSnakeman()) {
                                            p.sendActionBar(Component.text("★ GEAR 4 SNAKEMAN: BLACK MAMBA!", NamedTextColor.DARK_RED));
                                            return SkillEffects.fireBarrage(plugin, p, prof, 12, 1, 20, 3.6,
                                                    Particle.DUST, Color.fromRGB(215, 25, 45), Sound.ENTITY_PLAYER_ATTACK_SWEEP);
                                        }
                                        p.sendActionBar(Component.text("★ GEAR 4 BOUNDMAN: KONG ORGAN!", NamedTextColor.DARK_RED));
                                        return SkillEffects.fireBarrage(plugin, p, prof, 9, 2, 19, 4.6,
                                                Particle.CRIT, null, Sound.ENTITY_WARDEN_SONIC_BOOM,
                                                new PotionEffect(PotionEffectType.SLOWNESS, 45, 2));
                                    }
                                    if (gear == 5) {
                                        p.sendActionBar(Component.text("☀ GEAR 5 NIKA: DAWN GATLING!", NamedTextColor.WHITE));
                                        return SkillEffects.fireBarrage(plugin, p, prof, 11, 2, 22, 4.8,
                                                Particle.END_ROD, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER,
                                                new PotionEffect(PotionEffectType.WEAKNESS, 50, 1));
                                    }
                                    return SkillEffects.fireBarrage(plugin, p, prof, 7, 2, 12, 3.0,
                                            Particle.CRIT, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP);
                                }),
                        // Slot 2 (Lv.1) — Gear 2
                        new SimpleSkill("gomu_gear2", "Gear 2: Tăng Tốc Hơi Nước", "Kích hoạt Gear 2 trong 15 giây: toàn thân bốc hơi nước hồng 3D, Speed III + Strength II + giảm 20% hồi chiêu Gomu!", 14, 26, Material.REDSTONE,
                                (plugin, p, prof) -> {
                                    prof.activateGomuGear(2, 15_000L);
                                    if (plugin.getVisualAuraManager() != null) {
                                        plugin.getVisualAuraManager().updatePlayerScale(p, prof);
                                    }
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 300, 2, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 300, 1, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 300, 1, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.HASTE, 300, 1, false, false));
                                    SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.8, 24, Particle.CLOUD, null);
                                    SkillEffects.spawnFx(p.getWorld(), p.getLocation().add(0, 1.0, 0), Particle.DUST,
                                            new Particle.DustOptions(Color.fromRGB(255, 115, 135), 1.5f), 32, 0.7, 0.9, 0.7, 0.04);
                                    p.getWorld().playSound(p.getLocation(), Sound.ENTITY_BLAZE_SHOOT, 1.0f, 1.35f);
                                    p.sendActionBar(Component.text("★ KÍCH HOẠT GEAR 2 (15s) — Giảm 20% hồi chiêu & Tăng tốc!", NamedTextColor.RED));
                                    return true;
                                }),
                        // Slot 3 (Lv.2) — Gear 2: Red Hawk
                        new SimpleSkill("gomu_redhawk", "Gear 2: Hỏa Ưng Quyền (Red Hawk)", "Lao vọt 12 block tung cú đấm Haki bốc cháy gây vụ nổ lửa đẩy bay kẻ địch.", 11, 32, Material.FIRE_CORAL,
                                (plugin, p, prof) -> {
                                    if (prof.getActiveGomuGear() < 2) {
                                        prof.activateGomuGear(2, 6_000L);
                                    }
                                    return SkillEffects.dashOrBlink(plugin, p, prof, 12, false, 12.5,
                                            Particle.FLAME, Sound.ENTITY_GENERIC_EXPLODE);
                                }),
                        // Slot 4 (Lv.3) — Gear 3: Bone Balloon + Elephant Gun
                        new SimpleSkill("gomu_gear3", "Gear 3: Bóng Xương (Elephant Gun)", "Kích hoạt Gear 3 trong 12 giây: phồng cơ thể 1.28x bọc Haki đen-đỏ, Resistance II + Strength III & giáng Elephant Gun nghiền nát 7.5 block!", 16, 36, Material.ANVIL,
                                (plugin, p, prof) -> {
                                    prof.activateGomuGear(3, 12_000L);
                                    if (plugin.getVisualAuraManager() != null) {
                                        plugin.getVisualAuraManager().updatePlayerScale(p, prof);
                                    }
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 240, 2, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 240, 1, false, false));
                                    p.sendActionBar(Component.text("★ GEAR 3: ELEPHANT GUN (12s — Phồng Khổng Lồ 1.28x)!", NamedTextColor.GOLD));
                                    return SkillEffects.areaWave(plugin, p, prof, 7.5, 13.5, 1.45,
                                            Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 60, 2));
                                }),
                        // Slot 5 (Lv.4) — Gear 4: Boundman / Snakeman (Shift + Dùng để chuyển dạng)
                        new SimpleSkill("gomu_gear4", "Gear 4: Boundman / Snakeman", "Kích hoạt Gear 4 trong 15 giây (Ngồi + Dùng để đổi Boundman ↔ Snakeman): phồng cơ bắp 1.38x bọc Haki đỏ-đen + mây hơi nước + bay 5s + phóng King Kong Gun / Python!", 20, 44, Material.NETHERITE_INGOT,
                                (plugin, p, prof) -> {
                                    boolean snakeman = p.isSneaking() ? prof.toggleGomuSnakeman() : prof.isGomuSnakeman();
                                    prof.activateGomuGear(4, 15_000L);
                                    if (plugin.getVisualAuraManager() != null) {
                                        plugin.getVisualAuraManager().updatePlayerScale(p, prof);
                                    }
                                    SkillEffects.grantTemporaryFruitFlight(plugin, p, prof, 5_000L,
                                            snakeman ? "GEAR 4: SNAKEMAN" : "GEAR 4: BOUNDMAN",
                                            Particle.CLOUD, null, Sound.ENTITY_WARDEN_SONIC_BOOM);
                                    if (snakeman) {
                                        p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 300, 3, false, false));
                                        p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 300, 2, false, false));
                                        p.addPotionEffect(new PotionEffect(PotionEffectType.HASTE, 300, 2, false, false));
                                        p.sendActionBar(Component.text("★ GEAR 4: SNAKEMAN (15s) — Tốc Độ Tối Thượng & Python! (Shift+Dùng để đổi Boundman)", NamedTextColor.RED));
                                        return SkillEffects.fireBarrage(plugin, p, prof, 8, 2, 22, 4.2,
                                                Particle.DUST, Color.fromRGB(220, 25, 45), Sound.ENTITY_WARDEN_SONIC_BOOM,
                                                new PotionEffect(PotionEffectType.SLOWNESS, 50, 2));
                                    }
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 300, 2, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 300, 2, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 300, 2, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.ABSORPTION, 300, 1, false, false));
                                    p.sendActionBar(Component.text("★ GEAR 4: BOUNDMAN (15s) — King Kong Gun! (Shift+Dùng để đổi Snakeman)", NamedTextColor.DARK_RED));
                                    return SkillEffects.fireBeam(plugin, p, prof, 22, 2.8, 14.5, 1.75,
                                            Particle.SONIC_BOOM, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 70, 3),
                                            new PotionEffect(PotionEffectType.WEAKNESS, 60, 1));
                                }),
                        // Slot 6 (Lv.5) — Gear 5: Sun God Nika Awakening
                        new SimpleSkill("gomu_gear5", "Gear 5: Thức Tỉnh Thần Mặt Trời Nika", "Thức Tỉnh Gear 5 trong 18 giây: dải mây trắng Hagoromo + tóc trắng + sét Nika 3D, bay mây 6s, Nhịp Trống Giải Phóng hồi máu/Stamina & giáng sét Dawn Whip!", 24, 48, Material.END_ROD,
                                (plugin, p, prof) -> {
                                    prof.activateGomuGear(5, 18_000L);
                                    if (plugin.getVisualAuraManager() != null) {
                                        plugin.getVisualAuraManager().updatePlayerScale(p, prof);
                                    }
                                    AttributeInstance maxHp = p.getAttribute(Attribute.MAX_HEALTH);
                                    double cap = maxHp != null ? maxHp.getValue() : 20.0;
                                    p.setHealth(Math.min(cap, p.getHealth() + 6.0));
                                    prof.addStamina(25.0);
                                    SkillEffects.grantTemporaryFruitFlight(plugin, p, prof, 6_000L, "GEAR 5: THẦN MẶT TRỜI NIKA",
                                            Particle.CLOUD, null, Sound.UI_TOAST_CHALLENGE_COMPLETE);
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 360, 3, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 360, 3, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 360, 2, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 360, 3, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.REGENERATION, 360, 1, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.ABSORPTION, 360, 2, false, false));
                                    p.getWorld().strikeLightningEffect(p.getLocation());
                                    p.sendActionBar(Component.text("☀ GEAR 5: THỨC TỈNH THẦN MẶT TRỜI NIKA (18s) — NHỊP TRỐNG GIẢI PHÓNG! ☀", NamedTextColor.WHITE));
                                    return SkillEffects.areaWave(plugin, p, prof, 8.5, 14.0, 1.35,
                                            Particle.END_ROD, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0, true,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 70, 2),
                                            new PotionEffect(PotionEffectType.GLOWING, 100, 0));
                                }),
                        // Slot 7 (Lv.6) — Gear 5 Ultimate: Bajrang Gun
                        new SimpleSkill("gomu_bajrang", "Gear 5: Bajrang Gun (Nika)", "Tuyệt kỹ tối thượng giáng nắm đấm khổng lồ Thần Mặt Trời Nika từ bầu trời nghiền nát 8.5 block (+30% uy lực khi đang bật Gear 5)!", 26, 54, Material.SUNFLOWER,
                                (plugin, p, prof) -> {
                                    double dmg = prof.getActiveGomuGear() == 5 ? 21.5 : 16.5;
                                    p.sendActionBar(Component.text("☀ GOMU GOMU NO BAJRANG GUN! ☀", NamedTextColor.GOLD));
                                    return SkillEffects.summonMeteor(plugin, p, prof, 1, dmg, 8.5, Particle.CLOUD);
                                })
                ));
    }

    private static DevilFruit createOpeOpe() {
        return new SimpleParamecia("ope_ope", "Ope Ope no Mi", "Trái Phẫu Thuật", "Trafalgar D. Water Law",
                Material.HEART_OF_THE_SEA,
                "Bậc thầy không gian phẫu thuật ROOM: Khi ROOM đang kích hoạt tăng +20% sát thương & giảm 15% hồi chiêu Ope!",
                List.of(
                        new SimpleSkill("ope_shambles", "Hoán Đổi (Shambles)", "Hoán đổi tức thời vị trí với mục tiêu trong tầm nhìn.", 8, 22, Material.CHORUS_FRUIT,
                                (plugin, p, prof) -> SkillEffects.shamblesSwap(plugin, p, prof, 18.0)),
                        new SimpleSkill("ope_injection", "Mũi Tiêm Chấn Động (Injection Shot)", "Phóng lưỡi kiếm phẫu thuật xuyên thẳng 18 block kèm xung điện.", 9, 26, Material.TRIDENT,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.5, 11.0, 0.9,
                                        Particle.DUST, Color.fromRGB(80, 235, 210), Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("ope_room", "Không Gian ROOM", "Triển khai mái vòm cầu xanh lam 12 block trong 6 giây gây sát thương cắt & cường hóa toàn bộ chiêu Ope!", 12, 26, Material.ENDER_PEARL,
                                (plugin, p, prof) -> {
                                    prof.activateOpeRoom(6_000L);
                                    p.sendActionBar(Component.text("✦ ROOM! (+20% Sát thương & -15% Hồi chiêu Ope trong 6s)", NamedTextColor.AQUA));
                                    return SkillEffects.castDomainDome(plugin, p, prof, 12.0, 120, 3.2, 0.0,
                                            Particle.DUST, Color.fromRGB(60, 195, 255), Sound.BLOCK_AMETHYST_BLOCK_CHIME,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 50, 1));
                                }),
                        new SimpleSkill("ope_takt", "Phẫu Thuật Nâng Vật (Takt & Scan)", "Nhấc bổng mọi kẻ địch trong 10 block lên không trung rồi đập mạnh xuống đất + tự hồi 6 máu phẫu thuật!", 13, 32, Material.HEART_OF_THE_SEA,
                                (plugin, p, prof) -> SkillEffects.castTaktLift(plugin, p, prof, 10.0, 11.5, 6.0)),
                        new SimpleSkill("ope_gamma", "Dao Xung Điện (Gamma Knife)", "Lao tới đâm nhát năng lượng xanh sát thương cực lớn.", 16, 40, Material.DIAMOND_SWORD,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 10, false, 13.5,
                                        Particle.ELECTRIC_SPARK, Sound.ENTITY_WARDEN_SONIC_BOOM,
                                        new PotionEffect(PotionEffectType.WITHER, 80, 1))),
                        new SimpleSkill("ope_puncture", "Thức Tỉnh: Puncture Wille", "Giáng cột sóng không gian xuyên đất trời oanh tạc diện rộng.", 20, 48, Material.BEACON,
                                (plugin, p, prof) -> SkillEffects.castOrbitalStrike(plugin, p, prof, 1, 0.5, 15.5,
                                        Particle.DUST, Color.fromRGB(70, 200, 255), Sound.ENTITY_WARDEN_SONIC_BOOM, true, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 2),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 70, 1)))
                ));
    }

    private static DevilFruit createGuraGura() {
        return new SimpleParamecia("gura_gura", "Gura Gura no Mi", "Trái Chấn Động", "Edward Newgate (Râu Trắng)",
                Material.NETHER_STAR,
                "Trái Paramecia công phá mạnh nhất: 25% đòn đánh thường tạo sóng chấn động nhỏ lan 3 block quanh mục tiêu!",
                List.of(
                        new SimpleSkill("gura_punch", "Đấm Nứt Không Gian", "Đấm vỡ không khí tạo sóng chấn động tầm 14 block.", 8, 28, Material.QUARTZ,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 14, 2.5, 11.5, 1.35,
                                        Particle.SONIC_BOOM, null, Sound.BLOCK_GLASS_BREAK, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2))),
                        new SimpleSkill("gura_helm", "Chấn Động Bọc Quyền (Kabutowari)", "Tạo vùng chấn động liên hoàn 7 block rung chuyển mặt đất.", 13, 34, Material.COBBLESTONE,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 7.0, 80, 3.8, 0.0,
                                        Particle.CLOUD, null, Sound.BLOCK_GLASS_BREAK,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3))),
                        new SimpleSkill("gura_tsunami", "Sóng Thần Chấn Hải (Tsunami)", "Phóng cơn sóng chấn động khổng lồ cuốn phăng 20 block phía trước.", 16, 42, Material.PRISMARINE_CRYSTALS,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 20, 95, 13.5, 1.4,
                                        Particle.DUST, Color.fromRGB(140, 225, 255), Sound.ENTITY_GENERIC_EXPLODE, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2))),
                        new SimpleSkill("gura_seaquake", "Đại Chấn Động (Seaquake)", "Gây địa chấn 10 block hất tung toàn bộ kẻ địch.", 18, 48, Material.ECHO_SHARD,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 10.0, 14.5, 1.25,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 3),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1))),
                        new SimpleSkill("gura_aircrack", "Nứt Vỡ Bầu Trời (Heaven & Earth)", "Chấn nghiêng cả không gian 12 block hất văng toàn bộ mục tiêu lên không trung kèm mù & choáng nặng!", 22, 52, Material.NETHER_STAR,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 12.0, 15.5, 1.55,
                                        Particle.SONIC_BOOM, null, Sound.BLOCK_GLASS_BREAK, 0, true,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 90, 4),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 60, 0),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1)))
                ));
    }

    private static DevilFruit createItoIto() {
        return new SimpleParamecia("ito_ito", "Ito Ito no Mi", "Trái Tơ", "Donquixote Doflamingo",
                Material.STRING,
                "Điều khiển tơ siêu sắc: Miễn nhiễm sát thương rơi khi đu tơ trên không & tự khâu nội tạng chữa thương bằng Thức Tỉnh!",
                List.of(
                        new SimpleSkill("ito_fivecolor", "Tơ Ngũ Sắc (Goshikito)", "Quất cánh cung 5 sợi tơ siêu sắc chém xuyên 18 block.", 6, 22, Material.STRING,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 18, 65, 10.0, 0.65,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0)),
                        new SimpleSkill("ito_skywalk", "Đu Tơ Trên Mây", "Bắn tơ móc lên không trung phóng bản thân về trước.", 7, 18, Material.COBWEB,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 12, false, 0,
                                        Particle.CLOUD, Sound.ENTITY_PHANTOM_FLAP)),
                        new SimpleSkill("ito_overheat", "Roi Tơ Quá Nhiệt (Overheat)", "Quất roi tơ rực cháy tầm xa 24 block thiêu đốt kẻ địch.", 10, 30, Material.LEAD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 24, 1.5, 12.0, 0.9,
                                        Particle.FLAME, null, Sound.ENTITY_BLAZE_SHOOT, 100, false)),
                        new SimpleSkill("ito_birdcage", "Lồng Chim (Torikago)", "Triển khai mái vòm lưới tơ 8 block trói chặt và cắt liên tục.", 16, 38, Material.WHITE_WOOL,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 8.0, 100, 3.8, 0.18,
                                        Particle.CRIT, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 4))),
                        new SimpleSkill("ito_awakening", "Thức Tỉnh: Thập Lục Thần Tơ (God Thread)", "Triệu hồi 6 mũi tơ khổng lồ oanh tạc khu vực ngắm đồng thời tự khâu nội tạng hồi ngay 5 máu!", 19, 44, Material.END_ROD,
                                (plugin, p, prof) -> {
                                    AttributeInstance maxHp = p.getAttribute(Attribute.MAX_HEALTH);
                                    double cap = maxHp != null ? maxHp.getValue() : 20.0;
                                    p.setHealth(Math.min(cap, p.getHealth() + 5.0));
                                    p.getWorld().spawnParticle(Particle.HEART, p.getLocation().add(0, 1.7, 0), 6, 0.4, 0.3, 0.4, 0.02);
                                    return SkillEffects.castOrbitalStrike(plugin, p, prof, 6, 5.0, 10.5,
                                            Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, false, 0,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 60, 2));
                                })
                ));
    }

    private static DevilFruit createZushiZushi() {
        return new SimpleParamecia("zushi_zushi", "Zushi Zushi no Mi", "Trái Trọng Lực", "Issho (Fujitora)",
                Material.AMETHYST_SHARD,
                "Thao túng trường trọng lực: Giảm 50% sát thương rơi, bay lượn bằng trọng lực và kéo thiên thạch từ vũ trụ.",
                List.of(
                        new SimpleSkill("zushi_press", "Đè Trọng Lực (Gravity Press)", "Ép trọng lực cực đại ghim kẻ địch xuống đất.", 9, 26, Material.AMETHYST_SHARD,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 8.0, 9.5, 0.05,
                                        Particle.PORTAL, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 90, 4),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 90, 1))),
                        new SimpleSkill("zushi_ragingtiger", "Mãnh Hổ Trọng Lực (Moko)", "Vung làn sóng trọng lực tím ngang đẩy văng đối thủ trong 20 block.", 10, 28, Material.AMETHYST_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 20, 80, 11.5, 1.45,
                                        Particle.DUST, Color.fromRGB(160, 75, 255), Sound.ENTITY_WARDEN_SONIC_BOOM, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2))),
                        new SimpleSkill("zushi_float", "Phi Hành Trọng Lực (Gravity Flight)", "Tạo trường trọng lực nâng bản thân bay tự do 7 giây đồng thời hất tung kẻ địch xung quanh!", 15, 30, Material.CHORUS_FRUIT,
                                (plugin, p, prof) -> {
                                    SkillEffects.areaWave(plugin, p, prof, 6.5, 8.0, 0.7,
                                            Particle.PORTAL, Color.fromRGB(165, 85, 255), Sound.ENTITY_WARDEN_SONIC_BOOM, 0, true,
                                            new PotionEffect(PotionEffectType.LEVITATION, 40, 1));
                                    return SkillEffects.grantTemporaryFruitFlight(plugin, p, prof, 7_000L, "PHI HÀNH TRỌNG LỰC",
                                            Particle.DUST, Color.fromRGB(165, 85, 255), Sound.BLOCK_BEACON_ACTIVATE);
                                }),
                        new SimpleSkill("zushi_gravwell", "Vực Sâu Trọng Lực (Gravity Well)", "Triển khai trường trọng lực 9 block trong 5 giây đè bẹp kẻ địch.", 16, 38, Material.RESPAWN_ANCHOR,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 9.0, 100, 3.6, 0.25,
                                        Particle.PORTAL, null, Sound.ENTITY_WARDEN_SONIC_BOOM,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 4),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1))),
                        new SimpleSkill("zushi_meteor", "Gọi Thiên Thạch (Meteor)", "Kéo thiên thạch rực lửa giáng thẳng xuống điểm ngắm.", 20, 48, Material.MAGMA_BLOCK,
                                (plugin, p, prof) -> SkillEffects.summonMeteor(plugin, p, prof, 1, 15.0, 7.0, Particle.FLAME))
                ));
    }

    private static DevilFruit createMochiMochi() {
        return new SimpleParamecia("mochi_mochi", "Mochi Mochi no Mi (Đặc biệt)", "Trái Bánh Dày", "Charlotte Katakuri",
                Material.SUGAR,
                "Paramecia Đặc biệt: Khi bật Haki Quan Sát có thêm 18% xác suất tự tách cơ thể Mochi né đòn vật lý miễn phí!",
                List.of(
                        new SimpleSkill("mochi_dodge", "Lách Mochi Tức Thời", "Biến dạng cơ thể lướt né nhanh 8 block.", 6, 16, Material.FEATHER,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 50, 1));
                                    return SkillEffects.dashOrBlink(plugin, p, prof, 8, true, 0,
                                            Particle.CLOUD, Sound.ENTITY_SLIME_SQUISH);
                                }),
                        new SimpleSkill("mochi_barrage", "Liên Hoàn Quyền Mochi", "Xả 6 cú đấm mochi tầm xa liên tiếp.", 7, 24, Material.SUGAR,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 14, 3.3,
                                        Particle.CLOUD, null, Sound.ENTITY_SLIME_SQUISH)),
                        new SimpleSkill("mochi_trap", "Trói Mochi Dẻo Dính", "Phủ mochi dính làm bất động kẻ địch trong 7 block.", 11, 28, Material.WHITE_DYE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 7.0, 7.5, 0.1,
                                        Particle.ITEM_SLIME, null, Sound.ENTITY_SLIME_SQUISH, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 5))),
                        new SimpleSkill("mochi_buzzcut", "Cắt Mochi Bọc Haki (Buzz Cut)", "Xoáy tròn bánh xe mochi bọc Haki lao tới nghiền nát mục tiêu.", 13, 34, Material.SLIME_BLOCK,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 16, 2.2, 13.0, 0.65,
                                        Particle.DUST, Color.fromRGB(235, 225, 240), Sound.ENTITY_SLIME_SQUISH, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 3))),
                        new SimpleSkill("mochi_awakening", "Thức Tỉnh: Vô Song Bánh Dày (Peerless Donuts)", "Triệu hồi vòng bánh mochi nổi không trung xả liên hoàn 8 nắm đấm bọc Haki cực uy lực!", 17, 42, Material.NETHERITE_INGOT,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 8, 2, 20, 4.4,
                                        Particle.DUST, Color.fromRGB(235, 220, 245), Sound.ENTITY_WARDEN_SONIC_BOOM,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2)))
                ));
    }

    private static DevilFruit createNikyuNikyu() {
        return new SimpleParamecia("nikyu_nikyu", "Nikyu Nikyu no Mi", "Trái Đệm Chân Gấu", "Bartholomew Kuma",
                Material.PINK_DYE,
                "Đệm chân gấu: Phản 20% sát thương cận chiến & đẩy nhẹ kẻ đánh mình + Bong Bóng Đau Đớn tự chữa lành!",
                List.of(
                        new SimpleSkill("nikyu_padcannon", "Đạn Áp Suất (Pad Cannon)", "Bắn sóng áp suất tầm xa 20 block hất văng mạnh.", 5, 20, Material.PINK_DYE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 20, 1.6, 9.0, 1.35,
                                        Particle.CLOUD, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false)),
                        new SimpleSkill("nikyu_repel", "Đẩy Lùi Ánh Sáng", "Dịch chuyển chớp nhoáng 14 block kèm đẩy văng kẻ địch.", 9, 22, Material.WIND_CHARGE,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 14, true, 6.5,
                                        Particle.CLOUD, Sound.ENTITY_ENDERMAN_TELEPORT)),
                        new SimpleSkill("nikyu_tsuppari", "Liên Pháo Đệm Thịt (Tsuppari)", "Xả liên hoàn 7 đợt sóng áp suất chân gấu áp đảo đối thủ.", 10, 28, Material.QUARTZ,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 7, 2, 18, 3.4,
                                        Particle.CLOUD, null, Sound.ENTITY_WARDEN_SONIC_BOOM)),
                        new SimpleSkill("nikyu_painbubble", "Bong Bóng Đau Đớn (Pain Repel)", "Đẩy thương tích ra ngoài hồi ngay 10 máu + xóa hiệu ứng xấu rồi phóng bong bóng đau đớn nổ vào địch!", 16, 36, Material.HEART_OF_THE_SEA,
                                (plugin, p, prof) -> SkillEffects.castPainBubble(plugin, p, prof, 10.0, 11.5)),
                        new SimpleSkill("nikyu_ursus", "Bom Khí (Ursus Shock)", "Kích nổ sóng áp suất bán kính 10 block cực uy lực.", 19, 46, Material.END_CRYSTAL,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 10.0, 14.5, 1.45,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true))
                ));
    }

    private static DevilFruit createBariBari() {
        return new SimpleParamecia("bari_bari", "Bari Bari no Mi", "Trái Kết Giới", "Bartolomeo",
                Material.LIGHT_BLUE_STAINED_GLASS,
                "Chuyên gia phòng thủ: Màng kết giới mỏng giảm 12% mọi sát thương vật lý nhận vào!",
                List.of(
                        new SimpleSkill("bari_pistol", "Kết Giới Quyền (Barrier Pistol)", "Bọc nắm đấm kết giới ngọc bích vung cú đấm xung kích cực mạnh.", 7, 22, Material.LIME_STAINED_GLASS,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 13, 60, 11.5, 1.35,
                                        Particle.DUST, Color.fromRGB(95, 240, 180), Sound.ITEM_SHIELD_BLOCK, 0)),
                        new SimpleSkill("bari_crash", "Đập Kết Giới (Barrier Crash)", "Phóng tường kết giới đẩy ủi và nghiền nát kẻ địch.", 8, 24, Material.GLASS,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 16, 2.2, 10.5, 1.25,
                                        Particle.DUST, Color.fromRGB(110, 235, 220), Sound.ITEM_SHIELD_BLOCK, 0, false)),
                        new SimpleSkill("bari_stairs", "Bậc Thang Kết Giới (Barrier Vault)", "Tạo bệ kết giới phóng bản thân lao vọt 12 block lên không trung & nhận Absorption II trong 6 giây!", 10, 22, Material.LIGHT_BLUE_STAINED_GLASS,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.ABSORPTION, 120, 1));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 100, 0));
                                    return SkillEffects.dashOrBlink(plugin, p, prof, 12, false, 6.0,
                                            Particle.END_ROD, Sound.ITEM_SHIELD_BLOCK);
                                }),
                        new SimpleSkill("bari_shield", "Khiên Kết Giới", "Bọc quả cầu kết giới (Resistance IV) 4.5 giây và phản đẩy kẻ địch gần.", 14, 28, Material.SHIELD,
                                (plugin, p, prof) -> SkillEffects.castDefenseShield(plugin, p, prof, 90, 4.5, 4.0,
                                        Particle.DUST, Color.fromRGB(115, 245, 205), Sound.ITEM_SHIELD_BLOCK,
                                        new PotionEffect(PotionEffectType.RESISTANCE, 90, 3))),
                        new SimpleSkill("bari_dome", "Lồng Kết Giới Nghiền Ép (Barrier Dome)", "Nhốt kẻ địch trong lồng kết giới ngọc bích 7.5 block ép sát gây sát thương nghiền nát liên tục!", 17, 38, Material.BEACON,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 7.5, 100, 3.8, 0.35,
                                        Particle.DUST, Color.fromRGB(90, 245, 200), Sound.ITEM_SHIELD_BLOCK,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 4)))
                ));
    }

    private static DevilFruit createDokuDoku() {
        return new SimpleParamecia("doku_doku", "Doku Doku no Mi", "Trái Độc Dược", "Magellan",
                Material.FERMENTED_SPIDER_EYE,
                "Miễn nhiễm hoàn toàn Độc (Poison) & Wither + Biến thân Ác Quỷ Độc Dược Venom Demon ăn mòn mọi thứ!",
                List.of(
                        new SimpleSkill("doku_hydra", "Tam Đầu Xà Độc (Hydra)", "Phóng luồng độc tím xoắn ốc gây Poison II và Wither.", 7, 24, Material.FERMENTED_SPIDER_EYE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.7, 9.0, 0.55,
                                        Particle.WITCH, null, Sound.ENTITY_WITHER_SHOOT, 0, false,
                                        new PotionEffect(PotionEffectType.POISON, 100, 1),
                                        new PotionEffect(PotionEffectType.WITHER, 60, 0))),
                        new SimpleSkill("doku_chloroball", "Cầu Độc Cay Mắt (Chloro Ball)", "Xả 5 quả cầu khí độc liên hoàn làm mù và nhiễm độc.", 8, 22, Material.FERMENTED_SPIDER_EYE,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 3, 18, 3.4,
                                        Particle.WITCH, null, Sound.ENTITY_SLIME_SQUISH,
                                        new PotionEffect(PotionEffectType.POISON, 80, 1),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 40, 0))),
                        new SimpleSkill("doku_venom", "Địa Ngục Độc (Venom Road)", "Phun sóng độc bán kính 8 block rút máu liên tục.", 13, 34, Material.SPIDER_EYE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 8.0, 9.5, 0.3,
                                        Particle.WITCH, null, Sound.ENTITY_SLIME_SQUISH, 0, false,
                                        new PotionEffect(PotionEffectType.POISON, 120, 1),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 100, 1))),
                        new SimpleSkill("doku_swamp", "Đầm Lầy Độc Tố (Venom Swamp)", "Triển khai mái vòm đầm lầy độc 8 block ăn mòn liên tục kẻ địch.", 16, 38, Material.SLIME_BALL,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 8.0, 100, 3.5, 0.0,
                                        Particle.WITCH, null, Sound.ENTITY_SLIME_SQUISH,
                                        new PotionEffect(PotionEffectType.POISON, 90, 1),
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2))),
                        new SimpleSkill("doku_demonform", "Ác Quỷ Độc Dược (Venom Demon)", "Hóa thân Khổng Lồ Độc Đỏ 14 giây (scale 1.42x + hào quang độc 3D + Resistance II + Strength II + hào quang ăn mòn Poison II & Wither)!", 21, 46, Material.WITHER_SKELETON_SKULL,
                                (plugin, p, prof) -> SkillEffects.activateFruitFormWithVisual(plugin, p, prof,
                                        "doku_demon", 14_000L, "ÁC QUỶ ĐỘC DƯỢC (VENOM DEMON)",
                                        Particle.WITCH, Color.fromRGB(185, 25, 65), Sound.ENTITY_WITHER_SPAWN,
                                        7.5, 12.0,
                                        new PotionEffect(PotionEffectType.RESISTANCE, 280, 1, false, false),
                                        new PotionEffect(PotionEffectType.STRENGTH, 280, 1, false, false),
                                        new PotionEffect(PotionEffectType.SPEED, 280, 0, false, false)))
                ));
    }

    private static DevilFruit createBomuBomu() {
        return new SimpleParamecia("bomu_bomu", "Bomu Bomu no Mi", "Trái Bom", "Gem (Mr. 5)",
                Material.GUNPOWDER,
                "Miễn nhiễm hoàn toàn với mọi vụ nổ (TNT, Creeper, chiêu nổ) + 25% đòn đánh thường phát nổ nhỏ (+3 sát thương)!",
                List.of(
                        new SimpleSkill("bomu_breath", "Đạn Bom Hơi Thở", "Bắn tia kích nổ (không phá block) tầm 18 block.", 6, 22, Material.GUNPOWDER,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 2.0, 10.0, 1.0,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 40, false)),
                        new SimpleSkill("bomu_nosecannon", "Liên Pháo Đạn Nổ (Nose Cannon)", "Xả liên hoàn 6 viên đạn kích nổ tầm xa 20 block oanh tạc mục tiêu!", 8, 24, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 20, 3.8,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE)),
                        new SimpleSkill("bomu_jetblast", "Bộc Phá Phản Lực (Blast Jump)", "Kích nổ dưới chân phóng bản thân vọt lên 14 block đồng thời hất tung kẻ địch xung quanh!", 10, 24, Material.BLAZE_POWDER,
                                (plugin, p, prof) -> {
                                    SkillEffects.areaWave(plugin, p, prof, 5.5, 9.0, 1.15,
                                            Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 40, true);
                                    Vector launch = p.getEyeLocation().getDirection().normalize().multiply(1.55);
                                    launch.setY(Math.max(0.95, launch.getY() + 0.55));
                                    p.setVelocity(launch);
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 70, 0));
                                    return true;
                                }),
                        new SimpleSkill("bomu_kick", "Bộc Phá Toàn Thân", "Kích nổ sóng xung kích quanh người bán kính 7 block.", 13, 34, Material.TNT,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 7.0, 12.5, 1.3,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 60, true)),
                        new SimpleSkill("bomu_breeze", "Liên Hoàn Bom Không Khí", "Oanh tạc 5 vụ nổ không khí giáng liên tiếp quanh khu vực ngắm.", 15, 36, Material.GUNPOWDER,
                                (plugin, p, prof) -> SkillEffects.castOrbitalStrike(plugin, p, prof, 5, 5.0, 8.5,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, false, 40))
                ));
    }

    private static DevilFruit createMeroMero() {
        return new SimpleParamecia("mero_mero", "Mero Mero no Mi", "Trái Mê Hoặc", "Boa Hancock",
                Material.ROSE_BUSH,
                "Khống chế hóa đá cực mạnh trong giao tranh PvP và PvE với hàng loạt chiêu hóa đá đơn & diện rộng.",
                List.of(
                        new SimpleSkill("mero_arrow", "Mũi Tên Nô Lệ (Slave Arrow)", "Xả loạt 6 mũi tên hồng xuyên thấu tầm xa.", 7, 22, Material.ARROW,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 20, 3.4,
                                        Particle.DUST, Color.fromRGB(255, 105, 180), Sound.ENTITY_PLAYER_ATTACK_SWEEP,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 40, 1))),
                        new SimpleSkill("mero_perfume", "Hương Phấn Đá Hóa (Perfume Femur)", "Lao vút tung cú đá xoay 11 block hóa đá làm tê liệt đối thủ.", 9, 26, Material.PINK_PETALS,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 11, false, 11.0,
                                        Particle.HEART, Sound.BLOCK_AMETHYST_BLOCK_CHIME,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 4),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("mero_pistol_kiss", "Nụ Hôn Đạn Trái Tim (Pistol Kiss)", "Bắn tia nụ hôn hồng siêu tốc 22 block gây sát thương chí mạng & hóa đá mục tiêu!", 10, 26, Material.PINK_DYE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 22, 1.7, 11.5, 0.4,
                                        Particle.HEART, null, Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 4),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("mero_mellow", "Tia Hóa Đá (Mero Mellow)", "Bắn chùm tia trái tim hóa đá làm bất động 3.5 giây.", 11, 28, Material.RED_TULIP,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 2.0, 8.0, 0.1,
                                        Particle.HEART, null, Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 5),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 70, 2))),
                        new SimpleSkill("mero_domain", "Lãnh Địa Mê Hoặc (Empress Charm)", "Giải phóng trường hào quang Nữ Hoàng 8.5 block hóa đá toàn bộ kẻ địch xung quanh trong 4.5 giây!", 17, 40, Material.ROSE_BUSH,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 8.5, 90, 4.0, 0.1,
                                        Particle.HEART, Color.fromRGB(255, 115, 185), Sound.BLOCK_AMETHYST_BLOCK_CHIME,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 5),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 2)))
                ));
    }

    private static DevilFruit createYomiYomi() {
        return new SimpleParamecia("yomi_yomi", "Yomi Yomi no Mi", "Trái Hồi Sinh", "Brook",
                Material.SOUL_SAND,
                "Hồi Sinh Linh Hồn (tự cứu sống 1 lần khi nhận đòn chí tử, hồi 50% máu, hồi 180s) + Chạy Nhanh Trên Mặt Nước (Water Sprint)!",
                List.of(
                        new SimpleSkill("yomi_soulsolid", "Nhát Chém Cõi Âm (Soul Solid)", "Lao lướt 10 block chém băng cõi âm làm chậm nặng.", 7, 24, Material.IRON_SWORD,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 10, false, 10.5,
                                        Particle.SOUL_FIRE_FLAME, Sound.ENTITY_PLAYER_ATTACK_SWEEP,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3))),
                        new SimpleSkill("yomi_hanauta", "Ca Khúc Tam Bộ Trảm (Hanauta)", "Vung lưỡi kiếm linh hồn hình cánh cung chém xuyên 18 block.", 9, 26, Material.SOUL_TORCH,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 18, 70, 11.5, 0.75,
                                        Particle.SOUL_FIRE_FLAME, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3))),
                        new SimpleSkill("yomi_astral", "Xuất Hồn Xuyên Thấu (Soul Projection)", "Hóa linh hồn tàng hình 5 giây (Invisibility + Speed IV + Slow Falling) lướt qua kẻ địch đóng băng chúng!", 13, 28, Material.PHANTOM_MEMBRANE,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.INVISIBILITY, 100, 0, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 100, 3, false, false));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 100, 0, false, false));
                                    return SkillEffects.dashOrBlink(plugin, p, prof, 13, false, 9.0,
                                            Particle.SOUL_FIRE_FLAME, Sound.BLOCK_AMETHYST_BLOCK_CHIME,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 80, 3));
                                }),
                        new SimpleSkill("yomi_lullaby", "Khúc Hồn Ca Cõi Âm", "Giải phóng sóng linh hồn ru ngủ kẻ địch trong 8 block.", 14, 32, Material.MUSIC_DISC_13,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 8.0, 8.5, 0.25,
                                        Particle.SOUL_FIRE_FLAME, null, Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0, false,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 70, 0),
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 3),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1))),
                        new SimpleSkill("yomi_soulking", "Hồn Vương Xuất Khiếu (Soul King)", "Triển khai lãnh địa linh hồn 8 block trong 5 giây làm tê cóng kẻ địch.", 16, 38, Material.SOUL_CAMPFIRE,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 8.0, 100, 3.5, 0.0,
                                        Particle.SOUL_FIRE_FLAME, null, Sound.BLOCK_AMETHYST_BLOCK_CHIME,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 70, 1)))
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
import com.onepiece.fruits.model.FruitRarity;
import com.onepiece.fruits.model.HakiType;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import com.onepiece.fruits.storage.SQLiteStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.title.Title;
import org.bukkit.Bukkit;
import org.bukkit.GameMode;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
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

    /**
     * Quay số Trái Ác Quỷ theo độ hiếm cấu hình (mặc định 70% Thường, 25% Hiếm, 5% Huyền Thoại).
     */
    public DevilFruit getWeightedRandomFruit() {
        int commonW = Math.max(0, plugin.getConfig().getInt("starter-rarity-weights.common", 70));
        int rareW = Math.max(0, plugin.getConfig().getInt("starter-rarity-weights.rare", 25));
        int legW = Math.max(0, plugin.getConfig().getInt("starter-rarity-weights.legendary", 5));
        int total = commonW + rareW + legW;
        if (total <= 0) {
            return getRandomFruit();
        }
        int roll = ThreadLocalRandom.current().nextInt(total);
        FruitRarity targetRarity;
        if (roll < commonW) {
            targetRarity = FruitRarity.COMMON;
        } else if (roll < commonW + rareW) {
            targetRarity = FruitRarity.RARE;
        } else {
            targetRarity = FruitRarity.LEGENDARY;
        }

        List<DevilFruit> pool = new ArrayList<>();
        for (DevilFruit fruit : registeredFruits.values()) {
            if (fruit.getRarity() == targetRarity) {
                pool.add(fruit);
            }
        }
        if (pool.isEmpty()) {
            return getRandomFruit();
        }
        return pool.get(ThreadLocalRandom.current().nextInt(pool.size()));
    }

    public PlayerProfile getCachedProfile(UUID uuid) {
        return profiles.get(uuid);
    }

    public void loadProfileForOnlinePlayer(Player player) {
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        double baseMaxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);

        storage.loadProfileAsync(player.getUniqueId(), player.getName(), maxDodges).thenAccept(opt ->
                Bukkit.getScheduler().runTask(plugin, () -> {
                    if (!player.isOnline()) return;
                    if (opt.isPresent()) {
                        PlayerProfile loaded = opt.get();
                        loaded.setPlayerName(player.getName());
                        String savedId = loaded.getFruitId();
                        if (!NO_FRUIT_ID.equalsIgnoreCase(savedId) && getFruit(savedId) == null) {
                            loaded.setFruitId(getWeightedRandomFruit().getId());
                            storage.saveProfileAsync(loaded);
                        }
                        profiles.put(player.getUniqueId(), loaded);
                        if (plugin.getRaceManager() != null) {
                            plugin.getRaceManager().loadAllProgressForPlayer(player.getUniqueId(), loaded.getRaceId());
                        }
                        applyPhysicalStats(player, loaded);
                        syncPlayerPluginItems(player, loaded);
                        promptRaceSelectionIfNeeded(player, loaded);
                    } else {
                        // Giai đoạn 1: Người chơi mới tự động nhận ngẫu nhiên 1 Trái (70% Thường / 25% Hiếm / 5% Huyền Thoại) ở Thông Thạo 0
                        DevilFruit picked = getWeightedRandomFruit();
                        PlayerProfile created = PlayerProfile.createNewStarter(
                                player.getUniqueId(),
                                player.getName(),
                                picked.getId(),
                                baseMaxStamina,
                                maxDodges
                        );
                        profiles.put(player.getUniqueId(), created);
                        storage.saveProfileAsync(created);
                        if (plugin.getRaceManager() != null) {
                            plugin.getRaceManager().loadAllProgressForPlayer(player.getUniqueId(), created.getRaceId());
                        }
                        applyPhysicalStats(player, created);
                        syncPlayerPluginItems(player, created);
                        announceFruitReceived(player, picked, true);
                        promptRaceSelectionIfNeeded(player, created);
                    }
                })
        );
    }

    private void promptRaceSelectionIfNeeded(Player player, PlayerProfile profile) {
        if (profile.hasChosenRace() && profile.hasRace()) {
            return;
        }
        player.sendMessage(plugin.prefix().append(
                Component.text("Bạn chưa chọn Chủng Tộc! Đang mở bảng chọn 1 trong 10 Chủng Tộc MIỄN PHÍ 1 LẦN (hoặc gõ /race bất cứ lúc nào).", NamedTextColor.GOLD)
        ));
        Bukkit.getScheduler().runTaskLater(plugin, () -> {
            if (player.isOnline() && plugin.getRaceGUI() != null) {
                PlayerProfile latest = profiles.get(player.getUniqueId());
                if (latest != null && (!latest.hasChosenRace() || !latest.hasRace())) {
                    plugin.getRaceGUI().openSelection(player, false);
                }
            }
        }, 30L);
    }

    /**
     * Đồng bộ Thuộc Tính Thể Lực (Thể Chất -> Máu tối đa, Thể Lực -> Stamina tối đa) & Chỉ số Chủng Tộc.
     */
    public void applyPhysicalStats(Player player, PlayerProfile profile) {
        double baseMaxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        double targetMaxStamina = baseMaxStamina + (profile.getStaminaStat() * 15.0);
        profile.setMaxStamina(targetMaxStamina);

        double raceHpMult = plugin.getRaceManager() != null
                ? plugin.getRaceManager().getRaceMaxHealthMultiplier(profile)
                : 1.0;

        AttributeInstance maxHpAttr = player.getAttribute(Attribute.MAX_HEALTH);
        if (maxHpAttr != null) {
            double targetMaxHp = Math.round((20.0 + (profile.getVitality() * 2.0)) * raceHpMult * 2.0) / 2.0;
            if (Math.abs(maxHpAttr.getBaseValue() - targetMaxHp) > 0.01) {
                maxHpAttr.setBaseValue(targetMaxHp);
                if (player.getHealth() > targetMaxHp) {
                    player.setHealth(targetMaxHp);
                }
            }
        }
        if (plugin.getRaceManager() != null) {
            plugin.getRaceManager().applyRaceAttributes(player, profile);
        } else if (plugin.getVisualAuraManager() != null) {
            plugin.getVisualAuraManager().updatePlayerScale(player, profile);
        }
    }

    public void assignFruit(Player target, DevilFruit fruit, boolean isFirstJoin) {
        PlayerProfile profile = profiles.get(target.getUniqueId());
        double baseMaxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        if (profile == null) {
            profile = PlayerProfile.createNewStarter(target.getUniqueId(), target.getName(), fruit.getId(), baseMaxStamina, maxDodges);
            profiles.put(target.getUniqueId(), profile);
        } else {
            profile.setFruitId(fruit.getId());
            profile.setFruitMastery(0);
            profile.setFruitMasteryXp(0.0);
        }
        applyPhysicalStats(target, profile);
        storage.saveProfileAsync(profile);
        syncPlayerPluginItems(target, profile);
        announceFruitReceived(target, fruit, isFirstJoin);
    }

    /**
     * Ăn Trái Ác Quỷ vật lý nhặt từ rương/Boss/Supply Drop.
     * AN TOÀN CHO PE: Nếu đã có trái thì HỦY thao tác và báo lỗi (không nổ chết).
     */
    public boolean eatPhysicalFruit(Player player, DevilFruit fruit, ItemStack handItem) {
        PlayerProfile profile = profiles.get(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Dữ liệu của bạn đang được nạp...", NamedTextColor.YELLOW)));
            return false;
        }
        DevilFruit current = getFruit(profile.getFruitId());
        if (current != null) {
            player.playSound(player.getLocation(), Sound.ENTITY_VILLAGER_NO, 1.0f, 0.9f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Không thể ăn 2 Trái Ác Quỷ cùng lúc! Bạn đang sở hữu ", NamedTextColor.RED)
                            .append(Component.text(current.getJapaneseName(), current.getType().getColor()))
                            .append(Component.text(". Hãy dùng Tinh Chất Đá Biển để tẩy trái trước!", NamedTextColor.YELLOW))
            ));
            player.sendActionBar(Component.text("Đã có Trái Ác Quỷ! Dùng Tinh Chất Đá Biển để tẩy trước.", NamedTextColor.RED));
            return false;
        }

        // Tiêu thụ 1 Trái Ác Quỷ vật lý
        if (handItem.getAmount() > 1) {
            handItem.setAmount(handItem.getAmount() - 1);
        } else {
            player.getInventory().setItemInMainHand(null);
        }

        player.getWorld().spawnParticle(Particle.TOTEM_OF_UNDYING, player.getLocation().add(0, 1.0, 0), 32, 0.5, 0.8, 0.5, 0.12);
        assignFruit(player, fruit, false);
        return true;
    }

    public void announceFruitReceived(Player player, DevilFruit fruit, boolean firstJoin) {
        Title title = Title.title(
                Component.text(fruit.getVietnameseName(), fruit.getType().getColor()),
                Component.text(fruit.getJapaneseName() + " • [" + fruit.getRarity().getDisplayName() + "]", fruit.getRarity().getColor()),
                Title.Times.times(Duration.ofMillis(400), Duration.ofSeconds(3), Duration.ofMillis(600))
        );
        player.showTitle(title);
        player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 0.9f, 1.0f);

        String intro = firstJoin
                ? "Chào mừng tới Đại Hải Trình! Bạn vừa nhận Trái Ác Quỷ khởi đầu: "
                : "Bạn vừa sở hữu sức mạnh Trái Ác Quỷ mới: ";
        player.sendMessage(plugin.prefix()
                .append(Component.text(intro, NamedTextColor.WHITE))
                .append(Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ") ", fruit.getType().getColor()))
                .append(Component.text("[" + fruit.getRarity().getDisplayName() + "]", fruit.getRarity().getColor())));
        player.sendMessage(plugin.prefix()
                .append(Component.text("Nội tại: ", NamedTextColor.YELLOW))
                .append(Component.text(fruit.getPassiveSummary(), NamedTextColor.GRAY)));
        player.sendMessage(plugin.prefix()
                .append(Component.text("Thông Thạo hiện tại: Lv.0 (mở sẵn 2 chiêu đầu hồi nhanh • cứ lên 1 cấp mở 1 chiêu mới, +8% sát thương & -5% hồi chiêu). Dùng ", NamedTextColor.AQUA))
                .append(Component.text("/stats", NamedTextColor.GOLD))
                .append(Component.text(" để xem tiến độ nâng cấp!", NamedTextColor.AQUA)));
    }

    /**
     * Xóa sạch Trái Ác Quỷ & Thông Thạo Trái, GIỮ NGUYÊN Cấp Nhân Vật, Thể Chất, Thể Lực, Cận Chiến, Bounty và Haki.
     */
    public boolean clearFruit(Player target, boolean notifySelf) {
        PlayerProfile profile = profiles.get(target.getUniqueId());
        double baseMaxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        if (profile == null) {
            profile = PlayerProfile.createNewStarter(target.getUniqueId(), target.getName(), NO_FRUIT_ID, baseMaxStamina, maxDodges);
            profiles.put(target.getUniqueId(), profile);
        }
        boolean hadFruit = !NO_FRUIT_ID.equalsIgnoreCase(profile.getFruitId()) && getFruit(profile.getFruitId()) != null;
        profile.resetFruitProgressionOnly();
        storage.saveProfileAsync(profile);
        syncPlayerPluginItems(target, profile);

        target.getWorld().playSound(target.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 1.0f, 0.85f);
        target.getWorld().spawnParticle(Particle.CLOUD, target.getLocation().add(0, 1.0, 0), 22, 0.5, 0.6, 0.5, 0.04);

        if (notifySelf) {
            if (hadFruit) {
                target.sendMessage(plugin.prefix().append(
                        Component.text("Đã xóa sạch Trái Ác Quỷ & Thông Thạo Trái! Toàn bộ Cấp độ, Thuộc tính Thể lực, Tiền Truy Nã và Haki của bạn vẫn được giữ nguyên.", NamedTextColor.AQUA)
                ));
                target.sendActionBar(Component.text("Đã tẩy Trái Ác Quỷ! Bạn có thể ăn trái mới.", NamedTextColor.AQUA));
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
     * Đồng bộ Item Chiêu (hiển thị trạng thái mở khóa theo Cấp Thông Thạo), Item Haki (chỉ cấp loại đã mở khóa) và Sách Bách Khoa.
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
            List<Skill> skills = fruit.getSkills();
            for (int i = 0; i < skills.size(); i++) {
                if (!profile.isSkillUnlocked(i)) {
                    // Ẩn hoàn toàn chiêu chưa mở khóa để trống ô đồ; tự động xuất hiện khi đạt mốc Thông Thạo
                    continue;
                }
                int reqMastery = PlayerProfile.getRequiredMasteryForSkill(i);
                giveOrDropSafe(player, itemFactory.createSkillItem(fruit, skills.get(i), i, true, reqMastery));
            }
        }

        if (plugin.getConfig().getBoolean("general.give-haki-toggle-items-on-join", true)) {
            if (profile.isArmamentUnlocked()) {
                giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.ARMAMENT));
            }
            if (profile.isObservationUnlocked()) {
                giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.OBSERVATION));
            }
            if (profile.isConquerorUnlocked()) {
                giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.CONQUEROR));
            }
        }

        // Cấp các kỹ năng Chủng Tộc đã mở khóa theo bậc Tiến Hóa (I..IV) & Công tắc Flame Mode (Lunarian)
        if (profile.hasRace() && plugin.getRaceManager() != null) {
            RaceType race = RaceType.fromId(profile.getRaceId());
            if (race != null) {
                RaceProgress rp = plugin.getRaceManager().getRaceProgress(player.getUniqueId(), race.getId());
                for (int slot = 1; slot <= 4; slot++) {
                    if (rp.isSkillSlotUnlocked(slot)) {
                        giveOrDropSafe(player, itemFactory.createRaceSkillItem(race, slot));
                    }
                }
                if (race == RaceType.LUNARIAN) {
                    giveOrDropSafe(player, itemFactory.createFlameModeToggleItem());
                }
            }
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
        double baseMaxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        PlayerProfile fresh = PlayerProfile.createNewStarter(
                target.getUniqueId(),
                target.getName(),
                NO_FRUIT_ID,
                baseMaxStamina,
                maxDodges
        );
        profiles.put(target.getUniqueId(), fresh);
        applyPhysicalStats(target, fresh);
        storage.saveProfileAsync(fresh);
        syncPlayerPluginItems(target, fresh);
        return fresh;
    }

    public void unloadAndSavePlayer(UUID uuid) {
        if (plugin.getRaceManager() != null) {
            plugin.getRaceManager().unloadPlayer(uuid);
        }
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
