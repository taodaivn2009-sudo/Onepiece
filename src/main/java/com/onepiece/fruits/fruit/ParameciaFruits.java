package com.onepiece.fruits.fruit;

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
