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
