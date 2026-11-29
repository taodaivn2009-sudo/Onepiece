package com.onepiece.fruits.fruit;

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
