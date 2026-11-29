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
