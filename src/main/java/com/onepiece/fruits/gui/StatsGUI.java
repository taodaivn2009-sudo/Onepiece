package com.onepiece.fruits.gui;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextDecoration;
import org.bukkit.Bukkit;
import org.bukkit.Material;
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

public final class StatsGUI implements Listener {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final ProgressionManager progressionManager;

    public StatsGUI(OnePiecePlugin plugin, FruitManager fruitManager, ProgressionManager progressionManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.progressionManager = progressionManager;
    }

    public void open(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Đang tải hồ sơ của bạn...", NamedTextColor.YELLOW)));
            return;
        }

        StatsHolder holder = new StatsHolder();
        Inventory inv = Bukkit.createInventory(
                holder,
                27,
                Component.text("Thuộc Tính & Kỹ Năng (Điểm: " + profile.getStatPoints() + ")", NamedTextColor.GOLD)
        );
        holder.setInventory(inv);

        // Nền & Vách ngăn giữa Nhóm A (trái) và Nhóm B (phải)
        ItemStack bg = makeGlass(Material.GRAY_STAINED_GLASS_PANE, " ");
        ItemStack divider = makeGlass(Material.YELLOW_STAINED_GLASS_PANE, "§e◀ Thể Lực (Vĩnh Viễn) | Trái Ác Quỷ (Reset khi tẩy) ▶");
        for (int i = 0; i < 27; i++) {
            inv.setItem(i, bg);
        }
        inv.setItem(4, divider);
        inv.setItem(13, divider);
        inv.setItem(22, divider);

        // ============================================================
        // NHÓM A: THUỘC TÍNH THỂ LỰC & HAKI (GIỮ NGUYÊN KHI TẨY TRÁI)
        // ============================================================
        int maxStat = plugin.getConfig().getInt("progression.max-stat-level", 50);

        inv.setItem(1, makeIcon(Material.NETHER_STAR,
                Component.text("NHÓM A: THỂ LỰC (VĨNH VIỄN)", NamedTextColor.GREEN),
                List.of(
                        Component.text("Cấp Nhân Vật: Lv." + profile.getCharacterLevel(), NamedTextColor.GOLD),
                        Component.text(String.format("Kinh nghiệm: %.0f / %.0f XP",
                                profile.getCharacterXp(), profile.getXpForNextCharacterLevel()), NamedTextColor.YELLOW),
                        Component.text("Điểm Tiềm Năng: " + profile.getStatPoints(), NamedTextColor.AQUA),
                        Component.text("Tiền Truy Nã: " + ProgressionManager.formatBounty(profile.getBounty()), NamedTextColor.GOLD),
                        Component.text("✔ Giữ nguyên 100% khi tẩy Trái Ác Quỷ!", NamedTextColor.GREEN)
                )));

        inv.setItem(10, makeIcon(Material.APPLE,
                Component.text("Thể Chất (Vitality): " + profile.getVitality() + "/" + maxStat, NamedTextColor.RED),
                List.of(
                        Component.text("• Máu tối đa: " + (int) (20 + profile.getVitality() * 2) + " HP (+2 HP/điểm)", NamedTextColor.WHITE),
                        Component.text("• Tăng tốc độ hồi máu tự nhiên.", NamedTextColor.GRAY),
                        Component.text(profile.getStatPoints() > 0 ? "[Bấm để cộng +1 Điểm]" : "[Hết Điểm Tiềm Năng]",
                                profile.getStatPoints() > 0 ? NamedTextColor.GREEN : NamedTextColor.DARK_GRAY)
                )));

        inv.setItem(11, makeIcon(Material.SUGAR,
                Component.text("Thể Lực (Stamina): " + profile.getStaminaStat() + "/" + maxStat, NamedTextColor.YELLOW),
                List.of(
                        Component.text("• Stamina tối đa: " + (int) profile.getMaxStamina() + " (+15/điểm)", NamedTextColor.WHITE),
                        Component.text(String.format("• Hồi Stamina: +%.1f/s thưởng thêm", profile.getStaminaStat() * 0.8), NamedTextColor.GRAY),
                        Component.text(profile.getStatPoints() > 0 ? "[Bấm để cộng +1 Điểm]" : "[Hết Điểm Tiềm Năng]",
                                profile.getStatPoints() > 0 ? NamedTextColor.GREEN : NamedTextColor.DARK_GRAY)
                )));

        inv.setItem(12, makeIcon(Material.IRON_SWORD,
                Component.text("Cận Chiến (Melee): " + profile.getMeleeStat() + "/" + maxStat, NamedTextColor.GOLD),
                List.of(
                        Component.text(String.format("• Cộng thêm +%.1f sát thương đánh tay & vũ khí", profile.getMeleeStat() * 0.8), NamedTextColor.WHITE),
                        Component.text("• Tăng mạnh uy lực khi bật Haki Vũ Trang.", NamedTextColor.GRAY),
                        Component.text(profile.getStatPoints() > 0 ? "[Bấm để cộng +1 Điểm]" : "[Hết Điểm Tiềm Năng]",
                                profile.getStatPoints() > 0 ? NamedTextColor.GREEN : NamedTextColor.DARK_GRAY)
                )));

