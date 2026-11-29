package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.SkillEffects;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import com.onepiece.fruits.storage.SQLiteStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextDecoration;
import net.kyori.adventure.title.Title;
import org.bukkit.Bukkit;
import org.bukkit.Color;
import org.bukkit.GameMode;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.NamespacedKey;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.World;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.entity.Entity;
import org.bukkit.entity.EntityType;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.entity.Zombie;
import org.bukkit.inventory.EntityEquipment;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.meta.LeatherArmorMeta;
import org.bukkit.persistence.PersistentDataType;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.util.Vector;

import java.time.Duration;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class RaceManager {

    private static final String[] LONG_VARIANTS = {"Longarm", "Longleg", "Snakeneck"};

    private final OnePiecePlugin plugin;
    private final SQLiteStorage storage;
    private final FruitManager fruitManager;
    private final ItemFactory itemFactory;
    private final NamespacedKey keyRaceBoss;
    private final NamespacedKey keyRaceBossAwakening;

    // Lưu tiến trình RIÊNG cho từng chủng tộc của từng người chơi -> Đổi tộc KHÔNG MẤT Mastery & Nhiệm vụ cũ!
    private final Map<UUID, Map<String, RaceProgress>> progressCache = new ConcurrentHashMap<>();
    private final Map<UUID, Location> lastTrackLoc = new ConcurrentHashMap<>();

    public RaceManager(OnePiecePlugin plugin, SQLiteStorage storage, FruitManager fruitManager, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.storage = storage;
        this.fruitManager = fruitManager;
        this.itemFactory = itemFactory;
        this.keyRaceBoss = new NamespacedKey(plugin, "op_race_boss");
        this.keyRaceBossAwakening = new NamespacedKey(plugin, "op_race_boss_awakening");
    }

    public void loadAllProgressForPlayer(UUID uuid, String activeRaceId) {
        storage.loadAllRaceProgressAsync(uuid).thenAccept(map -> {
            Map<String, RaceProgress> concurrent = new ConcurrentHashMap<>(map);
            if (activeRaceId != null && !activeRaceId.equalsIgnoreCase("none") && !concurrent.containsKey(activeRaceId)) {
                RaceProgress init = RaceProgress.createInitial(activeRaceId);
                concurrent.put(activeRaceId, init);
                storage.saveRaceProgressAsync(uuid, init);
            }
            progressCache.put(uuid, concurrent);
            Bukkit.getScheduler().runTask(plugin, () -> {
                Player p = Bukkit.getPlayer(uuid);
                PlayerProfile prof = fruitManager.getCachedProfile(uuid);
                if (p != null && p.isOnline() && prof != null) {
                    applyRaceAttributes(p, prof);
                    fruitManager.syncPlayerPluginItems(p, prof);
                }
            });
        });
    }

    public void unloadPlayer(UUID uuid) {
        Map<String, RaceProgress> map = progressCache.remove(uuid);
        lastTrackLoc.remove(uuid);
        if (map != null) {
            for (RaceProgress rp : map.values()) {
                storage.saveRaceProgressAsync(uuid, rp);
            }
        }
    }

    public void saveAllOnlineProgressBlocking() {
        for (Map.Entry<UUID, Map<String, RaceProgress>> e : progressCache.entrySet()) {
            for (RaceProgress rp : e.getValue().values()) {
                storage.saveRaceProgressSync(e.getKey(), rp);
            }
        }
    }

    public RaceProgress getRaceProgress(UUID uuid, String raceId) {
        if (uuid == null || raceId == null || raceId.equalsIgnoreCase("none")) return null;
        Map<String, RaceProgress> map = progressCache.computeIfAbsent(uuid, k -> new ConcurrentHashMap<>());
        return map.computeIfAbsent(raceId.toLowerCase(), id -> {
            RaceProgress created = RaceProgress.createInitial(id);
            storage.saveRaceProgressAsync(uuid, created);
            return created;
        });
    }

    public RaceProgress getActiveProgress(PlayerProfile profile) {
        if (profile == null || !profile.hasRace()) return null;
        return getRaceProgress(profile.getUuid(), profile.getRaceId());
    }

    /**
     * Người chơi chọn chủng tộc MIỄN PHÍ 1 LẦN DUY NHẤT!
     */
    public boolean selectInitialRace(Player player, RaceType race) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || race == null) return false;
        if (profile.hasChosenRace()) {
            player.playSound(player.getLocation(), Sound.ENTITY_VILLAGER_NO, 0.9f, 1.0f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Bạn đã sử dụng quyền chọn Chủng Tộc 1 lần duy nhất rồi! Dùng Vé Đổi Chủng Tộc (/shop hoặc /race reroll) hoặc nhờ Admin đổi.", NamedTextColor.RED)
            ));
            return false;
        }
        applyRaceSwitch(player, profile, race, true);
        return true;
    }

    /**
     * Đổi chủng tộc (bởi Admin hoặc bằng Vé Đổi Chủng Tộc / Beli).
     * Tiến trình Mastery & Nhiệm vụ của chủng tộc cũ được bảo toàn 100%, kỹ năng cũ bị vô hiệu hóa ngay!
     */
    public void changeRace(Player player, RaceType newRace, boolean byAdmin) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || newRace == null) return;
        applyRaceSwitch(player, profile, newRace, !byAdmin);
    }

    private void applyRaceSwitch(Player player, PlayerProfile profile, RaceType race, boolean markChosen) {
        // Lưu tiến trình tộc cũ trước khi chuyển
        if (profile.hasRace()) {
            RaceProgress oldRp = getActiveProgress(profile);
            if (oldRp != null) {
                storage.saveRaceProgressAsync(player.getUniqueId(), oldRp);
            }
        }
        // Tắt mọi buff / trạng thái của tộc cũ (không thể dùng 2 chủng tộc cùng lúc)
        disableTemporaryFlightSafe(player, profile);
        profile.clearAllRaceBuffs();

        profile.setRaceId(race.getId());
        if (markChosen) {
            profile.setRaceChosen(true);
        }
        if (race == RaceType.LONG_TRIBE && (profile.getRaceSubVariant() == null || profile.getRaceSubVariant().isBlank())) {
            profile.setRaceSubVariant(LONG_VARIANTS[0]);
        }

        RaceProgress rp = getRaceProgress(player.getUniqueId(), race.getId());
        if (rp != null && (profile.getActiveTitle() == null || profile.getActiveTitle().isBlank())) {
            profile.setActiveTitle(buildTitleForProgress(race, rp));
        }

        fruitManager.applyPhysicalStats(player, profile);
        applyRaceAttributes(player, profile);
        fruitManager.saveProfileAsync(profile);
        if (rp != null) {
            storage.saveRaceProgressAsync(player.getUniqueId(), rp);
        }
        fruitManager.syncPlayerPluginItems(player, profile);

        player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.15f);
        player.getWorld().spawnParticle(Particle.TOTEM_OF_UNDYING, player.getLocation().add(0, 1.0, 0), 35, 0.6, 0.9, 0.6, 0.12, null, true);
        player.showTitle(Title.title(
                Component.text(race.getVietnameseName().toUpperCase(), race.getColor(), TextDecoration.BOLD),
                Component.text(race.getEnglishName() + " [" + race.getRarityLabel() + "] • " + race.getPassiveName(), NamedTextColor.YELLOW),
                Title.Times.times(Duration.ofMillis(350), Duration.ofSeconds(3), Duration.ofMillis(600))
        ));
        player.sendMessage(plugin.prefix().append(
                Component.text("Chủng tộc hiện tại của bạn: ", NamedTextColor.WHITE)
                        .append(Component.text(race.getVietnameseName() + " (" + race.getEnglishName() + ")", race.getColor(), TextDecoration.BOLD))
                        .append(Component.text(" | Nội tại: " + race.getPassiveName() + ". Gõ /race để xem kỹ năng & nhiệm vụ!", NamedTextColor.GRAY))
        ));
    }

    public boolean resetRaceChoiceForPlayer(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return false;
        disableTemporaryFlightSafe(player, profile);
        profile.clearAllRaceBuffs();
        profile.setRaceId("none");
        profile.setRaceChosen(false);
        profile.setActiveTitle("");
        fruitManager.applyPhysicalStats(player, profile);
        applyRaceAttributes(player, profile);
        fruitManager.saveProfileAsync(profile);
        fruitManager.syncPlayerPluginItems(player, profile);
        return true;
    }

    /**
     * Đồng bộ thuộc tính thực của Chủng Tộc: tốc độ di chuyển, tốc độ đánh, tầm đánh (Long Tribe), tỉ lệ cơ thể.
     */
    public void applyRaceAttributes(Player player, PlayerProfile profile) {
        if (player == null || profile == null) return;
        RaceType race = RaceType.fromId(profile.getRaceId());

        // 1. Tốc độ di chuyển gốc = 0.10
        double speedMult = 1.0;
        if (race == RaceType.MINK) {
            speedMult += 0.07;
            if (profile.isBeastStepActive()) speedMult += 0.20;
            if (profile.isSulongActive()) speedMult += 0.18;
        } else if (race == RaceType.LUNARIAN) {
            speedMult += profile.isLunarianSpeedMode() ? 0.15 : -0.10;
            if (profile.isFlameAwakeningActive()) speedMult += 0.08;
        } else if (race == RaceType.GIANT) {
            speedMult -= 0.05;
        } else if (race == RaceType.ONI) {
            AttributeInstance maxHpAttr = player.getAttribute(Attribute.MAX_HEALTH);
            double maxHp = maxHpAttr != null ? maxHpAttr.getValue() : 20.0;
            if (player.getHealth() <= maxHp * 0.30) {
                speedMult += 0.05;
            }
        }
        if (profile.isCombatInstinctActive()) {
            speedMult += 0.05;
        }
        speedMult = Math.max(0.75, Math.min(1.55, speedMult));
        AttributeInstance moveAttr = player.getAttribute(Attribute.MOVEMENT_SPEED);
        if (moveAttr != null) {
            double targetMove = 0.10 * speedMult;
            if (Math.abs(moveAttr.getBaseValue() - targetMove) > 0.0005) {
                moveAttr.setBaseValue(targetMove);
            }
        }

        // 2. Tốc độ tấn công (Mink +5%, Sulong +10%)
        AttributeInstance atkSpd = player.getAttribute(Attribute.ATTACK_SPEED);
        if (atkSpd != null) {
            double targetAtk = 4.0;
            if (race == RaceType.MINK) {
                targetAtk *= (profile.isSulongActive() ? 1.15 : 1.05);
            }
            if (Math.abs(atkSpd.getBaseValue() - targetAtk) > 0.01) {
                atkSpd.setBaseValue(targetAtk);
            }
        }

        // 3. Tầm đánh cận chiến (Long Tribe +10%, Long Reach +35%)
        AttributeInstance reachAttr = player.getAttribute(Attribute.ENTITY_INTERACTION_RANGE);
        if (reachAttr != null) {
            double targetReach = 3.0;
            if (race == RaceType.LONG_TRIBE) {
                targetReach = profile.isLongReachActive() ? 4.35 : 3.35;
                if (profile.isLimbMasteryActive()) targetReach = Math.max(targetReach, 4.65);
            }
            if (Math.abs(reachAttr.getBaseValue() - targetReach) > 0.01) {
                reachAttr.setBaseValue(targetReach);
            }
        }

        // 4. Kích thước cơ thể (Attribute.SCALE)
        if (plugin.getVisualAuraManager() != null) {
            plugin.getVisualAuraManager().updatePlayerScale(player, profile);
        }
    }

    /**
     * Hệ số cộng máu tối đa theo Chủng Tộc (Giant +15%, Buccaneer +8%, Oni +5%).
     */
    public double getRaceMaxHealthMultiplier(PlayerProfile profile) {
        if (profile == null) return 1.0;
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race == null) return 1.0;
        return switch (race) {
            case GIANT -> profile.isTitanFormActive() ? 1.25 : 1.15;
            case BUCCANEER -> 1.08;
            case ONI -> 1.05;
            default -> 1.0;
        };
    }

    /**
     * Tác vụ nội tại định kỳ mỗi 0.5s (gọi từ PassiveTickTask):
     * - Fish-Man: luôn thở dưới nước; nếu KHÔNG ăn Trái Ác Quỷ thì bơi nhanh +40%; nếu CÓ ăn Trái Ác Quỷ vẫn chịu lời nguyền biển!
     * - Skypiean: Jump Boost + lướt khi giữ Shift trên không.
     * - Lunarian: Kháng lửa + quản lý hết giờ Flame Flight (tuyệt đối không bay vô hạn!).
     * - Three-Eye: Phát hiện kẻ tàng hình trong 12m + Radar Voice of All Things.
     * - Theo dõi quãng đường bơi / di chuyển / trên không cho Nhiệm Vụ Chủng Tộc.
     */
    public void tickRacePassives(Player player, PlayerProfile profile, boolean hasDevilFruit) {
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race == null) return;

        applyRaceAttributes(player, profile);

        // Hết giờ Flame Flight -> tắt bay nếu không còn kỹ năng bay Trái Ác Quỷ
        if (profile.wasFlameFlightGranted() && !profile.isFlameFlightActive()) {
            profile.setFlameFlightGranted(false);
            if (!profile.isFruitFlightActive()
                    && player.getGameMode() != GameMode.CREATIVE
                    && player.getGameMode() != GameMode.SPECTATOR) {
                player.setFlying(false);
                player.setAllowFlight(false);
            }
        }

        switch (race) {
            case FISHMAN -> {
                // Người cá LUÔN giữ khả năng thở dưới nước kể cả khi ăn Trái Ác Quỷ
                player.addPotionEffect(new PotionEffect(PotionEffectType.WATER_BREATHING, 40, 0, true, false));
                // Chỉ được bơi nhanh +40% khi KHÔNG ăn Trái Ác Quỷ (tránh xóa bỏ lời nguyền biển của Trái Ác Quỷ!)
                if (!hasDevilFruit && player.isInWater()) {
                    player.addPotionEffect(new PotionEffect(PotionEffectType.DOLPHINS_GRACE, 30, 0, true, false));
                }
            }
            case LUNARIAN -> {
                player.addPotionEffect(new PotionEffect(PotionEffectType.FIRE_RESISTANCE, 40, 0, true, false));
                if (profile.isFlameFlightActive()) {
                    if (profile.isSubmergedInDeepWater()) {
                        disableTemporaryFlightSafe(player, profile);
                    } else if (!player.getAllowFlight()) {
                        player.setAllowFlight(true);
                        player.setFlying(true);
                    }
                }
            }
            case SKYPIEAN -> {
                player.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 0, true, false));
                if (!player.isOnGround() && player.isSneaking() && player.getVelocity().getY() < -0.05) {
                    player.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 20, 0, true, false));
                }
            }
            case THREE_EYE -> {
                // Phát hiện đối thủ tàng hình ở phạm vi gần (12m)
                for (Entity e : player.getWorld().getNearbyEntities(player.getLocation(), 12.0, 8.0, 12.0)) {
                    if (e instanceof LivingEntity target && !target.equals(player) && target.hasPotionEffect(PotionEffectType.INVISIBILITY)) {
                        Location tLoc = target.getLocation().add(0, 1.2, 0);
                        player.spawnParticle(Particle.DUST, tLoc, 6, 0.25, 0.45, 0.25, 0,
                                new Particle.DustOptions(Color.fromRGB(220, 40, 160), 1.4f));
                        player.sendActionBar(Component.text(
                                String.format("Third Eye phát hiện mục tiêu tàng hình: %.1fm!", tLoc.distance(player.getLocation())),
                                NamedTextColor.LIGHT_PURPLE
                        ));
                    }
                }
                if (profile.isThirdEyeVisionActive() || profile.isVoiceOfAllThingsActive()) {
                    double range = profile.isVoiceOfAllThingsActive() ? 64.0 : 28.0;
                    int count = pingNearbyTargets(player, range, profile.isVoiceOfAllThingsActive());
                    if (count > 0) {
                        recordDetectionProgress(player, profile, 1);
                    }
                }
            }
            default -> {
            }
        }

        if (profile.isSkyVisionActive()) {
            pingNearbyTargets(player, 32.0, false);
        }

        // Theo dõi quãng đường di chuyển cho Nhiệm vụ (Fish-Man bơi 500b, Mink chạy 1000b, Skypiean trên không 500b)
        Location cur = player.getLocation();
        Location prev = lastTrackLoc.put(player.getUniqueId(), cur.clone());
        if (prev != null && prev.getWorld() != null && prev.getWorld().equals(cur.getWorld())) {
            double dist = prev.distance(cur);
            if (dist > 0.1 && dist < 22.0) {
                RaceProgress rp = getActiveProgress(profile);
                if (rp != null) {
                    if (race == RaceType.FISHMAN && player.isInWater()) {
                        addQuestProgress(player, profile, rp, 0, dist, 500.0);
                    } else if (race == RaceType.MINK) {
                        addQuestProgress(player, profile, rp, 2, dist, 1000.0);
                    } else if (race == RaceType.SKYPIEAN) {
                        if (!player.isOnGround() || cur.getY() >= 115.0) {
                            addQuestProgress(player, profile, rp, 2, dist, 500.0);
                        }
                        if (cur.getY() >= 135.0) {
                            addQuestProgress(player, profile, rp, 0, 0.25, 5.0);
                        }
                    }
                }
            }
        }
    }

    public void disableTemporaryFlightSafe(Player player, PlayerProfile profile) {
        if (profile != null) {
            profile.setFlameFlightUntilMs(0L);
            profile.setFlameFlightGranted(false);
            profile.setFruitFlightGranted(false);
        }
        if (player != null && player.isOnline()
                && player.getGameMode() != GameMode.CREATIVE
                && player.getGameMode() != GameMode.SPECTATOR) {
            player.setFlying(false);
            player.setAllowFlight(false);
        }
    }

    public void toggleRaceMode(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return;
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race == RaceType.LUNARIAN) {
            boolean speed = !profile.isLunarianSpeedMode();
            profile.setLunarianSpeedMode(speed);
            applyRaceAttributes(player, profile);
            player.getWorld().playSound(player.getLocation(), speed ? Sound.ENTITY_BLAZE_SHOOT : Sound.ITEM_FIRECHARGE_USE, 0.9f, speed ? 1.4f : 0.8f);
            player.sendMessage(plugin.prefix().append(
                    Component.text(speed
                            ? "Flame Mode -> SPEED MODE (+15% tốc độ, thu nhỏ lửa sau lưng, tắt giảm sát thương nội tại)."
                            : "Flame Mode -> DEFENSE MODE (+20% phòng thủ, -10% tốc độ, bùng cháy lửa sau lưng!).",
                            speed ? NamedTextColor.YELLOW : NamedTextColor.RED)
            ));
            return;
        }
        if (race == RaceType.LONG_TRIBE) {
            String cur = profile.getRaceSubVariant();
            int idx = 0;
            for (int i = 0; i < LONG_VARIANTS.length; i++) {
                if (LONG_VARIANTS[i].equalsIgnoreCase(cur)) {
                    idx = (i + 1) % LONG_VARIANTS.length;
                    break;
                }
            }
            profile.setRaceSubVariant(LONG_VARIANTS[idx]);
            fruitManager.saveProfileAsync(profile);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Đã chuyển nhánh Tộc Hình Thể Đặc Biệt sang: " + LONG_VARIANTS[idx] + " Tribe!", NamedTextColor.GREEN)
            ));
            return;
        }
        player.sendMessage(plugin.prefix().append(
                Component.text("Chỉ tộc Lunarian (Flame Mode) hoặc Long Tribe (Longarm/Longleg/Snakeneck) mới có chế độ chuyển đổi!", NamedTextColor.GRAY)
        ));
    }

    // =========================================================================
    // KÍCH HOẠT 30 KỸ NĂNG CHỦNG TỘC + 10 THỨC TỈNH
    // =========================================================================
    public boolean executeRaceSkill(Player player, int slot) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || !profile.hasRace()) {
            player.sendActionBar(Component.text("Bạn chưa chọn Chủng Tộc! Gõ /race để chọn.", NamedTextColor.YELLOW));
            return false;
        }
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = getActiveProgress(profile);
        if (race == null || rp == null) return false;

        if (!rp.isSkillSlotUnlocked(slot)) {
            player.sendActionBar(Component.text(
                    "Kỹ năng này yêu cầu Chủng Tộc đạt Tiến Hóa Cấp " + RaceType.getEvolutionRoman(slot) + " (" + RaceType.getEvolutionLabel(slot) + ")!",
                    NamedTextColor.RED
            ));
            return false;
        }

        String cdKey = "race_s" + slot;
        double rem = profile.getRemainingCooldownSeconds(cdKey);
        if (rem > 0.05) {
            player.sendActionBar(Component.text(
                    String.format("%s đang hồi chiêu: %.1fs", race.getSkillName(slot), rem),
                    NamedTextColor.RED
            ));
            return false;
        }

        double eff = rp.getSkillEfficiencyMultiplier();
        boolean ok = switch (race) {
            case HUMAN -> castHumanSkill(player, profile, slot, eff);
            case FISHMAN -> castFishmanSkill(player, profile, slot, eff);
            case MINK -> castMinkSkill(player, profile, slot, eff);
            case LUNARIAN -> castLunarianSkill(player, profile, slot, eff);
            case SKYPIEAN -> castSkypieanSkill(player, profile, slot, eff);
            case THREE_EYE -> castThreeEyeSkill(player, profile, slot, eff);
            case GIANT -> castGiantSkill(player, profile, slot, eff);
            case BUCCANEER -> castBuccaneerSkill(player, profile, slot, eff);
            case ONI -> castOniSkill(player, profile, slot, eff);
            case LONG_TRIBE -> castLongTribeSkill(player, profile, slot, eff);
        };

        if (ok) {
            double cd = Math.max(4.0, race.getSkillBaseCooldown(slot) * rp.getCooldownMultiplier(race));
            profile.setCooldownSeconds(cdKey, cd);
            addRaceMasteryXp(player, profile, rp, slot == 4 ? 22.0 : 10.0);
            applyRaceAttributes(player, profile);
            if (plugin.getScoreboardManager() != null) {
                plugin.getScoreboardManager().updatePlayer(player, profile);
            }
        }
        return ok;
    }

    private boolean castHumanSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        return switch (slot) {
            case 1 -> {
                prof.setAdaptationUntilMs(now + 6_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_BEACON_ACTIVATE, 0.85f, 1.3f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.0, 20, Particle.END_ROD, null);
                p.sendActionBar(Component.text("Adaptation: +10% hiệu quả kỹ năng trong 6 giây!", NamedTextColor.GOLD));
                yield true;
            }
            case 2 -> {
                prof.setCombatInstinctUntilMs(now + 5_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0.9f, 1.35f);
                p.sendActionBar(Component.text("Combat Instinct: +5% tốc độ di chuyển trong 5 giây!", NamedTextColor.YELLOW));
                yield true;
            }
            case 3 -> {
                AttributeInstance maxAttr = p.getAttribute(Attribute.MAX_HEALTH);
                double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                if (p.getHealth() > maxHp * 0.30) {
                    p.sendActionBar(Component.text("Limit Break chỉ kích hoạt được khi HP dưới 30%!", NamedTextColor.RED));
                    yield false;
                }
                prof.setLimitBreakUntilMs(now + 6_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_ENDER_DRAGON_GROWL, 0.8f, 1.4f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.6, 24, Particle.FLAME, null);
                p.sendActionBar(Component.text("LIMIT BREAK! +10% sát thương trong 6 giây!", NamedTextColor.GOLD));
                yield true;
            }
            default -> {
                prof.setAdaptationUntilMs(now + 12_000L);
                prof.setCombatInstinctUntilMs(now + 12_000L);
                prof.setLimitBreakUntilMs(now + 12_000L);
                p.getWorld().playSound(p.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.2f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 3.2, 28, Particle.TOTEM_OF_UNDYING, null);
                p.sendActionBar(Component.text("THỨC TỈNH: Human Overdrive (12 giây)!", NamedTextColor.GOLD));
                yield true;
            }
        };
    }

    private boolean castFishmanSkill(Player p, PlayerProfile prof, int slot, double eff) {
        double waterBonus = p.isInWater() ? 1.20 : 1.0;
        return switch (slot) {
            case 1 -> SkillEffects.fireBeam(plugin, p, prof, 15.0, 1.8, 7.5 * eff * waterBonus, 1.25,
                    Particle.SPLASH, null, Sound.ENTITY_PLAYER_SPLASH_HIGH_SPEED, 0, false);
            case 2 -> SkillEffects.dashOrBlink(plugin, p, prof, 9.5, false, 6.0 * eff * waterBonus,
                    Particle.SPLASH, Sound.ENTITY_DOLPHIN_SPLASH);
            case 3 -> SkillEffects.areaWave(plugin, p, prof, 6.5, 8.5 * eff * waterBonus, 0.85,
                    Particle.BUBBLE_POP, null, Sound.ENTITY_ELDER_GUARDIAN_CURSE, 0, false,
                    new PotionEffect(PotionEffectType.SLOWNESS, 70, 2));
            default -> {
                p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 240, 0, true, false));
                yield SkillEffects.areaWave(plugin, p, prof, 8.5, 11.5 * eff * waterBonus, 1.35,
                        Particle.SPLASH, null, Sound.ENTITY_ELDER_GUARDIAN_AMBIENT, 0, true,
                        new PotionEffect(PotionEffectType.SLOWNESS, 90, 2),
                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1));
            }
        };
    }

    private boolean castMinkSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        double sulongMult = prof.isSulongActive() ? 1.25 : 1.0;
        return switch (slot) {
            case 1 -> SkillEffects.fireBeam(plugin, p, prof, 14.0, 1.6, 7.5 * eff * sulongMult, 0.55,
                    Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0, false,
                    new PotionEffect(PotionEffectType.SLOWNESS, 45, 2));
            case 2 -> {
                prof.setBeastStepUntilMs(now + 5_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_LIGHTNING_BOLT_IMPACT, 0.7f, 1.7f);
                p.getWorld().spawnParticle(Particle.ELECTRIC_SPARK, p.getLocation().add(0, 1, 0), 22, 0.5, 0.6, 0.5, 0.08, null, true);
                p.sendActionBar(Component.text("Beast Step: +20% tốc độ di chuyển trong 5 giây!", NamedTextColor.AQUA));
                yield true;
            }
            case 3 -> SkillEffects.fireBarrage(plugin, p, prof, 4, 3, 9.0, 3.0 * eff * sulongMult,
                    Particle.ELECTRIC_SPARK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP);
            default -> {
                prof.setSulongUntilMs(now + 15_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_WOLF_HOWL, 1.1f, 1.3f);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0.9f, 1.4f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 3.2, 28, Particle.ELECTRIC_SPARK, null);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH SULONG! (+Tốc độ, +Sát thương Electro, +Né tránh trong 15 giây!)", NamedTextColor.AQUA)));
                yield true;
            }
        };
    }

    private boolean castLunarianSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        double awakeMult = prof.isFlameAwakeningActive() ? 1.22 : 1.0;
        return switch (slot) {
            case 1 -> {
                prof.setFlameGuardUntilMs(now + 4_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ITEM_FIRECHARGE_USE, 1.0f, 0.9f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.2, 22, Particle.FLAME, null);
                p.sendActionBar(Component.text("Flame Guard: Giảm 25% sát thương nhận vào trong 4 giây!", NamedTextColor.RED));
                yield true;
            }
            case 2 -> SkillEffects.areaWave(plugin, p, prof, 6.0 * awakeMult, 9.0 * eff * awakeMult, 1.15,
                    Particle.FLAME, null, Sound.ENTITY_GENERIC_EXPLODE, 80, true);
            case 3 -> {
                if (prof.isSubmergedInDeepWater()) {
                    p.sendActionBar(Component.text("Không thể dùng Flame Flight khi đang chìm dưới nước sâu!", NamedTextColor.BLUE));
                    yield false;
                }
                prof.setFlameFlightUntilMs(now + 5_000L);
                prof.setFlameFlightGranted(true);
                p.setAllowFlight(true);
                p.setFlying(true);
                p.setVelocity(p.getVelocity().setY(0.55));
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_BLAZE_SHOOT, 1.0f, 1.2f);
                p.sendActionBar(Component.text("Flame Flight: Đã kích hoạt bay trong 5 giây!", NamedTextColor.GOLD));
                yield true;
            }
            default -> {
                prof.setFlameAwakeningUntilMs(now + 15_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_ENDER_DRAGON_GROWL, 0.95f, 1.1f);
                SkillEffects.areaWave(plugin, p, prof, 7.0, 9.5 * eff, 1.0, Particle.FLAME, null, Sound.ENTITY_BLAZE_SHOOT, 100, true);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: Ancient Flame Awakening (15 giây)!", NamedTextColor.RED)));
                yield true;
            }
        };
    }

    private boolean castSkypieanSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        return switch (slot) {
            case 1 -> {
                Vector v = p.getLocation().getDirection().multiply(0.55).setY(1.18);
                p.setVelocity(v);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_PHANTOM_FLAP, 1.0f, 1.3f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.2, 20, Particle.CLOUD, null);
                p.sendActionBar(Component.text("Sky Jump!", NamedTextColor.YELLOW));
                yield true;
            }
            case 2 -> {
                Vector dash = p.getLocation().getDirection().normalize().multiply(1.35).setY(0.48);
                p.setVelocity(dash);
                p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 70, 0, true, false));
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_ENDER_DRAGON_FLAP, 0.85f, 1.5f);
                p.getWorld().spawnParticle(Particle.CLOUD, p.getLocation(), 26, 0.8, 0.25, 0.8, 0.04, null, true);
                p.sendActionBar(Component.text("Cloud Step: Đệm mây né tránh!", NamedTextColor.WHITE));
                yield true;
            }
            case 3 -> {
                prof.setSkyVisionUntilMs(now + 8_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 1.0f, 1.5f);
                int found = pingNearbyTargets(p, 32.0, false);
                p.sendMessage(plugin.prefix().append(Component.text("Sky Vision: Phát hiện " + found + " mục tiêu trong 32m (8 giây)!", NamedTextColor.YELLOW)));
                yield true;
            }
            default -> {
                prof.setSkyVisionUntilMs(now + 15_000L);
                p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 300, 0, true, false));
                p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 300, 2, true, false));
                p.setVelocity(p.getLocation().getDirection().multiply(0.8).setY(1.35));
                p.getWorld().playSound(p.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 0.95f, 1.35f);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: Vearth Ascendant (15 giây)!", NamedTextColor.YELLOW)));
                yield true;
            }
        };
    }

    private boolean castThreeEyeSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        return switch (slot) {
            case 1 -> {
                prof.setThirdEyeVisionUntilMs(now + 6_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_BEACON_ACTIVATE, 0.9f, 1.55f);
                int found = pingNearbyTargets(p, 28.0, false);
                recordDetectionProgress(p, prof, Math.max(1, found));
                p.sendMessage(plugin.prefix().append(Component.text("Third Eye Vision: Định vị " + found + " mục tiêu trong 6 giây!", NamedTextColor.LIGHT_PURPLE)));
                yield true;
            }
            case 2 -> {
                prof.setMindFocusUntilMs(now + 6_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 1.0f, 1.25f);
                p.sendActionBar(Component.text("Mind Focus: Tăng cảm nhận & tỷ lệ né đòn trong 6 giây!", NamedTextColor.AQUA));
                yield true;
            }
            case 3 -> {
                prof.setThirdEyeVisionUntilMs(now + 10_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_ENCHANTMENT_TABLE_USE, 1.0f, 1.3f);
                int found = pingNearbyTargets(p, 48.0, true);
                recordDetectionProgress(p, prof, Math.max(1, found));
                p.sendMessage(plugin.prefix().append(Component.text("Ancient Perception (48m): Phát hiện " + found + " mục tiêu!", NamedTextColor.DARK_PURPLE)));
                yield true;
            }
            default -> {
                prof.setVoiceOfAllThingsUntilMs(now + 15_000L);
                prof.setMindFocusUntilMs(now + 15_000L);
                p.getWorld().playSound(p.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.15f);
                int found = pingNearbyTargets(p, 64.0, true);
                recordDetectionProgress(p, prof, Math.max(2, found));
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: Voice of All Things! Cảm nhận mọi thực thể & Boss trong 64m (15 giây)!", NamedTextColor.LIGHT_PURPLE)));
                yield true;
            }
        };
    }

    private boolean castGiantSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        double titanMult = prof.isTitanFormActive() ? 1.25 : 1.0;
        return switch (slot) {
            case 1 -> SkillEffects.areaWave(plugin, p, prof, 6.5 * titanMult, 10.0 * eff * titanMult, 1.15,
                    Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true);
            case 2 -> {
                prof.setIronBodyUntilMs(now + 5_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ITEM_SHIELD_BLOCK, 1.0f, 0.65f);
                p.sendActionBar(Component.text("Iron Body: Giảm 20% sát thương nhận vào trong 5 giây!", NamedTextColor.GOLD));
                yield true;
            }
            case 3 -> SkillEffects.areaWave(plugin, p, prof, 8.0, 6.0 * eff, 0.9,
                    Particle.SONIC_BOOM, null, Sound.ENTITY_RAVAGER_ROAR, 0, false,
                    new PotionEffect(PotionEffectType.SLOWNESS, 90, 2),
                    new PotionEffect(PotionEffectType.WEAKNESS, 80, 1));
            default -> {
                prof.setTitanFormUntilMs(now + 15_000L);
                prof.setIronBodyUntilMs(now + 8_000L);
                fruitManager.applyPhysicalStats(p, prof);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_WARDEN_ROAR, 1.1f, 0.7f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 4.0, 32, Particle.EXPLOSION, null);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: TITAN FORM! Phóng đại thân hình Khổng Lồ trong 15 giây!", NamedTextColor.GOLD)));
                yield true;
            }
        };
    }

    private boolean castBuccaneerSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        double awakeMult = prof.isAncientBloodActive() ? 1.22 : 1.0;
        return switch (slot) {
            case 1 -> SkillEffects.fireBeam(plugin, p, prof, 6.5, 1.8, 11.5 * eff * awakeMult, 1.3,
                    Particle.CRIT, null, Sound.ENTITY_IRON_GOLEM_ATTACK, 0, false);
            case 2 -> {
                prof.setIronWillUntilMs(now + 5_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ITEM_SHIELD_BLOCK, 1.0f, 0.75f);
                p.sendActionBar(Component.text("Iron Will: Giảm 20% sát thương nhận vào trong 5 giây!", NamedTextColor.DARK_AQUA));
                yield true;
            }
            case 3 -> SkillEffects.fireBeam(plugin, p, prof, 14.0, 2.2, 9.0 * eff * awakeMult, 1.45,
                    Particle.SONIC_BOOM, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false);
            default -> {
                prof.setAncientBloodUntilMs(now + 15_000L);
                prof.setIronWillUntilMs(now + 8_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_IRON_GOLEM_REPAIR, 1.0f, 0.75f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 3.2, 26, Particle.CRIT, null);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: Ancient Blood (15 giây)!", NamedTextColor.DARK_AQUA)));
                yield true;
            }
        };
    }

    private boolean castOniSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        double awakeMult = prof.isAwakenedDemonActive() ? 1.22 : 1.0;
        return switch (slot) {
            case 1 -> {
                prof.setOniRageUntilMs(now + 8_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_RAVAGER_ROAR, 1.0f, 0.85f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.5, 22, Particle.DUST,
                        new Particle.DustOptions(Color.fromRGB(200, 20, 35), 1.5f));
                p.sendActionBar(Component.text("ONI RAGE (8s): +15% Sát thương | -10% Phòng thủ!", NamedTextColor.RED));
                yield true;
            }
            case 2 -> {
                // Demon Smash: sát thương mạnh + làm choáng ngắn 1.5s (tôn trọng chống choáng liên tục!)
                Location origin = p.getLocation();
                World w = p.getWorld();
                w.playSound(origin, Sound.ENTITY_GENERIC_EXPLODE, 1.0f, 0.8f);
                SkillEffects.spawnRing(w, origin, 4.5, 26, Particle.DUST, new Particle.DustOptions(Color.fromRGB(175, 18, 34), 1.5f));
                for (Entity e : w.getNearbyEntities(origin, 5.2, 3.5, 5.2)) {
                    if (e instanceof LivingEntity target && !target.equals(p)) {
                        boolean applyStun = true;
                        if (target instanceof Player tp) {
                            PlayerProfile tpProf = fruitManager.getCachedProfile(tp.getUniqueId());
                            if (tpProf != null) {
                                if (tpProf.isStunImmune()) {
                                    applyStun = false;
                                } else {
                                    tpProf.setStunImmunityUntilMs(now + 5_500L);
                                }
                            }
                        }
                        if (applyStun) {
                            SkillEffects.dealSkillDamage(plugin, p, prof, target, 10.5 * eff * awakeMult, 0.9,
                                    new PotionEffect(PotionEffectType.SLOWNESS, 30, 5),
                                    new PotionEffect(PotionEffectType.WEAKNESS, 40, 1));
                        } else {
                            SkillEffects.dealSkillDamage(plugin, p, prof, target, 10.5 * eff * awakeMult, 0.9);
                        }
                    }
                }
                yield true;
            }
            case 3 -> {
                prof.setDemonSpiritUntilMs(now + 5_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_WITHER_AMBIENT, 0.85f, 0.85f);
                p.sendActionBar(Component.text("Demon Spirit: Tăng chống chịu mạnh trong 5 giây!", NamedTextColor.DARK_RED));
                yield true;
            }
            default -> {
                prof.setAwakenedDemonUntilMs(now + 15_000L);
                prof.setOniRageUntilMs(now + 10_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_WITHER_SPAWN, 0.9f, 0.85f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 3.6, 30, Particle.DUST,
                        new Particle.DustOptions(Color.fromRGB(210, 14, 30), 1.75f));
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: AWAKENED DEMON! Hào quang Quỷ Vương (15 giây)!", NamedTextColor.DARK_RED)));
                yield true;
            }
        };
    }

    private boolean castLongTribeSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        return switch (slot) {
            case 1 -> {
                prof.setLongReachUntilMs(now + 6_000L);
                applyRaceAttributes(p, prof);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0.95f, 1.3f);
                p.sendActionBar(Component.text("Long Reach: Mở rộng mạnh tầm đánh cận chiến trong 6 giây!", NamedTextColor.GREEN));
                yield true;
            }
            case 2 -> SkillEffects.fireBeam(plugin, p, prof, 10.5, 1.5, 8.5 * eff, 1.1,
                    Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false);
            case 3 -> {
                prof.setBodyControlUntilMs(now + 4_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0.9f, 1.4f);
                p.sendActionBar(Component.text("Body Control: Tăng né tránh & giảm 15% sát thương trong 4 giây!", NamedTextColor.AQUA));
                yield true;
            }
            default -> {
                prof.setLimbMasteryUntilMs(now + 15_000L);
                prof.setLongReachUntilMs(now + 15_000L);
                prof.setBodyControlUntilMs(now + 8_000L);
                applyRaceAttributes(p, prof);
                p.getWorld().playSound(p.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 0.95f, 1.25f);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: Limb Mastery (15 giây)!", NamedTextColor.GREEN)));
                yield true;
            }
        };
    }

    private int pingNearbyTargets(Player observer, double range, boolean highlightSpecials) {
        Location loc = observer.getLocation();
        int count = 0;
        LivingEntity nearest = null;
        double bestDistSq = range * range;
        Particle.DustOptions beacon = new Particle.DustOptions(
                highlightSpecials ? Color.fromRGB(255, 195, 50) : Color.fromRGB(95, 225, 255), 1.45f);

        for (Entity e : observer.getWorld().getNearbyEntities(loc, range, range, range)) {
            if (e instanceof LivingEntity target && !target.equals(observer) && !target.isDead()) {
                count++;
                double dSq = target.getLocation().distanceSquared(loc);
                if (dSq < bestDistSq) {
                    bestDistSq = dSq;
                    nearest = target;
                }
                if (count <= 12) {
                    Location tLoc = target.getLocation().add(0, 1.4, 0);
                    observer.spawnParticle(Particle.DUST, tLoc, 4, 0.25, 0.55, 0.25, 0, beacon);
                }
            }
        }
        if (nearest != null) {
            String name = nearest instanceof Player pl ? pl.getName() : nearest.getType().name();
            observer.sendActionBar(Component.text(
                    String.format("Cảm nhận [%d mục tiêu] | Gần nhất: %s (%.1fm)", count, name, Math.sqrt(bestDistSq)),
                    highlightSpecials ? NamedTextColor.GOLD : NamedTextColor.AQUA
            ));
        }
        return count;
    }

    // =========================================================================
    // TIẾN HÓA 4 CẤP (BASIC -> ADVANCED -> ELITE -> AWAKENED) & MASTERY 1-6
    // =========================================================================
    public boolean tryEvolve(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || !profile.hasRace()) return false;
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = getActiveProgress(profile);
        if (race == null || rp == null) return false;

        int tier = rp.getEvolutionTier();
        if (tier >= 4) {
            player.sendMessage(plugin.prefix().append(Component.text("Chủng tộc của bạn đã đạt cấp tối đa IV - AWAKENED!", NamedTextColor.GOLD)));
            return false;
        }

        int nextTier = tier + 1;
        int reqQuests = nextTier == 2 ? 5 : (nextTier == 3 ? 10 : 10);
        int reqMats = nextTier == 2 ? 5 : (nextTier == 3 ? 10 : 15);
        boolean needBoss = nextTier == 3;
        boolean needAwakeBoss = nextTier == 4;

        int curMats = countRaceMaterial(player, race.getMaterialId());
        if (rp.getQuestsCompleted() < reqQuests) {
            player.sendMessage(plugin.prefix().append(Component.text(
                    "Chưa đủ nhiệm vụ để tiến hóa Cấp " + RaceType.getEvolutionRoman(nextTier) + "! Cần " + reqQuests
                            + " nhiệm vụ (hiện có: " + rp.getQuestsCompleted() + ").", NamedTextColor.RED)));
            return false;
        }
        if (needBoss && !rp.isBossDefeated()) {
            player.sendMessage(plugin.prefix().append(Component.text(
                    "Cần đánh bại Boss Chủng Tộc [" + race.getBossName() + "]! Dùng /race boss để triệu hồi.", NamedTextColor.RED)));
            return false;
        }
        if (needAwakeBoss && !rp.isAwakeningBossDefeated()) {
            player.sendMessage(plugin.prefix().append(Component.text(
                    "Cần đánh bại Boss Thức Tỉnh [" + race.getBossName() + " Thức Tỉnh]! Dùng /race boss để khiêu chiến.", NamedTextColor.RED)));
            return false;
        }
        if (curMats < reqMats) {
            player.sendMessage(plugin.prefix().append(Component.text(
                    "Chưa đủ nguyên liệu tiến hóa! Cần " + reqMats + " " + race.getMaterialName() + " (hiện có: " + curMats + ").", NamedTextColor.RED)));
            return false;
        }

        consumeRaceMaterial(player, race.getMaterialId(), reqMats);
        rp.setEvolutionTier(nextTier);
        profile.setActiveTitle(buildTitleForProgress(race, rp));
        storage.saveRaceProgressAsync(player.getUniqueId(), rp);
        fruitManager.saveProfileAsync(profile);
        fruitManager.syncPlayerPluginItems(player, profile);
        applyRaceAttributes(player, profile);

        player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.05f);
        player.getWorld().strikeLightningEffect(player.getLocation());
        player.showTitle(Title.title(
                Component.text("TIẾN HÓA CẤP " + RaceType.getEvolutionLabel(nextTier) + "!", NamedTextColor.GOLD, TextDecoration.BOLD),
                Component.text("Mở khóa: " + race.getSkillName(nextTier) + " • Danh hiệu: " + profile.getActiveTitle(), race.getColor()),
                Title.Times.times(Duration.ofMillis(400), Duration.ofSeconds(4), Duration.ofMillis(600))
        ));
        Bukkit.broadcast(plugin.prefix().append(
                Component.text(player.getName() + " đã tiến hóa tộc " + race.getVietnameseName()
                        + " lên Cấp " + RaceType.getEvolutionLabel(nextTier) + "!", NamedTextColor.GOLD)
        ));
        return true;
    }

    public String buildTitleForProgress(RaceType race, RaceProgress rp) {
        if (race == null || rp == null) return "";
        if (rp.getEvolutionTier() >= 4) return "Awakened " + race.getTitleName();
        if (rp.getEvolutionTier() >= 3) return "Elite " + race.getTitleName();
        if (rp.isHiddenQuestDone()) return "Secret " + race.getTitleName();
        return race.getTitleName();
    }

    public void addRaceMasteryXp(Player player, PlayerProfile profile, RaceProgress rp, double xp) {
        if (rp == null || xp <= 0) return;
        boolean leveled = rp.addMasteryXp(xp);
        storage.saveRaceProgressAsync(player.getUniqueId(), rp);
        if (leveled) {
            player.playSound(player.getLocation(), Sound.ENTITY_PLAYER_LEVELUP, 0.9f, 1.3f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Race Mastery tăng lên Cấp " + rp.getMasteryLevel()
                            + " [" + RaceType.getMasteryRankName(rp.getMasteryLevel()) + "]!", NamedTextColor.GOLD)
            ));
        }
    }

    // =========================================================================
    // BOSS CHỦNG TỘC & BOSS THỨC TỈNH (/race boss)
    // =========================================================================
    public boolean summonRaceBoss(Player player, RaceType forcedRace, boolean forceAwakening) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        RaceType race = forcedRace;
        boolean awakening = forceAwakening;

        if (race == null) {
            if (profile == null || !profile.hasRace()) {
                player.sendMessage(plugin.prefix().append(Component.text("Bạn chưa chọn Chủng Tộc! Gõ /race trước.", NamedTextColor.RED)));
                return false;
            }
            race = RaceType.fromId(profile.getRaceId());
            RaceProgress rp = getActiveProgress(profile);
            if (race == null || rp == null) return false;
            awakening = rp.getEvolutionTier() >= 3;

            double rem = profile.getRemainingCooldownSeconds("race_boss_summon");
            if (rem > 0.5 && !player.hasPermission("onepiece.admin")) {
                player.sendMessage(plugin.prefix().append(Component.text(
                        String.format("Hãy chờ %.0fs trước khi triệu hồi Boss Chủng Tộc tiếp theo!", rem), NamedTextColor.YELLOW)));
                return false;
            }
            profile.setCooldownSeconds("race_boss_summon", plugin.getConfig().getDouble("races.boss-cooldown-seconds", 180.0));
        }

        Location spawnLoc = player.getLocation().clone().add(player.getLocation().getDirection().setY(0).normalize().multiply(6.0));
        spawnLoc.setY(player.getWorld().getHighestBlockYAt(spawnLoc) + 1.0);
        Zombie boss = (Zombie) player.getWorld().spawnEntity(spawnLoc, EntityType.ZOMBIE);
        boss.setAdult();
        boss.setCanBreakDoors(false);
        boss.setRemoveWhenFarAway(true);

        String display = awakening
                ? "§6★ " + race.getBossName() + " [THỨC TỈNH] ★"
                : "§c⚔ " + race.getBossName() + " [BOSS CHỦNG TỘC]";
        boss.customName(Component.text(display));
        boss.setCustomNameVisible(true);

        double hp = awakening ? 220.0 : 130.0;
        AttributeInstance maxHp = boss.getAttribute(Attribute.MAX_HEALTH);
        if (maxHp != null) {
            maxHp.setBaseValue(hp);
            boss.setHealth(hp);
        }
        AttributeInstance atk = boss.getAttribute(Attribute.ATTACK_DAMAGE);
        if (atk != null) atk.setBaseValue(awakening ? 11.0 : 7.5);
        AttributeInstance scale = boss.getAttribute(Attribute.SCALE);
        if (scale != null) scale.setBaseValue(awakening ? 1.45 : 1.25);

        EntityEquipment eq = boss.getEquipment();
        if (eq != null) {
            Color c = awakening ? Color.fromRGB(220, 165, 35) : Color.fromRGB(140, 28, 42);
            eq.setHelmet(dyedArmor(Material.LEATHER_HELMET, c));
            eq.setChestplate(dyedArmor(Material.LEATHER_CHESTPLATE, c));
            eq.setLeggings(dyedArmor(Material.LEATHER_LEGGINGS, c));
            eq.setBoots(dyedArmor(Material.LEATHER_BOOTS, c));
            eq.setItemInMainHand(new ItemStack(awakening ? Material.NETHERITE_AXE : Material.DIAMOND_SWORD));
            eq.setHelmetDropChance(0f);
            eq.setChestplateDropChance(0f);
            eq.setLeggingsDropChance(0f);
            eq.setBootsDropChance(0f);
            eq.setItemInMainHandDropChance(0f);
        }

        boss.getPersistentDataContainer().set(keyRaceBoss, PersistentDataType.STRING, race.getId());
        boss.getPersistentDataContainer().set(keyRaceBossAwakening, PersistentDataType.BYTE, (byte) (awakening ? 1 : 0));
        // Đánh dấu không cháy nắng
        boss.getPersistentDataContainer().set(new NamespacedKey(plugin, "op_npc_role"), PersistentDataType.STRING, "race_boss");

        player.getWorld().strikeLightningEffect(spawnLoc);
        player.getWorld().playSound(spawnLoc, Sound.ENTITY_WITHER_SPAWN, 1.0f, 0.85f);
        player.sendMessage(plugin.prefix().append(
                Component.text("Đã triệu hồi " + race.getBossName() + (awakening ? " (Thức Tỉnh)" : "") + " phía trước bạn!", NamedTextColor.GOLD)
        ));
        return true;
    }

    private ItemStack dyedArmor(Material mat, Color color) {
        ItemStack stack = new ItemStack(mat);
        if (stack.getItemMeta() instanceof LeatherArmorMeta meta) {
            meta.setColor(color);
            meta.setUnbreakable(true);
            stack.setItemMeta(meta);
        }
        return stack;
    }

    // =========================================================================
    // THEO DÕI TIẾN ĐỘ NHIỆM VỤ CHỦNG TỘC (MOB / PVP / BOSS / DAMAGE / MATERIAL)
    // =========================================================================
    public void recordMobOrBossKill(Player killer, PlayerProfile profile, LivingEntity victim) {
        if (profile == null || !profile.hasRace()) return;
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = getActiveProgress(profile);
        if (race == null || rp == null) return;

        // 1. Daily Quest
        rp.addDailyProgress(1);

        // 2. Boss Chủng Tộc / Boss Thức Tỉnh
        String bossRaceId = victim.getPersistentDataContainer().get(keyRaceBoss, PersistentDataType.STRING);
        if (bossRaceId != null) {
            Byte isAwake = victim.getPersistentDataContainer().get(keyRaceBossAwakening, PersistentDataType.BYTE);
            boolean awakeBoss = isAwake != null && isAwake == 1;
            if (bossRaceId.equalsIgnoreCase(race.getId())) {
                if (awakeBoss) {
                    rp.setAwakeningBossDefeated(true);
                    addQuestProgress(killer, profile, rp, 4, 1.0, 1.0);
                    killer.sendMessage(plugin.prefix().append(Component.text("✔ Đã đánh bại BOSS THỨC TỈNH của tộc " + race.getVietnameseName() + "!", NamedTextColor.GOLD)));
                } else {
                    rp.setBossDefeated(true);
                    addQuestProgress(killer, profile, rp, 3, 1.0, 1.0);
                    killer.sendMessage(plugin.prefix().append(Component.text("✔ Đã đánh bại BOSS CHỦNG TỘC " + race.getBossName() + "!", NamedTextColor.GREEN)));
                }
            }
            addRaceMasteryXp(killer, profile, rp, awakeBoss ? 90.0 : 55.0);
            // Rơi 3-5 nguyên liệu tiến hóa của tộc tương ứng
            RaceType bRace = RaceType.fromId(bossRaceId);
            if (bRace != null) {
                victim.getWorld().dropItemNaturally(victim.getLocation(),
                        itemFactory.createRaceMaterialItem(bRace.getMaterialId(), bRace.getMaterialName(), awakeBoss ? 5 : 3));
            }
            storage.saveRaceProgressAsync(killer.getUniqueId(), rp);
            return;
        }

        // 3. Quái / PvP / Boss Minecraft thông thường
        boolean isPvp = victim instanceof Player;
        boolean isMajorBoss = victim.getType() == EntityType.WITHER
                || victim.getType() == EntityType.WARDEN
                || victim.getType() == EntityType.ELDER_GUARDIAN
                || victim.getType() == EntityType.ENDER_DRAGON;
        boolean isWaterMob = victim.isInWater() || victim.getType() == EntityType.DROWNED
                || victim.getType() == EntityType.GUARDIAN || victim.getType() == EntityType.ELDER_GUARDIAN;

        addRaceMasteryXp(killer, profile, rp, isMajorBoss ? 65.0 : (isPvp ? 28.0 : 8.0));

        switch (race) {
            case HUMAN -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 0, 1, 30);
                if (isPvp) addQuestProgress(killer, profile, rp, 2, 1, 3);
                if (isMajorBoss) addQuestProgress(killer, profile, rp, 3, 1, 1);
                if (!isPvp && killer.getHealth() <= 10.0) addQuestProgress(killer, profile, rp, 4, 1, 5);
            }
            case FISHMAN -> {
                if (isWaterMob) addQuestProgress(killer, profile, rp, 1, 1, 15);
                if (killer.isInWater()) addQuestProgress(killer, profile, rp, 4, 1, 5);
            }
            case MINK -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 1, 1, 25);
                long time = killer.getWorld().getTime();
                if (time >= 13000 && time <= 23000) addQuestProgress(killer, profile, rp, 4, 1, 8);
            }
            case LUNARIAN -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 1, 1, 30);
                if (killer.getWorld().getEnvironment() == World.Environment.NETHER || victim.getFireTicks() > 0) {
                    addQuestProgress(killer, profile, rp, 2, 1, 10);
                }
            }
            case SKYPIEAN -> {
                if (!killer.isOnGround() || killer.getLocation().getY() >= 100) addQuestProgress(killer, profile, rp, 4, 1, 8);
            }
            case GIANT -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 0, 1, 50);
                if (isMajorBoss) addQuestProgress(killer, profile, rp, 2, 1, 3);
                if (!isPvp) addQuestProgress(killer, profile, rp, 3, 1, 15);
            }
            case BUCCANEER -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 0, 1, 40);
                if (!isPvp) addQuestProgress(killer, profile, rp, 4, 1, 15);
            }
            case ONI -> {
                if (isPvp) addQuestProgress(killer, profile, rp, 0, 1, 10);
                if (killer.getHealth() <= 10.0) addQuestProgress(killer, profile, rp, 4, 1, 8);
            }
            case LONG_TRIBE -> {
                if (isPvp) addQuestProgress(killer, profile, rp, 2, 1, 5);
                if (!isPvp) addQuestProgress(killer, profile, rp, 4, 1, 12);
            }
            case THREE_EYE -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 4, 1, 10);
            }
        }

        // Hidden Race Quest: Hạ Boss lớn trong lúc đang mang tộc
        if (isMajorBoss && !rp.isHiddenQuestDone()) {
            rp.setHiddenQuestDone(true);
            rp.incrementQuestsCompleted();
            profile.setActiveTitle("Secret " + race.getTitleName());
            killer.sendMessage(plugin.prefix().append(
                    Component.text("★ HOÀN THÀNH NHIỆM VỤ BÍ MẬT CHỦNG TỘC! Mở khóa danh hiệu: " + profile.getActiveTitle() + "!", NamedTextColor.LIGHT_PURPLE)
            ));
            fruitManager.saveProfileAsync(profile);
        }

        // Cập nhật tiến độ thu thập nguyên liệu đang có trong túi đồ
        checkMaterialQuest(killer, profile, race, rp);
        storage.saveRaceProgressAsync(killer.getUniqueId(), rp);
    }

    public void recordCombatDamageAndHit(Player attacker, PlayerProfile profile, double damage) {
        if (profile == null || !profile.hasRace() || damage <= 0.0) return;
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = getActiveProgress(profile);
        if (race == null || rp == null) return;
        if (race == RaceType.BUCCANEER) {
            addQuestProgress(attacker, profile, rp, 1, damage, 10000.0);
        } else if (race == RaceType.ONI) {
            addQuestProgress(attacker, profile, rp, 1, damage, 15000.0);
        } else if (race == RaceType.LONG_TRIBE) {
            addQuestProgress(attacker, profile, rp, 0, 1.0, 50.0);
        }
    }

    public void recordDetectionProgress(Player player, PlayerProfile profile, int count) {
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race != RaceType.THREE_EYE) return;
        RaceProgress rp = getActiveProgress(profile);
        if (rp != null) {
            addQuestProgress(player, profile, rp, 2, count, 20.0);
        }
    }

    public void checkMaterialQuest(Player player, PlayerProfile profile, RaceType race, RaceProgress rp) {
        int count = countRaceMaterial(player, race.getMaterialId());
        int matQuestIdx = switch (race) {
            case HUMAN, SKYPIEAN, GIANT, LONG_TRIBE -> 1;
            case FISHMAN, BUCCANEER, ONI -> 2;
            case MINK, LUNARIAN, THREE_EYE -> 0;
        };
        double target = switch (race) {
            case LUNARIAN -> 3.0;
            case ONI -> 5.0;
            case THREE_EYE -> 10.0;
            case SKYPIEAN -> 15.0;
            case GIANT -> 30.0;
            default -> 20.0;
        };
        if (count > rp.getQuestCounter(matQuestIdx)) {
            rp.setQuestCounter(matQuestIdx, count);
            if (count >= target && rp.markCoreQuestDone(matQuestIdx)) {
                onCoreQuestFinished(player, profile, race, rp, matQuestIdx);
            }
        }
    }

    private void addQuestProgress(Player player, PlayerProfile profile, RaceProgress rp, int idx, double delta, double goal) {
        if (rp.isCoreQuestDone(idx)) return;
        double next = Math.min(goal, rp.getQuestCounter(idx) + delta);
        rp.setQuestCounter(idx, next);
        if (next >= goal && rp.markCoreQuestDone(idx)) {
            RaceType race = RaceType.fromId(profile.getRaceId());
            if (race != null) {
                onCoreQuestFinished(player, profile, race, rp, idx);
            }
        }
    }

    private void onCoreQuestFinished(Player player, PlayerProfile profile, RaceType race, RaceProgress rp, int idx) {
        String desc = idx < race.getQuestDescriptions().size() ? race.getQuestDescriptions().get(idx) : ("Nhiệm vụ #" + (idx + 1));
        addRaceMasteryXp(player, profile, rp, 45.0);
        player.playSound(player.getLocation(), Sound.ENTITY_PLAYER_LEVELUP, 0.9f, 1.25f);
        player.sendMessage(plugin.prefix().append(
                Component.text("✔ Hoàn thành Nhiệm Vụ Chủng Tộc: " + desc + " (" + rp.getQuestsCompleted() + " nhiệm vụ hoàn tất)!", NamedTextColor.GREEN)
        ));
        storage.saveRaceProgressAsync(player.getUniqueId(), rp);
    }

    public boolean claimDailyQuest(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || !profile.hasRace()) return false;
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = getActiveProgress(profile);
        if (race == null || rp == null) return false;

        rp.ensureDailyFresh();
        if (rp.isDailyClaimed()) {
            player.sendMessage(plugin.prefix().append(Component.text("Bạn đã nhận thưởng Nhiệm Vụ Chủng Tộc Hằng Ngày hôm nay rồi!", NamedTextColor.YELLOW)));
            return false;
        }
        if (rp.getDailyProgress() < 15) {
            player.sendMessage(plugin.prefix().append(Component.text("Chưa hoàn thành Nhiệm Vụ Hằng Ngày! (" + rp.getDailyProgress() + "/15 quái)", NamedTextColor.RED)));
            return false;
        }
        rp.setDailyClaimed(true);
        rp.incrementQuestsCompleted();
        addRaceMasteryXp(player, profile, rp, 50.0);
        if (plugin.getProgressionManager() != null) {
            plugin.getProgressionManager().awardBounty(player, profile, 3_000_000L, "Hoàn thành Daily Race Quest");
        }
        player.getInventory().addItem(itemFactory.createRaceMaterialItem(race.getMaterialId(), race.getMaterialName(), 3));
        storage.saveRaceProgressAsync(player.getUniqueId(), rp);
        player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 0.9f, 1.25f);
        player.sendMessage(plugin.prefix().append(
                Component.text("Nhận thưởng Daily Race Quest: +3 " + race.getMaterialName() + ", +50 Race EXP & +3,000,000 Berry!", NamedTextColor.GREEN)
        ));
        return true;
    }

    public int countRaceMaterial(Player player, String materialId) {
        int total = 0;
        for (ItemStack item : player.getInventory().getContents()) {
            if (materialId.equalsIgnoreCase(itemFactory.getRaceMaterialId(item))) {
                total += item.getAmount();
            }
        }
        return total;
    }

    public void consumeRaceMaterial(Player player, String materialId, int amount) {
        int remaining = amount;
        for (int i = 0; i < player.getInventory().getSize() && remaining > 0; i++) {
            ItemStack item = player.getInventory().getItem(i);
            if (materialId.equalsIgnoreCase(itemFactory.getRaceMaterialId(item))) {
                int take = Math.min(remaining, item.getAmount());
                remaining -= take;
                if (item.getAmount() > take) {
                    item.setAmount(item.getAmount() - take);
                } else {
                    player.getInventory().setItem(i, null);
                }
            }
        }
    }

    public boolean consumeOneRerollTicket(Player player) {
        for (int i = 0; i < player.getInventory().getSize(); i++) {
            ItemStack item = player.getInventory().getItem(i);
            if ("RACE_REROLL_TICKET".equals(itemFactory.getLootRole(item))) {
                if (item.getAmount() > 1) {
                    item.setAmount(item.getAmount() - 1);
                } else {
                    player.getInventory().setItem(i, null);
                }
                return true;
            }
        }
        return false;
    }

    public boolean hasRerollTicket(Player player) {
        for (ItemStack item : player.getInventory().getContents()) {
            if ("RACE_REROLL_TICKET".equals(itemFactory.getLootRole(item))) {
                return true;
            }
        }
        return false;
    }
}
