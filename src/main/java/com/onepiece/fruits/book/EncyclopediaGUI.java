package com.onepiece.fruits.book;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.model.FruitType;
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
import org.bukkit.inventory.meta.BookMeta;
import org.bukkit.inventory.meta.ItemMeta;

import java.util.ArrayList;
import java.util.List;

public final class EncyclopediaGUI implements Listener {

    private static final int PAGE_SIZE = 36;
    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;

    public EncyclopediaGUI(OnePiecePlugin plugin, FruitManager fruitManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
    }

    public void openCatalog(Player player, FruitType filterType, boolean onlyPlayable, int page) {
        List<EncyclopediaEntry> entries;
        String titleSuffix;
        if (onlyPlayable) {
            entries = EncyclopediaCatalog.onlyPlayable();
            titleSuffix = "32 Trái Chơi Được";
        } else if (filterType != null) {
            entries = EncyclopediaCatalog.byType(filterType);
            titleSuffix = filterType.getDisplayName();
        } else {
            entries = EncyclopediaCatalog.ALL_ENTRIES;
            titleSuffix = "Tất Cả (126)";
        }

        int totalPages = Math.max(1, (int) Math.ceil(entries.size() / (double) PAGE_SIZE));
        int safePage = Math.max(0, Math.min(page, totalPages - 1));

        CatalogHolder holder = new CatalogHolder(filterType, onlyPlayable, safePage, totalPages, entries);
        Inventory inv = Bukkit.createInventory(
                holder,
                54,
                Component.text("Bách Khoa Trái Ác Quỷ • " + titleSuffix + " (" + (safePage + 1) + "/" + totalPages + ")", NamedTextColor.GOLD)
        );
        holder.setInventory(inv);

        // Hàng 0 (slots 0..8): Thanh lọc danh mục
        inv.setItem(0, makeTab(Material.NETHER_STAR, "32 Trái Chơi Được", onlyPlayable));
        inv.setItem(1, makeTab(Material.BOOK, "Tất Cả (126 Trái)", !onlyPlayable && filterType == null));
        inv.setItem(2, makeTab(Material.BLAZE_POWDER, "Hệ Logia (13)", !onlyPlayable && filterType == FruitType.LOGIA));
        inv.setItem(3, makeTab(Material.LEATHER, "Zoan Thường (19)", !onlyPlayable && filterType == FruitType.ZOAN_NORMAL));
        inv.setItem(4, makeTab(Material.BONE_BLOCK, "Zoan Cổ Đại (9)", !onlyPlayable && filterType == FruitType.ZOAN_ANCIENT));
        inv.setItem(5, makeTab(Material.GOLD_BLOCK, "Zoan Thần Thoại (9)", !onlyPlayable && filterType == FruitType.ZOAN_MYTHICAL));
        inv.setItem(6, makeTab(Material.HEART_OF_THE_SEA, "Hệ Paramecia (70)", !onlyPlayable && filterType == FruitType.PARAMECIA));
        inv.setItem(7, makeTab(Material.APPLE, "Nhân Tạo & SMILE", !onlyPlayable && filterType == FruitType.ARTIFICIAL));
        inv.setItem(8, makeTab(Material.MUSIC_DISC_13, "Ngoại Truyện (Movie)", !onlyPlayable && filterType == FruitType.MOVIE));

        // Hàng 1..4 (slots 9..44): Danh sách Trái Ác Quỷ
        int start = safePage * PAGE_SIZE;
        for (int i = 0; i < PAGE_SIZE; i++) {
            int idx = start + i;
            if (idx >= entries.size()) break;
            EncyclopediaEntry entry = entries.get(idx);
            inv.setItem(9 + i, createEntryIcon(entry));
        }

        // Hàng 5 (slots 45..53): Điều hướng trang
        if (safePage > 0) {
            inv.setItem(45, makeNavButton(Material.ARROW, "Trang Trước"));
        }
        inv.setItem(49, makeNavButton(Material.WRITTEN_BOOK, "Đọc Bản Tóm Tắt Sách"));
        if (safePage < totalPages - 1) {
            inv.setItem(53, makeNavButton(Material.ARROW, "Trang Sau"));
        }

        player.openInventory(inv);
        player.playSound(player.getLocation(), Sound.ITEM_BOOK_PAGE_TURN, 0.9f, 1.0f);
    }