        // Trạng thái 3 Haki (Slots 19, 20, 21)
        double armDmgReq = plugin.getConfig().getDouble("haki-unlock.armament-melee-damage", 500.0);
        int armKillReq = plugin.getConfig().getInt("haki-unlock.armament-mob-kills", 30);
        double obsDmgReq = plugin.getConfig().getDouble("haki-unlock.observation-damage-taken", 300.0);

        inv.setItem(19, makeIcon(profile.isArmamentUnlocked() ? Material.NETHERITE_INGOT : Material.IRON_INGOT,
                Component.text("Haki Vũ Trang " + (profile.isArmamentUnlocked() ? "[ĐÃ MỞ]" : "[CHƯA MỞ]"),
                        profile.isArmamentUnlocked() ? NamedTextColor.DARK_RED : NamedTextColor.GRAY),
                profile.isArmamentUnlocked()
                        ? List.of(
                                Component.text("Cấp: Lv." + profile.getArmamentLevel() + " · Xuyên Logia", NamedTextColor.GREEN),
                                Component.text("Dùng Item Haki hoặc /haki armament", NamedTextColor.YELLOW))
                        : List.of(
                                Component.text("Mở khóa tự động khi đạt 1 trong 2:", NamedTextColor.WHITE),
                                Component.text(String.format("• Sát thương cận chiến: %.0f / %.0f", profile.getMeleeDamageDealt(), armDmgReq), NamedTextColor.YELLOW),
                                Component.text("• Quái đã hạ gục: " + profile.getMobsKilled() + " / " + armKillReq, NamedTextColor.YELLOW))));

        inv.setItem(20, makeIcon(profile.isObservationUnlocked() ? Material.ENDER_EYE : Material.ENDER_PEARL,
                Component.text("Haki Quan Sát " + (profile.isObservationUnlocked() ? "[ĐÃ MỞ]" : "[CHƯA MỞ]"),
                        profile.isObservationUnlocked() ? NamedTextColor.AQUA : NamedTextColor.GRAY),
                profile.isObservationUnlocked()
                        ? List.of(
                                Component.text("Cấp: Lv." + profile.getObservationLevel() + " · Né đòn + Radar", NamedTextColor.GREEN),
                                Component.text("Dùng Item Haki hoặc /haki observation", NamedTextColor.YELLOW))
                        : List.of(
                                Component.text("Mở khóa tự động khi sống sót qua:", NamedTextColor.WHITE),
                                Component.text(String.format("• Sát thương hứng chịu: %.0f / %.0f", profile.getDamageTaken(), obsDmgReq), NamedTextColor.YELLOW))));

        inv.setItem(21, makeIcon(profile.isConquerorUnlocked() ? Material.NETHER_STAR : Material.PAPER,
                Component.text("Haki Bá Vương " + (profile.isConquerorUnlocked() ? "[ĐÃ MỞ]" : "[ENDGAME]"),
                        profile.isConquerorUnlocked() ? NamedTextColor.GOLD : NamedTextColor.GRAY),
                profile.isConquerorUnlocked()
                        ? List.of(
                                Component.text("Cấp: Lv." + profile.getConquerorLevel() + " · Bùng phát áp đảo", NamedTextColor.GREEN),
                                Component.text("Dùng Item Haki hoặc /haki conqueror", NamedTextColor.YELLOW))
                        : List.of(
                                Component.text("Không thể mở bằng farm quái thường!", NamedTextColor.RED),
                                Component.text("Tìm Cuộn Haki Bá Vương từ Boss (Wither,", NamedTextColor.GOLD),
                                Component.text("Warden, Elder Guardian) & Rương Sự Kiện.", NamedTextColor.GOLD))));

