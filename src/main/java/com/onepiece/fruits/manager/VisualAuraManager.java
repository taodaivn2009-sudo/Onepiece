package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.model.FruitType;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import org.bukkit.Bukkit;
import org.bukkit.Color;
import org.bukkit.Location;
import org.bukkit.Particle;
import org.bukkit.World;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.entity.Player;
import org.bukkit.scheduler.BukkitRunnable;
import org.bukkit.scheduler.BukkitTask;
import org.bukkit.util.Vector;

public final class VisualAuraManager {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private BukkitTask auraTask;
    private int frame = 0;

    public VisualAuraManager(OnePiecePlugin plugin, FruitManager fruitManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
    }

    public void start() {
        stop();
        if (!plugin.getConfig().getBoolean("races.visual-aura-enabled", true)) {
            return;
        }
        // Chạy mỗi 4 tick (5 khung hình/giây) với force=true để hiển thị mượt trên cả PC & PE/Bedrock
        this.auraTask = new BukkitRunnable() {
            @Override
            public void run() {
                frame++;
                for (Player player : Bukkit.getOnlinePlayers()) {
                    if (player.isDead() || !player.isValid()) continue;
                    PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
                    if (profile == null) continue;
                    renderAllVisuals(player, profile);
                }
            }
        }.runTaskTimer(plugin, 10L, 4L);
    }

    public void stop() {
        if (auraTask != null) {
            auraTask.cancel();
            auraTask = null;
        }
    }

    /**
     * Đồng bộ kích thước cơ thể thật (Attribute.SCALE — Paper 1.21+/26.3, hiển thị tốt cả PC & PE/Geyser)
     * kết hợp giữa Chủng Tộc (Giant 1.35x / Titan 1.60x, Buccaneer 1.18x, Oni 1.12x) và Biến Hình Zoan (lên tới 1.75x Đại Phật!).
     */
    public void updatePlayerScale(Player player, PlayerProfile profile) {
        if (player == null || profile == null) return;
        AttributeInstance scaleAttr = player.getAttribute(Attribute.SCALE);
        if (scaleAttr == null) return;

        double targetScale = 1.0;
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race != null) {
            targetScale = race.getBaseScale();
            if (race == RaceType.GIANT && profile.isTitanFormActive()) {
                targetScale = 1.60;
            }
        }

        if (profile.isZoanHybridActive() && !profile.isSubmergedInDeepWater() && !profile.isFruitNullified()) {
            double zoanScale = getZoanScale(profile.getFruitId());
            targetScale = Math.max(targetScale, zoanScale);
        }

        if (!profile.isSubmergedInDeepWater() && !profile.isFruitNullified()) {
            if ("gomu_gomu".equalsIgnoreCase(profile.getFruitId())) {
                int gear = profile.getActiveGomuGear();
                double gearScale = switch (gear) {
                    case 3 -> 1.28;
                    case 4 -> profile.isGomuSnakeman() ? 1.22 : 1.38;
                    case 5 -> 1.24;
                    default -> 1.0;
                };
                targetScale = Math.max(targetScale, gearScale);
            }
            String form = profile.getActiveFruitForm();
            if (!form.isEmpty()) {
                double formScale = switch (form) {
                    case "goro_amaru" -> 1.45;
                    case "doku_demon" -> 1.42;
                    case "yuki_monster" -> 1.32;
                    case "gasu_shinokuni" -> 1.25;
                    case "neko_awakened" -> 1.30;
                    case "giraffe_awakened" -> 1.42;
                    case "seiryu_flame_dragon" -> 1.72;
                    default -> 1.0;
                };
                targetScale = Math.max(targetScale, formScale);
            }
        }