    private ItemStack createEntryIcon(EncyclopediaEntry entry) {
        Material mat;
        if (entry.isPlayableOnServer()) {
            DevilFruit fruit = fruitManager.getFruit(entry.playableFruitId());
            mat = fruit != null ? fruit.getIconMaterial() : Material.ENCHANTED_GOLDEN_APPLE;
        } else {
            mat = switch (entry.type()) {
                case LOGIA -> Material.FIRE_CHARGE;
                case ZOAN_NORMAL -> Material.RABBIT_HIDE;
                case ZOAN_ANCIENT -> Material.BONE;
                case ZOAN_MYTHICAL -> Material.GOLD_NUGGET;
                case PARAMECIA -> Material.PAPER;
                case ARTIFICIAL -> Material.POISONOUS_POTATO;
                case MOVIE -> Material.AMETHYST_SHARD;
            };
        }

        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(entry.japaneseName(), entry.type().getColor())
                    .decoration(TextDecoration.ITALIC, false));
            List<Component> lore = new ArrayList<>();
            lore.add(Component.text(entry.vietnameseName() + " • " + entry.type().getDisplayName(), NamedTextColor.GRAY)
                    .decoration(TextDecoration.ITALIC, false));
            lore.add(Component.text("Người sở hữu: " + entry.owner(), NamedTextColor.YELLOW)
                    .decoration(TextDecoration.ITALIC, false));
            if (entry.isPlayableOnServer()) {
                lore.add(Component.text("[ĐANG KÍCH HOẠT TRÊN SERVER] ID: " + entry.playableFruitId(), NamedTextColor.GREEN)
                        .decoration(TextDecoration.ITALIC, false));
            } else {
                lore.add(Component.text("[Hồ sơ Bách Khoa tham khảo]", NamedTextColor.DARK_GRAY)
                        .decoration(TextDecoration.ITALIC, false));
            }
            lore.add(Component.text("Bấm để mở trang Sách đọc chi tiết.", NamedTextColor.AQUA)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(lore);
            stack.setItemMeta(meta);
        }
        return stack;
    }

    private ItemStack makeTab(Material mat, String name, boolean active) {
        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text((active ? "[Đang xem] " : "") + name,
                    active ? NamedTextColor.GOLD : NamedTextColor.WHITE).decoration(TextDecoration.ITALIC, false));
            stack.setItemMeta(meta);
        }
        return stack;
    }

    private ItemStack makeNavButton(Material mat, String name) {
        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(name, NamedTextColor.YELLOW).decoration(TextDecoration.ITALIC, false));
            stack.setItemMeta(meta);
        }
        return stack;
    }

    public void openDetailBook(Player player, EncyclopediaEntry entry) {
        ItemStack book = new ItemStack(Material.WRITTEN_BOOK);
        BookMeta meta = (BookMeta) book.getItemMeta();
        if (meta != null) {
            meta = meta.title(Component.text(entry.japaneseName()));
            meta = meta.author(Component.text("Bách Khoa One Piece"));

            StringBuilder page1 = new StringBuilder();
            page1.append(entry.japaneseName()).append("\n")
                    .append("(").append(entry.vietnameseName()).append(")\n\n")
                    .append("Hệ: ").append(entry.type().getDisplayName()).append("\n")
                    .append("Chủ nhân: ").append(entry.owner()).append("\n\n")
                    .append("Mô tả: ").append(entry.description());
            meta.addPages(Component.text(page1.toString()));

            if (entry.isPlayableOnServer()) {
                DevilFruit fruit = fruitManager.getFruit(entry.playableFruitId());
                if (fruit != null) {
                    StringBuilder page2 = new StringBuilder();
                    page2.append("TRẠNG THÁI SERVER\n")
                            .append("ID: ").append(fruit.getId()).append("\n\n")
                            .append("Nội tại:\n").append(fruit.getPassiveSummary()).append("\n\n")
                            .append("CHIÊU THỨC:\n");
                    for (Skill sk : fruit.getSkills()) {
                        page2.append("- ").append(sk.getDisplayName())
                                .append(" (CD ").append((int) sk.getCooldownSeconds()).append("s, ST ")
                                .append((int) sk.getStaminaCost()).append(")\n");
                    }
                    meta.addPages(Component.text(page2.toString()));
                }
            }
            book.setItemMeta(meta);
        }
        player.closeInventory();
        player.openBook(book);
    }

    private void openSummaryBook(Player player) {
        ItemStack book = new ItemStack(Material.WRITTEN_BOOK);
        BookMeta meta = (BookMeta) book.getItemMeta();
        if (meta != null) {
            meta = meta.title(Component.text("Cẩm Nang Đại Hải Trình"));
            meta = meta.author(Component.text("Grand Line Forge"));
            meta.addPages(
                    Component.text("BÁCH KHOA TRÁI ÁC QUỶ\n\nTổng hợp 126 Trái Ác Quỷ One Piece theo 3 hệ: Logia, Zoan (Thường, Cổ Đại, Thần Thoại) và Paramecia.\n\nHiện có 32 trái chơi được trực tiếp trên máy chủ."),
                    Component.text("QUY TẮC CHIẾN ĐẤU\n\n1. Chạm nước sâu > 1 block bị chậm, yếu, khóa chiêu và chìm nhẹ.\n2. Hệ Logia miễn sát thương vật lý nếu kẻ địch không bật Haki Vũ Trang.\n3. Dùng /haki hoặc Item Haki để bật Vũ Trang, Quan Sát và Bá Vương.")
            );
            book.setItemMeta(meta);
        }
        player.closeInventory();
        player.openBook(book);
    }

    @EventHandler
    public void onCatalogClick(InventoryClickEvent event) {
        if (!(event.getInventory().getHolder() instanceof CatalogHolder holder)) {
            return;
        }
        event.setCancelled(true);
        if (!(event.getWhoClicked() instanceof Player player)) {
            return;
        }
        int slot = event.getRawSlot();
        if (slot < 0 || slot >= 54) return;

        switch (slot) {
            case 0 -> openCatalog(player, null, true, 0);
            case 1 -> openCatalog(player, null, false, 0);
            case 2 -> openCatalog(player, FruitType.LOGIA, false, 0);
            case 3 -> openCatalog(player, FruitType.ZOAN_NORMAL, false, 0);
            case 4 -> openCatalog(player, FruitType.ZOAN_ANCIENT, false, 0);
            case 5 -> openCatalog(player, FruitType.ZOAN_MYTHICAL, false, 0);
            case 6 -> openCatalog(player, FruitType.PARAMECIA, false, 0);
            case 7 -> openCatalog(player, FruitType.ARTIFICIAL, false, 0);
            case 8 -> openCatalog(player, FruitType.MOVIE, false, 0);
            case 45 -> {
                if (holder.page > 0) {
                    openCatalog(player, holder.filterType, holder.onlyPlayable, holder.page - 1);
                }
            }
            case 49 -> openSummaryBook(player);
            case 53 -> {
                if (holder.page < holder.totalPages - 1) {
                    openCatalog(player, holder.filterType, holder.onlyPlayable, holder.page + 1);
                }
            }
            default -> {
                if (slot >= 9 && slot < 45) {
                    int idx = holder.page * PAGE_SIZE + (slot - 9);
                    if (idx >= 0 && idx < holder.entries.size()) {
                        openDetailBook(player, holder.entries.get(idx));
                    }
                }
            }
        }
    }

    private static final class CatalogHolder implements InventoryHolder {
        final FruitType filterType;
        final boolean onlyPlayable;
        final int page;
        final int totalPages;
        final List<EncyclopediaEntry> entries;
        private Inventory inventory;

        CatalogHolder(FruitType filterType, boolean onlyPlayable, int page, int totalPages, List<EncyclopediaEntry> entries) {
            this.filterType = filterType;
            this.onlyPlayable = onlyPlayable;
            this.page = page;
            this.totalPages = totalPages;
            this.entries = entries;
        }

        void setInventory(Inventory inventory) {
            this.inventory = inventory;
        }

        @Override
        public Inventory getInventory() {
            return inventory;
        }
    }
}