        // ============================================================
        // NHÓM B: TRÁI ÁC QUỶ & THÔNG THẠO (XÓA SẠCH KHI TẨY TRÁI)
        // ============================================================
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        if (fruit == null) {
            inv.setItem(6, makeIcon(Material.BARRIER,
                    Component.text("NHÓM B: CHƯA CÓ TRÁI ÁC QUỶ", NamedTextColor.AQUA),
                    List.of(
                            Component.text("Bạn đang ở trạng thái người thường (bơi tự do).", NamedTextColor.WHITE),
                            Component.text("Hãy săn Trái Ác Quỷ từ End City, Bastion,", NamedTextColor.YELLOW),
                            Component.text("Ancient City, Trial Chambers, Boss hoặc Supply Drop!", NamedTextColor.YELLOW)
                    )));
        } else {
            int dmgPct = (int) Math.round((profile.getMasteryDamageMultiplier() - 1.0) * 100.0);
            int cdPct = (int) Math.round((1.0 - profile.getMasteryCooldownMultiplier()) * 100.0);
            inv.setItem(6, makeIcon(fruit.getIconMaterial(),
                    Component.text("NHÓM B: " + fruit.getJapaneseName(), fruit.getType().getColor()),
                    List.of(
                            Component.text(fruit.getVietnameseName() + " [" + fruit.getRarity().getDisplayName() + "]", fruit.getRarity().getColor()),
                            Component.text("Thông Thạo: Lv." + profile.getFruitMastery()
                                    + String.format(" (%.0f/%.0f XP)", profile.getFruitMasteryXp(), profile.getXpForNextMasteryLevel()), NamedTextColor.GOLD),
                            Component.text("Hiệu quả: +" + dmgPct + "% Sát thương | -" + cdPct + "% Hồi chiêu", NamedTextColor.GREEN),
                            Component.text("Cách tăng: Kết liễu quái bằng chiêu Trái (-90% từ Spawner)", NamedTextColor.GRAY),
                            Component.text("⚠ Bị xóa sạch khi tẩy trái bằng Tinh Chất Đá Biển!", NamedTextColor.RED)
                    )));

            int[] skillSlots = {14, 15, 16, 23, 24};
            List<Skill> skills = fruit.getSkills();
            for (int i = 0; i < skills.size() && i < skillSlots.length; i++) {
                Skill sk = skills.get(i);
                int req = PlayerProfile.getRequiredMasteryForSkill(i);
                boolean unlocked = profile.isSkillUnlocked(i);
                String tierLabel = PlayerProfile.getSkillTierLabel(i);
                String specialDesc = PlayerProfile.getSpecialAbilitySummary(fruit.getType(), i);
                double adjCd = DevilFruit.getTierAdjustedBaseCooldown(sk, i);
                double effCd = Math.max(0.8, adjCd * profile.getMasteryCooldownMultiplier());
                double adjSta = DevilFruit.getTierAdjustedStamina(sk, i);
                List<Component> lore = new ArrayList<>();
                lore.add(Component.text("Phân bậc: " + tierLabel, i >= 2 ? NamedTextColor.GOLD : NamedTextColor.AQUA));
                lore.add(Component.text(sk.getDescription(), NamedTextColor.WHITE));
                if (specialDesc != null) {
                    lore.add(Component.text(specialDesc, NamedTextColor.LIGHT_PURPLE));
                }
                lore.add(Component.text(String.format("Hồi chiêu: %.1fs (gốc %.1fs) | Stamina: %.0f", effCd, adjCd, adjSta), NamedTextColor.YELLOW));
                if (unlocked) {
                    lore.add(Component.text(req == 0 ? "✔ MỞ SẴN MẶC ĐỊNH (Lv.0)" : "✔ ĐÃ MỞ KHÓA (Thông Thạo Lv." + req + ")", NamedTextColor.GREEN));
                } else {
                    lore.add(Component.text("✖ CHƯA MỞ KHÓA — Cần Thông Thạo Lv." + req, NamedTextColor.RED));
                    lore.add(Component.text("Hiện tại: Lv." + profile.getFruitMastery() + "/" + req, NamedTextColor.GRAY));
                }
                inv.setItem(skillSlots[i], makeIcon(
                        unlocked ? sk.getIconMaterial() : Material.BARRIER,
                        Component.text("Chiêu " + (i + 1) + ": " + sk.getDisplayName(),
                                unlocked ? fruit.getType().getColor() : NamedTextColor.RED),
                        lore
                ));
            }
        }

        player.openInventory(inv);
    }

    @EventHandler
    public void onClick(InventoryClickEvent event) {
        if (!(event.getInventory().getHolder() instanceof StatsHolder)) {
            return;
        }
        event.setCancelled(true);
        if (!(event.getWhoClicked() instanceof Player player)) {
            return;
        }
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return;

        int slot = event.getRawSlot();
        boolean changed = switch (slot) {
            case 10 -> progressionManager.upgradeStat(player, profile, "vitality");
            case 11 -> progressionManager.upgradeStat(player, profile, "stamina");
            case 12 -> progressionManager.upgradeStat(player, profile, "melee");
            default -> false;
        };
        if (changed) {
            open(player);
        }
    }

    private ItemStack makeGlass(Material mat, String title) {
        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(title).decoration(TextDecoration.ITALIC, false));
            stack.setItemMeta(meta);
        }
        return stack;
    }

    private ItemStack makeIcon(Material mat, Component name, List<Component> lore) {
        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(name.decoration(TextDecoration.ITALIC, false));
            List<Component> clean = new ArrayList<>();
            for (Component c : lore) {
                clean.add(c.decoration(TextDecoration.ITALIC, false));
            }
            meta.lore(clean);
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES, ItemFlag.HIDE_ENCHANTS);
            stack.setItemMeta(meta);
        }
        return stack;
    }

    private static final class StatsHolder implements InventoryHolder {
        private Inventory inventory;

        void setInventory(Inventory inventory) {
            this.inventory = inventory;
        }

        @Override
        public Inventory getInventory() {
            return inventory;
        }
    }
}
