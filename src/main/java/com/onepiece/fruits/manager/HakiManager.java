package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.HakiType;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.bossbar.BossBar;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Color;
import org.bukkit.Location;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.World;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.util.Vector;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class HakiManager {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final Map<UUID, BossBar> staminaBars = new ConcurrentHashMap<>();

    public HakiManager(OnePiecePlugin plugin, FruitManager fruitManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
    }

    public void handleHakiActivation(Player player, HakiType type) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Dữ liệu của bạn đang được tải...", NamedTextColor.YELLOW)));
            return;
        }
        switch (type) {
            case ARMAMENT -> toggleArmament(player, profile);
            case OBSERVATION -> toggleObservation(player, profile);
            case CONQUEROR -> triggerConqueror(player, profile);
        }
    }

    public void toggleArmament(Player player, PlayerProfile profile) {
        if (!profile.isArmamentUnlocked()) {
            double dmgReq = plugin.getConfig().getDouble("haki-unlock.armament-melee-damage", 500.0);
            int killReq = plugin.getConfig().getInt("haki-unlock.armament-mob-kills", 30);
            player.sendMessage(plugin.prefix().append(Component.text(
                    String.format("Bạn chưa mở khóa Haki Vũ Trang! (Cận chiến: %.0f/%.0f hoặc Hạ quái: %d/%d — xem /stats)",
                            profile.getMeleeDamageDealt(), dmgReq, profile.getMobsKilled(), killReq),
                    NamedTextColor.RED)));
            return;
        }
        if (!profile.isArmamentActive()) {
            if (profile.getStamina() < 10.0) {
                player.sendMessage(plugin.prefix().append(Component.text("Không đủ Stamina để bật Haki Vũ Trang!", NamedTextColor.RED)));
                return;
            }
            profile.setArmamentActive(true);
            player.getWorld().playSound(player.getLocation(), Sound.ITEM_SHIELD_BLOCK, 0.9f, 0.7f);
            player.getWorld().spawnParticle(Particle.DUST, player.getLocation().add(0, 1, 0), 18, 0.45, 0.6, 0.45, 0,
                    new Particle.DustOptions(Color.fromRGB(25, 25, 30), 1.4f));
            player.sendMessage(plugin.prefix().append(Component.text("Đã BẬT Haki Vũ Trang (Đánh xuyên Logia).", NamedTextColor.DARK_RED)));
        } else {
            profile.setArmamentActive(false);
            player.sendMessage(plugin.prefix().append(Component.text("Đã TẮT Haki Vũ Trang.", NamedTextColor.GRAY)));
        }
    }

    public void toggleObservation(Player player, PlayerProfile profile) {
        if (!profile.isObservationUnlocked()) {
            double req = plugin.getConfig().getDouble("haki-unlock.observation-damage-taken", 300.0);
            player.sendMessage(plugin.prefix().append(Component.text(
                    String.format("Bạn chưa mở khóa Haki Quan Sát! (Hứng chịu sát thương: %.0f/%.0f — xem /stats)",
                            profile.getDamageTaken(), req),
                    NamedTextColor.RED)));
            return;
        }
        boolean next = !profile.isObservationActive();
        profile.setObservationActive(next);
        player.getWorld().playSound(player.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0.9f, next ? 1.4f : 0.8f);
        player.sendMessage(plugin.prefix().append(
                Component.text(next
                        ? "Đã BẬT Haki Quan Sát (Né đòn tự động + Radar ActionBar)."
                        : "Đã TẮT Haki Quan Sát.",
                        next ? NamedTextColor.AQUA : NamedTextColor.GRAY)
        ));
    }

    public void triggerConqueror(Player player, PlayerProfile profile) {
        if (!profile.isConquerorUnlocked()) {
            player.sendMessage(plugin.prefix().append(Component.text(
                    "Bạn chưa thức tỉnh Haki Bá Vương! Hãy săn Cuộn Haki Bá Vương từ Boss (Wither, Warden, Elder Guardian) hoặc Rương Sự Kiện.",
                    NamedTextColor.GOLD)));
            return;
        }
        double rem = profile.getRemainingCooldownSeconds("haki_conqueror");
        if (rem > 0) {
            player.sendActionBar(Component.text(String.format("Haki Bá Vương đang hồi: %.1fs", rem), NamedTextColor.RED));
            return;
        }
        double cost = plugin.getConfig().getDouble("haki.conqueror.stamina-cost", 45.0);
        if (!profile.consumeStamina(cost)) {
            player.sendActionBar(Component.text("Không đủ Stamina cho Haki Bá Vương (" + (int) cost + ")!", NamedTextColor.RED));
            return;
        }
        double cd = plugin.getConfig().getDouble("haki.conqueror.cooldown-seconds", 45.0);
        double radius = plugin.getConfig().getDouble("haki.conqueror.radius", 12.0);
        profile.setCooldownSeconds("haki_conqueror", cd);
        profile.setConquerorAuraUntilMs(System.currentTimeMillis() + 6_000L);

        Location center = player.getLocation();
        World world = player.getWorld();
        world.playSound(center, Sound.ENTITY_WARDEN_SONIC_BOOM, 1.3f, 0.65f);
        world.playSound(center, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 1.0f, 0.8f);

        Particle.DustOptions redBlack = new Particle.DustOptions(Color.fromRGB(165, 10, 25), 1.8f);
        for (int i = 0; i < 64; i++) {
            double angle = (2 * Math.PI * i) / 64.0;
            Location pt = center.clone().add(Math.cos(angle) * (radius * 0.65), 1.0, Math.sin(angle) * (radius * 0.65));
            world.spawnParticle(Particle.DUST, pt, 3, 0.25, 0.5, 0.25, 0, redBlack);
            world.spawnParticle(Particle.SQUID_INK, pt, 1, 0.2, 0.3, 0.2, 0.02);
        }

        int affected = 0;
        for (Entity e : world.getNearbyEntities(center, radius, radius * 0.7, radius)) {
            if (e instanceof LivingEntity target && !target.equals(player)) {
                Vector push = target.getLocation().toVector().subtract(center.toVector());
                if (push.lengthSquared() < 0.01) {
                    push = player.getLocation().getDirection();
                }
                push.normalize().multiply(1.35).setY(0.45);
                target.setVelocity(push);
                target.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 90, 3));
                target.addPotionEffect(new PotionEffect(PotionEffectType.WEAKNESS, 100, 2));
                target.addPotionEffect(new PotionEffect(PotionEffectType.DARKNESS, 60, 0));
                target.damage(4.0 + profile.getConquerorLevel(), player);
                affected++;
            }
        }
        player.sendMessage(plugin.prefix().append(
                Component.text("Bùng phát Haki Bá Vương! Áp đảo " + affected + " mục tiêu xung quanh.", NamedTextColor.GOLD)
        ));
    }

    /**
     * Thực hiện né đòn Haki Quan Sát (dịch chuyển ngắn + âm thanh + hạt khói).
     */
    public boolean tryObservationDodge(Player defender, PlayerProfile profile) {
        if (!profile.isObservationActive() || profile.getObservationDodges() <= 0 || profile.isSubmergedInDeepWater()) {
            return false;
        }
        profile.setObservationDodges(profile.getObservationDodges() - 1);
        Location loc = defender.getLocation();
        World world = defender.getWorld();

        // Dịch chuyển né nhẹ sang ngang 2.2 block nếu không kẹt tường
        Vector right = loc.getDirection().crossProduct(new Vector(0, 1, 0));
        if (right.lengthSquared() < 0.001) {
            right = new Vector(1, 0, 0);
        }
        right.normalize().multiply(Math.random() < 0.5 ? 2.2 : -2.2);
        Location dodgeLoc = loc.clone().add(right);
        if (!dodgeLoc.getBlock().getType().isSolid() && !dodgeLoc.clone().add(0, 1, 0).getBlock().getType().isSolid()) {
            defender.teleport(dodgeLoc);
        }
        world.playSound(defender.getLocation(), Sound.ENTITY_ENDERMAN_TELEPORT, 0.85f, 1.55f);
        world.spawnParticle(Particle.CLOUD, loc.clone().add(0, 1, 0), 14, 0.35, 0.5, 0.35, 0.03);
        defender.sendActionBar(Component.text("Haki Quan Sát: Đã né đòn! (Còn " + profile.getObservationDodges() + " lượt)", NamedTextColor.AQUA));
        return true;
    }

    /**
     * Cập nhật thanh BossBar Stamina dạng chữ thuần (100% tương thích PE / Bedrock không lỗi custom font).
     */
    public void updateStaminaHud(Player player, PlayerProfile profile) {
        double ratio = Math.max(0.0, Math.min(1.0, profile.getStamina() / profile.getMaxStamina()));
        StringBuilder status = new StringBuilder();
        status.append("Lv.").append(profile.getCharacterLevel())
                .append(" | Stamina: ").append((int) Math.round(profile.getStamina()))
                .append("/").append((int) Math.round(profile.getMaxStamina()));
        if (fruitManager.getFruit(profile.getFruitId()) != null) {
            status.append(" | TT.").append(profile.getFruitMastery());
        }
        if (profile.hasRace()) {
            com.onepiece.fruits.race.RaceType r = com.onepiece.fruits.race.RaceType.fromId(profile.getRaceId());
            if (r != null) {
                status.append(" | [").append(r.getEnName()).append("]");
            }
        }
        if (profile.isArmamentActive()) status.append(" | [Vu Trang]");
        if (profile.isObservationActive()) status.append(" | [Quan Sat: ").append(profile.getObservationDodges()).append("]");
        if (profile.isZoanHybridActive()) status.append(" | [Ban Thu]");
        if ("gomu_gomu".equalsIgnoreCase(profile.getFruitId()) && profile.getActiveGomuGear() >= 2) {
            int g = profile.getActiveGomuGear();
            String gTag = switch (g) {
                case 2 -> "Gear 2";
                case 3 -> "Gear 3";
                case 4 -> profile.isGomuSnakeman() ? "Gear 4: Snakeman" : "Gear 4: Boundman";
                case 5 -> "Gear 5: NIKA";
                default -> "Gear " + g;
            };
            status.append(" | [").append(gTag).append("]");
        }
        String activeForm = profile.getActiveFruitForm();
        if (!activeForm.isEmpty()) {
            String formLabel = switch (activeForm) {
                case "goro_amaru" -> "Amaru";
                case "doku_demon" -> "Venom Demon";
                case "yuki_monster" -> "Yeu Quai Tuyet";
                case "gasu_shinokuni" -> "Shinokuni";
                case "pika_lightform" -> "Quang Hoa";
                case "neko_awakened", "giraffe_awakened" -> "Thuc Tinh";
                case "seiryu_flame_dragon" -> "Hoa Long";
                default -> activeForm;
            };
            status.append(" | [").append(formLabel).append("]");
        }
        if (profile.isSubmergedInDeepWater()) status.append(" | [BI KHOA NUOC]");

        BossBar.Color barColor = profile.isSubmergedInDeepWater()
                ? BossBar.Color.BLUE
                : (("gomu_gomu".equalsIgnoreCase(profile.getFruitId()) && profile.getActiveGomuGear() == 5)
                        ? BossBar.Color.WHITE
                        : (profile.isArmamentActive() ? BossBar.Color.RED : BossBar.Color.YELLOW));

        BossBar bar = staminaBars.computeIfAbsent(player.getUniqueId(), id -> {
            BossBar created = BossBar.bossBar(Component.text(status.toString()), (float) ratio, barColor, BossBar.Overlay.NOTCHED_10);
            player.showBossBar(created);
            return created;
        });

        bar.name(Component.text(status.toString(), profile.isSubmergedInDeepWater() ? NamedTextColor.AQUA : NamedTextColor.WHITE));
        bar.progress((float) ratio);
        bar.color(barColor);

        // Radar Haki Quan Sát hiển thị khoảng cách kẻ địch gần nhất lên ActionBar (KHÔNG dùng Glowing vì Bedrock không thấy)
        if (profile.isObservationActive() && !profile.isSubmergedInDeepWater()) {
            double range = plugin.getConfig().getDouble("haki.observation.radar-range", 32.0);
            if ("goro_goro".equalsIgnoreCase(profile.getFruitId())) {
                range *= 1.5; // Mantra của Enel tăng +50% phạm vi Haki Quan Sát!
            }
            LivingEntity nearest = null;
            double bestDistSq = range * range;
            Location loc = player.getLocation();

            for (Entity e : player.getWorld().getNearbyEntities(loc, range, range, range)) {
                if (e instanceof LivingEntity target && !target.equals(player) && !target.isDead()) {
                    double dSq = target.getLocation().distanceSquared(loc);
                    if (dSq < bestDistSq) {
                        bestDistSq = dSq;
                        nearest = target;
                    }
                }
            }
            if (nearest != null) {
                double dist = Math.sqrt(bestDistSq);
                String name = nearest instanceof Player p ? p.getName() : nearest.getType().name();
                player.sendActionBar(Component.text(
                        String.format("Quan Sat Radar | Gan nhat: %s (%.1fm) | Ne don: %d",
                                name, dist, profile.getObservationDodges()),
                        NamedTextColor.AQUA
                ));
            } else {
                player.sendActionBar(Component.text(
                        "Quan Sat Radar | Khong co muc tieu trong " + (int) range + "m | Ne don: " + profile.getObservationDodges(),
                        NamedTextColor.GRAY
                ));
            }
        }
    }

    public void removeBossBar(Player player) {
        BossBar bar = staminaBars.remove(player.getUniqueId());
        if (bar != null) {
            player.hideBossBar(bar);
        }
    }

    public void cleanupAllBossBars() {
        for (Player player : plugin.getServer().getOnlinePlayers()) {
            removeBossBar(player);
        }
        staminaBars.clear();
    }
}
