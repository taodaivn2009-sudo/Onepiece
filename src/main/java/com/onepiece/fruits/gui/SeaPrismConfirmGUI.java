package com.onepiece.fruits.gui;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.model.PlayerProfile;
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
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.PlayerInventory;
import org.bukkit.inventory.meta.ItemMeta;

import java.util.List;

public final class SeaPrismConfirmGUI implements Listener {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final ItemFactory itemFactory;

    public SeaPrismConfirmGUI(OnePiecePlugin plugin, FruitManager fruitManager, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.itemFactory = itemFactory;
    }

    public void open(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return;

        DevilFruit current = fruitManager.getFruit(profile.getFruitId());
        if (current == null) {
            player.playSound(player.getLocation(), Sound.ENTITY_VILLAGER_NO, 0.9f, 1.0f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Bạn hiện không có Trái Ác Quỷ nào để tẩy! Tinh Chất Đá Biển không bị tiêu hao.", NamedTextColor.GRAY)
            ));
            return;
        }

        ConfirmHolder holder = new ConfirmHolder();
        Inventory inv = Bukkit.createInventory(
                holder,
                27,
                Component.text("Xác Nhận Tẩy Trái Ác Quỷ (Đá Biển)", NamedTextColor.DARK_AQUA)
        );
        holder.setInventory(inv);

        ItemStack bg = makeItem(Material.BLACK_STAINED_GLASS_PANE, Component.text(" "), List.of());
        for (int i = 0; i < 27; i++) {
            inv.setItem(i, bg);
        }

        inv.setItem(13, makeItem(Material.PRISMARINE_CRYSTALS,
                Component.text("TẨY TRÁI: " + current.getJapaneseName(), NamedTextColor.AQUA),
                List.of(
                        Component.text("✖ XÓA VĨNH VIỄN: Trái " + current.getJapaneseName(), NamedTextColor.RED),
                        Component.text("✖ XÓA VĨNH VIỄN: Thông Thạo Lv." + profile.getFruitMastery(), NamedTextColor.RED),
                        Component.text("✔ GIỮ NGUYÊN: Cấp Nhân Vật Lv." + profile.getCharacterLevel() + " & Điểm Tiềm Năng", NamedTextColor.GREEN),
                        Component.text("✔ GIỮ NGUYÊN: Thể Chất, Thể Lực, Cận Chiến", NamedTextColor.GREEN),
                        Component.text("✔ GIỮ NGUYÊN: Tiền Truy Nã & toàn bộ Haki!", NamedTextColor.GREEN)
                )));

        inv.setItem(11, makeItem(Material.LIME_WOOL,
                Component.text("[ĐỒNG Ý XÓA TRÁI ÁC QUỶ]", NamedTextColor.GREEN),
                List.of(
                        Component.text("Tiêu thụ 1 Tinh Chất Đá Biển.", NamedTextColor.YELLOW),
                        Component.text("Bấm để xác nhận xóa trái hiện tại.", NamedTextColor.WHITE)
                )));

        inv.setItem(15, makeItem(Material.RED_WOOL,
                Component.text("[HỦY BỎ]", NamedTextColor.RED),
                List.of(
                        Component.text("Đóng bảng và giữ nguyên Trái Ác Quỷ.", NamedTextColor.GRAY)
                )));

        player.openInventory(inv);
        player.playSound(player.getLocation(), Sound.BLOCK_NOTE_BLOCK_PLING, 0.8f, 1.1f);
    }

    @EventHandler
    public void onClick(InventoryClickEvent event) {
        if (!(event.getInventory().getHolder() instanceof ConfirmHolder)) {
            return;
        }
        event.setCancelled(true);
        if (!(event.getWhoClicked() instanceof Player player)) {
            return;
        }
        int slot = event.getRawSlot();
        if (slot == 15) {
            player.closeInventory();
            player.sendActionBar(Component.text("Đã hủy tẩy Trái Ác Quỷ.", NamedTextColor.GRAY));
            return;
        }
        if (slot == 11) {
            player.closeInventory();
            if (!consumeOneSeaPrismEssence(player)) {
                player.sendMessage(plugin.prefix().append(
                        Component.text("Không tìm thấy Tinh Chất Đá Biển trong túi đồ của bạn!", NamedTextColor.RED)
                ));
                return;
            }
            fruitManager.clearFruit(player, true);
        }
    }

    private boolean consumeOneSeaPrismEssence(Player player) {
        PlayerInventory inv = player.getInventory();
        for (int i = 0; i < inv.getSize(); i++) {
            ItemStack item = inv.getItem(i);
            if ("SEAPRISM_ESSENCE".equals(itemFactory.getLootRole(item))) {
                if (item.getAmount() > 1) {
                    item.setAmount(item.getAmount() - 1);
                } else {
                    inv.setItem(i, null);
                }
                return true;
            }
        }
        return false;
    }

    private ItemStack makeItem(Material mat, Component name, List<Component> lore) {
        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(name.decoration(TextDecoration.ITALIC, false));
            meta.lore(lore.stream().map(c -> c.decoration(TextDecoration.ITALIC, false)).toList());
            stack.setItemMeta(meta);
        }
        return stack;
    }

    private static final class ConfirmHolder implements InventoryHolder {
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