        targetScale = Math.max(0.85, Math.min(1.85, targetScale));
        if (Math.abs(scaleAttr.getBaseValue() - targetScale) > 0.01) {
            scaleAttr.setBaseValue(targetScale);
        }
    }

    private double getZoanScale(String fruitId) {
        if (fruitId == null) return 1.0;
        return switch (fruitId.toLowerCase()) {
            case "neko_leopard" -> 1.18;
            case "tori_falcon" -> 1.08;
            case "inu_wolf" -> 1.18;
            case "ushi_giraffe" -> 1.32;
            case "ryu_pteranodon" -> 1.28;
            case "zou_mammoth" -> 1.52;
            case "tori_phoenix" -> 1.16;
            case "uo_seiryu" -> 1.48;
            case "hito_daibutsu" -> 1.75;
            case "inu_okuchi" -> 1.28;
            default -> 1.12;
        };
    }

    private void renderAllVisuals(Player player, PlayerProfile profile) {
        // Cập nhật scale mỗi 3 khung (0.6s) phòng trường hợp hết thời gian Titan/Zoan
        if (frame % 3 == 0) {
            updatePlayerScale(player, profile);
        }

        World world = player.getWorld();
        Location base = player.getLocation();
        double yawRad = Math.toRadians(base.getYaw());
        Vector forward = new Vector(-Math.sin(yawRad), 0, Math.cos(yawRad)).normalize();
        Vector right = new Vector(-Math.cos(yawRad), 0, -Math.sin(yawRad)).normalize();

        // 1. HIỂN THỊ HAKI (Vũ Trang / Quan Sát / Bá Vương)
        if (profile.isArmamentActive()) {
            renderArmamentHaki(world, base, forward, right, profile.getArmamentLevel());
        }
        if (profile.isObservationActive() && !profile.isSubmergedInDeepWater()) {
            renderObservationHaki(world, base, forward, right);
        }
        if (profile.isConquerorAuraActive()) {
            renderConquerorHakiAura(world, base);
        }

        // 2. HIỂN THỊ TRÁI BIẾN HÌNH ZOAN, GOMU GEARS 2-5, HÌNH THÁI ĐẶC BIỆT & HÀO QUANG LOGIA
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        if (fruit != null && !profile.isSubmergedInDeepWater() && !profile.isFruitNullified()) {
            if (profile.isZoanHybridActive() && fruit.getType().isZoan()) {
                renderZoanTransformation(world, base, forward, right, fruit.getId());
            } else if (fruit.getType() == FruitType.LOGIA && frame % 2 == 0) {
                renderLogiaBodyShimmer(world, base, fruit);
            }
            renderFruitFormVisuals(world, base, forward, right, profile, fruit);
        }

        // 3. HIỂN THỊ NGOẠI HÌNH ĐẶC TRƯNG 10 CHỦNG TỘC
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race != null) {
            RaceProgress rp = plugin.getRaceManager() != null
                    ? plugin.getRaceManager().getRaceProgress(player.getUniqueId(), race.getId())
                    : null;
            int evo = rp != null ? rp.getEvolutionTier() : 1;
            int mastery = rp != null ? rp.getMasteryLevel() : 1;
            renderRaceVisuals(world, base, forward, right, player, profile, race, evo, mastery);
        }
    }

    // =========================================================================
    // 1. HAKI VISUALS (KHÁC BIỆT RÕ RỆT VỚI NGƯỜI THƯỜNG)
    // =========================================================================
    private void renderArmamentHaki(World world, Location base, Vector forward, Vector right, int level) {
        Particle.DustOptions pitchBlack = new Particle.DustOptions(Color.fromRGB(16, 12, 22), 1.35f);
        Particle.DustOptions crimson = new Particle.DustOptions(Color.fromRGB(175, 16, 38), 1.15f);

        // Bọc Haki đen bóng dọc 2 cánh tay & nắm đấm
        for (int side : new int[]{-1, 1}) {
            for (double y = 0.72; y <= 1.32; y += 0.22) {
                Location armPt = base.clone()
                        .add(right.clone().multiply(side * 0.44))
                        .add(forward.clone().multiply(0.14))
                        .add(0, y, 0);
                dust(world, armPt, pitchBlack, 2, 0.05);
                if (y <= 0.95) {
                    dust(world, armPt, crimson, 1, 0.06);
                }
            }
        }

        // Vòng khí Haki Vũ Trang cuộn xoắn quanh thân người
        double angle = frame * 0.55;
        for (int i = 0; i < 3; i++) {
            double a = angle + (i * Math.PI * 2.0 / 3.0);
            double h = 0.25 + ((frame * 0.14 + i * 0.55) % 1.45);
            Location pt = base.clone().add(Math.cos(a) * 0.58, h, Math.sin(a) * 0.58);
            dust(world, pt, i == 0 ? crimson : pitchBlack, 1, 0.03);
        }

        // Ở Haki Vũ Trang Lv.5+, xuất hiện tia sét Ryou đen-đỏ quanh tay
        if (level >= 5 && frame % 2 == 0) {
            Location fist = base.clone().add(right.clone().multiply(0.45)).add(forward.clone().multiply(0.35)).add(0, 1.0, 0);
            world.spawnParticle(Particle.SQUID_INK, fist, 1, 0.08, 0.08, 0.08, 0.01, null, true);
            dust(world, fist, new Particle.DustOptions(Color.fromRGB(230, 28, 52), 1.25f), 2, 0.08);
        }
    }

    private void renderObservationHaki(World world, Location base, Vector forward, Vector right) {
        Particle.DustOptions cyan = new Particle.DustOptions(Color.fromRGB(45, 225, 255), 0.95f);
        // Hai điểm sáng xanh lam trước mắt + vòng tròn tâm nhãn xoay quanh đầu
        Location brow = base.clone().add(0, 1.62, 0).add(forward.clone().multiply(0.32));
        dust(world, brow.clone().add(right.clone().multiply(0.11)), cyan, 1, 0.01);
        dust(world, brow.clone().add(right.clone().multiply(-0.11)), cyan, 1, 0.01);

        double a = frame * 0.45;
        Location halo1 = base.clone().add(Math.cos(a) * 0.65, 1.75, Math.sin(a) * 0.65);
        Location halo2 = base.clone().add(-Math.cos(a) * 0.65, 1.75, -Math.sin(a) * 0.65);
        dust(world, halo1, cyan, 1, 0.02);
        dust(world, halo2, cyan, 1, 0.02);

        // Nhịp sóng radar mảnh lan dưới chân mỗi 1 giây
        if (frame % 5 == 0) {
            for (int i = 0; i < 12; i++) {
                double ra = (2.0 * Math.PI * i) / 12.0;
                dust(world, base.clone().add(Math.cos(ra) * 1.4, 0.12, Math.sin(ra) * 1.4), cyan, 1, 0.02);
            }
        }
    }

    private void renderConquerorHakiAura(World world, Location base) {
        Particle.DustOptions darkRed = new Particle.DustOptions(Color.fromRGB(190, 12, 32), 1.65f);
        Particle.DustOptions blackBolt = new Particle.DustOptions(Color.fromRGB(14, 6, 16), 1.55f);
        // 4 tia sét Đỏ-Đen giằng xé cao 2.8 block quanh người
        for (int b = 0; b < 4; b++) {
            double ang = (frame * 0.4) + (b * Math.PI / 2.0);
            double r = 1.15 + (b % 2) * 0.55;
            for (double y = 0.2; y <= 2.6; y += 0.45) {
                double zig = Math.sin(y * 3.5 + frame + b) * 0.28;
                Location pt = base.clone().add(Math.cos(ang) * r + zig, y, Math.sin(ang) * r - zig);
                dust(world, pt, (b % 2 == 0) ? darkRed : blackBolt, 1, 0.04);
            }
        }
        world.spawnParticle(Particle.SQUID_INK, base.clone().add(0, 1.1, 0), 3, 0.6, 0.7, 0.6, 0.03, null, true);
    }

    // =========================================================================
    // 2. TRÁI BIẾN HÌNH ZOAN & HÀO QUANG LOGIA
    // =========================================================================
    private void renderZoanTransformation(World world, Location base, Vector forward, Vector right, String fruitId) {
        double flap = Math.sin(frame * 0.55) * 0.45;
        switch (fruitId.toLowerCase()) {
            case "tori_phoenix" -> {
                // Đôi cánh Phượng Hoàng Lửa Xanh sải rộng 3.0 block + đuôi phượng
                Particle.DustOptions aquaFlame = new Particle.DustOptions(Color.fromRGB(35, 220, 255), 1.45f);
                Particle.DustOptions goldCore = new Particle.DustOptions(Color.fromRGB(255, 215, 70), 1.15f);
                drawWings(world, base, forward, right, 1.35, 2.2, flap, aquaFlame, Particle.SOUL_FIRE_FLAME);
                drawTail(world, base, forward, 1.7, 0.55, aquaFlame, goldCore);
            }
            case "ryu_pteranodon" -> {
                // Đôi cánh Thằn Lằn Bay Cổ Đại đen-đỏ + lửa sau vai
                Particle.DustOptions wingDark = new Particle.DustOptions(Color.fromRGB(48, 22, 32), 1.55f);
                drawWings(world, base, forward, right, 1.45, 2.35, flap, wingDark, Particle.FLAME);
                world.spawnParticle(Particle.FLAME, base.clone().add(forward.clone().multiply(-0.45)).add(0, 1.65, 0), 4, 0.22, 0.25, 0.22, 0.02, null, true);
            }
            case "tori_falcon" -> {
                // Đôi cánh Chim Ưng nâu-trắng vỗ nhịp
                Particle.DustOptions brown = new Particle.DustOptions(Color.fromRGB(168, 120, 72), 1.3f);
                drawWings(world, base, forward, right, 1.25, 1.9, flap, brown, Particle.CLOUD);
            }
            case "uo_seiryu" -> {
                // Thanh Long Kaido: Cặp sừng rồng trắng + bờm vảy xanh ngọc + mây lửa đỏ xoắn quanh thân
                Particle.DustOptions dragonScale = new Particle.DustOptions(Color.fromRGB(30, 195, 190), 1.55f);
                Particle.DustOptions flameCloud = new Particle.DustOptions(Color.fromRGB(255, 95, 35), 1.45f);
                drawHorns(world, base, forward, right, 2.55, 0.55, new Particle.DustOptions(Color.fromRGB(235, 240, 250), 1.3f));
                double a = frame * 0.45;
                for (int i = 0; i < 6; i++) {
                    double t = a + i * 1.05;
                    double y = 0.4 + (i * 0.38);
                    Location pt = base.clone().add(Math.cos(t) * 1.05, y, Math.sin(t) * 1.05);
                    dust(world, pt, (i % 2 == 0) ? dragonScale : flameCloud, 2, 0.08);
                }
                world.spawnParticle(Particle.FLAME, base.clone().add(0, 1.5, 0), 4, 0.55, 0.5, 0.55, 0.02, null, true);
            }
            case "hito_daibutsu" -> {
                // Đại Phật Vàng Sengoku: Toàn thân Kim Thân rực rỡ + Vòng Phật Quang tròn sau gáy
                Particle.DustOptions gold = new Particle.DustOptions(Color.fromRGB(255, 212, 42), 1.85f);
                Particle.DustOptions brightGold = new Particle.DustOptions(Color.fromRGB(255, 244, 150), 1.35f);
                Location haloCenter = base.clone().add(forward.clone().multiply(-0.55)).add(0, 2.45, 0);
                for (int i = 0; i < 12; i++) {
                    double a = (2.0 * Math.PI * i) / 12.0 + (frame * 0.12);
                    Location pt = haloCenter.clone()
                            .add(right.clone().multiply(Math.cos(a) * 1.25))
                            .add(0, Math.sin(a) * 1.25, 0);
                    dust(world, pt, (i % 2 == 0) ? gold : brightGold, 1, 0.03);
                }
                dust(world, base.clone().add(0, 1.5, 0), gold, 8, 0.65);
                world.spawnParticle(Particle.END_ROD, base.clone().add(0, 1.7, 0), 2, 0.55, 0.8, 0.55, 0.01, null, true);
            }
            case "zou_mammoth" -> {
                // Voi Ma Mút Cổ Đại: Cặp ngà voi trắng cong phía trước + bụi địa chấn nặng dưới chân
                Particle.DustOptions ivory = new Particle.DustOptions(Color.fromRGB(244, 238, 222), 1.65f);
                Particle.DustOptions fur = new Particle.DustOptions(Color.fromRGB(115, 76, 48), 1.55f);
                for (int side : new int[]{-1, 1}) {
                    for (int s = 1; s <= 4; s++) {
                        Location tusk = base.clone()
                                .add(forward.clone().multiply(0.55 + s * 0.30))
                                .add(right.clone().multiply(side * (0.42 + s * 0.08)))
                                .add(0, 1.45 - (s * 0.06) + (s * s * 0.05), 0);
                        dust(world, tusk, ivory, 1, 0.03);
                    }
                }
                dust(world, base.clone().add(0, 1.4, 0), fur, 5, 0.6);
                world.spawnParticle(Particle.CLOUD, base.clone().add(0, 0.18, 0), 3, 0.55, 0.08, 0.55, 0.01, null, true);
            }
            case "inu_okuchi" -> {
                // Thần Sói Okuchi no Makami: Dải lụa mây trắng (Hagoromo) uốn quanh vai + tai sói + tuyết
                Particle.DustOptions frostBlue = new Particle.DustOptions(Color.fromRGB(145, 230, 255), 1.35f);
                Particle.DustOptions whiteRibbon = new Particle.DustOptions(Color.fromRGB(245, 252, 255), 1.45f);
                drawEars(world, base, forward, right, 2.25, whiteRibbon);
                for (int i = 0; i < 10; i++) {
                    double t = -1.2 + (i * 0.26);
                    double arcY = 1.45 + Math.cos(t * 1.3) * 0.65;
                    Location pt = base.clone()
                            .add(right.clone().multiply(t * 0.95))
                            .add(forward.clone().multiply(-0.35 + Math.abs(t) * 0.25))
                            .add(0, arcY, 0);
                    dust(world, pt, (i % 2 == 0) ? whiteRibbon : frostBlue, 1, 0.04);
                }
                world.spawnParticle(Particle.SNOWFLAKE, base.clone().add(0, 1.2, 0), 4, 0.5, 0.6, 0.5, 0.02, null, true);
            }
            case "neko_leopard" -> {
                // Báo Đốm: Đuôi báo vàng-đen + đôi tai + vệt móng vuốt quanh tay
                Particle.DustOptions leoGold = new Particle.DustOptions(Color.fromRGB(238, 178, 52), 1.3f);
                Particle.DustOptions leoSpot = new Particle.DustOptions(Color.fromRGB(40, 28, 18), 1.15f);
                drawEars(world, base, forward, right, 2.1, leoGold);
                drawTail(world, base, forward, 1.4, 0.45, leoGold, leoSpot);
                dust(world, base.clone().add(right.clone().multiply(0.45)).add(0, 1.0, 0), leoGold, 2, 0.08);
            }
            case "inu_wolf" -> {
                // Bán Sói: Tai sói xám + đuôi sói + bờm lông bạc
                Particle.DustOptions wolfGray = new Particle.DustOptions(Color.fromRGB(130, 138, 150), 1.35f);
                Particle.DustOptions wolfDark = new Particle.DustOptions(Color.fromRGB(58, 62, 72), 1.25f);
                drawEars(world, base, forward, right, 2.1, wolfGray);
                drawTail(world, base, forward, 1.35, 0.4, wolfGray, wolfDark);
            }
            case "ushi_giraffe" -> {
                // Hươu Cao Cổ: Sừng nhỏ vàng-nâu trên đỉnh đầu + đốm cổ cao
                Particle.DustOptions girGold = new Particle.DustOptions(Color.fromRGB(234, 188, 66), 1.35f);
                Particle.DustOptions girBrown = new Particle.DustOptions(Color.fromRGB(132, 74, 34), 1.25f);
                drawHorns(world, base, forward, right, 2.4, 0.25, girBrown);
                dust(world, base.clone().add(0, 1.7, 0), girGold, 4, 0.35);
            }
            default -> {
                dust(world, base.clone().add(0, 1.1, 0), new Particle.DustOptions(Color.fromRGB(220, 170, 60), 1.3f), 4, 0.45);
            }
        }
    }

    private void renderLogiaBodyShimmer(World world, Location base, DevilFruit fruit) {
        Particle p = fruit.getLogiaParticle();
        Location center = base.clone().add(0, 1.05, 0);
        if (p == Particle.DUST) {
            Color c = switch (fruit.getId()) {
                case "suna_suna" -> Color.fromRGB(218, 188, 118);
                case "yami_yami" -> Color.fromRGB(36, 12, 54);
                case "moku_moku" -> Color.fromRGB(205, 212, 220);
                default -> Color.fromRGB(225, 235, 255);
            };
            dust(world, center, new Particle.DustOptions(c, 1.15f), 3, 0.42);
        } else {
            world.spawnParticle(p, center, 3, 0.38, 0.55, 0.38, 0.015, null, true);
        }
    }

    private void renderFruitFormVisuals(World world, Location base, Vector forward, Vector right,
                                        PlayerProfile profile, DevilFruit fruit) {
        // 2A. GOMU GOMU NO MI — FULL GEAR 2 / 3 / 4 (BOUNDMAN & SNAKEMAN) / 5 (NIKA)
        if ("gomu_gomu".equalsIgnoreCase(fruit.getId())) {
            int gear = profile.getActiveGomuGear();
            if (gear == 2) {
                // Gear 2: Hơi nước trắng-hồng bốc nghi ngút toàn thân
                Particle.DustOptions pinkSteam = new Particle.DustOptions(Color.fromRGB(255, 130, 150), 1.25f);
                world.spawnParticle(Particle.CLOUD, base.clone().add(0, 1.0, 0), 5, 0.42, 0.55, 0.42, 0.03, null, true);
                dust(world, base.clone().add(0, 1.15, 0), pinkSteam, 4, 0.45);
            } else if (gear == 3) {
                // Gear 3: Bàn tay khổng lồ bọc Haki đen-đỏ cuộn xoắn quanh cánh tay phải
                Particle.DustOptions hakiDark = new Particle.DustOptions(Color.fromRGB(22, 16, 26), 1.75f);
                Particle.DustOptions hakiGold = new Particle.DustOptions(Color.fromRGB(220, 48, 56), 1.45f);
                Location giantFist = base.clone().add(right.clone().multiply(0.68)).add(forward.clone().multiply(0.32)).add(0, 1.15, 0);
                dust(world, giantFist, hakiDark, 7, 0.32);
                dust(world, giantFist, hakiGold, 3, 0.25);
                if (frame % 2 == 0) {
                    world.spawnParticle(Particle.CLOUD, base.clone().add(0, 0.2, 0), 3, 0.5, 0.1, 0.5, 0.02, null, true);
                }
            } else if (gear == 4) {
                boolean snake = profile.isGomuSnakeman();
                Particle.DustOptions hakiBlack = new Particle.DustOptions(Color.fromRGB(18, 10, 22), 1.55f);
                Particle.DustOptions hakiCrimson = new Particle.DustOptions(snake ? Color.fromRGB(165, 36, 195) : Color.fromRGB(215, 24, 48), 1.45f);
                Particle.DustOptions whiteSteam = new Particle.DustOptions(Color.fromRGB(245, 248, 255), 1.35f);
                // Khăn hơi nước Gear 4 uốn qua vai + hoa văn Haki đỏ-đen trên ngực & tay
                for (int i = 0; i < 8; i++) {
                    double t = -1.0 + (i * 0.28);
                    double arcY = 1.55 + Math.cos(t * 1.4) * 0.52;
                    Location pt = base.clone().add(right.clone().multiply(t * 0.92)).add(forward.clone().multiply(-0.32)).add(0, arcY, 0);
                    dust(world, pt, whiteSteam, 1, 0.04);
                }
                double ang = frame * (snake ? 0.85 : 0.45);
                for (int i = 0; i < 4; i++) {
                    double a = ang + (i * Math.PI / 2.0);
                    Location pt = base.clone().add(Math.cos(a) * 0.72, 0.55 + (i * 0.35), Math.sin(a) * 0.72);
                    dust(world, pt, (i % 2 == 0) ? hakiBlack : hakiCrimson, 2, 0.06);
                }
                world.spawnParticle(Particle.CLOUD, base.clone().add(0, 0.25, 0), 4, 0.48, 0.15, 0.48, 0.03, null, true);
            } else if (gear == 5) {
                // Gear 5 (Sun God Nika): Dải mây trắng Hagoromo + tóc trắng bồng bềnh + sét trắng-vàng + Nhịp Trống Giải Phóng!
                Particle.DustOptions nikaWhite = new Particle.DustOptions(Color.fromRGB(252, 252, 255), 1.65f);
                Particle.DustOptions nikaGold = new Particle.DustOptions(Color.fromRGB(255, 232, 130), 1.35f);
                // Dải lụa mây trắng Hagoromo vòng cao sau vai
                for (int i = 0; i < 12; i++) {
                    double t = -1.25 + (i * 0.23);
                    double arcY = 1.62 + Math.cos(t * 1.25) * 0.72;
                    Location pt = base.clone()
                            .add(right.clone().multiply(t * 0.98))
                            .add(forward.clone().multiply(-0.35 + Math.abs(t) * 0.22))
                            .add(0, arcY, 0);
                    dust(world, pt, (i % 3 == 0) ? nikaGold : nikaWhite, 1, 0.04);
                }
                // Tóc trắng rực sáng trên đỉnh đầu
                dust(world, base.clone().add(0, 2.25, 0), nikaWhite, 5, 0.28);
                world.spawnParticle(Particle.ELECTRIC_SPARK, base.clone().add(0, 1.35, 0), 4, 0.55, 0.6, 0.55, 0.06, null, true);
                if (frame % 3 == 0) {
                    drawGroundRing(world, base.clone().add(0, 0.2, 0), 1.65, 14, nikaWhite);
                    world.spawnParticle(Particle.END_ROD, base.clone().add(0, 1.2, 0), 2, 0.5, 0.6, 0.5, 0.02, null, true);
                }
            }
        }

        // 2B. CÁC HÌNH THÁI ĐẶC BIỆT CỦA CÁC TRÁI KHÁC
        String form = profile.getActiveFruitForm();
        if (!form.isEmpty()) {
            switch (form) {
                case "goro_amaru" -> {
                    // Lôi Thần Amaru: Vòng trống Tomoe sau lưng + thân sấm xanh khổng lồ
                    Particle.DustOptions thunderBlue = new Particle.DustOptions(Color.fromRGB(65, 215, 255), 1.75f);
                    Particle.DustOptions thunderGold = new Particle.DustOptions(Color.fromRGB(255, 230, 80), 1.35f);
                    Location backRing = base.clone().add(forward.clone().multiply(-0.55)).add(0, 1.85, 0);
                    for (int i = 0; i < 8; i++) {
                        double a = (2.0 * Math.PI * i) / 8.0 + (frame * 0.15);
                        Location pt = backRing.clone().add(right.clone().multiply(Math.cos(a) * 1.15)).add(0, Math.sin(a) * 1.15, 0);
                        dust(world, pt, (i % 2 == 0) ? thunderGold : thunderBlue, 1, 0.04);
                    }
                    world.spawnParticle(Particle.ELECTRIC_SPARK, base.clone().add(0, 1.4, 0), 8, 0.65, 0.85, 0.65, 0.08, null, true);
                }
                case "pika_lightform" -> {
                    Particle.DustOptions lightGold = new Particle.DustOptions(Color.fromRGB(255, 240, 110), 1.45f);
                    dust(world, base.clone().add(0, 1.1, 0), lightGold, 6, 0.48);
                    world.spawnParticle(Particle.END_ROD, base.clone().add(0, 1.0, 0), 5, 0.45, 0.6, 0.45, 0.04, null, true);
                }
                case "doku_demon" -> {
                    // Quỷ Độc Venom Demon đỏ-tím ăn mòn toàn thân
                    Particle.DustOptions demonCrimson = new Particle.DustOptions(Color.fromRGB(185, 16, 72), 1.75f);
                    Particle.DustOptions demonPurple = new Particle.DustOptions(Color.fromRGB(125, 20, 185), 1.55f);
                    dust(world, base.clone().add(0, 1.4, 0), demonCrimson, 7, 0.6);
                    world.spawnParticle(Particle.WITCH, base.clone().add(0, 1.2, 0), 6, 0.55, 0.7, 0.55, 0.04, null, true);
                    if (frame % 2 == 0) drawGroundRing(world, base.clone().add(0, 0.2, 0), 1.7, 14, demonPurple);
                }
                case "yuki_monster" -> {
                    Particle.DustOptions frost = new Particle.DustOptions(Color.fromRGB(190, 242, 255), 1.65f);
                    dust(world, base.clone().add(0, 1.35, 0), frost, 7, 0.58);
                    world.spawnParticle(Particle.SNOWFLAKE, base.clone().add(0, 1.2, 0), 8, 0.6, 0.7, 0.6, 0.03, null, true);
                }
                case "gasu_shinokuni" -> {
                    Particle.DustOptions gasPurple = new Particle.DustOptions(Color.fromRGB(175, 85, 240), 1.55f);
                    dust(world, base.clone().add(0, 1.25, 0), gasPurple, 6, 0.55);
                    world.spawnParticle(Particle.DRAGON_BREATH, base.clone().add(0, 0.9, 0), 5, 0.5, 0.5, 0.5, 0.02, null, true);
                }
                case "neko_awakened", "giraffe_awakened" -> {
                    // Dải mây lửa đen Thức Tỉnh Zoan (Awakened Black Hagoromo)
                    Particle.DustOptions blackCloud = new Particle.DustOptions(Color.fromRGB(22, 16, 28), 1.6f);
                    Particle.DustOptions emberRim = new Particle.DustOptions(Color.fromRGB(165, 32, 58), 1.25f);
                    for (int i = 0; i < 10; i++) {
                        double t = -1.15 + (i * 0.25);
                        double arcY = 1.65 + Math.cos(t * 1.3) * 0.68;
                        Location pt = base.clone().add(right.clone().multiply(t * 0.95)).add(forward.clone().multiply(-0.35)).add(0, arcY, 0);
                        dust(world, pt, (i % 3 == 0) ? emberRim : blackCloud, 1, 0.04);
                    }
                }
                case "seiryu_flame_dragon" -> {
                    // Hỏa Long Đại Cự (Flaming Drum Dragon): Biển lửa dung nham bao trùm khổng lồ!
                    Particle.DustOptions magma = new Particle.DustOptions(Color.fromRGB(255, 82, 18), 1.95f);
                    dust(world, base.clone().add(0, 1.75, 0), magma, 10, 0.85);
                    world.spawnParticle(Particle.FLAME, base.clone().add(0, 1.6, 0), 10, 0.75, 0.9, 0.75, 0.05, null, true);
                    world.spawnParticle(Particle.LAVA, base.clone().add(0, 1.4, 0), 4, 0.6, 0.6, 0.6, 0.02, null, true);
                }
                default -> {
                }
            }
        }

        // 2C. Hiệu ứng cột nâng đỡ khi đang bay bằng năng lực Trái Ác Quỷ
        if (profile.isFruitFlightActive()) {
            Particle fPart = switch (fruit.getId()) {
                case "moku_moku" -> Particle.LARGE_SMOKE;
                case "gasu_gasu" -> Particle.DRAGON_BREATH;
                case "zushi_zushi" -> Particle.PORTAL;
                case "tori_phoenix" -> Particle.SOUL_FIRE_FLAME;
                case "ryu_pteranodon", "uo_seiryu" -> Particle.FLAME;
                case "pika_pika" -> Particle.END_ROD;
                default -> Particle.CLOUD;
            };
            world.spawnParticle(fPart, base.clone().add(0, 0.2, 0), 5, 0.4, 0.15, 0.4, 0.03, null, true);
        }
    }

    // =========================================================================
    // 3. NGOẠI HÌNH ĐẶC TRƯNG 10 CHỦNG TỘC
    // =========================================================================
    private void renderRaceVisuals(World world, Location base, Vector forward, Vector right,
                                   Player player, PlayerProfile profile, RaceType race, int evo, int mastery) {
        double flap = Math.sin(frame * 0.45) * 0.3;
        switch (race) {
            case LUNARIAN -> {
                // Đôi cánh đen sau lưng + Ngọn lửa đặc trưng sau lưng (TO ở Defense Mode, NHỎ ở Speed Mode)
                Location backFlame = base.clone().add(forward.clone().multiply(-0.42)).add(0, 1.32, 0);
                Particle.DustOptions darkWing = new Particle.DustOptions(Color.fromRGB(26, 22, 30), 1.25f);
                if (frame % 2 == 0 || profile.isFlameFlightActive() || profile.isFlameAwakeningActive()) {
                    drawWings(world, base, forward, right, 1.25, profile.isFlameFlightActive() ? 2.1 : 1.55, flap, darkWing, null);
                }
                if (profile.isLunarianSpeedMode()) {
                    // Speed Mode: ngọn lửa thu nhỏ thành tàn lửa + vệt đỏ tốc độ
                    world.spawnParticle(Particle.SMOKE, backFlame, 1, 0.08, 0.1, 0.08, 0.01, null, true);
                    dust(world, backFlame, new Particle.DustOptions(Color.fromRGB(255, 110, 35), 0.85f), 1, 0.06);
                } else {
                    // Defense Mode: ngọn lửa rực cháy rõ ràng sau lưng!
                    world.spawnParticle(Particle.FLAME, backFlame, 4, 0.14, 0.24, 0.14, 0.02, null, true);
                    world.spawnParticle(Particle.FLAME, backFlame.clone().add(0, 0.35, 0), 2, 0.1, 0.16, 0.1, 0.02, null, true);
                }
                if (profile.isFlameGuardActive()) {
                    drawGroundRing(world, base.clone().add(0, 0.9, 0), 1.15, 10, new Particle.DustOptions(Color.fromRGB(255, 90, 20), 1.35f));
                }
                if (profile.isFlameAwakeningActive()) {
                    world.spawnParticle(Particle.FLAME, base.clone().add(0, 1.2, 0), 6, 0.55, 0.65, 0.55, 0.04, null, true);
                    drawGroundRing(world, base.clone().add(0, 0.15, 0), 1.6, 14, new Particle.DustOptions(Color.fromRGB(255, 185, 35), 1.5f));
                }
            }
            case SKYPIEAN -> {
                // Đôi cánh thiên thần trắng sau lưng
                if (frame % 2 == 0) {
                    Particle.DustOptions whiteWing = new Particle.DustOptions(Color.fromRGB(246, 250, 255), 1.15f);
                    drawWings(world, base, forward, right, 1.22, 1.35, flap, whiteWing, null);
                }
                if (!player.isOnGround() && player.isSneaking()) {
                    world.spawnParticle(Particle.CLOUD, base.clone().add(0, 0.2, 0), 2, 0.3, 0.05, 0.3, 0.01, null, true);
                }
            }
            case MINK -> {
                if (profile.isSulongActive()) {
                    // Trạng thái Sulong: Bờm trăng bạc + tia sét trắng-lam rực rỡ quanh cơ thể!
                    Particle.DustOptions moonSilver = new Particle.DustOptions(Color.fromRGB(235, 248, 255), 1.55f);
                    Particle.DustOptions elecCyan = new Particle.DustOptions(Color.fromRGB(115, 215, 255), 1.35f);
                    world.spawnParticle(Particle.ELECTRIC_SPARK, base.clone().add(0, 1.1, 0), 7, 0.5, 0.65, 0.5, 0.08, null, true);
                    dust(world, base.clone().add(0, 1.65, 0), moonSilver, 5, 0.42);
                    drawGroundRing(world, base.clone().add(0, 0.15, 0), 1.35, 12, elecCyan);
                } else if (frame % 2 == 0) {
                    // Tia điện Electro nhẹ quanh người + đuôi thú
                    world.spawnParticle(Particle.ELECTRIC_SPARK, base.clone().add(0, 1.0, 0), 2, 0.35, 0.45, 0.35, 0.04, null, true);
                    if (evo >= 2 || mastery >= 5) {
                        drawTail(world, base, forward, 0.95, 0.35,
                                new Particle.DustOptions(Color.fromRGB(215, 200, 175), 1.05f),
                                new Particle.DustOptions(Color.fromRGB(120, 210, 255), 1.0f));
                    }
                }
            }
            case FISHMAN -> {
                if (frame % 2 == 0) {
                    Particle.DustOptions seaBlue = new Particle.DustOptions(Color.fromRGB(35, 178, 230), 1.1f);
                    Location backFin = base.clone().add(forward.clone().multiply(-0.38)).add(0, 1.15, 0);
                    dust(world, backFin, seaBlue, 2, 0.12);
                    if (player.isInWater()) {
                        world.spawnParticle(Particle.BUBBLE_POP, base.clone().add(0, 0.9, 0), 3, 0.4, 0.4, 0.4, 0.02, null, true);
                    }
                }
            }
            case THREE_EYE -> {
                // Con Mắt Thứ Ba đỏ-tím phát sáng ngay trên trán
                Location thirdEye = base.clone().add(0, 1.72, 0).add(forward.clone().multiply(0.30));
                Particle.DustOptions eyeCrimson = new Particle.DustOptions(Color.fromRGB(220, 38, 128), 1.05f);
                dust(world, thirdEye, eyeCrimson, 1, 0.01);
                if (profile.isThirdEyeVisionActive() || profile.isVoiceOfAllThingsActive()) {
                    Particle.DustOptions mystic = new Particle.DustOptions(Color.fromRGB(175, 70, 255), 1.35f);
                    drawGroundRing(world, base.clone().add(0, 1.85, 0), 0.95, 10, mystic);
                }
            }
            case ONI -> {
                // Cặp sừng quỷ cong trên đầu
                Particle.DustOptions hornRed = new Particle.DustOptions(Color.fromRGB(190, 28, 36), 1.25f);
                drawHorns(world, base, forward, right, 2.02, 0.34, hornRed);
                if (profile.isOniRageActive() || profile.isAwakenedDemonActive()) {
                    Particle.DustOptions rageDark = new Particle.DustOptions(Color.fromRGB(125, 10, 22), 1.55f);
                    dust(world, base.clone().add(0, 1.1, 0), rageDark, 6, 0.55);
                    if (profile.isAwakenedDemonActive()) {
                        drawGroundRing(world, base.clone().add(0, 0.15, 0), 1.55, 14, hornRed);
                    }
                }
            }
            case GIANT -> {
                if (profile.isTitanFormActive()) {
                    drawGroundRing(world, base.clone().add(0, 0.18, 0), 1.85, 16, new Particle.DustOptions(Color.fromRGB(235, 175, 45), 1.65f));
                } else if (profile.isIronBodyActive()) {
                    drawGroundRing(world, base.clone().add(0, 1.1, 0), 1.25, 10, new Particle.DustOptions(Color.fromRGB(185, 195, 210), 1.4f));
                }
            }
            case BUCCANEER -> {
                if (profile.isAncientBloodActive() || profile.isIronWillActive()) {
                    drawGroundRing(world, base.clone().add(0, 0.95, 0), 1.25, 12, new Particle.DustOptions(Color.fromRGB(215, 125, 45), 1.45f));
                }
            }
            case LONG_TRIBE -> {
                if (profile.isLongReachActive() || profile.isBodyControlActive()) {
                    Particle.DustOptions windGreen = new Particle.DustOptions(Color.fromRGB(85, 230, 145), 1.2f);
                    dust(world, base.clone().add(right.clone().multiply(0.55)).add(0, 1.0, 0), windGreen, 2, 0.08);
                    dust(world, base.clone().add(right.clone().multiply(-0.55)).add(0, 1.0, 0), windGreen, 2, 0.08);
                }
            }
            case HUMAN -> {
                if (profile.isLimitBreakActive() || profile.isAdaptationActive()) {
                    drawGroundRing(world, base.clone().add(0, 0.2, 0), 1.15, 10, new Particle.DustOptions(Color.fromRGB(255, 224, 90), 1.3f));
                }
            }
        }

        // Hào quang danh dự cho Chủng Tộc đã đạt Tiến Hóa Cấp IV (Awakened) hoặc Mastery Lv.6
        if ((evo >= 4 || mastery >= 6) && frame % 3 == 0) {
            double ang = frame * 0.35;
            Location orbit = base.clone().add(Math.cos(ang) * 0.95, 0.35, Math.sin(ang) * 0.95);
            world.spawnParticle(Particle.END_ROD, orbit, 1, 0.02, 0.02, 0.02, 0.01, null, true);
        }
    }

    // =========================================================================
    // HELPER GEOMETRY FOR 3D WINGS / HORNS / EARS / TAIL / RINGS
    // =========================================================================
    private void drawWings(World world, Location base, Vector forward, Vector right,
                           double shoulderY, double span, double flap,
                           Particle.DustOptions dustOpt, Particle extraParticle) {
        Location back = base.clone().add(forward.clone().multiply(-0.35)).add(0, shoulderY, 0);
        for (int side : new int[]{-1, 1}) {
            for (int step = 1; step <= 5; step++) {
                double t = step / 5.0;
                double out = 0.25 + t * span;
                double lift = Math.sin(t * Math.PI * 0.85) * 0.55 + (flap * t);
                double sweepBack = -0.15 - (t * 0.45);
                Location pt = back.clone()
                        .add(right.clone().multiply(side * out))
                        .add(forward.clone().multiply(sweepBack))
                        .add(0, lift, 0);
                dust(world, pt, dustOpt, 1, 0.04);
                if (extraParticle != null && step >= 3) {
                    world.spawnParticle(extraParticle, pt, 1, 0.04, 0.04, 0.04, 0.01, null, true);
                }
            }
        }
    }

    private void drawHorns(World world, Location base, Vector forward, Vector right,
                           double startY, double height, Particle.DustOptions dustOpt) {
        Location head = base.clone().add(0, startY, 0).add(forward.clone().multiply(0.08));
        for (int side : new int[]{-1, 1}) {
            for (int s = 1; s <= 3; s++) {
                double t = s / 3.0;
                Location pt = head.clone()
                        .add(right.clone().multiply(side * (0.20 + t * 0.26)))
                        .add(forward.clone().multiply(t * 0.14))
                        .add(0, t * height, 0);
                dust(world, pt, dustOpt, 1, 0.02);
            }
        }
    }

    private void drawEars(World world, Location base, Vector forward, Vector right,
                          double earY, Particle.DustOptions dustOpt) {
        Location head = base.clone().add(0, earY, 0);
        for (int side : new int[]{-1, 1}) {
            Location pt = head.clone().add(right.clone().multiply(side * 0.24));
            dust(world, pt, dustOpt, 1, 0.03);
            dust(world, pt.clone().add(0, 0.18, 0), dustOpt, 1, 0.02);
        }
    }

    private void drawTail(World world, Location base, Vector forward, double length, double swayAmp,
                          Particle.DustOptions primary, Particle.DustOptions secondary) {
        Vector right = new Vector(-forward.getZ(), 0, forward.getX());
        for (int s = 1; s <= 5; s++) {
            double t = s / 5.0;
            double sway = Math.sin(frame * 0.4 + s * 0.7) * swayAmp * t;
            Location pt = base.clone()
                    .add(forward.clone().multiply(-0.30 - t * length))
                    .add(right.clone().multiply(sway))
                    .add(0, 0.55 + Math.sin(t * Math.PI) * 0.28, 0);
            dust(world, pt, (s % 2 == 0) ? secondary : primary, 1, 0.03);
        }
    }

    private void drawGroundRing(World world, Location center, double radius, int pts, Particle.DustOptions dustOpt) {
        for (int i = 0; i < pts; i++) {
            double a = (2.0 * Math.PI * i) / pts + (frame * 0.15);
            dust(world, center.clone().add(Math.cos(a) * radius, 0, Math.sin(a) * radius), dustOpt, 1, 0.02);
        }
    }

    private void dust(World world, Location loc, Particle.DustOptions opt, int count, double spread) {
        world.spawnParticle(Particle.DUST, loc, count, spread, spread, spread, 0, opt, true);
    }
}
