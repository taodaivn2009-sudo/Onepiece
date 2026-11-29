package com.onepiece.fruits.fruit;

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
                        new SimpleSkill("mera_hiken", "Hỏa Quyền (Hiken)", "Phóng luồng nắm đấm lửa xoắn ốc xuyên thẳng 18 block.", 6, 22, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.6, 9.0, 0.85,
                                        Particle.FLAME, null, Sound.ENTITY_BLAZE_SHOOT, 100, false)),
                        new SimpleSkill("mera_pillar", "Cột Lửa (Fire Pillar)", "Tạo cột lửa xoáy cao quanh người hất tung kẻ địch.", 12, 35, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.areaWave(plugin, p, prof, 6.0, 11.0, 0.9,
                                        Particle.FLAME, null, Sound.ENTITY_GENERIC_EXPLODE, 120, true)),
                        new SimpleSkill("mera_entei", "Hỏa Đế (Entei)", "Triệu hồi quả cầu mặt trời phát nổ diện rộng.", 20, 50, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> SkillEffects.summonMeteor(plugin, p, prof, 1, 14.0, 6.5, Particle.FLAME)),
                        new SimpleSkill("mera_hotarubi", "Đom Đóm Lửa (Hotarubi)", "Xả liên hoàn 6 cầu đom đóm lửa phát sáng bùng nổ.", 8, 24, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 20, 3.6,
                                        Particle.FLAME, null, Sound.ENTITY_BLAZE_SHOOT)),
                        new SimpleSkill("mera_kagero", "Diệm Ảnh Bộ (Kagero)", "Hóa ngọn lửa lao vút 12 block thiêu rụi kẻ địch trên đường lướt.", 9, 24, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 12, false, 9.5,
                                        Particle.FLAME, Sound.ENTITY_BLAZE_SHOOT))
                ));
    }

    private static DevilFruit createGoroGoro() {
        return new SimpleLogia("goro_goro", "Goro Goro no Mi", "Trái Sấm Sét", "Enel",
                Material.LIGHTNING_ROD, Particle.ELECTRIC_SPARK,
                "Miễn nhiễm vật lý Logia + Miễn nhiễm sát thương sét đánh.",
                List.of(
                        new SimpleSkill("goro_elthor", "Sét Đánh (El Thor)", "Giáng cột thiên lôi xuống điểm ngắm gây tê liệt.", 9, 28, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 22, 2.0, 11.0, 0.6,
                                        Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 40, true,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 2))),
                        new SimpleSkill("goro_vari", "Lôi Long (Vari)", "Bắn tia điện áp 200 triệu vôn xoắn ốc xuyên mục tiêu.", 6, 22, Material.AMETHYST_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 20, 1.5, 9.5, 0.55,
                                        Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0, false,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("goro_flash", "Dịch Chuyển Sấm Sét", "Hóa tia sét dịch chuyển tức thời 12 block.", 10, 25, Material.FEATHER,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 12, true, 5.0,
                                        Particle.ELECTRIC_SPARK, Sound.ENTITY_LIGHTNING_BOLT_THUNDER)),
                        new SimpleSkill("goro_raigo", "Lôi Nghênh Thiên Phạt (Raigo)", "Gọi 6 cột thiên lôi giáng liên tiếp oanh tạc khu vực ngắm.", 18, 46, Material.LIGHTNING_ROD,
                                (plugin, p, prof) -> SkillEffects.castOrbitalStrike(plugin, p, prof, 6, 5.5, 8.5,
                                        Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, true, 30,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 40, 2))),
                        new SimpleSkill("goro_sango", "Lôi Pháo Trảm (Sango)", "Vung làn sóng hồ quang hình trăng khuyết quét rộng 18 block.", 8, 26, Material.PRISMARINE_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 18, 70, 10.5, 0.75,
                                        Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 45, 2)))
                ));
    }

    private static DevilFruit createHieHie() {
        return new SimpleLogia("hie_hie", "Hie Hie no Mi", "Trái Băng", "Kuzan (Aokiji)",
                Material.BLUE_ICE, Particle.SNOWFLAKE,
                "Miễn nhiễm vật lý Logia + Khả năng đóng băng mặt nước tạm thời.",
                List.of(
                        new SimpleSkill("hie_partisan", "Lao Băng (Partisan)", "Phóng giáo băng sắc nhọn làm chậm cực mạnh.", 5, 20, Material.PRISMARINE_SHARD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 19, 1.5, 8.5, 0.45,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 2))),
                        new SimpleSkill("hie_iceage", "Thời Đại Băng Hà (Ice Age)", "Triển khai lãnh địa băng giá 8 block & đóng băng mặt nước.", 15, 40, Material.PACKED_ICE,
                                (plugin, p, prof) -> {
                                    SkillEffects.freezeNearbyWaterTemporary(plugin, p.getLocation(), 8);
                                    return SkillEffects.castDomainDome(plugin, p, prof, 8.0, 100, 3.8, 0.0,
                                            Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK,
                                            new PotionEffect(PotionEffectType.SLOWNESS, 80, 4),
                                            new PotionEffect(PotionEffectType.WEAKNESS, 80, 1));
                                }),
                        new SimpleSkill("hie_iceball", "Cầu Băng (Ice Ball)", "Phong ấn mục tiêu tầm xa bằng băng giá.", 10, 24, Material.SNOWBALL,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.8, 7.5, 0.2,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_SNOW_BREAK, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 4),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 50, 0))),
                        new SimpleSkill("hie_pheasant", "Băng Trĩ Xung Kích (Pheasant Beak)", "Phóng lốc xoáy chim trĩ băng lao về trước đóng băng mục tiêu.", 13, 34, Material.PACKED_ICE,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 20, 2.4, 12.5, 0.55,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_GLASS_BREAK, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 80, 3)))
                ));
    }

    private static DevilFruit createPikaPika() {
        return new SimpleLogia("pika_pika", "Pika Pika no Mi", "Trái Ánh Sáng", "Borsalino (Kizaru)",
                Material.GLOWSTONE_DUST, Particle.END_ROD,
                "Miễn nhiễm vật lý Logia + Tấn công tốc độ ánh sáng.",
                List.of(
                        new SimpleSkill("pika_yasakani", "Mưa Laser (Yasakani)", "Xả 6 tia laser ánh sáng liên tiếp.", 8, 26, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 6, 3, 22, 3.6,
                                        Particle.END_ROD, null, Sound.ENTITY_BLAZE_SHOOT)),
                        new SimpleSkill("pika_mirror", "Bước Ánh Sáng (Yata Mirror)", "Dịch chuyển tốc độ ánh sáng 16 block.", 9, 24, Material.SPECTRAL_ARROW,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 16, true, 7.5,
                                        Particle.END_ROD, Sound.ENTITY_ENDERMAN_TELEPORT,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 40, 0))),
                        new SimpleSkill("pika_sword", "Thiên Tùng Vân Kiếm", "Vung nhát chém quang tử hình cánh cung tầm trung.", 7, 22, Material.GOLDEN_SWORD,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 14, 75, 11.0, 0.7,
                                        Particle.DUST, Color.fromRGB(255, 235, 90), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 35, 0))),
                        new SimpleSkill("pika_laser", "Quang Tiễn Hủy Diệt (Light Kick)", "Gọi 5 tia laser trời giáng bùng nổ rực sáng quanh mục tiêu.", 15, 38, Material.SPECTRAL_ARROW,
                                (plugin, p, prof) -> SkillEffects.castOrbitalStrike(plugin, p, prof, 5, 5.0, 9.0,
                                        Particle.END_ROD, null, Sound.ENTITY_GENERIC_EXPLODE, false, 40,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 45, 0)))
                ));
    }

    private static DevilFruit createMaguMagu() {
        return new SimpleLogia("magu_magu", "Magu Magu no Mi", "Trái Dung Nham", "Sakazuki (Akainu)",
                Material.MAGMA_BLOCK, Particle.LAVA,
                "Miễn nhiễm vật lý Logia + Kháng lửa và dung nham cực đại.",
                List.of(
                        new SimpleSkill("magu_daifunka", "Đại Phun Trào (Dai Funka)", "Tung nắm đấm dung nham nóng chảy xuyên 16 block.", 7, 26, Material.MAGMA_CREAM,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 16, 1.8, 11.5, 0.9,
                                        Particle.LAVA, null, Sound.ENTITY_GENERIC_EXPLODE, 140, false)),
                        new SimpleSkill("magu_ryusei", "Mưa Thiên Thạch Dung Nham", "Gọi 5 thiên thạch dung nham giáng xuống khu vực ngắm.", 16, 42, Material.FIRE_CHARGE,
                                (plugin, p, prof) -> SkillEffects.summonMeteor(plugin, p, prof, 5, 9.0, 4.8, Particle.LAVA)),
                        new SimpleSkill("magu_meigo", "Minh Cẩu (Meigo)", "Chém cánh cung dung nham xuyên giáp và thiêu cháy mục tiêu.", 11, 32, Material.NETHERITE_SWORD,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 13, 65, 13.0, 0.85,
                                        Particle.LAVA, null, Sound.ENTITY_GENERIC_EXPLODE, 140,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1))),
                        new SimpleSkill("magu_inugami", "Khuyển Giảo Hồng Liên", "Phóng lốc xoáy đầu chó dung nham nghiền nát hàng loạt kẻ địch.", 14, 36, Material.MAGMA_BLOCK,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 18, 2.3, 12.5, 0.65,
                                        Particle.LAVA, null, Sound.ENTITY_ENDER_DRAGON_GROWL, 120))
                ));
    }

    private static DevilFruit createMokuMoku() {
        return new SimpleLogia("moku_moku", "Moku Moku no Mi", "Trái Khói", "Smoker",
                Material.GRAY_DYE, Particle.LARGE_SMOKE,
                "Miễn nhiễm vật lý Logia + Làm mờ tầm nhìn đối thủ.",
                List.of(
                        new SimpleSkill("moku_whiteblow", "Đấm Khói (White Blow)", "Phóng nắm đấm khói đẩy lùi mạnh và làm mờ mắt.", 5, 18, Material.FEATHER,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 17, 1.6, 8.0, 1.0,
                                        Particle.LARGE_SMOKE, null, Sound.ENTITY_PHANTOM_FLAP, 0, false,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 40, 0))),
                        new SimpleSkill("moku_whiteout", "Bão Khói Trói Chân (White Out)", "Triển khai màn khói đặc 7 block hút và trói chân kẻ địch.", 12, 30, Material.CAMPFIRE,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 7.0, 80, 3.2, 0.35,
                                        Particle.LARGE_SMOKE, null, Sound.ENTITY_PHANTOM_FLAP,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 70, 3),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 60, 0))),
                        new SimpleSkill("moku_whitelauncher", "Bạch Tiễn Đột Kích (White Launcher)", "Hóa tên lửa khói lao vọt 13 block húc văng mục tiêu.", 8, 22, Material.WIND_CHARGE,
                                (plugin, p, prof) -> SkillEffects.dashOrBlink(plugin, p, prof, 13, false, 10.0,
                                        Particle.LARGE_SMOKE, Sound.ENTITY_PHANTOM_FLAP,
                                        new PotionEffect(PotionEffectType.BLINDNESS, 50, 0)))
                ));
    }

    private static DevilFruit createSunaSuna() {
        return new SimpleLogia("suna_suna", "Suna Suna no Mi", "Trái Cát", "Crocodile",
                Material.SAND, Particle.DUST,
                "Miễn nhiễm vật lý Logia + Khả năng hút sinh lực bằng cát khô.",
                List.of(
                        new SimpleSkill("suna_spada", "Kiếm Cát (Desert Spada)", "Chém dải lưỡi cát dài 18 block xuyên tuyến.", 6, 22, Material.SANDSTONE,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.6, 9.5, 0.7,
                                        Particle.DUST, Color.fromRGB(218, 185, 120), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false)),
                        new SimpleSkill("suna_sables", "Bão Cát (Sables)", "Phóng lốc xoáy cát khổng lồ di chuyển hất tung kẻ địch.", 12, 32, Material.DEAD_BUSH,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 19, 2.5, 10.5, 0.85,
                                        Particle.DUST, Color.fromRGB(205, 170, 100), Sound.ENTITY_PHANTOM_FLAP, 0,
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1))),
                        new SimpleSkill("suna_grounddeath", "Hút Độ Ẩm (Ground Death)", "Rút sinh lực đối thủ xung quanh (Wither) và hồi máu.", 16, 36, Material.RED_SAND,
                                (plugin, p, prof) -> {
                                    p.addPotionEffect(new PotionEffect(PotionEffectType.REGENERATION, 60, 1));
                                    return SkillEffects.areaWave(plugin, p, prof, 7.5, 9.0, 0.25,
                                            Particle.DUST, Color.fromRGB(180, 140, 80), Sound.ENTITY_WITHER_SHOOT, 0, false,
                                            new PotionEffect(PotionEffectType.WITHER, 80, 1),
                                            new PotionEffect(PotionEffectType.SLOWNESS, 80, 1));
                                }),
                        new SimpleSkill("suna_barjan", "Trăng Khuyết Bão Cát (Barjan)", "Vung lưỡi đao cát hình trăng khuyết rút cạn độ ẩm.", 8, 24, Material.SANDSTONE,
                                (plugin, p, prof) -> SkillEffects.fireSlashArc(plugin, p, prof, 16, 70, 10.0, 0.65,
                                        Particle.DUST, Color.fromRGB(220, 180, 110), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 60, 1)))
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
                                        new PotionEffect(PotionEffectType.BLINDNESS, 60, 0))),
                        new SimpleSkill("yami_kurouzu", "Ám Thủy Hút Mạng (Kurouzu)", "Phóng luồng hấp dẫn kéo giật đối thủ lại gần và khóa trái.", 8, 24, Material.CRYING_OBSIDIAN,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.9, 8.5, -1.25,
                                        Particle.REVERSE_PORTAL, null, Sound.ENTITY_WITHER_SHOOT, 0, false,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2))),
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
                "Miễn nhiễm vật lý Logia + Miễn nhiễm hoàn toàn với Độc tố.",
                List.of(
                        new SimpleSkill("gasu_gastille", "Tia Khí Cháy (Gastille)", "Bắn tia khí độc cháy nổ tầm xa.", 7, 24, Material.BLAZE_ROD,
                                (plugin, p, prof) -> SkillEffects.fireBeam(plugin, p, prof, 18, 1.5, 9.5, 0.5,
                                        Particle.DRAGON_BREATH, null, Sound.ENTITY_BLAZE_SHOOT, 60, false,
                                        new PotionEffect(PotionEffectType.POISON, 80, 1))),
                        new SimpleSkill("gasu_karakuni", "Rút Cạn Oxy (Karakuni)", "Triển khai vùng chân không 8 block khiến kẻ địch ngạt thở.", 15, 38, Material.GLASS_BOTTLE,
                                (plugin, p, prof) -> SkillEffects.castDomainDome(plugin, p, prof, 8.0, 90, 3.6, 0.15,
                                        Particle.DRAGON_BREATH, null, Sound.ENTITY_WITHER_SHOOT,
                                        new PotionEffect(PotionEffectType.WITHER, 60, 1),
                                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1),
                                        new PotionEffect(PotionEffectType.SLOWNESS, 60, 2))),
                        new SimpleSkill("gasu_shinokuni", "Khí Độc Tử Thần (Gas Robe)", "Phóng lốc xoáy khí độc tím bao trùm và hạ độc mục tiêu.", 11, 30, Material.LINGERING_POTION,
                                (plugin, p, prof) -> SkillEffects.fireSpiralVortex(plugin, p, prof, 18, 2.4, 10.0, 0.5,
                                        Particle.DRAGON_BREATH, null, Sound.ENTITY_WITHER_SHOOT, 0,
                                        new PotionEffect(PotionEffectType.POISON, 100, 1),
                                        new PotionEffect(PotionEffectType.BLINDNESS, 50, 0)))
                ));
    }

    private static DevilFruit createYukiYuki() {
        return new SimpleLogia("yuki_yuki", "Yuki Yuki no Mi", "Trái Tuyết", "Monet",
                Material.SNOW_BLOCK, Particle.WHITE_ASH,
                "Miễn nhiễm vật lý Logia + Bão tuyết hạ thân nhiệt đối thủ.",
                List.of(
                        new SimpleSkill("yuki_rabi", "Thỏ Tuyết (Yuki Rabi)", "Xả liên hoàn 5 đợt cầu tuyết nén.", 6, 20, Material.SNOWBALL,
                                (plugin, p, prof) -> SkillEffects.fireBarrage(plugin, p, prof, 5, 3, 18, 3.4,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_SNOW_BREAK,
                                        new PotionEffect(PotionEffectType.SLOWNESS, 50, 1))),
                        new SimpleSkill("yuki_kamakura", "Mái Vòm Tuyết (Kamakura)", "Bọc mái vòm tuyết hộ thể kháng sát thương và đẩy lùi kẻ địch.", 13, 28, Material.POWDER_SNOW_BUCKET,
                                (plugin, p, prof) -> SkillEffects.castDefenseShield(plugin, p, prof, 90, 4.0, 3.5,
                                        Particle.SNOWFLAKE, null, Sound.BLOCK_SNOW_BREAK,
                                        new PotionEffect(PotionEffectType.RESISTANCE, 90, 2))),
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
