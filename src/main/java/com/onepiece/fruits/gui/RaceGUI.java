package com.onepiece.fruits.gui;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.RaceManager;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextDecoration;
import org.bukkit.Bukkit;
import org.bukkit.Material;
import org.bukkit.Sound;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.event.inventory.InventoryClickEvent;
import org.bukkit.inventory.Inventory;
import org.bukkit.inventory.InventoryHolder;
import org.bukkit.inventory.ItemFlag;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.meta.ItemMeta;

import java.util.ArrayList;
import java.util.List;

public final class RaceGUI implements Listener {

    private static final int[] SELECTION_SLOTS = {10, 11, 12, 14, 15, 16, 28, 30, 32, 34};

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final RaceManager raceManager;

    public RaceGUI(OnePiecePlugin plugin, FruitManager fruitManager, RaceManager raceManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.raceManager = raceManager;
    }

    public void openMain(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Đang tải dữ liệu của bạn...", NamedTextColor.YELLOW)));
            return;
        }
        if (!profile.hasRace() || !profile.hasChosenRace()) {
            openSelection(player, false);
        } else {
            openHub(player, profile);
        }
    }

    /**
     * GUI Chọn 10 Chủng Tộc (54 ô): Chế độ chọn lần đầu miễn phí (1 lần duy nhất) hoặc chế độ Race Reroll.
     */
    public void openSelection(Player player, boolean rerollMode) {
        SelectionHolder holder = new SelectionHolder(rerollMode);
        String title = rerollMode
                ? "Race Reroll • Chọn Chủng Tộc Mới"
                : "Chọn Chủng Tộc (1 Lần Duy Nhất!)";
        Inventory inv = Bukkit.createInventory(holder, 54, Component.text(title, NamedTextColor.GOLD, TextDecoration.BOLD));
        holder.setInventory(inv);

        ItemStack bg = makeIcon(Material.BLACK_STAINED_GLASS_PANE, Component.text(" "), List.of());
        for (int i = 0; i < 54; i++) inv.setItem(i, bg);

        RaceType[] races = RaceType.values();
        for (int i = 0; i < races.length && i < SELECTION_SLOTS.length; i++) {
            RaceType r = races[i];
            List<Component> lore = new ArrayList<>();
            lore.add(Component.text("Độ hiếm: " + r.getRarityLabel() + " • " + r.getPlaystyle(), NamedTextColor.YELLOW));
            lore.add(Component.text("Nội tại (" + r.getPassiveName() + "): " + r.getPassiveSummary(), NamedTextColor.WHITE));
            lore.add(Component.text("• Chiêu 1 (I): " + r.getSkill1Name() + " (" + (int) r.getSkill1Cd() + "s)", NamedTextColor.GREEN));
            lore.add(Component.text("• Chiêu 2 (II): " + r.getSkill2Name() + " (" + (int) r.getSkill2Cd() + "s)", NamedTextColor.AQUA));
            lore.add(Component.text("• Chiêu 3 (III): " + r.getSkill3Name() + " (" + (int) r.getSkill3Cd() + "s)", NamedTextColor.LIGHT_PURPLE));
            lore.add(Component.text("★ Thức tỉnh (IV): " + r.getAwakeningName(), NamedTextColor.GOLD));
            lore.add(Component.text("Danh hiệu: " + r.getTitleName(), NamedTextColor.GRAY));
            lore.add(Component.text(rerollMode ? "[Bấm để đổi sang tộc này]" : "[Bấm để chọn — CHỈ ĐƯỢC CHỌN 1 LẦN!]", NamedTextColor.GREEN));
            inv.setItem(SELECTION_SLOTS[i], makeIcon(r.getIconMaterial(),
                    Component.text(r.getVietnameseName() + " (" + r.getEnglishName() + ")", r.getColor(), TextDecoration.BOLD),
                    lore));
        }

        inv.setItem(49, makeIcon(Material.BOOK,
                Component.text(rerollMode ? "Quy Tắc Race Reroll" : "Lưu Ý Chọn Chủng Tộc", NamedTextColor.AQUA),
                rerollMode
                        ? List.of(
                                Component.text("• Đổi chủng tộc tiêu thụ 1 Vé Đổi Chủng Tộc (hoặc Beli).", NamedTextColor.WHITE),
                                Component.text("✔ Toàn bộ Mastery & Nhiệm vụ tộc cũ được GIỮ NGUYÊN!", NamedTextColor.GREEN),
                                Component.text("• Kỹ năng của tộc cũ sẽ tạm khóa đến khi bạn đổi lại.", NamedTextColor.GRAY))
                        : List.of(
                                Component.text("• Mỗi người chơi chỉ được CHỌN MIỄN PHÍ 1 LẦN DUY NHẤT!", NamedTextColor.RED),
                                Component.text("• Về sau muốn đổi cần Vé Đổi Chủng Tộc hoặc Admin đổi.", NamedTextColor.YELLOW),
                                Component.text("• Không có tộc mạnh tuyệt đối — mỗi tộc có điểm mạnh & yếu riêng.", NamedTextColor.GREEN))));

        player.openInventory(inv);
        player.playSound(player.getLocation(), Sound.BLOCK_NOTE_BLOCK_PLING, 0.8f, 1.2f);
    }

    private void openConfirm(Player player, RaceType chosen, boolean rerollMode) {
        ConfirmHolder holder = new ConfirmHolder(chosen, rerollMode);
        Inventory inv = Bukkit.createInventory(holder, 27,
                Component.text("Xác Nhận: " + chosen.getVietnameseName(), chosen.getColor(), TextDecoration.BOLD));
        holder.setInventory(inv);

        ItemStack bg = makeIcon(Material.GRAY_STAINED_GLASS_PANE, Component.text(" "), List.of());
        for (int i = 0; i < 27; i++) inv.setItem(i, bg);

        List<Component> info = new ArrayList<>();
        info.add(Component.text("Chủng tộc: " + chosen.getVietnameseName() + " (" + chosen.getEnglishName() + ")", chosen.getColor()));
        info.add(Component.text("Nội tại: " + chosen.getPassiveName(), NamedTextColor.YELLOW));
        info.add(Component.text("Ưu điểm: " + String.join(", ", chosen.getAdvantages()), NamedTextColor.GREEN));
        info.add(Component.text("Bất lợi: " + String.join(", ", chosen.getDisadvantages()), NamedTextColor.RED));
        if (!rerollMode) {
            info.add(Component.text("⚠ CẢNH BÁO: Bạn chỉ được chọn miễn phí 1 LẦN DUY NHẤT!", NamedTextColor.RED));
        }
        inv.setItem(13, makeIcon(chosen.getIconMaterial(), Component.text(chosen.getVietnameseName(), chosen.getColor()), info));

        inv.setItem(11, makeIcon(Material.LIME_WOOL,
                Component.text("[ĐỒNG Ý CHỌN TỘC NÀY]", NamedTextColor.GREEN, TextDecoration.BOLD),
                List.of(Component.text(rerollMode ? "Xác nhận đổi chủng tộc." : "Khóa vĩnh viễn lựa chọn miễn phí của bạn.", NamedTextColor.YELLOW))));
        inv.setItem(15, makeIcon(Material.RED_WOOL,
                Component.text("[QUAY LẠI]", NamedTextColor.RED),
                List.of(Component.text("Trở về danh sách 10 chủng tộc.", NamedTextColor.GRAY))));

        player.openInventory(inv);
    }

    /**
     * GUI Trung Tâm Chủng Tộc (27 ô): Hồ sơ tộc, Tiến hóa Cấp I->IV, Mastery Lv.1-6, Nhiệm vụ, Triệu hồi Boss & Race Reroll.
     */
    public void openHub(Player player, PlayerProfile profile) {
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = raceManager.getActiveProgress(profile);
        if (race == null || rp == null) {
            openSelection(player, false);
            return;
        }
        raceManager.checkMaterialQuest(player, profile, race, rp);

        HubHolder holder = new HubHolder();
        Inventory inv = Bukkit.createInventory(holder, 27,
                Component.text("Chủng Tộc: " + race.getVietnameseName() + " [" + RaceType.getEvolutionRoman(rp.getEvolutionTier()) + "]", race.getColor(), TextDecoration.BOLD));
        holder.setInventory(inv);

        ItemStack bg = makeIcon(Material.GRAY_STAINED_GLASS_PANE, Component.text(" "), List.of());
        for (int i = 0; i < 27; i++) inv.setItem(i, bg);

        // Slot 10: Thông tin Chủng Tộc & Mastery
        inv.setItem(10, makeIcon(race.getIconMaterial(),
                Component.text(race.getVietnameseName() + " (" + race.getEnglishName() + ")", race.getColor(), TextDecoration.BOLD),
                List.of(
                        Component.text("Độ hiếm: " + race.getRarityLabel() + " • " + race.getPlaystyle(), NamedTextColor.YELLOW),
                        Component.text("Tiến Hóa: Cấp " + RaceType.getEvolutionLabel(rp.getEvolutionTier()), NamedTextColor.GOLD),
                        Component.text("Mastery: Lv." + rp.getMasteryLevel() + "/6 [" + RaceType.getMasteryRankName(rp.getMasteryLevel()) + "]"
                                + (rp.getMasteryLevel() < 6 ? String.format(" (%.0f/%.0f XP)", rp.getMasteryXp(), rp.getXpForNextMastery()) : " [MAX]"), NamedTextColor.AQUA),
                        Component.text("Danh hiệu: " + (profile.getActiveTitle().isEmpty() ? race.getTitleName() : profile.getActiveTitle()), NamedTextColor.LIGHT_PURPLE),
                        Component.text("Nội tại: " + race.getPassiveName(), NamedTextColor.GREEN)
                )));

        // Slot 12: Tiến Hóa Chủng Tộc (I -> II -> III -> IV)
        int tier = rp.getEvolutionTier();
        int curMats = raceManager.countRaceMaterial(player, race.getMaterialId());
        List<Component> evoLore = new ArrayList<>();
        if (tier >= 4) {
            evoLore.add(Component.text("✔ Đã đạt cấp tối thượng IV - AWAKENED!", NamedTextColor.GOLD));
            evoLore.add(Component.text("Đã mở khóa toàn bộ 3 kỹ năng & Trạng thái Thức Tỉnh!", NamedTextColor.GREEN));
        } else {
            int next = tier + 1;
            int reqQ = next == 2 ? 5 : 10;
            int reqM = next == 2 ? 5 : (next == 3 ? 10 : 15);
            evoLore.add(Component.text("Cấp kế tiếp: " + RaceType.getEvolutionLabel(next), NamedTextColor.GOLD));
            evoLore.add(Component.text("Mở khóa: " + race.getSkillName(next), NamedTextColor.AQUA));
            evoLore.add(Component.text("• Nhiệm vụ: " + rp.getQuestsCompleted() + "/" + reqQ,
                    rp.getQuestsCompleted() >= reqQ ? NamedTextColor.GREEN : NamedTextColor.RED));
            evoLore.add(Component.text("• " + race.getMaterialName() + ": " + curMats + "/" + reqM,
                    curMats >= reqM ? NamedTextColor.GREEN : NamedTextColor.RED));
            if (next == 3) {
                evoLore.add(Component.text("• Đánh bại " + race.getBossName() + ": " + (rp.isBossDefeated() ? "✔ Xong" : "✖ Chưa"),
                        rp.isBossDefeated() ? NamedTextColor.GREEN : NamedTextColor.RED));
            } else if (next == 4) {
                evoLore.add(Component.text("• Đánh bại Boss Thức Tỉnh: " + (rp.isAwakeningBossDefeated() ? "✔ Xong" : "✖ Chưa"),
                        rp.isAwakeningBossDefeated() ? NamedTextColor.GREEN : NamedTextColor.RED));
            }
            evoLore.add(Component.text("[Bấm để Tiến Hóa ngay]", NamedTextColor.YELLOW));
        }
        inv.setItem(12, makeIcon(Material.NETHER_STAR, Component.text("Tiến Hóa Chủng Tộc", NamedTextColor.GOLD, TextDecoration.BOLD), evoLore));

        // Slot 13: Bảng Nhiệm Vụ Chủng Tộc
        inv.setItem(13, makeIcon(Material.WRITABLE_BOOK,
                Component.text("Nhiệm Vụ Chủng Tộc (" + rp.getCoreQuestsCompletedCount() + "/5)", NamedTextColor.GREEN, TextDecoration.BOLD),
                List.of(
                        Component.text("Xem 5 Nhiệm vụ cốt lõi, Daily Quest,", NamedTextColor.WHITE),
                        Component.text("Race Challenge, Awakening & Hidden Quest.", NamedTextColor.WHITE),
                        Component.text("Daily hôm nay: " + rp.getDailyProgress() + "/15" + (rp.isDailyClaimed() ? " [Đã nhận]" : ""), NamedTextColor.YELLOW),
                        Component.text("[Bấm để mở Bảng Nhiệm Vụ]", NamedTextColor.GREEN)
                )));

        // Slot 14: Triệu Hồi Boss Chủng Tộc
        boolean awakeBoss = rp.getEvolutionTier() >= 3;
        inv.setItem(14, makeIcon(Material.WITHER_SKELETON_SKULL,
                Component.text(awakeBoss ? "Khiêu Chiến Boss Thức Tỉnh" : "Khiêu Chiến Boss Chủng Tộc", NamedTextColor.RED, TextDecoration.BOLD),
                List.of(
                        Component.text("Boss: " + race.getBossName() + (awakeBoss ? " [THỨC TỈNH]" : ""), NamedTextColor.GOLD),
                        Component.text("Hạ Boss để hoàn tất điều kiện Tiến Hóa & nhận " + race.getMaterialName() + "!", NamedTextColor.WHITE),
                        Component.text("[Bấm để triệu hồi ngay phía trước]", NamedTextColor.RED)
                )));

        // Slot 15: Chế độ đặc biệt (Lunarian Flame Mode / Long Tribe)
        if (race == RaceType.LUNARIAN) {
            boolean speed = profile.isLunarianSpeedMode();
            inv.setItem(15, makeIcon(Material.BLAZE_POWDER,
                    Component.text("Flame Mode: " + (speed ? "SPEED MODE" : "DEFENSE MODE"), speed ? NamedTextColor.YELLOW : NamedTextColor.RED),
                    List.of(
                            Component.text(speed ? "+15% tốc độ, ngọn lửa thu nhỏ." : "+20% phòng thủ, -10% tốc độ, lửa cháy mạnh.", NamedTextColor.WHITE),
                            Component.text("[Bấm để chuyển chế độ lửa]", NamedTextColor.GOLD)
                    )));
        } else if (race == RaceType.LONG_TRIBE) {
            inv.setItem(15, makeIcon(Material.BONE,
                    Component.text("Nhánh Hình Thể: " + profile.getRaceSubVariant(), NamedTextColor.GREEN),
                    List.of(Component.text("[Bấm để đổi Longarm / Longleg / Snakeneck]", NamedTextColor.YELLOW))));
        }

        // Slot 16: Đổi Chủng Tộc (Race Reroll)
        long beliCost = plugin.getConfig().getLong("races.reroll-beli-cost", 25_000_000L);
        boolean allowBeli = plugin.getConfig().getBoolean("races.allow-beli-reroll", true);
        boolean hasTicket = raceManager.hasRerollTicket(player);
        List<Component> rrLore = new ArrayList<>();
        rrLore.add(Component.text("• Vé Đổi Chủng Tộc: " + (hasTicket ? "✔ Có sẵn trong túi!" : "✖ Không có (mua tại /shop)"),
                hasTicket ? NamedTextColor.GREEN : NamedTextColor.GRAY));
        if (allowBeli) {
            rrLore.add(Component.text("• Hoặc đổi bằng: " + ProgressionManager.formatBounty(beliCost), NamedTextColor.GOLD));
        }
        rrLore.add(Component.text("✔ Giữ nguyên 100% Mastery & Nhiệm vụ tộc cũ!", NamedTextColor.AQUA));
        rrLore.add(Component.text("[Bấm để mở Race Reroll]", NamedTextColor.LIGHT_PURPLE));
        inv.setItem(16, makeIcon(Material.NAME_TAG, Component.text("Race Reroll (Đổi Chủng Tộc)", NamedTextColor.LIGHT_PURPLE, TextDecoration.BOLD), rrLore));

        player.openInventory(inv);
    }

    /**
     * GUI Bảng Nhiệm Vụ Chủng Tộc (27 ô).
     */
    public void openQuests(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || !profile.hasRace()) {
            openSelection(player, false);
            return;
        }
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = raceManager.getActiveProgress(profile);
        if (race == null || rp == null) return;
        raceManager.checkMaterialQuest(player, profile, race, rp);

        QuestHolder holder = new QuestHolder();
        Inventory inv = Bukkit.createInventory(holder, 27,
                Component.text("Nhiệm Vụ Tộc " + race.getVietnameseName(), race.getColor(), TextDecoration.BOLD));
        holder.setInventory(inv);

        ItemStack bg = makeIcon(Material.BLACK_STAINED_GLASS_PANE, Component.text(" "), List.of());
        for (int i = 0; i < 27; i++) inv.setItem(i, bg);

        List<String> descs = race.getQuestDescriptions();
        for (int i = 0; i < 5 && i < descs.size(); i++) {
            boolean done = rp.isCoreQuestDone(i);
            inv.setItem(10 + i, makeIcon(done ? Material.LIME_DYE : Material.PAPER,
                    Component.text("Nhiệm vụ " + (i + 1) + (done ? " [HOÀN THÀNH]" : ""), done ? NamedTextColor.GREEN : NamedTextColor.YELLOW),
                    List.of(
                            Component.text(descs.get(i), NamedTextColor.WHITE),
                            Component.text(done ? "✔ Đã hoàn thành!" : String.format("Tiến độ hiện tại: %.0f", rp.getQuestCounter(i)),
                                    done ? NamedTextColor.GREEN : NamedTextColor.GRAY)
                    )));
        }

        // Slot 20: Daily Race Quest
        boolean dailyReady = rp.getDailyProgress() >= 15 && !rp.isDailyClaimed();
        inv.setItem(20, makeIcon(dailyReady ? Material.GOLD_BLOCK : Material.CLOCK,
                Component.text("Daily Race Quest (" + rp.getDailyProgress() + "/15 quái)", dailyReady ? NamedTextColor.GOLD : NamedTextColor.AQUA),
                List.of(
                        Component.text("Tiêu diệt 15 quái vật trong ngày.", NamedTextColor.WHITE),
                        Component.text("Thưởng: +3 " + race.getMaterialName() + ", +50 Race EXP, +3M Berry", NamedTextColor.YELLOW),
                        Component.text(rp.isDailyClaimed() ? "✔ Đã nhận thưởng hôm nay"
                                : (dailyReady ? "[Bấm để NHẬN THƯỞNG ngay!]" : "Hãy tiếp tục săn quái..."),
                                dailyReady ? NamedTextColor.GREEN : NamedTextColor.GRAY)
                )));

        // Slot 22: Hidden Race Quest
        inv.setItem(22, makeIcon(rp.isHiddenQuestDone() ? Material.END_CRYSTAL : Material.COMPASS,
                Component.text("Hidden Race Quest " + (rp.isHiddenQuestDone() ? "[ĐÃ MỞ]" : "[BÍ ẨN]"), NamedTextColor.LIGHT_PURPLE),
                List.of(
                        Component.text("Chứng minh bản lĩnh bằng cách hạ gục 1 Boss lớn", NamedTextColor.WHITE),
                        Component.text("(Wither, Warden, Elder Guardian hoặc Ender Dragon).", NamedTextColor.GRAY),
                        Component.text("Thưởng: Danh hiệu bí mật Secret " + race.getTitleName(), NamedTextColor.GOLD)
                )));

        // Slot 24: Quay lại Trung tâm Chủng Tộc
        inv.setItem(24, makeIcon(Material.ARROW, Component.text("Quay Lại Trung Tâm Chủng Tộc", NamedTextColor.YELLOW), List.of()));

        player.openInventory(inv);
    }

    @EventHandler
    public void onClick(InventoryClickEvent event) {
        if (!(event.getWhoClicked() instanceof Player player)) return;
        InventoryHolder holder = event.getInventory().getHolder();
        if (holder instanceof SelectionHolder sel) {
            event.setCancelled(true);
            int slot = event.getRawSlot();
            RaceType[] races = RaceType.values();
            for (int i = 0; i < SELECTION_SLOTS.length && i < races.length; i++) {
                if (SELECTION_SLOTS[i] == slot) {
                    openConfirm(player, races[i], sel.rerollMode);
                    return;
                }
            }
            return;
        }
        if (holder instanceof ConfirmHolder conf) {
            event.setCancelled(true);
            int slot = event.getRawSlot();
            if (slot == 15) {
                openSelection(player, conf.rerollMode);
                return;
            }
            if (slot == 11) {
                player.closeInventory();
                if (!conf.rerollMode) {
                    raceManager.selectInitialRace(player, conf.chosen);
                } else {
                    handleRerollConfirm(player, conf.chosen);
                }
            }
            return;
        }
        if (holder instanceof HubHolder) {
            event.setCancelled(true);
            int slot = event.getRawSlot();
            switch (slot) {
                case 12 -> {
                    player.closeInventory();
                    raceManager.tryEvolve(player);
                }
                case 13 -> openQuests(player);
                case 14 -> {
                    player.closeInventory();
                    raceManager.summonRaceBoss(player, null, false);
                }
                case 15 -> {
                    raceManager.toggleRaceMode(player);
                    PlayerProfile prof = fruitManager.getCachedProfile(player.getUniqueId());
                    if (prof != null) openHub(player, prof);
                }
                case 16 -> {
                    PlayerProfile prof = fruitManager.getCachedProfile(player.getUniqueId());
                    if (prof == null) return;
                    long beliCost = plugin.getConfig().getLong("races.reroll-beli-cost", 25_000_000L);
                    boolean allowBeli = plugin.getConfig().getBoolean("races.allow-beli-reroll", true);
                    if (raceManager.hasRerollTicket(player) || (allowBeli && prof.getBounty() >= beliCost)) {
                        openSelection(player, true);
                    } else {
                        player.playSound(player.getLocation(), Sound.ENTITY_VILLAGER_NO, 0.9f, 1.0f);
                        player.sendMessage(plugin.prefix().append(Component.text(
                                "Cần 1 Vé Đổi Chủng Tộc (mua tại /shop) hoặc " + ProgressionManager.formatBounty(beliCost) + " để Race Reroll!",
                                NamedTextColor.RED)));
                    }
                }
                default -> {
                }
            }
            return;
        }
        if (holder instanceof QuestHolder) {
            event.setCancelled(true);
            int slot = event.getRawSlot();
            if (slot == 20) {
                if (raceManager.claimDailyQuest(player)) {
                    openQuests(player);
                }
            } else if (slot == 24) {
                openMain(player);
            }
        }
    }

    private void handleRerollConfirm(Player player, RaceType chosen) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return;
        if (chosen.getId().equalsIgnoreCase(profile.getRaceId())) {
            player.sendMessage(plugin.prefix().append(Component.text("Bạn đang thuộc chủng tộc này rồi!", NamedTextColor.YELLOW)));
            return;
        }
        if (raceManager.consumeOneRerollTicket(player)) {
            raceManager.changeRace(player, chosen, false);
            return;
        }
        long beliCost = plugin.getConfig().getLong("races.reroll-beli-cost", 25_000_000L);
        boolean allowBeli = plugin.getConfig().getBoolean("races.allow-beli-reroll", true);
        if (allowBeli && profile.getBounty() >= beliCost) {
            profile.setBounty(profile.getBounty() - beliCost);
            raceManager.changeRace(player, chosen, false);
            return;
        }
        player.sendMessage(plugin.prefix().append(Component.text("Không đủ Vé Đổi Chủng Tộc hoặc Beli để đổi chủng tộc!", NamedTextColor.RED)));
    }

    private ItemStack makeIcon(Material mat, Component name, List<Component> lore) {
        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(name.decoration(TextDecoration.ITALIC, false));
            List<Component> clean = new ArrayList<>();
            for (Component c : lore) clean.add(c.decoration(TextDecoration.ITALIC, false));
            meta.lore(clean);
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES, ItemFlag.HIDE_ENCHANTS);
            stack.setItemMeta(meta);
        }
        return stack;
    }

    private static final class SelectionHolder implements InventoryHolder {
        final boolean rerollMode;
        private Inventory inv;
        SelectionHolder(boolean rerollMode) { this.rerollMode = rerollMode; }
        void setInventory(Inventory inv) { this.inv = inv; }
        @Override public Inventory getInventory() { return inv; }
    }

    private static final class ConfirmHolder implements InventoryHolder {
        final RaceType chosen;
        final boolean rerollMode;
        private Inventory inv;
        ConfirmHolder(RaceType chosen, boolean rerollMode) { this.chosen = chosen; this.rerollMode = rerollMode; }
        void setInventory(Inventory inv) { this.inv = inv; }
        @Override public Inventory getInventory() { return inv; }
    }

    private static final class HubHolder implements InventoryHolder {
        private Inventory inv;
        void setInventory(Inventory inv) { this.inv = inv; }
        @Override public Inventory getInventory() { return inv; }
    }

    private static final class QuestHolder implements InventoryHolder {
        private Inventory inv;
        void setInventory(Inventory inv) { this.inv = inv; }
        @Override public Inventory getInventory() { return inv; }
    }
}
