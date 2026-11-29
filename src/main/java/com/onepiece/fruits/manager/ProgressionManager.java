package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.title.Title;
import org.bukkit.Bukkit;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.entity.Player;
import org.bukkit.inventory.ItemStack;

import java.text.NumberFormat;
import java.time.Duration;
import java.util.List;
import java.util.Locale;

public final class ProgressionManager {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;

    public ProgressionManager(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
    }

    public static String formatBounty(long bounty) {
        return NumberFormat.getNumberInstance(Locale.US).format(Math.max(0L, bounty)) + " Berry";
    }

    public void addCharacterXp(Player player, PlayerProfile profile, double xp) {
        if (profile == null || xp <= 0.0) return;
        profile.setCharacterXp(profile.getCharacterXp() + xp);
        int pointsPerLevel = plugin.getConfig().getInt("progression.points-per-level", 3);
        int levelsGained = 0;

        while (profile.getCharacterXp() >= profile.getXpForNextCharacterLevel()) {
            double needed = profile.getXpForNextCharacterLevel();
            profile.setCharacterXp(profile.getCharacterXp() - needed);
            profile.setCharacterLevel(profile.getCharacterLevel() + 1);
            profile.addStatPoints(pointsPerLevel);
            levelsGained++;
        }

        if (levelsGained > 0) {
            player.playSound(player.getLocation(), Sound.ENTITY_PLAYER_LEVELUP, 0.9f, 1.15f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("LÊN CẤP NHÂN VẬT Lv." + profile.getCharacterLevel()
                            + "! Nhận +" + (levelsGained * pointsPerLevel)
                            + " Điểm Tiềm Năng (Gõ /stats để cộng chỉ số).", NamedTextColor.GREEN)
            ));
            fruitManager.saveProfileAsync(profile);
        }
    }

    /**
     * Chỉ tăng Cấp Thông Thạo khi kết liễu quái bằng chiêu Trái Ác Quỷ.
     * Quái sinh ra từ lồng Spawner bị giảm 90% điểm Thông Thạo (còn 10%) để chống farm AFK.
     */
    public void addFruitMasteryXp(Player player, PlayerProfile profile, double baseXp, boolean fromSpawner) {
        if (profile == null || baseXp <= 0.0) return;
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        if (fruit == null) return;

        double mult = fromSpawner
                ? plugin.getConfig().getDouble("progression.spawner-mastery-multiplier", 0.10)
                : 1.0;
        double gained = baseXp * mult;
        if (gained <= 0.0) return;

        int oldMastery = profile.getFruitMastery();
        profile.setFruitMasteryXp(profile.getFruitMasteryXp() + gained);

        int levelsGained = 0;
        while (profile.getFruitMastery() < 200 && profile.getFruitMasteryXp() >= profile.getXpForNextMasteryLevel()) {
            double needed = profile.getXpForNextMasteryLevel();
            profile.setFruitMasteryXp(profile.getFruitMasteryXp() - needed);
            profile.setFruitMastery(profile.getFruitMastery() + 1);
            levelsGained++;
        }

        if (levelsGained > 0) {
            int newMastery = profile.getFruitMastery();
            int dmgPct = (int) Math.round((profile.getMasteryDamageMultiplier() - 1.0) * 100.0);
            int cdPct = (int) Math.round((1.0 - profile.getMasteryCooldownMultiplier()) * 100.0);
            player.playSound(player.getLocation(), Sound.BLOCK_NOTE_BLOCK_CHIME, 0.85f, 1.35f);
            player.sendActionBar(Component.text(
                    String.format("Thông Thạo %s Lv.%d! (+%d%% Sát thương | -%d%% Hồi chiêu)",
                            fruit.getJapaneseName(), newMastery, dmgPct, cdPct),
                    NamedTextColor.GOLD
            ));

            boolean unlockedAnyNewSkill = false;
            List<Skill> skills = fruit.getSkills();
            for (int i = 0; i < skills.size(); i++) {
                int req = PlayerProfile.getRequiredMasteryForSkill(i);
                if (oldMastery < req && newMastery >= req) {
                    unlockedAnyNewSkill = true;
                    Skill sk = skills.get(i);
                    String tierLabel = PlayerProfile.getSkillTierLabel(i);
                    String specialDesc = PlayerProfile.getSpecialAbilitySummary(fruit.getType(), i);
                    player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.15f);
                    player.showTitle(Title.title(
                            Component.text("MỞ KHÓA " + tierLabel.toUpperCase() + "!", NamedTextColor.GOLD),
                            Component.text("Chiêu " + (i + 1) + ": " + sk.getDisplayName(), fruit.getType().getColor()),
                            Title.Times.times(Duration.ofMillis(300), Duration.ofSeconds(3), Duration.ofMillis(500))
                    ));
                    player.sendMessage(plugin.prefix().append(
                            Component.text("Chúc mừng! Đạt Thông Thạo Lv." + newMastery + " — Đã mở khóa ", NamedTextColor.GREEN)
                                    .append(Component.text("[" + tierLabel + "] Chiêu " + (i + 1) + ": " + sk.getDisplayName(), NamedTextColor.GOLD))
                    ));
                    if (specialDesc != null) {
                        player.sendMessage(Component.text("  " + specialDesc, NamedTextColor.LIGHT_PURPLE));
                    }
                }
            }
            if (unlockedAnyNewSkill) {
                fruitManager.syncPlayerPluginItems(player, profile);
            }
            fruitManager.saveProfileAsync(profile);
        }
    }

    public boolean upgradeStat(Player player, PlayerProfile profile, String statType) {
        if (profile.getStatPoints() <= 0) {
            player.playSound(player.getLocation(), Sound.ENTITY_VILLAGER_NO, 0.8f, 1.0f);
            player.sendActionBar(Component.text("Bạn không còn Điểm Tiềm Năng!", NamedTextColor.RED));
            return false;
        }
        int maxStat = plugin.getConfig().getInt("progression.max-stat-level", 50);
        switch (statType.toLowerCase()) {
            case "vitality" -> {
                if (profile.getVitality() >= maxStat) {
                    player.sendActionBar(Component.text("Thể Chất đã đạt cấp tối đa (" + maxStat + ")!", NamedTextColor.YELLOW));
                    return false;
                }
                profile.setVitality(profile.getVitality() + 1);
            }
            case "stamina" -> {
                if (profile.getStaminaStat() >= maxStat) {
                    player.sendActionBar(Component.text("Thể Lực đã đạt cấp tối đa (" + maxStat + ")!", NamedTextColor.YELLOW));
                    return false;
                }
                profile.setStaminaStat(profile.getStaminaStat() + 1);
            }
            case "melee" -> {
                if (profile.getMeleeStat() >= maxStat) {
                    player.sendActionBar(Component.text("Cận Chiến đã đạt cấp tối đa (" + maxStat + ")!", NamedTextColor.YELLOW));
                    return false;
                }
                profile.setMeleeStat(profile.getMeleeStat() + 1);
            }
            default -> {
                return false;
            }
        }
        profile.addStatPoints(-1);
        fruitManager.applyPhysicalStats(player, profile);
        hakiManager.updateStaminaHud(player, profile);
        fruitManager.saveProfileAsync(profile);
        player.playSound(player.getLocation(), Sound.ENTITY_EXPERIENCE_ORB_PICKUP, 0.85f, 1.3f);
        return true;
    }

    public void recordMeleeDamage(Player player, PlayerProfile profile, double damage) {
        if (profile == null || damage <= 0.0) return;
        profile.addMeleeDamageDealt(damage);
        checkArmamentUnlock(player, profile);
    }

    public void recordMobKill(Player player, PlayerProfile profile) {
        if (profile == null) return;
        profile.incrementMobsKilled();
        checkArmamentUnlock(player, profile);
    }

    public void checkArmamentUnlock(Player player, PlayerProfile profile) {
        if (profile.isArmamentUnlocked()) return;
        double dmgReq = plugin.getConfig().getDouble("haki-unlock.armament-melee-damage", 500.0);
        int killReq = plugin.getConfig().getInt("haki-unlock.armament-mob-kills", 30);

        if (profile.getMeleeDamageDealt() >= dmgReq || profile.getMobsKilled() >= killReq) {
            profile.setArmamentUnlocked(true);
            fruitManager.saveProfileAsync(profile);
            fruitManager.syncPlayerPluginItems(player, profile);
            player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 0.9f);
            player.getWorld().spawnParticle(Particle.SOUL_FIRE_FLAME, player.getLocation().add(0, 1.0, 0), 28, 0.5, 0.7, 0.5, 0.06);
            player.showTitle(Title.title(
                    Component.text("THỨC TỈNH HAKI VŨ TRANG!", NamedTextColor.DARK_RED),
                    Component.text("Đã đánh xuyên hệ Logia & tăng sát thương!", NamedTextColor.YELLOW),
                    Title.Times.times(Duration.ofMillis(350), Duration.ofSeconds(3), Duration.ofMillis(600))
            ));
            player.sendMessage(plugin.prefix().append(
                    Component.text("Bạn đã tự thức tỉnh HAKI VŨ TRANG qua chiến đấu! Item Haki đã được thêm vào túi đồ.", NamedTextColor.RED)
            ));
        }
    }

    public void recordDamageTaken(Player player, PlayerProfile profile, double damage) {
        if (profile == null || damage <= 0.0) return;
        profile.addDamageTaken(damage);
        if (profile.isObservationUnlocked()) return;

        double req = plugin.getConfig().getDouble("haki-unlock.observation-damage-taken", 300.0);
        if (profile.getDamageTaken() >= req) {
            profile.setObservationUnlocked(true);
            fruitManager.saveProfileAsync(profile);
            fruitManager.syncPlayerPluginItems(player, profile);
            player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.25f);
            player.getWorld().spawnParticle(Particle.ENCHANT, player.getLocation().add(0, 1.2, 0), 35, 0.6, 0.8, 0.6, 0.1);
            player.showTitle(Title.title(
                    Component.text("THỨC TỈNH HAKI QUAN SÁT!", NamedTextColor.AQUA),
                    Component.text("Né đòn tự động & Radar khoảng cách ActionBar!", NamedTextColor.WHITE),
                    Title.Times.times(Duration.ofMillis(350), Duration.ofSeconds(3), Duration.ofMillis(600))
            ));
            player.sendMessage(plugin.prefix().append(
                    Component.text("Bạn đã tự thức tỉnh HAKI QUAN SÁT sau khi vượt qua ranh giới sinh tử! Item Haki đã được thêm vào túi đồ.", NamedTextColor.AQUA)
            ));
        }
    }

    public boolean unlockConquerorFromScroll(Player player, PlayerProfile profile, ItemStack handItem) {
        if (profile == null) return false;
        if (profile.isConquerorUnlocked()) {
            player.playSound(player.getLocation(), Sound.ENTITY_VILLAGER_NO, 0.9f, 1.0f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Bạn đã thức tỉnh Haki Bá Vương rồi! Hãy giữ Cuộn này để trao đổi với người chơi khác.", NamedTextColor.YELLOW)
            ));
            return false;
        }

        if (handItem.getAmount() > 1) {
            handItem.setAmount(handItem.getAmount() - 1);
        } else {
            player.getInventory().setItemInMainHand(null);
        }

        profile.setConquerorUnlocked(true);
        fruitManager.saveProfileAsync(profile);
        fruitManager.syncPlayerPluginItems(player, profile);

        player.getWorld().strikeLightningEffect(player.getLocation());
        player.getWorld().playSound(player.getLocation(), Sound.ENTITY_WARDEN_SONIC_BOOM, 1.1f, 0.7f);
        player.showTitle(Title.title(
                Component.text("HAKI BÁ VƯƠNG THỨC TỈNH!", NamedTextColor.GOLD),
                Component.text("Khí phách của bậc Đế Vương!", NamedTextColor.RED),
                Title.Times.times(Duration.ofMillis(400), Duration.ofSeconds(4), Duration.ofMillis(700))
        ));
        Bukkit.broadcast(plugin.prefix().append(
                Component.text("Hải tặc " + player.getName() + " vừa thức tỉnh HAKI BÁ VƯƠNG!", NamedTextColor.GOLD)
        ));
        return true;
    }

    public void awardBounty(Player player, PlayerProfile profile, long amount, String reason) {
        if (profile == null || amount <= 0L) return;
        profile.addBounty(amount);
        fruitManager.saveProfileAsync(profile);
        player.sendMessage(plugin.prefix().append(
                Component.text("Tiền Truy Nã tăng +" + formatBounty(amount) + " (" + reason + ")! Tổng hiện tại: ", NamedTextColor.GOLD)
                        .append(Component.text(formatBounty(profile.getBounty()), NamedTextColor.YELLOW))
        ));
        if (amount >= 30_000_000L) {
            Bukkit.broadcast(plugin.prefix().append(
                    Component.text("TRUY NÃ MỚI! " + player.getName() + " vừa đạt mức truy nã "
                            + formatBounty(profile.getBounty()) + " (" + reason + ")!", NamedTextColor.GOLD)
            ));
        }
    }
}
