package com.onepiece.fruits.listener;

import com.onepiece.fruits.manager.ItemFactory;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.inventory.InventoryAction;
import org.bukkit.event.inventory.InventoryClickEvent;
import org.bukkit.event.inventory.InventoryDragEvent;
import org.bukkit.event.inventory.InventoryType;
import org.bukkit.event.player.PlayerDropItemEvent;
import org.bukkit.event.player.PlayerInteractEntityEvent;
import org.bukkit.event.player.PlayerSwapHandItemsEvent;
import org.bukkit.inventory.Inventory;
import org.bukkit.inventory.ItemStack;

public final class ItemProtectionListener implements Listener {

    private final ItemFactory itemFactory;

    public ItemProtectionListener(ItemFactory itemFactory) {
        this.itemFactory = itemFactory;
    }

    @EventHandler(priority = EventPriority.HIGHEST, ignoreCancelled = true)
    public void onDrop(PlayerDropItemEvent event) {
        if (itemFactory.isPluginProtectedItem(event.getItemDrop().getItemStack())) {
            event.setCancelled(true);
        }
    }

    @EventHandler(priority = EventPriority.HIGHEST, ignoreCancelled = true)
    public void onSwapHand(PlayerSwapHandItemsEvent event) {
        if (itemFactory.isPluginProtectedItem(event.getMainHandItem())
                || itemFactory.isPluginProtectedItem(event.getOffHandItem())) {
            event.setCancelled(true);
        }
    }

    @EventHandler(priority = EventPriority.HIGHEST, ignoreCancelled = true)
    public void onInteractEntity(PlayerInteractEntityEvent event) {
        ItemStack main = event.getPlayer().getInventory().getItemInMainHand();
        ItemStack off = event.getPlayer().getInventory().getItemInOffHand();
        if (itemFactory.isPluginProtectedItem(main) || itemFactory.isPluginProtectedItem(off)) {
            // Chặn gắn Item Chiêu vào ItemFrame, ArmorStand, Allay...
            switch (event.getRightClicked().getType()) {
                case ITEM_FRAME, GLOW_ITEM_FRAME, ARMOR_STAND, ALLAY -> event.setCancelled(true);
                default -> {
                }
            }
        }
    }

    @EventHandler(priority = EventPriority.HIGHEST, ignoreCancelled = true)
    public void onInventoryClick(InventoryClickEvent event) {
        Inventory top = event.getView().getTopInventory();
        boolean containerOpen = top.getType() != InventoryType.CRAFTING && top.getType() != InventoryType.PLAYER;

        ItemStack current = event.getCurrentItem();
        ItemStack cursor = event.getCursor();

        // Chặn phím số 1-9 hoán đổi Item Chiêu vào rương
        if (event.getHotbarButton() >= 0 && containerOpen) {
            ItemStack hotbarItem = event.getWhoClicked().getInventory().getItem(event.getHotbarButton());
            if (itemFactory.isPluginProtectedItem(hotbarItem)) {
                event.setCancelled(true);
                return;
            }
        }

        // Chặn shift-click đẩy Item Chiêu vào rương/hopper/bundle
        if (event.isShiftClick() && containerOpen && itemFactory.isPluginProtectedItem(current)) {
            event.setCancelled(true);
            return;
        }

        // Chặn đặt trực tiếp con trỏ chứa Item Chiêu vào khoang trên (rương/lò/khung chế tạo)
        if (event.getClickedInventory() != null && event.getClickedInventory().equals(top)) {
            if (itemFactory.isPluginProtectedItem(cursor) || itemFactory.isPluginProtectedItem(current)) {
                if (containerOpen || top.getType() == InventoryType.CRAFTING) {
                    event.setCancelled(true);
                    return;
                }
            }
        }

        // Chặn vứt từ màn hình inventory bằng phím Q
        if ((event.getAction() == InventoryAction.DROP_ALL_SLOT || event.getAction() == InventoryAction.DROP_ONE_SLOT)
                && itemFactory.isPluginProtectedItem(current)) {
            event.setCancelled(true);
        }
    }

    @EventHandler(priority = EventPriority.HIGHEST, ignoreCancelled = true)
    public void onInventoryDrag(InventoryDragEvent event) {
        if (!itemFactory.isPluginProtectedItem(event.getOldCursor())) {
            return;
        }
        int topSize = event.getView().getTopInventory().getSize();
        for (int rawSlot : event.getRawSlots()) {
            if (rawSlot < topSize) {
                event.setCancelled(true);
                return;
            }
        }
    }
}
