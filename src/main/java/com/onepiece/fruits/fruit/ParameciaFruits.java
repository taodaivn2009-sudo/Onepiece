package com.onepiece.fruits.fruit;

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
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 7, 2, 12, 3.0,
                                        Particle.CRIT, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP)),
                        new SimpleSkill("gomu_gear2", "Gear 2 / Bứt Tốc Cao Su", "Bơm máu tăng Tốc độ III, Sức mạnh II & Nhảy cao II trong 10 giây.", 18, 30, Material.REDSTONE,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 200, 2));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 200, 1));
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 200, 1));
                                    SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.6, 22, Particle.CLOUD, null);
                                    p.getWorld().spawnParticle(Particle.CLOUD, p.getLocation().add(0, 1, 0), 34, 0.7, 0.9, 0.7, 0.06);
                                    p.getWorld().playSound(p.getLocation(), Sound.ENTITY_BLAZE_SHOOT, 0.95f, 1.35f);
                                    return true;
                                }),
                        new SimpleSkill("gomu_redhawk", "Hỏa Ưng Quyền (Red Hawk)", "Lao vọt 11 block tung cú đấm Haki bốc cháy gây vụ nổ lửa.", 11, 32, Material.FIRE_CORAL,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 11, false, 12.5,
                                        Particle.FLAME, Sound.ENTITY_GENERIC_EXPLODE)),
                        new SimpleSkill("gomu_bajrang", "Gear 5: Bajrang Gun (Nika)", "Giáng nắm đấm khổng lồ Thần Mặt Trời từ bầu trời nghiền nát khu vực.", 22, 52, Material.SUNFLOWER,
                                (plugin, p, prof) -> SkillEffects.summonMeteor(plugin, p, prof, 1, 16.0, 7.5, Particle.CLOUD))
                ));
    }

    private static DevilFruit createOpeOpe() {
        return new SimpleParamecia("ope_ope", "Ope Ope no Mi", "Trái Phẫu Thuật", "Trafalgar D. Water Law",
                Material.HEART_OF_THE_SEA,
                "Tạo không gian ROOM, hoán đổi vị trí Shambles và nhát đâm Gamma Knife xuyên giáp.",
                List.of(
                        new SimpleSkill("ope_room", "Không Gian ROOM", "Triển khai mái vòm cầu xanh lam 12 block trong 5 giây gây sát thương cắt.", 12, 26, Material.ENDER_PEARL,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 12.0, 100, 3.0, 0.0,
                                        Particle.DUST, Color.fromRGB(60, 195, 255), Sound.BLOCK_AMETHYST_BLOCK_CHIME,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 1))),
                        new SimpleSkill("ope_shambles", "Hoán Đổi (Shambles)", "Hoán đổi tức thời vị trí với mục tiêu trong tầm nhìn.", 8, 22, Material.CHORUS_FRUIT,
                                (plugin, p, prof) -> SkillEffects.shamblesSwap(plugin, p, prof, 18.0)),
                        new SimpleSkill("ope_gamma", "Dao Xung Điện (Gamma Knife)", "Lao tới đâm nhát năng lượng xanh sát thương cực lớn.", 16, 40, Material.DIAMOND_SWORD,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 10, false, 13.5,
                                        Particle.ELECTRIC_SPARK, Sound.ENTITY_WARDEN_SONIC_BOOM,
                                        new PotionEffect(PotionEffectType.WITHER, 80, 1))),
                        new SimpleSkill("ope_injection", "Mũi Tiêm Chấn Động (Injection Shot)", "Phóng lưỡi kiếm phẫu thuật xuyên thẳng 18 block kèm xung điện.", 9, 26, Material.TRIDENT,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.5, 11.0, 0.9,
                                        Particle.DUST, Color.fromRGB(80, 235, 210), Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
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
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1))),
                        new SimpleSkill("gura_helm", "Chấn Động Bọc Quyền (Kabutowari)", "Tạo vùng chấn động liên hoàn 7 block rung chuyển mặt đất.", 13, 34, Material.COBBLESTONE,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 7.0, 80, 3.8, 0.0,
                                        Particle.CLOUD, null, Sound.BLOCK_GLASS_BREAK,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3))),
                        new SimpleSkill("gura_tsunami", "Sóng Thần Chấn Hải (Tsunami)", "Phóng cơn sóng chấn động khổng lồ cuốn phăng 20 block phía trước.", 16, 42, Material.PRISMARINE_CRYSTALS,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 20, 95, 13.5, 1.4,
                                        Particle.DUST, Color.fromRGB(140, 225, 255), Sound.ENTITY_GENERIC_EXPLODE, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2)))
                ));
    }

    private static DevilFruit createItoIto() {
        return new SimpleParamecia("ito_ito", "Ito Ito no Mi", "Trái Tơ", "Donquixote Doflamingo",
                Material.STRING,
                "Điều khiển tơ siêu sắc để chém tầm xa, đu tơ trên không và khống chế diện rộng.",
                List.of(
                        new SimpleSkill("ito_fivecolor", "Tơ Ngũ Sắc (Goshikito)", "Quất cánh cung 5 sợi tơ siêu sắc chém xuyên 18 block.", 6, 22, Material.STRING,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 18, 65, 10.0, 0.65,
                                        Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0)),
                        new SimpleSkill("ito_skywalk", "Đu Tơ Trên Mây", "Bắn tơ móc lên không trung phóng bản thân về trước.", 7, 18, Material.COBWEB,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 12, false, 0,
                                        Particle.CLOUD, Sound.ENTITY_PHANTOM_FLAP)),
                        new SimpleSkill("ito_birdcage", "Lồng Chim (Torikago)", "Triển khai mái vòm lưới tơ 8 block trói chặt và cắt liên tục.", 16, 38, Material.WHITE_WOOL,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 8.0, 100, 3.8, 0.18,
                                        Particle.CRIT, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 4))),
                        new SimpleSkill("ito_overheat", "Roi Tơ Quá Nhiệt (Overheat)", "Quất roi tơ rực cháy tầm xa 24 block thiêu đốt kẻ địch.", 10, 30, Material.LEAD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 24, 1.5, 12.0, 0.9,
                                        Particle.FLAME, null, Sound.ENTITY_BLAZE_SHOOT, 100, false))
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
                                (plugin, p, prof) -> SkillEffects.summonMeteor(plugin, p, prof, 1, 15.0, 7.0, Particle.FLAME)),
                        new SimpleSkill("zushi_ragingtiger", "Mãnh Hổ Trọng Lực (Moko)", "Vung làn sóng trọng lực tím ngang đẩy văng đối thủ trong 20 block.", 10, 28, Material.AMETHYST_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 20, 80, 11.5, 1.45,
                                        Particle.DUST, Color.fromRGB(160, 75, 255), Sound.ENTITY_WARDEN_SONIC_BOOM, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2))),
                        new SimpleSkill("zushi_gravwell", "Vực Sâu Trọng Lực (Gravity Well)", "Triển khai trường trọng lực 9 block trong 5 giây đè bẹp kẻ địch.", 16, 38, Material.RESPAWN_ANCHOR,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 9.0, 100, 3.6, 0.25,
                                        Particle.PORTAL, null, Sound.ENTITY_WARDEN_SONIC_BOOM,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 4),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1)))
                ));
    }

    private static DevilFruit createMochiMochi() {
        return new SimpleParamecia("mochi_mochi", "Mochi Mochi no Mi (Đặc biệt)", "Trái Bánh Dày", "Charlotte Katakuri",
                Material.SUGAR,
                "Paramecia Đặc biệt: Liên hoàn quyền Mochi, trói dính và né đòn linh hoạt.",
                List.of(
                        new SimpleSkill("mochi_barrage", "Liên Hoàn Quyền Mochi", "Xả 6 cú đấm mochi tầm xa liên tiếp.", 7, 24, Material.SUGAR,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 14, 3.3,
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
                                }),
                        new SimpleSkill("mochi_buzzcut", "Cắt Mochi Bọc Haki (Buzz Cut)", "Xoáy tròn bánh xe mochi bọc Haki lao tới nghiền nát mục tiêu.", 13, 34, Material.SLIME_BLOCK,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 16, 2.2, 13.0, 0.65,
                                        Particle.DUST, Color.fromRGB(235, 225, 240), Sound.ENTITY_SLIME_SQUISH, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 3)))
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
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 14, true, 6.5,
                                        Particle.CLOUD, Sound.ENTITY_ENDERMAN_TELEPORT)),
                        new SimpleSkill("nikyu_ursus", "Bom Khí (Ursus Shock)", "Kích nổ sóng áp suất bán kính 10 block cực uy lực.", 19, 46, Material.END_CRYSTAL,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 10.0, 14.5, 1.45,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true)),
                        new SimpleSkill("nikyu_tsuppari", "Liên Pháo Đệm Thịt (Tsuppari)", "Xả liên hoàn 7 đợt sóng áp suất chân gấu áp đảo đối thủ.", 10, 28, Material.QUARTZ,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 7, 2, 18, 3.4,
                                        Particle.CLOUD, null, Sound.ENTITY_WARDEN_SONIC_BOOM))
                ));
    }

    private static DevilFruit createBariBari() {
        return new SimpleParamecia("bari_bari", "Bari Bari no Mi", "Trái Kết Giới", "Bartolomeo",
                Material.LIGHT_BLUE_STAINED_GLASS,
                "Tạo khiên kết giới bất khả xâm phạm chống chịu cực mạnh.",
                List.of(
                        new SimpleSkill("bari_shield", "Khiên Kết Giới", "Bọc quả cầu kết giới (Resistance IV) 4.5 giây và phản đẩy kẻ địch gần.", 14, 28, Material.SHIELD,
                                (plugin, p, prof) -> SkillEffects.castDefenseShield(plugin, p, prof, 90, 4.5, 4.0,
                                        Particle.DUST, Color.fromRGB(115, 245, 205), Sound.ITEM_SHIELD_BLOCK,
                                        new PotionEffect(PotionEffectType.RESISTANCE, 90, 3))),
                        new SimpleSkill("bari_crash", "Đập Kết Giới (Barrier Crash)", "Phóng tường kết giới đẩy ủi và nghiền nát kẻ địch.", 8, 24, Material.GLASS,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 16, 2.2, 10.5, 1.25,
                                        Particle.DUST, Color.fromRGB(110, 235, 220), Sound.ITEM_SHIELD_BLOCK, 0, false)),
                        new SimpleSkill("bari_pistol", "Kết Giới Quyền (Barrier Pistol)", "Bọc nắm đấm kết giới ngọc bích vung cú đấm xung kích cực mạnh.", 7, 22, Material.LIME_STAINED_GLASS,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 13, 60, 11.5, 1.35,
                                        Particle.DUST, Color.fromRGB(95, 240, 180), Sound.ITEM_SHIELD_BLOCK, 0))
                ));
    }

    private static DevilFruit createDokuDoku() {
        return new SimpleParamecia("doku_doku", "Doku Doku no Mi", "Trái Độc Dược", "Magellan",
                Material.FERMENTED_SPIDER_EYE,
                "Miễn nhiễm hoàn toàn với hiệu ứng Độc (Poison) và Wither.",
                List.of(
                        new SimpleSkill("doku_hydra", "Tam Đầu Xà Độc (Hydra)", "Phóng luồng độc tím xoắn ốc gây Poison II và Wither.", 7, 24, Material.FERMENTED_SPIDER_EYE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.7, 9.0, 0.55,
                                        Particle.WITCH, null, Sound.ENTITY_WITHER_SHOOT, 0, false,
                                        new PotionEffect(PotionEffectType.POISON, 100, 1),
                                        new PotionEffect(PotionEffectType.WITHER, 60, 0))),
                        new SimpleSkill("doku_venom", "Địa Ngục Độc (Venom Demon)", "Phun sóng độc bán kính 8 block rút máu liên tục.", 13, 34, Material.SPIDER_EYE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 8.0, 9.5, 0.3,
                                        Particle.WITCH, null, Sound.ENTITY_SLIME_SQUISH, 0, false,
                                        new PotionEffect(PotionEffectType.POISON, 120, 1),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 100, 1))),
                        new SimpleSkill("doku_chloroball", "Cầu Độc Cay Mắt (Chloro Ball)", "Xả 5 quả cầu khí độc liên hoàn làm mù và nhiễm độc.", 8, 22, Material.FERMENTED_SPIDER_EYE,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 3, 18, 3.4,
                                        Particle.WITCH, null, Sound.ENTITY_SLIME_SQUISH,
                                        new PotionEffect(PotionEffectType.POISON, 80, 1),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 40, 0))),
                        new SimpleSkill("doku_swamp", "Đầm Lầy Độc Tố (Venom Road)", "Triển khai mái vòm đầm lầy độc 8 block ăn mòn liên tục kẻ địch.", 16, 38, Material.SLIME_BALL,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 8.0, 100, 3.5, 0.0,
                                        Particle.WITCH, null, Sound.ENTITY_SLIME_SQUISH,
                                        new PotionEffect(PotionEffectType.POISON, 90, 1),
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2)))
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
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 60, true)),
                        new SimpleSkill("bomu_breeze", "Liên Hoàn Bom Không Khí", "Oanh tạc 5 vụ nổ không khí giáng liên tiếp quanh khu vực ngắm.", 15, 36, Material.GUNPOWDER,
                                (plugin, p, prof) -> SkillEffects.castOrbitalStrike(plugin, p, prof, 5, 5.0, 8.5,
                                        Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, false, 40))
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
                        new SimpleSkill("mero_arrow", "Mũi Tên Nô Lệ (Slave Arrow)", "Xả loạt 6 mũi tên hồng xuyên thấu tầm xa.", 7, 22, Material.ARROW,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 20, 3.4,
                                        Particle.DUST, Color.fromRGB(255, 105, 180), Sound.ENTITY_PLAYER_ATTACK_SWEEP,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 40, 1))),
                        new SimpleSkill("mero_perfume", "Hương Phấn Đá Hóa (Perfume Femur)", "Lao vút tung cú đá xoay 11 block hóa đá làm tê liệt đối thủ.", 9, 26, Material.PINK_PETALS,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 11, false, 11.0,
                                        Particle.HEART, Sound.BLOCK_AMETHYST_BLOCK_CHIME,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 4),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1)))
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
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1))),
                        new SimpleSkill("yomi_hanauta", "Ca Khúc Tam Bộ Trảm (Hanauta)", "Vung lưỡi kiếm linh hồn hình cánh cung chém xuyên 18 block.", 9, 26, Material.SOUL_TORCH,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 18, 70, 11.5, 0.75,
                                        Particle.SOUL_FIRE_FLAME, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3))),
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
