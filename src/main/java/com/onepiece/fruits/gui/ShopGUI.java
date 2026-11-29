package com.onepiece.fruits.gui;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.manager.ItemFactory;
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
import org.bukkit.inventory.meta.ItemMeta;

import java.util.List;
import java.util.Map;

public final class ShopGUI implements Listener {

    private final OnePiecePlugin plugin;
    private final ItemFactory itemFactory;

    public ShopGUI(OnePiecePlugin plugin, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.itemFactory = itemFactory;
    }

    public void open(Player player) {
        int diamondCost = Math.max(1, plugin.getConfig().getInt("shop.seaprism-essence-diamond-cost", 16));
        ShopHolder holder = new ShopHolder();
        Inventory inv = Bukkit.createInventory(holder, 27, Component.text("Cửa Hàng Hải Tặc (/shop)", NamedTextColor.GOLD));
        holder.setInventory(inv);

        ItemStack bg = new ItemStack(Material.CYAN_STAINED_GLASS_PANE);
        ItemMeta bgMeta = bg.getItemMeta();
        if (bgMeta != null) {
            bgMeta.displayName(Component.text(" ").decoration(TextDecoration.ITALIC, false));
            bg.setItemMeta(bgMeta);
        }
        for (int i = 0; i < 27; i++) {
            inv.setItem(i, bg);
        }

        ItemStack essenceIcon = itemFactory.createSeaPrismEssenceItem();
        ItemMeta meta = essenceIcon.getItemMeta();
        if (meta != null) {
            meta.lore(List.of(
                    Component.text("Dùng để mở GUI xác nhận 2 bước tẩy Trái Ác Quỷ.", NamedTextColor.WHITE).decoration(TextDecoration.ITALIC, false),
                    Component.text("Giữ nguyên Cấp, Thể Chất, Thể Lực, Cận Chiến, Bounty & Haki!", NamedTextColor.GREEN).decoration(TextDecoration.ITALIC, false),
                    Component.text("Giá mua: " + diamondCost + " Kim Cương (Diamond)", NamedTextColor.AQUA).decoration(TextDecoration.ITALIC, false),
                    Component.text("[Bấm để mua ngay]", NamedTextColor.GOLD).decoration(TextDecoration.ITALIC, false)
            ));
            essenceIcon.setItemMeta(meta);
        }
        inv.setItem(13, essenceIcon);
        player.openInventory(inv);
    }

    @EventHandler
    public void onClick(InventoryClickEvent event) {
        if (!(event.getInventory().getHolder() instanceof ShopHolder)) {
            return;
        }
        event.setCancelled(true);
        if (!(event.getWhoClicked() instanceof Player player)) {
            return;
        }
        if (event.getRawSlot() != 13) return;

        int cost = Math.max(1, plugin.getConfig().getInt("shop.seaprism-essence-diamond-cost", 16));
        ItemStack payment = new ItemStack(Material.DIAMOND, cost);
        if (!player.getInventory().containsAtLeast(new ItemStack(Material.DIAMOND), cost)) {
            player.playSound(player.getLocation(), Sound.ENTITY_VILLAGER_NO, 0.9f, 1.0f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Không đủ Kim Cương! Cần " + cost + " Kim Cương để mua Tinh Chất Đá Biển.", NamedTextColor.RED)
            ));
            return;
        }

        player.getInventory().removeItem(payment);
        Map<Integer, ItemStack> left = player.getInventory().addItem(itemFactory.createSeaPrismEssenceItem());
        for (ItemStack drop : left.values()) {
            player.getWorld().dropItemNaturally(player.getLocation(), drop);
        }
        player.playSound(player.getLocation(), Sound.ENTITY_PLAYER_LEVELUP, 0.85f, 1.3f);
        player.sendMessage(plugin.prefix().append(
                Component.text("Mua thành công 1 Tinh Chất Đá Biển (-" + cost + " Kim Cương)!", NamedTextColor.AQUA)
        ));
    }

    private static final class ShopHolder implements InventoryHolder {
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
