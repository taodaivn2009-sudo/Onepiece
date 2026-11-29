package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.model.HakiType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextDecoration;
import org.bukkit.Material;
import org.bukkit.NamespacedKey;
import org.bukkit.inventory.ItemFlag;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.meta.ItemMeta;
import org.bukkit.persistence.PersistentDataContainer;
import org.bukkit.persistence.PersistentDataType;

import java.util.List;

public final class ItemFactory {

    private final OnePiecePlugin plugin;
    private final NamespacedKey keyFruitId;
    private final NamespacedKey keySkillId;
    private final NamespacedKey keyHakiType;
    private final NamespacedKey keyItemRole;

    public ItemFactory(OnePiecePlugin plugin) {
        this.plugin = plugin;
        this.keyFruitId = new NamespacedKey(plugin, "fruit_id");
        this.keySkillId = new NamespacedKey(plugin, "skill_id");
        this.keyHakiType = new NamespacedKey(plugin, "haki_type");
        this.keyItemRole = new NamespacedKey(plugin, "item_role");
    }

    @SuppressWarnings("deprecation")
    private void applyResourcePackModel(ItemMeta meta, int customModelData, String modelPath) {
        if (customModelData > 0) {
            meta.setCustomModelData(customModelData);
        }
        if (plugin.getConfig().getBoolean("general.use-item-model-component", false) && modelPath != null) {
            meta.setItemModel(new NamespacedKey("onepiece", modelPath));
        }
    }

    public ItemStack createSkillItem(DevilFruit fruit, Skill skill) {
        ItemStack item = new ItemStack(skill.getIconMaterial());
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(skill.getDisplayName(), fruit.getType().getColor())
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ")", NamedTextColor.GRAY)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text(skill.getDescription(), NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Hồi chiêu: " + skill.getCooldownSeconds() + "s | Stamina: " + (int) skill.getStaminaCost(), NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để tung chiêu]", NamedTextColor.DARK_GRAY)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES, ItemFlag.HIDE_ENCHANTS);

            int cmd = plugin.getConfig().getInt("custom-model-data.skills." + skill.getId(), 0);
            applyResourcePackModel(meta, cmd, "skill_" + skill.getId());

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyItemRole, PersistentDataType.STRING, "SKILL");
            pdc.set(keyFruitId, PersistentDataType.STRING, fruit.getId());
            pdc.set(keySkillId, PersistentDataType.STRING, skill.getId());
            item.setItemMeta(meta);
        }
        return item;
    }

    public ItemStack createHakiItem(HakiType type) {
        Material mat = switch (type) {
            case ARMAMENT -> Material.NETHERITE_INGOT;
            case OBSERVATION -> Material.ENDER_EYE;
            case CONQUEROR -> Material.NETHER_STAR;
        };
        String desc = switch (type) {
            case ARMAMENT -> "Bật/tắt Haki Vũ Trang: Đánh xuyên Logia, tăng sát thương & giảm sát thương nhận vào.";
            case OBSERVATION -> "Bật/tắt Haki Quan Sát: Né đòn tự động & radar đo khoảng cách kẻ địch gần nhất.";
            case CONQUEROR -> "Kích hoạt Haki Bá Vương diện rộng gây choáng, chậm & đẩy lùi mục tiêu.";
        };
        ItemStack item = new ItemStack(mat);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(type.getDisplayName(), type.getColor())
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text(desc, NamedTextColor.WHITE).decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để kích hoạt]", NamedTextColor.DARK_GRAY)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES);

            int cmd = plugin.getConfig().getInt("custom-model-data.haki." + type.getId(), 0);
            applyResourcePackModel(meta, cmd, "haki_" + type.getId());

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyItemRole, PersistentDataType.STRING, "HAKI");
            pdc.set(keyHakiType, PersistentDataType.STRING, type.getId());
            item.setItemMeta(meta);
        }
        return item;
    }

    public ItemStack createEncyclopediaBookItem() {
        ItemStack item = new ItemStack(Material.BOOK);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Bách Khoa Trái Ác Quỷ", NamedTextColor.GOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Tra cứu toàn bộ 126 Trái Ác Quỷ One Piece theo hệ.", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Hiển thị rõ 32 trái đang kích hoạt trên máy chủ.", NamedTextColor.GREEN)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để mở Sách]", NamedTextColor.DARK_GRAY)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            int cmd = plugin.getConfig().getInt("custom-model-data.haki.encyclopedia_book", 3100);
            applyResourcePackModel(meta, cmd, "encyclopedia_book");

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyItemRole, PersistentDataType.STRING, "BOOK");
            item.setItemMeta(meta);
        }
        return item;
    }

    public ItemStack createFruitRemoverItem() {
        ItemStack item = new ItemStack(Material.NETHERITE_SCRAP);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Đá Hải Lâu Tẩy Trái (Sáng Tạo)", NamedTextColor.AQUA)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Xóa ngay Trái Ác Quỷ hiện tại để thử trái mới hoặc trở về bình thường.", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Chỉ kích hoạt được trong chế độ Sáng tạo (Creative) hoặc quyền Admin.", NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để xóa Trái Ác Quỷ]", NamedTextColor.DARK_GRAY)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES);

            int cmd = plugin.getConfig().getInt("custom-model-data.haki.fruit_remover", 3101);
            applyResourcePackModel(meta, cmd, "fruit_remover");

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyItemRole, PersistentDataType.STRING, "REMOVER");
            item.setItemMeta(meta);
        }
        return item;
    }

    public boolean isPluginProtectedItem(ItemStack item) {
        if (item == null || item.getType().isAir() || !item.hasItemMeta()) {
            return false;
        }
        PersistentDataContainer pdc = item.getItemMeta().getPersistentDataContainer();
        return pdc.has(keyItemRole, PersistentDataType.STRING);
    }

    public String getItemRole(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        return item.getItemMeta().getPersistentDataContainer().get(keyItemRole, PersistentDataType.STRING);
    }

    public String getFruitId(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        return item.getItemMeta().getPersistentDataContainer().get(keyFruitId, PersistentDataType.STRING);
    }

    public String getSkillId(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        return item.getItemMeta().getPersistentDataContainer().get(keySkillId, PersistentDataType.STRING);
    }

    public HakiType getHakiType(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        String raw = item.getItemMeta().getPersistentDataContainer().get(keyHakiType, PersistentDataType.STRING);
        return HakiType.fromId(raw);
    }
}
