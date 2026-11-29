import { ENCYCLOPEDIA_FRUITS } from '../data/pdfFruitsCatalog';
import { ProjectFile } from './javaCoreFiles';

function escapeJavaString(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, ' ');
}

export function generateSystemFiles(): ProjectFile[] {
  const catalogEntriesJava = ENCYCLOPEDIA_FRUITS.map((entry) => {
    const playableId = entry.playable ? `"${entry.playable.fruitId}"` : 'null';
    return `        new EncyclopediaEntry(${entry.index}, FruitType.${entry.category}, "${escapeJavaString(entry.japaneseName)}", "${escapeJavaString(entry.vietnameseName)}", "${escapeJavaString(entry.owner)}", "${escapeJavaString(entry.description)}", ${playableId})`;
  }).join(',\n');

  return [
    {
      path: 'src/main/java/com/onepiece/fruits/manager/ItemFactory.java',
      language: 'java',
      category: 'java',
      description: 'Tạo và kiểm tra Item Chiêu, Item Haki, Sách Tra Cứu hoàn toàn qua PersistentDataContainer (PDC) + CustomModelData.',
      content: `package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.model.HakiType;
import com.onepiece.fruits.race.RaceType;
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
    private final NamespacedKey keyLootRole;
    private final NamespacedKey keyWeaponType;
    private final NamespacedKey keyRaceSkillSlot;
    private final NamespacedKey keyRaceMaterialId;

    public ItemFactory(OnePiecePlugin plugin) {
        this.plugin = plugin;
        this.keyFruitId = new NamespacedKey(plugin, "fruit_id");
        this.keySkillId = new NamespacedKey(plugin, "skill_id");
        this.keyHakiType = new NamespacedKey(plugin, "haki_type");
        this.keyItemRole = new NamespacedKey(plugin, "item_role");
        this.keyLootRole = new NamespacedKey(plugin, "loot_role");
        this.keyWeaponType = new NamespacedKey(plugin, "weapon_type");
        this.keyRaceSkillSlot = new NamespacedKey(plugin, "race_skill_slot");
        this.keyRaceMaterialId = new NamespacedKey(plugin, "race_material_id");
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

    public ItemStack createSkillItem(DevilFruit fruit, Skill skill, int skillIndex, boolean unlocked, int requiredMastery) {
        ItemStack item = new ItemStack(skill.getIconMaterial());
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            String tierLabel = com.onepiece.fruits.model.PlayerProfile.getSkillTierLabel(skillIndex);
            String specialDesc = com.onepiece.fruits.model.PlayerProfile.getSpecialAbilitySummary(fruit.getType(), skillIndex);
            double adjCd = DevilFruit.getTierAdjustedBaseCooldown(skill, skillIndex);
            double adjSta = DevilFruit.getTierAdjustedStamina(skill, skillIndex);

            String titleText = unlocked
                    ? (skillIndex >= 2 ? "★ " : "") + skill.getDisplayName()
                    : "[KHÓA - TT." + requiredMastery + "] " + skill.getDisplayName();
            meta.displayName(Component.text(titleText, unlocked ? fruit.getType().getColor() : NamedTextColor.RED)
                    .decoration(TextDecoration.ITALIC, false));
            Component statusLine = unlocked
                    ? Component.text("✔ " + tierLabel + " • [PC: Chuột phải | PE: Chạm giữ]", NamedTextColor.GREEN)
                    : Component.text("✖ Chưa mở khóa (" + tierLabel + ") • Cần Thông Thạo Lv." + requiredMastery, NamedTextColor.RED);

            java.util.List<Component> lore = new java.util.ArrayList<>();
            lore.add(Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ")", NamedTextColor.GRAY)
                    .decoration(TextDecoration.ITALIC, false));
            lore.add(Component.text(skill.getDescription(), NamedTextColor.WHITE)
                    .decoration(TextDecoration.ITALIC, false));
            if (specialDesc != null) {
                lore.add(Component.text(specialDesc, NamedTextColor.LIGHT_PURPLE)
                        .decoration(TextDecoration.ITALIC, false));
            }
            lore.add(Component.text(String.format("Hồi chiêu: %.1fs | Stamina: %d", adjCd, (int) adjSta), NamedTextColor.YELLOW)
                    .decoration(TextDecoration.ITALIC, false));
            lore.add(statusLine.decoration(TextDecoration.ITALIC, false));
            meta.lore(lore);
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

    /**
     * Trái Ác Quỷ vật lý có thể nhặt từ rương / Boss / Supply Drop và cất rương / trao đổi bình thường.
     */
    public ItemStack createPhysicalFruitItem(DevilFruit fruit) {
        ItemStack item = new ItemStack(fruit.getIconMaterial());
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Trái Ác Quỷ: " + fruit.getJapaneseName(), fruit.getType().getColor())
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text(fruit.getVietnameseName() + " • Độ hiếm: " + fruit.getRarity().getDisplayName(), fruit.getRarity().getColor())
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Hệ: " + fruit.getType().getDisplayName(), NamedTextColor.GRAY)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Nội tại: " + fruit.getPassiveSummary(), NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Chỉ ăn được khi chưa có Trái Ác Quỷ (tẩy bằng Tinh Chất Đá Biển).", NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để ăn Trái Ác Quỷ]", NamedTextColor.GREEN)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES, ItemFlag.HIDE_ENCHANTS);

            int cmd = plugin.getConfig().getInt("custom-model-data.fruits." + fruit.getId(), 0);
            applyResourcePackModel(meta, cmd, "fruit_" + fruit.getId());

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyLootRole, PersistentDataType.STRING, "FRUIT_ITEM");
            pdc.set(keyFruitId, PersistentDataType.STRING, fruit.getId());
            item.setItemMeta(meta);
        }
        return item;
    }

    /**
     * Tinh Chất Đá Biển (Sinh Tồn): Rơi từ Elder Guardian / Drowned hoặc mua tại /shop.
     * Mở GUI xác nhận 2 bước xóa Trái Ác Quỷ + Thông Thạo mà giữ nguyên Cấp, Thể Lực, Bounty & Haki.
     */
    public ItemStack createSeaPrismEssenceItem() {
        ItemStack item = new ItemStack(Material.PRISMARINE_CRYSTALS);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Tinh Chất Đá Biển", NamedTextColor.AQUA)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Vật phẩm tẩy Trái Ác Quỷ an toàn (có GUI xác nhận 2 bước).", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("✖ Xóa Trái hiện tại & Cấp Thông Thạo Trái.", NamedTextColor.RED)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("✔ Giữ nguyên Cấp, Thể Chất/Thể Lực/Cận Chiến, Bounty & Haki!", NamedTextColor.GREEN)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để mở GUI xác nhận]", NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES);

            int cmd = plugin.getConfig().getInt("custom-model-data.haki.seaprism_essence", 3102);
            applyResourcePackModel(meta, cmd, "seaprism_essence");

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyLootRole, PersistentDataType.STRING, "SEAPRISM_ESSENCE");
            item.setItemMeta(meta);
        }
        return item;
    }

    /**
     * Cuộn Thức Tỉnh Haki Bá Vương (Endgame): Rơi từ Boss (Wither, Warden, Elder Guardian) & Rương Sự Kiện.
     */
    public ItemStack createConquerorScrollItem() {
        ItemStack item = new ItemStack(Material.PAPER);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Cuộn Thức Tỉnh Haki Bá Vương", NamedTextColor.GOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Cổ thư hiếm rơi từ Boss tối thượng & Rương Sự Kiện.", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Sử dụng để thức tỉnh vĩnh viễn Haki Bá Vương!", NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để thức tỉnh]", NamedTextColor.GREEN)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES);

            int cmd = plugin.getConfig().getInt("custom-model-data.haki.conqueror_scroll", 3103);
            applyResourcePackModel(meta, cmd, "conqueror_scroll");

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyLootRole, PersistentDataType.STRING, "CONQUEROR_SCROLL");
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

    /**
     * Dao Hải Tặc (Vũ khí cận chiến nhanh của Cướp Biển).
     */
    public ItemStack createPirateDaggerItem() {
        ItemStack item = new ItemStack(Material.IRON_SWORD);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Dao Hải Tặc", NamedTextColor.GOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Đoản đao sắc bén của Cướp Biển (+1.5 sát thương cận chiến).", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Có thể kết hợp với Haki Vũ Trang để đánh xuyên Logia.", NamedTextColor.GRAY)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            int cmd = plugin.getConfig().getInt("custom-model-data.weapons.pirate_dagger", 3201);
            applyResourcePackModel(meta, cmd, "pirate_dagger");
            meta.getPersistentDataContainer().set(keyWeaponType, PersistentDataType.STRING, "PIRATE_DAGGER");
            item.setItemMeta(meta);
        }
        return item;
    }

    /**
     * Súng Lục Hỏa Mai Hải Tặc (Cực hiếm — rơi từ Xạ Thủ Cướp Biển / Thuyền Trưởng / Rương tàu).
     */
    public ItemStack createFlintlockPistolItem() {
        ItemStack item = new ItemStack(Material.CARROT_ON_A_STICK);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Súng Lục Hỏa Mai Hải Tặc", NamedTextColor.RED, TextDecoration.BOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Vũ khí CỰC HIẾM của Xạ Thủ & Thuyền Trưởng Hải Tặc.", NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Tầm bắn: 30 block | Hồi nạp: 1.4s | Tốn 1 Đạn Chì/phát.", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("★ Bật Haki Vũ Trang để bắn Đạn Haki xuyên hệ Logia!", NamedTextColor.LIGHT_PURPLE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để khai hỏa]", NamedTextColor.GREEN)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.setUnbreakable(true);
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES, ItemFlag.HIDE_UNBREAKABLE);
            int cmd = plugin.getConfig().getInt("custom-model-data.weapons.flintlock_pistol", 3202);
            applyResourcePackModel(meta, cmd, "flintlock_pistol");
            meta.getPersistentDataContainer().set(keyWeaponType, PersistentDataType.STRING, "FLINTLOCK_PISTOL");
            item.setItemMeta(meta);
        }
        return item;
    }

    /**
     * Súng Trường Hải Quân (Cực hiếm — rơi từ Lính/Đại Tá Hải Quân & Rương Chiến Hạm).
     */
    public ItemStack createMarineMusketItem() {
        ItemStack item = new ItemStack(Material.WARPED_FUNGUS_ON_A_STICK);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Súng Trường Hải Quân", NamedTextColor.AQUA, TextDecoration.BOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Súng trường tầm xa CỰC HIẾM của lực lượng Hải Quân.", NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Tầm bắn: 44 block | Hồi nạp: 2.2s | Tốn 1 Đạn Chì/phát.", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("★ Bật Haki Vũ Trang để bắn Đạn Haki xuyên hệ Logia!", NamedTextColor.LIGHT_PURPLE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để khai hỏa]", NamedTextColor.GREEN)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.setUnbreakable(true);
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES, ItemFlag.HIDE_UNBREAKABLE);
            int cmd = plugin.getConfig().getInt("custom-model-data.weapons.marine_musket", 3203);
            applyResourcePackModel(meta, cmd, "marine_musket");
            meta.getPersistentDataContainer().set(keyWeaponType, PersistentDataType.STRING, "MARINE_MUSKET");
            item.setItemMeta(meta);
        }
        return item;
    }

    /**
     * Đạn Chì (Cực hiếm — tiêu thụ 1 viên mỗi phát bắn súng).
     */
    public ItemStack createLeadBulletItem(int amount) {
        ItemStack item = new ItemStack(Material.IRON_NUGGET, Math.max(1, Math.min(64, amount)));
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Đạn Chì", NamedTextColor.GRAY, TextDecoration.BOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Đạn CỰC HIẾM dùng cho Súng Lục Hỏa Mai & Súng Trường Hải Quân.", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Chỉ cần để trong túi đồ, súng sẽ tự động nạp khi bắn.", NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            int cmd = plugin.getConfig().getInt("custom-model-data.weapons.lead_bullet", 3204);
            applyResourcePackModel(meta, cmd, "lead_bullet");
            meta.getPersistentDataContainer().set(keyWeaponType, PersistentDataType.STRING, "LEAD_BULLET");
            item.setItemMeta(meta);
        }
        return item;
    }

    public String getWeaponType(ItemStack item) {
        if (item == null || item.getType().isAir() || !item.hasItemMeta()) {
            return null;
        }
        return item.getItemMeta().getPersistentDataContainer().get(keyWeaponType, PersistentDataType.STRING);
    }

    public boolean isLeadBullet(ItemStack item) {
        return "LEAD_BULLET".equalsIgnoreCase(getWeaponType(item));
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

    public String getLootRole(ItemStack item) {
        if (item == null || item.getType().isAir() || !item.hasItemMeta()) {
            return null;
        }
        return item.getItemMeta().getPersistentDataContainer().get(keyLootRole, PersistentDataType.STRING);
    }

    public String getLootFruitId(ItemStack item) {
        if (getLootRole(item) == null) return null;
        return item.getItemMeta().getPersistentDataContainer().get(keyFruitId, PersistentDataType.STRING);
    }

    public String getFruitId(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        return item.getItemMeta().getPersistentDataContainer().get(keyFruitId, PersistentDataType.STRING);
    }

    public String getSkillId(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        return item.getItemMeta().getPersistentDataContainer().get(keySkillId, PersistentDataType.STRING);
    }

    /**
     * Vật phẩm Kỹ Năng Chủng Tộc (slot 1..3 kỹ năng thường, slot 4 Thức Tỉnh) — soulbound chống rơi/dupe.
     */
    public ItemStack createRaceSkillItem(RaceType race, int slot) {
        Material mat = switch (slot) {
            case 1 -> Material.EMERALD;
            case 2 -> Material.DIAMOND;
            case 3 -> Material.AMETHYST_SHARD;
            default -> Material.ECHO_SHARD;
        };
        String cmdKey = switch (slot) {
            case 1 -> "race_skill_1";
            case 2 -> "race_skill_2";
            case 3 -> "race_skill_3";
            default -> "race_awakening";
        };
        int fallbackCmd = switch (slot) {
            case 1 -> 3301;
            case 2 -> 3302;
            case 3 -> 3303;
            default -> 3304;
        };
        String prefix = slot == 4 ? "★ THỨC TỈNH: " : "[Tộc " + slot + "] ";
        ItemStack item = new ItemStack(mat);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(prefix + race.getSkillName(slot), slot == 4 ? NamedTextColor.GOLD : race.getColor(), TextDecoration.BOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Chủng Tộc: " + race.getViName() + " (" + race.getEnName() + ")", NamedTextColor.GRAY)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text(race.getSkillDesc(slot), NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text(String.format("Hồi chiêu gốc: %.0fs (giảm thêm theo Race Mastery)", race.getSkillCooldown(slot)), NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để kích hoạt]", NamedTextColor.GREEN)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES, ItemFlag.HIDE_ENCHANTS);

            int cmd = plugin.getConfig().getInt("custom-model-data.races." + cmdKey, fallbackCmd);
            applyResourcePackModel(meta, cmd, cmdKey);

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyItemRole, PersistentDataType.STRING, "RACE_SKILL");
            pdc.set(keyRaceSkillSlot, PersistentDataType.INTEGER, slot);
            item.setItemMeta(meta);
        }
        return item;
    }

    /**
     * Công tắc chuyển đổi Flame Mode (Defense Mode <-> Speed Mode) cho Lunarian.
     */
    public ItemStack createFlameModeToggleItem() {
        ItemStack item = new ItemStack(Material.BLAZE_POWDER);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Flame Mode: Phòng Thủ / Tốc Độ", NamedTextColor.RED, TextDecoration.BOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Chuyển đổi trạng thái Ngọn Lửa Cổ Đại của Lunarian:", NamedTextColor.GRAY)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("• Defense Mode: +20% Thủ, -10% Tốc độ (Lửa lưng bùng lớn)", NamedTextColor.GOLD)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("• Speed Mode: +15% Tốc độ, tắt giảm sát thương (Lửa thu nhỏ)", NamedTextColor.AQUA)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để chuyển Mode]", NamedTextColor.GREEN)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES);
            int cmd = plugin.getConfig().getInt("custom-model-data.races.race_flame_toggle", 3307);
            applyResourcePackModel(meta, cmd, "race_flame_toggle");
            meta.getPersistentDataContainer().set(keyItemRole, PersistentDataType.STRING, "RACE_MODE");
            item.setItemMeta(meta);
        }
        return item;
    }

    /**
     * Vé Đổi Chủng Tộc (Race Reroll Ticket) — mua ở /shop, sự kiện hoặc Admin cấp.
     */
    public ItemStack createRaceRerollTicketItem() {
        ItemStack item = new ItemStack(Material.NAME_TAG);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Vé Đổi Chủng Tộc (Race Reroll Ticket)", NamedTextColor.LIGHT_PURPLE, TextDecoration.BOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Cho phép chọn lại 1 trong 10 Chủng Tộc One Piece.", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("✔ Giữ nguyên Mastery & tiến độ nhiệm vụ tộc cũ trong SQLite!", NamedTextColor.GREEN)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để mở bảng đổi tộc]", NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES);
            int cmd = plugin.getConfig().getInt("custom-model-data.races.race_reroll_ticket", 3305);
            applyResourcePackModel(meta, cmd, "race_reroll_ticket");
            meta.getPersistentDataContainer().set(keyLootRole, PersistentDataType.STRING, "RACE_REROLL_TICKET");
            item.setItemMeta(meta);
        }
        return item;
    }

    /**
     * Nguyên Liệu Tiến Hóa Chủng Tộc (Ocean Crystal, Electro Crystal, Flame Core, Cloud Fragment, ...).
     */
    public ItemStack createRaceMaterialItem(String materialId, String displayName, int amount) {
        ItemStack item = new ItemStack(Material.QUARTZ, Math.max(1, Math.min(64, amount)));
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(displayName, NamedTextColor.AQUA, TextDecoration.BOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Nguyên liệu đặc thù dùng cho Nhiệm Vụ & Tiến Hóa Chủng Tộc.", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Rơi từ quái vật, Boss Chủng Tộc & Daily Race Quest (/race).", NamedTextColor.GRAY)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES);
            int cmd = plugin.getConfig().getInt("custom-model-data.races.race_material", 3306);
            applyResourcePackModel(meta, cmd, "race_material");
            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyLootRole, PersistentDataType.STRING, "RACE_MATERIAL");
            pdc.set(keyRaceMaterialId, PersistentDataType.STRING, materialId);
            item.setItemMeta(meta);
        }
        return item;
    }

    public int getRaceSkillSlot(ItemStack item) {
        if (!isPluginProtectedItem(item)) return -1;
        Integer slot = item.getItemMeta().getPersistentDataContainer().get(keyRaceSkillSlot, PersistentDataType.INTEGER);
        return slot != null ? slot : -1;
    }

    public String getRaceMaterialId(ItemStack item) {
        if (item == null || item.getType().isAir() || !item.hasItemMeta()) return null;
        return item.getItemMeta().getPersistentDataContainer().get(keyRaceMaterialId, PersistentDataType.STRING);
    }

    public HakiType getHakiType(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        String raw = item.getItemMeta().getPersistentDataContainer().get(keyHakiType, PersistentDataType.STRING);
        return HakiType.fromId(raw);
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/manager/HakiManager.java',
      language: 'java',
      category: 'java',
      description: 'Quản lý Haki Vũ Trang, Haki Quan Sát (né đòn + radar ActionBar không dùng Glowing), Haki Bá Vương và BossBar Stamina thân thiện PE.',
      content: `package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.HakiType;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.bossbar.BossBar;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Color;
import org.bukkit.Location;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.World;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.util.Vector;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class HakiManager {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final Map<UUID, BossBar> staminaBars = new ConcurrentHashMap<>();

    public HakiManager(OnePiecePlugin plugin, FruitManager fruitManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
    }

    public void handleHakiActivation(Player player, HakiType type) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Dữ liệu của bạn đang được tải...", NamedTextColor.YELLOW)));
            return;
        }
        switch (type) {
            case ARMAMENT -> toggleArmament(player, profile);
            case OBSERVATION -> toggleObservation(player, profile);
            case CONQUEROR -> triggerConqueror(player, profile);
        }
    }

    public void toggleArmament(Player player, PlayerProfile profile) {
        if (!profile.isArmamentUnlocked()) {
            double dmgReq = plugin.getConfig().getDouble("haki-unlock.armament-melee-damage", 500.0);
            int killReq = plugin.getConfig().getInt("haki-unlock.armament-mob-kills", 30);
            player.sendMessage(plugin.prefix().append(Component.text(
                    String.format("Bạn chưa mở khóa Haki Vũ Trang! (Cận chiến: %.0f/%.0f hoặc Hạ quái: %d/%d — xem /stats)",
                            profile.getMeleeDamageDealt(), dmgReq, profile.getMobsKilled(), killReq),
                    NamedTextColor.RED)));
            return;
        }
        if (!profile.isArmamentActive()) {
            if (profile.getStamina() < 10.0) {
                player.sendMessage(plugin.prefix().append(Component.text("Không đủ Stamina để bật Haki Vũ Trang!", NamedTextColor.RED)));
                return;
            }
            profile.setArmamentActive(true);
            player.getWorld().playSound(player.getLocation(), Sound.ITEM_SHIELD_BLOCK, 0.9f, 0.7f);
            player.getWorld().spawnParticle(Particle.DUST, player.getLocation().add(0, 1, 0), 18, 0.45, 0.6, 0.45, 0,
                    new Particle.DustOptions(Color.fromRGB(25, 25, 30), 1.4f));
            player.sendMessage(plugin.prefix().append(Component.text("Đã BẬT Haki Vũ Trang (Đánh xuyên Logia).", NamedTextColor.DARK_RED)));
        } else {
            profile.setArmamentActive(false);
            player.sendMessage(plugin.prefix().append(Component.text("Đã TẮT Haki Vũ Trang.", NamedTextColor.GRAY)));
        }
    }

    public void toggleObservation(Player player, PlayerProfile profile) {
        if (!profile.isObservationUnlocked()) {
            double req = plugin.getConfig().getDouble("haki-unlock.observation-damage-taken", 300.0);
            player.sendMessage(plugin.prefix().append(Component.text(
                    String.format("Bạn chưa mở khóa Haki Quan Sát! (Hứng chịu sát thương: %.0f/%.0f — xem /stats)",
                            profile.getDamageTaken(), req),
                    NamedTextColor.RED)));
            return;
        }
        boolean next = !profile.isObservationActive();
        profile.setObservationActive(next);
        player.getWorld().playSound(player.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0.9f, next ? 1.4f : 0.8f);
        player.sendMessage(plugin.prefix().append(
                Component.text(next
                        ? "Đã BẬT Haki Quan Sát (Né đòn tự động + Radar ActionBar)."
                        : "Đã TẮT Haki Quan Sát.",
                        next ? NamedTextColor.AQUA : NamedTextColor.GRAY)
        ));
    }

    public void triggerConqueror(Player player, PlayerProfile profile) {
        if (!profile.isConquerorUnlocked()) {
            player.sendMessage(plugin.prefix().append(Component.text(
                    "Bạn chưa thức tỉnh Haki Bá Vương! Hãy săn Cuộn Haki Bá Vương từ Boss (Wither, Warden, Elder Guardian) hoặc Rương Sự Kiện.",
                    NamedTextColor.GOLD)));
            return;
        }
        double rem = profile.getRemainingCooldownSeconds("haki_conqueror");
        if (rem > 0) {
            player.sendActionBar(Component.text(String.format("Haki Bá Vương đang hồi: %.1fs", rem), NamedTextColor.RED));
            return;
        }
        double cost = plugin.getConfig().getDouble("haki.conqueror.stamina-cost", 45.0);
        if (!profile.consumeStamina(cost)) {
            player.sendActionBar(Component.text("Không đủ Stamina cho Haki Bá Vương (" + (int) cost + ")!", NamedTextColor.RED));
            return;
        }
        double cd = plugin.getConfig().getDouble("haki.conqueror.cooldown-seconds", 45.0);
        double radius = plugin.getConfig().getDouble("haki.conqueror.radius", 12.0);
        profile.setCooldownSeconds("haki_conqueror", cd);
        profile.setConquerorAuraUntilMs(System.currentTimeMillis() + 6_000L);

        Location center = player.getLocation();
        World world = player.getWorld();
        world.playSound(center, Sound.ENTITY_WARDEN_SONIC_BOOM, 1.3f, 0.65f);
        world.playSound(center, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 1.0f, 0.8f);

        Particle.DustOptions redBlack = new Particle.DustOptions(Color.fromRGB(165, 10, 25), 1.8f);
        for (int i = 0; i < 64; i++) {
            double angle = (2 * Math.PI * i) / 64.0;
            Location pt = center.clone().add(Math.cos(angle) * (radius * 0.65), 1.0, Math.sin(angle) * (radius * 0.65));
            world.spawnParticle(Particle.DUST, pt, 3, 0.25, 0.5, 0.25, 0, redBlack);
            world.spawnParticle(Particle.SQUID_INK, pt, 1, 0.2, 0.3, 0.2, 0.02);
        }

        int affected = 0;
        for (Entity e : world.getNearbyEntities(center, radius, radius * 0.7, radius)) {
            if (e instanceof LivingEntity target && !target.equals(player)) {
                Vector push = target.getLocation().toVector().subtract(center.toVector());
                if (push.lengthSquared() < 0.01) {
                    push = player.getLocation().getDirection();
                }
                push.normalize().multiply(1.35).setY(0.45);
                target.setVelocity(push);
                target.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 90, 3));
                target.addPotionEffect(new PotionEffect(PotionEffectType.WEAKNESS, 100, 2));
                target.addPotionEffect(new PotionEffect(PotionEffectType.DARKNESS, 60, 0));
                target.damage(4.0 + profile.getConquerorLevel(), player);
                affected++;
            }
        }
        player.sendMessage(plugin.prefix().append(
                Component.text("Bùng phát Haki Bá Vương! Áp đảo " + affected + " mục tiêu xung quanh.", NamedTextColor.GOLD)
        ));
    }

    /**
     * Thực hiện né đòn Haki Quan Sát (dịch chuyển ngắn + âm thanh + hạt khói).
     */
    public boolean tryObservationDodge(Player defender, PlayerProfile profile) {
        if (!profile.isObservationActive() || profile.getObservationDodges() <= 0 || profile.isSubmergedInDeepWater()) {
            return false;
        }
        profile.setObservationDodges(profile.getObservationDodges() - 1);
        Location loc = defender.getLocation();
        World world = defender.getWorld();

        // Dịch chuyển né nhẹ sang ngang 2.2 block nếu không kẹt tường
        Vector right = loc.getDirection().crossProduct(new Vector(0, 1, 0));
        if (right.lengthSquared() < 0.001) {
            right = new Vector(1, 0, 0);
        }
        right.normalize().multiply(Math.random() < 0.5 ? 2.2 : -2.2);
        Location dodgeLoc = loc.clone().add(right);
        if (!dodgeLoc.getBlock().getType().isSolid() && !dodgeLoc.clone().add(0, 1, 0).getBlock().getType().isSolid()) {
            defender.teleport(dodgeLoc);
        }
        world.playSound(defender.getLocation(), Sound.ENTITY_ENDERMAN_TELEPORT, 0.85f, 1.55f);
        world.spawnParticle(Particle.CLOUD, loc.clone().add(0, 1, 0), 14, 0.35, 0.5, 0.35, 0.03);
        defender.sendActionBar(Component.text("Haki Quan Sát: Đã né đòn! (Còn " + profile.getObservationDodges() + " lượt)", NamedTextColor.AQUA));
        return true;
    }

    /**
     * Cập nhật thanh BossBar Stamina dạng chữ thuần (100% tương thích PE / Bedrock không lỗi custom font).
     */
    public void updateStaminaHud(Player player, PlayerProfile profile) {
        double ratio = Math.max(0.0, Math.min(1.0, profile.getStamina() / profile.getMaxStamina()));
        StringBuilder status = new StringBuilder();
        status.append("Lv.").append(profile.getCharacterLevel())
                .append(" | Stamina: ").append((int) Math.round(profile.getStamina()))
                .append("/").append((int) Math.round(profile.getMaxStamina()));
        if (fruitManager.getFruit(profile.getFruitId()) != null) {
            status.append(" | TT.").append(profile.getFruitMastery());
        }
        if (profile.hasRace()) {
            com.onepiece.fruits.race.RaceType r = com.onepiece.fruits.race.RaceType.fromId(profile.getRaceId());
            if (r != null) {
                status.append(" | [").append(r.getEnName()).append("]");
            }
        }
        if (profile.isArmamentActive()) status.append(" | [Vu Trang]");
        if (profile.isObservationActive()) status.append(" | [Quan Sat: ").append(profile.getObservationDodges()).append("]");
        if (profile.isZoanHybridActive()) status.append(" | [Ban Thu]");
        if ("gomu_gomu".equalsIgnoreCase(profile.getFruitId()) && profile.getActiveGomuGear() >= 2) {
            int g = profile.getActiveGomuGear();
            String gTag = switch (g) {
                case 2 -> "Gear 2";
                case 3 -> "Gear 3";
                case 4 -> profile.isGomuSnakeman() ? "Gear 4: Snakeman" : "Gear 4: Boundman";
                case 5 -> "Gear 5: NIKA";
                default -> "Gear " + g;
            };
            status.append(" | [").append(gTag).append("]");
        }
        String activeForm = profile.getActiveFruitForm();
        if (!activeForm.isEmpty()) {
            String formLabel = switch (activeForm) {
                case "goro_amaru" -> "Amaru";
                case "doku_demon" -> "Venom Demon";
                case "yuki_monster" -> "Yeu Quai Tuyet";
                case "gasu_shinokuni" -> "Shinokuni";
                case "pika_lightform" -> "Quang Hoa";
                case "neko_awakened", "giraffe_awakened" -> "Thuc Tinh";
                case "seiryu_flame_dragon" -> "Hoa Long";
                default -> activeForm;
            };
            status.append(" | [").append(formLabel).append("]");
        }
        if (profile.isSubmergedInDeepWater()) status.append(" | [BI KHOA NUOC]");

        BossBar.Color barColor = profile.isSubmergedInDeepWater()
                ? BossBar.Color.BLUE
                : (("gomu_gomu".equalsIgnoreCase(profile.getFruitId()) && profile.getActiveGomuGear() == 5)
                        ? BossBar.Color.WHITE
                        : (profile.isArmamentActive() ? BossBar.Color.RED : BossBar.Color.YELLOW));

        BossBar bar = staminaBars.computeIfAbsent(player.getUniqueId(), id -> {
            BossBar created = BossBar.bossBar(Component.text(status.toString()), (float) ratio, barColor, BossBar.Overlay.NOTCHED_10);
            player.showBossBar(created);
            return created;
        });

        bar.name(Component.text(status.toString(), profile.isSubmergedInDeepWater() ? NamedTextColor.AQUA : NamedTextColor.WHITE));
        bar.progress((float) ratio);
        bar.color(barColor);

        // Radar Haki Quan Sát hiển thị khoảng cách kẻ địch gần nhất lên ActionBar (KHÔNG dùng Glowing vì Bedrock không thấy)
        if (profile.isObservationActive() && !profile.isSubmergedInDeepWater()) {
            double range = plugin.getConfig().getDouble("haki.observation.radar-range", 32.0);
            if ("goro_goro".equalsIgnoreCase(profile.getFruitId())) {
                range *= 1.5; // Mantra của Enel tăng +50% phạm vi Haki Quan Sát!
            }
            LivingEntity nearest = null;
            double bestDistSq = range * range;
            Location loc = player.getLocation();

            for (Entity e : player.getWorld().getNearbyEntities(loc, range, range, range)) {
                if (e instanceof LivingEntity target && !target.equals(player) && !target.isDead()) {
                    double dSq = target.getLocation().distanceSquared(loc);
                    if (dSq < bestDistSq) {
                        bestDistSq = dSq;
                        nearest = target;
                    }
                }
            }
            if (nearest != null) {
                double dist = Math.sqrt(bestDistSq);
                String name = nearest instanceof Player p ? p.getName() : nearest.getType().name();
                player.sendActionBar(Component.text(
                        String.format("Quan Sat Radar | Gan nhat: %s (%.1fm) | Ne don: %d",
                                name, dist, profile.getObservationDodges()),
                        NamedTextColor.AQUA
                ));
            } else {
                player.sendActionBar(Component.text(
                        "Quan Sat Radar | Khong co muc tieu trong " + (int) range + "m | Ne don: " + profile.getObservationDodges(),
                        NamedTextColor.GRAY
                ));
            }
        }
    }

    public void removeBossBar(Player player) {
        BossBar bar = staminaBars.remove(player.getUniqueId());
        if (bar != null) {
            player.hideBossBar(bar);
        }
    }

    public void cleanupAllBossBars() {
        for (Player player : plugin.getServer().getOnlinePlayers()) {
            removeBossBar(player);
        }
        staminaBars.clear();
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/book/EncyclopediaEntry.java',
      language: 'java',
      category: 'java',
      description: 'Record đại diện 1 mục Trái Ác Quỷ trong Bách Khoa Toàn Thư trích xuất từ PDF.',
      content: `package com.onepiece.fruits.book;

import com.onepiece.fruits.model.FruitType;

public record EncyclopediaEntry(
        int number,
        FruitType type,
        String japaneseName,
        String vietnameseName,
        String owner,
        String description,
        String playableFruitId
) {
    public boolean isPlayableOnServer() {
        return playableFruitId != null && !playableFruitId.isBlank();
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/book/EncyclopediaCatalog.java',
      language: 'java',
      category: 'java',
      description: 'Danh mục đầy đủ 126 Trái Ác Quỷ One Piece trích xuất trực tiếp từ tài liệu PDF 12 trang đính kèm.',
      content: `package com.onepiece.fruits.book;

import com.onepiece.fruits.model.FruitType;

import java.util.List;

public final class EncyclopediaCatalog {

    private EncyclopediaCatalog() {
    }

    public static final List<EncyclopediaEntry> ALL_ENTRIES = List.of(
${catalogEntriesJava}
    );

    public static List<EncyclopediaEntry> byType(FruitType type) {
        return ALL_ENTRIES.stream().filter(e -> e.type() == type).toList();
    }

    public static List<EncyclopediaEntry> onlyPlayable() {
        return ALL_ENTRIES.stream().filter(EncyclopediaEntry::isPlayableOnServer).toList();
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/book/EncyclopediaGUI.java',
      language: 'java',
      category: 'java',
      description: 'Sách Tra Cứu Bách Khoa Trái Ác Quỷ dạng Inventory GUI phân trang 6 nhóm + mở Written Book chi tiết (mượt cho cả PC và PE).',
      content: `package com.onepiece.fruits.book;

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
            page1.append(entry.japaneseName()).append("\\n")
                    .append("(").append(entry.vietnameseName()).append(")\\n\\n")
                    .append("Hệ: ").append(entry.type().getDisplayName()).append("\\n")
                    .append("Chủ nhân: ").append(entry.owner()).append("\\n\\n")
                    .append("Mô tả: ").append(entry.description());
            meta.addPages(Component.text(page1.toString()));

            if (entry.isPlayableOnServer()) {
                DevilFruit fruit = fruitManager.getFruit(entry.playableFruitId());
                if (fruit != null) {
                    StringBuilder page2 = new StringBuilder();
                    page2.append("TRẠNG THÁI SERVER\\n")
                            .append("ID: ").append(fruit.getId()).append("\\n\\n")
                            .append("Nội tại:\\n").append(fruit.getPassiveSummary()).append("\\n\\n")
                            .append("CHIÊU THỨC:\\n");
                    for (Skill sk : fruit.getSkills()) {
                        page2.append("- ").append(sk.getDisplayName())
                                .append(" (CD ").append((int) sk.getCooldownSeconds()).append("s, ST ")
                                .append((int) sk.getStaminaCost()).append(")\\n");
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
                    Component.text("BÁCH KHOA TRÁI ÁC QUỶ\\n\\nTổng hợp 126 Trái Ác Quỷ One Piece theo 3 hệ: Logia, Zoan (Thường, Cổ Đại, Thần Thoại) và Paramecia.\\n\\nHiện có 32 trái chơi được trực tiếp trên máy chủ."),
                    Component.text("QUY TẮC CHIẾN ĐẤU\\n\\n1. Chạm nước sâu > 1 block bị chậm, yếu, khóa chiêu và chìm nhẹ.\\n2. Hệ Logia miễn sát thương vật lý nếu kẻ địch không bật Haki Vũ Trang.\\n3. Dùng /haki hoặc Item Haki để bật Vũ Trang, Quan Sát và Bá Vương.")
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
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/listener/PlayerLifecycleListener.java',
      language: 'java',
      category: 'java',
      description: 'Xử lý vào/thoát server, random trái lần đầu, lọc sạch Item Chiêu khi chết và cấp lại đầy đủ khi hồi sinh.',
      content: `package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Bukkit;
import org.bukkit.GameMode;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.entity.PlayerDeathEvent;
import org.bukkit.event.player.PlayerGameModeChangeEvent;
import org.bukkit.event.player.PlayerJoinEvent;
import org.bukkit.event.player.PlayerQuitEvent;
import org.bukkit.event.player.PlayerRespawnEvent;

public final class PlayerLifecycleListener implements Listener {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final ItemFactory itemFactory;

    public PlayerLifecycleListener(OnePiecePlugin plugin, FruitManager fruitManager,
                                   HakiManager hakiManager, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.itemFactory = itemFactory;
    }

    @EventHandler
    public void onJoin(PlayerJoinEvent event) {
        fruitManager.loadProfileForOnlinePlayer(event.getPlayer());
    }

    @EventHandler
    public void onQuit(PlayerQuitEvent event) {
        Player player = event.getPlayer();
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile != null && plugin.getRaceManager() != null) {
            plugin.getRaceManager().disableTemporaryFlightSafe(player, profile);
        }
        hakiManager.removeBossBar(player);
        if (plugin.getScoreboardManager() != null) {
            plugin.getScoreboardManager().removePlayer(player);
        }
        fruitManager.unloadAndSavePlayer(player.getUniqueId());
    }

    /**
     * Tự động cấp Đá Hải Lâu Tẩy Trái khi chuyển sang Chế độ Sáng tạo (Creative) và thu hồi khi về Sinh tồn.
     */
    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void onGameModeChange(PlayerGameModeChangeEvent event) {
        Player player = event.getPlayer();
        boolean enteringCreative = event.getNewGameMode() == GameMode.CREATIVE;
        boolean leavingCreative = player.getGameMode() == GameMode.CREATIVE && !enteringCreative;
        if (!enteringCreative && !leavingCreative) {
            return;
        }
        Bukkit.getScheduler().runTaskLater(plugin, () -> {
            if (!player.isOnline()) return;
            PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
            if (profile != null) {
                fruitManager.syncPlayerPluginItems(player, profile);
            }
        }, 1L);
    }

    /**
     * Người chơi chết KHÔNG mất Trái Ác Quỷ, KHÔNG mất Haki/Chủng Tộc, và toàn bộ Item Chiêu/Haki/Sách bị lọc khỏi drops.
     */
    @EventHandler(priority = EventPriority.HIGHEST)
    public void onDeath(PlayerDeathEvent event) {
        event.getDrops().removeIf(itemFactory::isPluginProtectedItem);
        Player player = event.getEntity();
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile != null) {
            profile.setArmamentActive(false);
            profile.setZoanHybridActive(false);
            profile.clearFruitFormStates();
            if (plugin.getRaceManager() != null) {
                plugin.getRaceManager().disableTemporaryFlightSafe(player, profile);
            }
            if (plugin.getVisualAuraManager() != null) {
                plugin.getVisualAuraManager().updatePlayerScale(player, profile);
            }
        }
    }

    /**
     * Tự động cấp lại đầy đủ Item Chiêu, Item Haki và Sách Tra Cứu sau khi hồi sinh.
     */
    @EventHandler
    public void onRespawn(PlayerRespawnEvent event) {
        Player player = event.getPlayer();
        Bukkit.getScheduler().runTaskLater(plugin, () -> {
            if (!player.isOnline()) return;
            PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
            if (profile != null) {
                fruitManager.applyPhysicalStats(player, profile);
                profile.addStamina(profile.getMaxStamina());
                fruitManager.syncPlayerPluginItems(player, profile);
            }
        }, 2L);
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/listener/ItemProtectionListener.java',
      language: 'java',
      category: 'java',
      description: 'Chống dupe và chống thất lạc toàn diện cho Item Chiêu, Item Haki và Sách (vứt, cất rương, kéo thả, ItemFrame, đổi tay phụ).',
      content: `package com.onepiece.fruits.listener;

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
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/listener/SkillInteractListener.java',
      language: 'java',
      category: 'java',
      description: 'Bắt sự kiện tung chiêu / bật Haki / mở Sách: chỉ nhận tay chính (EquipmentSlot.HAND) và tự hủy khi bấm block có chức năng.',
      content: `package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.fruit.SkillEffects;
import com.onepiece.fruits.gui.SeaPrismConfirmGUI;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.model.HakiType;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.GameMode;
import org.bukkit.block.Block;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.event.block.Action;
import org.bukkit.event.player.PlayerInteractEvent;
import org.bukkit.inventory.EquipmentSlot;
import org.bukkit.inventory.ItemStack;

public final class SkillInteractListener implements Listener {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final ItemFactory itemFactory;
    private final EncyclopediaGUI encyclopediaGUI;
    private final SeaPrismConfirmGUI seaPrismConfirmGUI;
    private final ProgressionManager progressionManager;

    public SkillInteractListener(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager,
                                 ItemFactory itemFactory, EncyclopediaGUI encyclopediaGUI,
                                 SeaPrismConfirmGUI seaPrismConfirmGUI, ProgressionManager progressionManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.itemFactory = itemFactory;
        this.encyclopediaGUI = encyclopediaGUI;
        this.seaPrismConfirmGUI = seaPrismConfirmGUI;
        this.progressionManager = progressionManager;
    }

    @EventHandler
    public void onInteract(PlayerInteractEvent event) {
        // Chỉ xử lý tay chính để tránh kích hoạt 2 lần trên cả Java và Bedrock Geyser
        if (event.getHand() != EquipmentSlot.HAND) {
            return;
        }

        Action action = event.getAction();
        if (action != Action.RIGHT_CLICK_AIR && action != Action.RIGHT_CLICK_BLOCK) {
            return;
        }

        ItemStack item = event.getItem();
        if (item == null || item.getType().isAir()) {
            return;
        }

        // Hủy tương tác nếu người chơi đang bấm vào block có chức năng (rương, cửa, nút, bàn chế tạo...)
        if (action == Action.RIGHT_CLICK_BLOCK) {
            Block clicked = event.getClickedBlock();
            if (clicked != null && clicked.getType().isInteractable()) {
                return;
            }
        }

        Player player = event.getPlayer();

        // 1. Xử lý vật phẩm tiêu thụ/nhặt được (Trái Ác Quỷ vật lý, Tinh Chất Đá Biển, Cuộn Haki Bá Vương)
        String lootRole = itemFactory.getLootRole(item);
        if (lootRole != null) {
            event.setCancelled(true);
            switch (lootRole) {
                case "FRUIT_ITEM" -> {
                    String fruitId = itemFactory.getLootFruitId(item);
                    DevilFruit fruit = fruitManager.getFruit(fruitId);
                    if (fruit != null) {
                        fruitManager.eatPhysicalFruit(player, fruit, item);
                    }
                }
                case "SEAPRISM_ESSENCE" -> seaPrismConfirmGUI.open(player);
                case "CONQUEROR_SCROLL" -> {
                    PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
                    if (profile != null) {
                        progressionManager.unlockConquerorFromScroll(player, profile, item);
                    }
                }
                case "RACE_REROLL_TICKET" -> {
                    if (plugin.getRaceGUI() != null) {
                        plugin.getRaceGUI().openSelection(player, true);
                    }
                }
                default -> {
                }
            }
            return;
        }

        // 1b. Xử lý Vũ Khí Súng (Súng Lục Hỏa Mai Hải Tặc / Súng Trường Hải Quân)
        String weaponType = itemFactory.getWeaponType(item);
        if ("FLINTLOCK_PISTOL".equalsIgnoreCase(weaponType) || "MARINE_MUSKET".equalsIgnoreCase(weaponType)) {
            event.setCancelled(true);
            if (plugin.getWeaponManager() != null) {
                plugin.getWeaponManager().handlePlayerFire(player, item, weaponType);
            }
            return;
        }

        // 2. Xử lý vật phẩm soulbound (Chiêu, Haki, Chủng Tộc, Sách, Đá Hải Lâu Creative)
        if (!itemFactory.isPluginProtectedItem(item)) {
            return;
        }

        event.setCancelled(true);
        String role = itemFactory.getItemRole(item);
        if (role == null) return;

        switch (role) {
            case "BOOK" -> encyclopediaGUI.openCatalog(player, null, true, 0);
            case "REMOVER" -> handleFruitRemover(player);
            case "HAKI" -> {
                HakiType type = itemFactory.getHakiType(item);
                if (type != null) {
                    hakiManager.handleHakiActivation(player, type);
                }
            }
            case "SKILL" -> handleFruitSkill(player, item);
            case "RACE_SKILL" -> {
                int slot = itemFactory.getRaceSkillSlot(item);
                if (slot >= 1 && plugin.getRaceManager() != null) {
                    plugin.getRaceManager().executeRaceSkill(player, slot);
                }
            }
            case "RACE_MODE" -> {
                if (plugin.getRaceManager() != null) {
                    plugin.getRaceManager().toggleRaceMode(player);
                }
            }
            default -> {
            }
        }
    }

    private void handleFruitRemover(Player player) {
        if (player.getGameMode() != GameMode.CREATIVE && !player.hasPermission("onepiece.admin")) {
            player.sendActionBar(Component.text("Đá Hải Lâu Tẩy Trái chỉ dùng được trong chế độ Sáng tạo (Creative)!", NamedTextColor.RED));
            return;
        }
        fruitManager.clearFruit(player, true);
    }

    private void handleFruitSkill(Player player, ItemStack item) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendActionBar(Component.text("Đang tải dữ liệu Trái Ác Quỷ...", NamedTextColor.YELLOW));
            return;
        }

        if (profile.isSubmergedInDeepWater()) {
            player.sendActionBar(Component.text("Bạn đang chìm dưới nước sâu! Năng lực Trái Ác Quỷ bị khóa!", NamedTextColor.BLUE));
            return;
        }

        if (profile.isFruitNullified()) {
            player.sendActionBar(Component.text("Năng lực Trái Ác Quỷ đang bị bóng tối Yami vô hiệu hóa!", NamedTextColor.DARK_PURPLE));
            return;
        }

        String itemFruitId = itemFactory.getFruitId(item);
        String skillId = itemFactory.getSkillId(item);
        if (itemFruitId == null || skillId == null || !itemFruitId.equalsIgnoreCase(profile.getFruitId())) {
            fruitManager.syncPlayerPluginItems(player, profile);
            return;
        }

        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        if (fruit == null) return;

        Skill skill = fruit.getSkillById(skillId);
        if (skill == null) return;

        // Kiểm tra mốc Cấp Thông Thạo mở khóa chiêu (0 / 0 / 25 / 60 / 95)
        int skillIndex = fruit.getSkillIndex(skill.getId());
        if (skillIndex >= 0 && !profile.isSkillUnlocked(skillIndex)) {
            int req = PlayerProfile.getRequiredMasteryForSkill(skillIndex);
            String tierLabel = PlayerProfile.getSkillTierLabel(skillIndex);
            player.sendActionBar(Component.text(
                    tierLabel + " chưa mở khóa! Cần Thông Thạo Lv." + req + " (Hiện có: Lv." + profile.getFruitMastery() + ")",
                    NamedTextColor.RED
            ));
            return;
        }

        double remaining = profile.getRemainingCooldownSeconds(skill.getId());
        if (remaining > 0) {
            player.sendActionBar(Component.text(
                    String.format("%s đang hồi chiêu: %.1fs", skill.getDisplayName(), remaining),
                    NamedTextColor.RED
            ));
            return;
        }

        double staminaCost = DevilFruit.getTierAdjustedStamina(skill, Math.max(0, skillIndex));
        if (profile.getStamina() < staminaCost) {
            player.sendActionBar(Component.text(
                    "Không đủ Stamina! Cần " + (int) staminaCost + " Stamina.",
                    NamedTextColor.RED
            ));
            return;
        }

        double tierBonus = skillIndex == 3 ? 1.25 : (skillIndex >= 4 ? 1.45 : 1.0);
        boolean executed;
        try {
            profile.setActiveSkillDamageBonus(tierBonus);
            executed = skill.execute(plugin, player, profile);
            if (executed && skillIndex >= 2) {
                SkillEffects.triggerSpecialSkillEffect(plugin, player, profile, fruit, skillIndex);
            }
        } finally {
            profile.setActiveSkillDamageBonus(1.0);
        }

        if (executed) {
            profile.consumeStamina(staminaCost);
            double baseCd = DevilFruit.getTierAdjustedBaseCooldown(skill, Math.max(0, skillIndex));
            double cdMult = profile.getMasteryCooldownMultiplier();
            if ("gomu_gomu".equalsIgnoreCase(fruit.getId()) && profile.getActiveGomuGear() == 2) {
                cdMult *= 0.80; // Gear 2 tăng tốc tuần hoàn: giảm thêm 20% hồi chiêu Gomu!
            } else if ("ope_ope".equalsIgnoreCase(fruit.getId()) && profile.isOpeRoomActive()) {
                cdMult *= 0.85; // Trong không gian ROOM: giảm thêm 15% hồi chiêu Ope!
            }
            double effectiveCd = Math.max(0.8, baseCd * cdMult);
            profile.setCooldownSeconds(skill.getId(), effectiveCd);
            if (plugin.getScoreboardManager() != null) {
                plugin.getScoreboardManager().updatePlayer(player, profile);
            }
        }
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/listener/CombatListener.java',
      language: 'java',
      category: 'java',
      description: 'Xử lý chiến đấu: Sát thương Cận Chiến, Haki Vũ Trang, tự mở khóa Haki Vũ Trang & Quan Sát, Miễn nhiễm Logia, Né đòn Quan Sát, Yami & Yomi.',
      content: `package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.WeaponManager;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import com.onepiece.fruits.fruit.SkillEffects;
import org.bukkit.Material;
import org.bukkit.NamespacedKey;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.entity.Projectile;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.entity.EntityCombustEvent;
import org.bukkit.event.entity.EntityDamageByEntityEvent;
import org.bukkit.event.entity.EntityDamageEvent;
import org.bukkit.inventory.ItemStack;
import org.bukkit.persistence.PersistentDataType;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.projectiles.ProjectileSource;
import org.bukkit.util.Vector;

public final class CombatListener implements Listener {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final ProgressionManager progressionManager;
    private final NamespacedKey keyNpcRole;

    public CombatListener(OnePiecePlugin plugin, FruitManager fruitManager,
                          HakiManager hakiManager, ProgressionManager progressionManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.progressionManager = progressionManager;
        this.keyNpcRole = new NamespacedKey(plugin, "op_npc_role");
    }

    /**
     * Ngăn NPC Cướp Biển & Hải Quân bị cháy dưới ánh nắng ban ngày.
     */
    @EventHandler(priority = EventPriority.HIGH, ignoreCancelled = true)
    public void onNpcCombust(EntityCombustEvent event) {
        if (event.getEntity().getPersistentDataContainer().has(keyNpcRole, PersistentDataType.STRING)) {
            event.setCancelled(true);
        }
    }

    @EventHandler(priority = EventPriority.HIGH, ignoreCancelled = true)
    public void onEntityDamageByEntity(EntityDamageByEntityEvent event) {
        // Sát thương từ đạn súng đã xử lý sẵn Haki Vũ Trang, Né Quan Sát & Miễn nhiễm Logia bên WeaponManager
        if (WeaponManager.isProcessingBulletDamage()) {
            return;
        }

        Player attacker = resolvePlayerAttacker(event.getDamager());
        PlayerProfile attackerProfile = attacker != null ? fruitManager.getCachedProfile(attacker.getUniqueId()) : null;

        boolean directMelee = event.getDamager() instanceof Player
                && (event.getCause() == EntityDamageEvent.DamageCause.ENTITY_ATTACK
                || event.getCause() == EntityDamageEvent.DamageCause.ENTITY_SWEEP_ATTACK);

        // Cộng sát thương Dao Hải Tặc, Thuộc Tính Cận Chiến (Melee) & Haki Vũ Trang
        if (attackerProfile != null) {
            if (directMelee && plugin.getItemFactory() != null) {
                ItemStack hand = attacker.getInventory().getItemInMainHand();
                if ("PIRATE_DAGGER".equalsIgnoreCase(plugin.getItemFactory().getWeaponType(hand))) {
                    event.setDamage(event.getDamage() + 1.5);
                }
            }
            if (directMelee && attackerProfile.getMeleeStat() > 0) {
                event.setDamage(event.getDamage() + (attackerProfile.getMeleeStat() * 0.8));
            }
            if (attackerProfile.isArmamentActive()) {
                double mult = plugin.getConfig().getDouble("haki.armament.damage-multiplier", 1.35);
                double meleeHakiBonus = attackerProfile.getMeleeStat() * 0.35;
                event.setDamage((event.getDamage() * mult) + meleeHakiBonus);
            }
            // Tích lũy sát thương cận chiến để tự mở khóa Haki Vũ Trang
            if (directMelee && event.getEntity() instanceof LivingEntity && !event.getEntity().equals(attacker)) {
                progressionManager.recordMeleeDamage(attacker, attackerProfile, event.getDamage());
            }

            // Nội tại & Buff tấn công của 10 Chủng Tộc
            RaceType atkRace = RaceType.fromId(attackerProfile.getRaceId());
            if (atkRace != null) {
                double raceDmgMult = 1.0;
                if (directMelee) {
                    if (atkRace == RaceType.FISHMAN && attacker.isInWater()) {
                        raceDmgMult *= 1.10;
                    } else if (atkRace == RaceType.GIANT) {
                        raceDmgMult *= attackerProfile.isTitanFormActive() ? 1.16 : 1.08;
                    } else if (atkRace == RaceType.BUCCANEER) {
                        raceDmgMult *= attackerProfile.isAncientBloodActive() ? 1.18 : 1.10;
                    } else if (atkRace == RaceType.ONI) {
                        raceDmgMult *= 1.08;
                    }
                }
                if (attackerProfile.isAdaptationActive()) raceDmgMult *= 1.10;
                if (attackerProfile.isLimitBreakActive()) raceDmgMult *= 1.10;
                if (attackerProfile.isOniRageActive()) raceDmgMult *= 1.15;
                if (attackerProfile.isAwakenedDemonActive()) raceDmgMult *= 1.10;
                if (raceDmgMult > 1.0) {
                    event.setDamage(event.getDamage() * raceDmgMult);
                }

                // Nội tại Electro Body của Tộc Mink: xác suất giật điện + làm chậm ngắn
                if (atkRace == RaceType.MINK && directMelee && event.getEntity() instanceof LivingEntity target && !target.equals(attacker)) {
                    double procChance = attackerProfile.isSulongActive() ? 0.38 : 0.22;
                    if (Math.random() < procChance) {
                        double electroBonus = attackerProfile.isSulongActive() ? 4.0 : 2.5;
                        event.setDamage(event.getDamage() + electroBonus);
                        target.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 30, 0));
                        target.getWorld().spawnParticle(Particle.ELECTRIC_SPARK, target.getLocation().add(0, 1.0, 0), 12, 0.35, 0.45, 0.35, 0.06, null, true);
                        target.getWorld().playSound(target.getLocation(), Sound.ENTITY_LIGHTNING_BOLT_IMPACT, 0.35f, 1.85f);
                    }
                }
                if (plugin.getRaceManager() != null && event.getEntity() instanceof LivingEntity && !event.getEntity().equals(attacker)) {
                    plugin.getRaceManager().recordCombatDamageAndHit(attacker, attackerProfile, event.getDamage());
                }
            }

            // Nội tại tấn công đặc trưng của các Trái Ác Quỷ (khi không bị khóa bởi nước / Yami)
            if (directMelee && !attackerProfile.isSubmergedInDeepWater() && !attackerProfile.isFruitNullified()
                    && event.getEntity() instanceof LivingEntity target && !target.equals(attacker)) {
                String atkFruit = attackerProfile.getFruitId();
                if ("gomu_gomu".equalsIgnoreCase(atkFruit)) {
                    int g = attackerProfile.getActiveGomuGear();
                    if (g == 2) event.setDamage(event.getDamage() * 1.12);
                    else if (g == 3) {
                        event.setDamage(event.getDamage() * 1.24);
                        target.setVelocity(attacker.getLocation().getDirection().normalize().multiply(0.95).setY(0.35));
                    } else if (g == 4) {
                        event.setDamage(event.getDamage() * (attackerProfile.isGomuSnakeman() ? 1.22 : 1.30));
                        if (!attackerProfile.isGomuSnakeman()) {
                            target.setVelocity(attacker.getLocation().getDirection().normalize().multiply(1.15).setY(0.4));
                        }
                    } else if (g == 5) {
                        event.setDamage(event.getDamage() * 1.38);
                        target.setVelocity(attacker.getLocation().getDirection().normalize().multiply(1.25).setY(0.55));
                        target.getWorld().spawnParticle(Particle.CLOUD, target.getLocation().add(0, 1, 0), 10, 0.35, 0.35, 0.35, 0.05, null, true);
                    }
                } else if ("mera_mera".equalsIgnoreCase(atkFruit) || "magu_magu".equalsIgnoreCase(atkFruit)) {
                    target.setFireTicks(Math.max(target.getFireTicks(), "magu_magu".equalsIgnoreCase(atkFruit) ? 90 : 60));
                } else if ("goro_goro".equalsIgnoreCase(atkFruit) && Math.random() < 0.25) {
                    event.setDamage(event.getDamage() + 2.5);
                    target.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 35, 1));
                    target.getWorld().spawnParticle(Particle.ELECTRIC_SPARK, target.getLocation().add(0, 1, 0), 10, 0.35, 0.45, 0.35, 0.06, null, true);
                } else if ("suna_suna".equalsIgnoreCase(atkFruit)) {
                    Material below = attacker.getLocation().clone().add(0, -0.5, 0).getBlock().getType();
                    if (below == Material.SAND || below == Material.RED_SAND || below == Material.SANDSTONE) {
                        event.setDamage(event.getDamage() * 1.15);
                    }
                } else if ("yami_yami".equalsIgnoreCase(atkFruit)) {
                    attackerProfile.addStamina(8.0);
                    if (target instanceof Player vp) {
                        PlayerProfile vpProf = fruitManager.getCachedProfile(vp.getUniqueId());
                        if (vpProf != null) vpProf.nullifyFruitForSeconds(3);
                    }
                } else if ("gura_gura".equalsIgnoreCase(atkFruit) && Math.random() < 0.25) {
                    event.setDamage(event.getDamage() + 3.0);
                    target.getWorld().spawnParticle(Particle.EXPLOSION, target.getLocation().add(0, 1, 0), 1, 0.1, 0.1, 0.1, 0, null, true);
                    target.getWorld().playSound(target.getLocation(), Sound.BLOCK_GLASS_BREAK, 0.65f, 0.75f);
                    target.setVelocity(attacker.getLocation().getDirection().normalize().multiply(0.85).setY(0.32));
                } else if ("bomu_bomu".equalsIgnoreCase(atkFruit) && Math.random() < 0.25) {
                    event.setDamage(event.getDamage() + 3.0);
                    target.getWorld().spawnParticle(Particle.EXPLOSION, target.getLocation().add(0, 1, 0), 1, 0.15, 0.15, 0.15, 0, null, true);
                    target.getWorld().playSound(target.getLocation(), Sound.ENTITY_GENERIC_EXPLODE, 0.55f, 1.35f);
                } else if ("yuki_yuki".equalsIgnoreCase(atkFruit) && "yuki_monster".equals(attackerProfile.getActiveFruitForm())) {
                    target.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 50, 2));
                }
            }
        }

        if (!(event.getEntity() instanceof Player defender)) {
            return;
        }
        PlayerProfile defenderProfile = fruitManager.getCachedProfile(defender.getUniqueId());
        if (defenderProfile == null) return;

        // 1. Kiểm tra né đòn Haki Quan Sát
        if (hakiManager.tryObservationDodge(defender, defenderProfile)) {
            event.setCancelled(true);
            return;
        }

        // 1b. Kiểm tra tỷ lệ né đòn từ Chủng Tộc (Mink Sulong, Tộc Dài Body Control, Tộc Ba Mắt Mind Focus)
        RaceType defRace = RaceType.fromId(defenderProfile.getRaceId());
        if (defRace != null) {
            double dodgeChance = 0.0;
            if (defRace == RaceType.MINK && defenderProfile.isSulongActive()) dodgeChance += 0.18;
            if (defRace == RaceType.LONG_TRIBE) dodgeChance += defenderProfile.isBodyControlActive() ? 0.18 : 0.06;
            if (defRace == RaceType.THREE_EYE && defenderProfile.isMindFocusActive()) dodgeChance += 0.14;
            if (dodgeChance > 0.0 && Math.random() < Math.min(0.35, dodgeChance)) {
                event.setCancelled(true);
                defender.getWorld().spawnParticle(Particle.CLOUD, defender.getLocation().add(0, 1.0, 0), 10, 0.35, 0.4, 0.35, 0.04, null, true);
                defender.getWorld().playSound(defender.getLocation(), Sound.ENTITY_PHANTOM_FLAP, 0.7f, 1.55f);
                defender.sendActionBar(Component.text("★ Phản xạ Chủng Tộc: Né đòn thành công!", defRace.getColor()));
                return;
            }
        }

        DevilFruit defenderFruit = fruitManager.getFruit(defenderProfile.getFruitId());
        boolean attackerHasArmament = attackerProfile != null && attackerProfile.isArmamentActive();

        // 2. Hệ Logia miễn nhiễm sát thương vật lý nếu kẻ địch không bật Haki Vũ Trang (và không bị nước/Yami khóa)
        if (defenderFruit != null && defenderFruit.isLogiaIntangible()
                && !defenderProfile.isSubmergedInDeepWater()
                && !defenderProfile.isFruitNullified()) {
            boolean isPhysical = event.getCause() == EntityDamageEvent.DamageCause.ENTITY_ATTACK
                    || event.getCause() == EntityDamageEvent.DamageCause.ENTITY_SWEEP_ATTACK
                    || event.getCause() == EntityDamageEvent.DamageCause.PROJECTILE;
            if (isPhysical && !attackerHasArmament) {
                event.setCancelled(true);
                Particle p = defenderFruit.getLogiaParticle();
                if (p == Particle.DUST) {
                    defender.getWorld().spawnParticle(Particle.CLOUD, defender.getLocation().add(0, 1, 0), 14, 0.4, 0.6, 0.4, 0.03);
                } else {
                    defender.getWorld().spawnParticle(p, defender.getLocation().add(0, 1, 0), 16, 0.4, 0.6, 0.4, 0.04);
                }
                defender.getWorld().playSound(defender.getLocation(), Sound.ENTITY_BLAZE_SHOOT, 0.55f, 1.5f);
                if (attacker != null) {
                    attacker.sendActionBar(Component.text("Đòn đánh xuyên qua cơ thể Logia! Hãy bật Haki Vũ Trang.", NamedTextColor.RED));
                }
                return;
            }
        }

        // 3. Yami Yami dị biệt chịu thêm sát thương
        if (defenderFruit != null && defenderFruit.takesExtraDamageAsYami()) {
            event.setDamage(event.getDamage() * 1.35);
        }

        // 3b. Nội tại phòng thủ & phản đòn của các Trái Ác Quỷ (Mochi né, Nikyu phản, Bari giáp, Magu gai lửa, Gomu Gear 4/5)
        if (defenderFruit != null && !defenderProfile.isSubmergedInDeepWater() && !defenderProfile.isFruitNullified()) {
            String defFruitId = defenderFruit.getId();
            if ("mochi_mochi".equalsIgnoreCase(defFruitId) && Math.random() < 0.18) {
                event.setCancelled(true);
                defender.getWorld().spawnParticle(Particle.CLOUD, defender.getLocation().add(0, 1.0, 0), 12, 0.4, 0.45, 0.4, 0.04, null, true);
                defender.getWorld().playSound(defender.getLocation(), Sound.ENTITY_SLIME_SQUISH, 0.8f, 1.35f);
                defender.sendActionBar(Component.text("★ Mochi Biến Dạng: Đã né đòn bằng Paramecia Đặc Biệt!", NamedTextColor.WHITE));
                return;
            }
            if ("gomu_gomu".equalsIgnoreCase(defFruitId)) {
                int gear = defenderProfile.getActiveGomuGear();
                if (gear == 4 && defenderProfile.isGomuSnakeman() && Math.random() < 0.18) {
                    event.setCancelled(true);
                    defender.getWorld().spawnParticle(Particle.CLOUD, defender.getLocation().add(0, 1.0, 0), 10, 0.35, 0.4, 0.35, 0.05, null, true);
                    defender.sendActionBar(Component.text("★ Gear 4 Snakeman: Né đòn siêu tốc!", NamedTextColor.LIGHT_PURPLE));
                    return;
                }
                if (gear == 4 && !defenderProfile.isGomuSnakeman()) {
                    event.setDamage(event.getDamage() * 0.80); // Boundman đàn hồi giảm 20%
                } else if (gear == 5) {
                    event.setDamage(event.getDamage() * 0.78); // Nika cơ thể hoạt hình đàn hồi giảm 22%
                }
            }
            if ("bari_bari".equalsIgnoreCase(defFruitId)) {
                event.setDamage(event.getDamage() * 0.88); // -12% sát thương vật lý nội tại
            }
            if ("magu_magu".equalsIgnoreCase(defFruitId) && event.getDamager() instanceof LivingEntity meleeAtk && !meleeAtk.equals(defender)) {
                meleeAtk.setFireTicks(Math.max(meleeAtk.getFireTicks(), 60));
            }
            if ("nikyu_nikyu".equalsIgnoreCase(defFruitId) && event.getDamager() instanceof LivingEntity meleeAtk && !meleeAtk.equals(defender) && Math.random() < 0.20) {
                Vector repel = meleeAtk.getLocation().toVector().subtract(defender.getLocation().toVector());
                if (repel.lengthSquared() < 0.01) repel = defender.getLocation().getDirection();
                meleeAtk.setVelocity(repel.normalize().multiply(1.15).setY(0.35));
                meleeAtk.damage(Math.min(4.0, event.getDamage() * 0.25), defender);
                defender.getWorld().playSound(defender.getLocation(), Sound.ENTITY_WARDEN_SONIC_BOOM, 0.45f, 1.6f);
            }
        }

        // 4. Giảm sát thương nhận vào khi người phòng thủ bật Haki Vũ Trang
        if (defenderProfile.isArmamentActive()) {
            double reduction = plugin.getConfig().getDouble("haki.armament.damage-reduction", 0.25);
            event.setDamage(event.getDamage() * (1.0 - reduction));
        }

        // 5. Phòng thủ & nội tại giảm sát thương của Chủng Tộc (không bao giờ miễn nhiễm 100%)
        if (defRace != null) {
            double defMult = 1.0;
            if (defRace == RaceType.LUNARIAN) {
                if (!defenderProfile.isLunarianSpeedMode()) defMult *= 0.80; // Defense Mode -20%
                if (defenderProfile.isFlameGuardActive()) defMult *= 0.75;   // Flame Guard -25%
            } else if (defRace == RaceType.BUCCANEER) {
                defMult *= 0.92; // -8% physical
                if (defenderProfile.isIronWillActive()) defMult *= 0.80;
            } else if (defRace == RaceType.GIANT) {
                if (defenderProfile.isIronBodyActive()) defMult *= 0.80;
                if (defenderProfile.isTitanFormActive()) defMult *= 0.88;
            } else if (defRace == RaceType.ONI) {
                if (defenderProfile.isOniRageActive()) defMult *= 1.10; // Nhận thêm +10% dmg khi cuồng nộ
                if (defenderProfile.isDemonSpiritActive()) {
                    AttributeInstance maxAttr = defender.getAttribute(Attribute.MAX_HEALTH);
                    double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                    defMult *= (defender.getHealth() / Math.max(1.0, maxHp) <= 0.35) ? 0.65 : 0.75;
                }
            } else if (defRace == RaceType.LONG_TRIBE) {
                if (defenderProfile.isBodyControlActive()) defMult *= 0.85;
            }
            defMult = Math.max(0.35, defMult);
            event.setDamage(event.getDamage() * defMult);
        }
    }

    @EventHandler(priority = EventPriority.HIGH, ignoreCancelled = true)
    public void onGeneralDamage(EntityDamageEvent event) {
        if (!(event.getEntity() instanceof Player player)) return;
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return;
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());

        EntityDamageEvent.DamageCause cause = event.getCause();

        // Nội tại môi trường Chủng Tộc: Lunarian kháng lửa/dung nham, Skypiean giảm sát thương rơi
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race == RaceType.LUNARIAN && (cause == EntityDamageEvent.DamageCause.FIRE
                || cause == EntityDamageEvent.DamageCause.FIRE_TICK
                || cause == EntityDamageEvent.DamageCause.LAVA)) {
            event.setCancelled(true);
            return;
        }
        if (race == RaceType.SKYPIEAN && cause == EntityDamageEvent.DamageCause.FALL) {
            event.setDamage(event.getDamage() * 0.55);
        }

        // Miễn nhiễm nguyên tố theo từng Trái Ác Quỷ
        if (fruit != null) {
            if (fruit.isImmuneToFire() && (cause == EntityDamageEvent.DamageCause.FIRE
                    || cause == EntityDamageEvent.DamageCause.FIRE_TICK
                    || cause == EntityDamageEvent.DamageCause.LAVA)) {
                event.setCancelled(true);
                return;
            }
            if (fruit.isImmuneToPoison() && (cause == EntityDamageEvent.DamageCause.POISON
                    || cause == EntityDamageEvent.DamageCause.WITHER)) {
                event.setCancelled(true);
                return;
            }
            if (fruit.isImmuneToExplosion() && (cause == EntityDamageEvent.DamageCause.BLOCK_EXPLOSION
                    || cause == EntityDamageEvent.DamageCause.ENTITY_EXPLOSION)) {
                event.setCancelled(true);
                return;
            }
            if (fruit.isImmuneToLightning() && cause == EntityDamageEvent.DamageCause.LIGHTNING) {
                event.setCancelled(true);
                return;
            }
            if (cause == EntityDamageEvent.DamageCause.FALL) {
                if (fruit.isImmuneToFall()
                        || "gasu_gasu".equals(fruit.getId())
                        || "tori_falcon".equals(fruit.getId())
                        || "ryu_pteranodon".equals(fruit.getId())
                        || "tori_phoenix".equals(fruit.getId())
                        || ("gomu_gomu".equals(fruit.getId()) && profile.getActiveGomuGear() == 5)
                        || profile.isFruitFlightActive()) {
                    event.setCancelled(true);
                    return;
                }
                if ("gomu_gomu".equals(fruit.getId())) {
                    event.setDamage(event.getDamage() * 0.25);
                } else if ("zushi_zushi".equals(fruit.getId())) {
                    event.setDamage(event.getDamage() * 0.50);
                }
            }

            // Nội tại Goro Goro no Mi: Tự kích tim bằng điện (Enel Heart Restart) khi nhận đòn chí tử (hồi chiêu 240s)
            if ("goro_goro".equals(fruit.getId())
                    && !profile.isSubmergedInDeepWater()
                    && !profile.isFruitNullified()
                    && profile.canUseGoroRevive()
                    && player.getHealth() - event.getFinalDamage() <= 0.0) {
                event.setCancelled(true);
                profile.markGoroReviveUsed(240);
                AttributeInstance maxAttr = player.getAttribute(Attribute.MAX_HEALTH);
                double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                player.setHealth(Math.max(4.0, maxHp * 0.35));
                player.getWorld().strikeLightningEffect(player.getLocation());
                player.getWorld().spawnParticle(Particle.ELECTRIC_SPARK, player.getLocation().add(0, 1, 0), 36, 0.7, 1.0, 0.7, 0.08, null, true);
                player.getWorld().playSound(player.getLocation(), Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 1.0f, 1.3f);
                player.sendMessage(plugin.prefix().append(
                        Component.text("★ Goro Goro no Mi: Tự kích nhịp tim bằng dòng điện 200 triệu vôn! (Hồi chiêu 240s)", NamedTextColor.AQUA)
                ));
                return;
            }

            // Nội tại Tori Phoenix: Tự bùng lửa xanh tái sinh hồi 40% máu khi tụt xuống dưới 25% HP (hồi chiêu 45s)
            if ("tori_phoenix".equals(fruit.getId())
                    && !profile.isSubmergedInDeepWater()
                    && !profile.isFruitNullified()
                    && profile.canUsePhoenixAutoHeal()) {
                AttributeInstance maxAttr = player.getAttribute(Attribute.MAX_HEALTH);
                double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                double afterHp = player.getHealth() - event.getFinalDamage();
                if (afterHp > 0.0 && afterHp <= maxHp * 0.25) {
                    profile.markPhoenixAutoHealUsed(45);
                    player.setHealth(Math.min(maxHp, Math.max(4.0, afterHp) + (maxHp * 0.40)));
                    player.addPotionEffect(new PotionEffect(PotionEffectType.REGENERATION, 80, 2, true, false));
                    SkillEffects.spawnRing(player.getWorld(), player.getLocation(), 3.2, 22, Particle.SOUL_FIRE_FLAME, null);
                    player.getWorld().playSound(player.getLocation(), Sound.ENTITY_BLAZE_SHOOT, 0.9f, 1.4f);
                    player.sendActionBar(Component.text("★ Ngọn Lửa Tái Sinh Phượng Hoàng tự chữa lành!", NamedTextColor.AQUA));
                }
            }

            // Nội tại Yomi Yomi no Mi: Tự hồi sinh 1 lần khi nhận đòn chí tử (cooldown 180s)
            if ("yomi_yomi".equals(fruit.getId())
                    && !profile.isSubmergedInDeepWater()
                    && profile.canUseYomiRevive()
                    && player.getHealth() - event.getFinalDamage() <= 0.0) {
                event.setCancelled(true);
                profile.markYomiReviveUsed(180);
                AttributeInstance maxAttr = player.getAttribute(Attribute.MAX_HEALTH);
                double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                player.setHealth(Math.max(4.0, maxHp * 0.5));
                player.getWorld().spawnParticle(Particle.SOUL_FIRE_FLAME, player.getLocation().add(0, 1, 0), 35, 0.7, 1.0, 0.7, 0.06);
                player.getWorld().playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.2f);
                player.sendMessage(plugin.prefix().append(
                        Component.text("Yomi Yomi no Mi: Linh hồn bạn đã quay trở lại thân xác! (Hồi chiêu 180s)", NamedTextColor.AQUA)
                ));
                return;
            }
        }

        // Tích lũy sát thương sống sót để tự mở khóa Haki Quan Sát
        if (!event.isCancelled() && player.getHealth() - event.getFinalDamage() > 0.0) {
            progressionManager.recordDamageTaken(player, profile, Math.min(20.0, event.getFinalDamage()));
        }
    }

    private Player resolvePlayerAttacker(Entity damager) {
        if (damager instanceof Player p) return p;
        if (damager instanceof Projectile proj) {
            ProjectileSource src = proj.getShooter();
            if (src instanceof Player p) return p;
        }
        return null;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/task/PassiveTickTask.java',
      language: 'java',
      category: 'java',
      description: 'Tác vụ định kỳ 0.5 giây: kiểm tra nước sâu > 1 block, trừ/hồi Stamina, nạp lượt né Quan Sát, hiệu ứng Zoan và cập nhật BossBar/ActionBar.',
      content: `package com.onepiece.fruits.task;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.SkillEffects;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.GameMode;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.block.Block;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.scheduler.BukkitRunnable;
import org.bukkit.util.Vector;

public final class PassiveTickTask extends BukkitRunnable {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private int tickCycle = 0;

    public PassiveTickTask(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
    }

    @Override
    public void run() {
        tickCycle++;
        boolean waterEnabled = plugin.getConfig().getBoolean("water-weakness.enabled", true);
        double sinkVel = plugin.getConfig().getDouble("water-weakness.sink-velocity", 0.14);
        double baseRegenPerSec = plugin.getConfig().getDouble("stamina.regen-per-second", 8.0);
        double armamentDrainHalfSec = plugin.getConfig().getDouble("haki.armament.drain-per-second", 5.0) * 0.5;
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        long rechargeMs = plugin.getConfig().getLong("haki.observation.dodge-recharge-seconds", 12L) * 1000L;

        long now = System.currentTimeMillis();

        for (Player player : Bukkit.getOnlinePlayers()) {
            PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
            if (profile == null) continue;

            // 1. Nhược điểm nước sâu > 1 block (chỉ áp dụng nếu người chơi đang sở hữu Trái Ác Quỷ)
            // LƯU Ý CANON: Người Cá ăn Trái Ác Quỷ vẫn thở được dưới nước nhưng VẪN CHỊU lời nguyền biển (yếu, chậm, khóa chiêu, chìm)!
            boolean hasDevilFruit = fruitManager.getFruit(profile.getFruitId()) != null;
            boolean deepWater = waterEnabled && hasDevilFruit && isInDeepWater(player);
            profile.setSubmergedInDeepWater(deepWater);
            if (deepWater) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.WEAKNESS, 30, 2, true, false));
                if (profile.isZoanHybridActive() || profile.getActiveGomuGear() > 1 || !profile.getActiveFruitForm().isEmpty()) {
                    profile.setZoanHybridActive(false);
                    profile.clearFruitFormStates();
                    if (plugin.getVisualAuraManager() != null) {
                        plugin.getVisualAuraManager().updatePlayerScale(player, profile);
                    }
                }
                if (profile.isFruitFlightGranted()) {
                    profile.setFruitFlightGranted(false);
                    if (!profile.isFlameFlightActive()
                            && player.getGameMode() != GameMode.CREATIVE
                            && player.getGameMode() != GameMode.SPECTATOR) {
                        player.setFlying(false);
                        player.setAllowFlight(false);
                    }
                }
                Vector v = player.getVelocity();
                if (v.getY() > -sinkVel) {
                    v.setY(-sinkVel);
                    player.setVelocity(v);
                }
            }

            // 1a. Quản lý hết giờ bay của Trái Ác Quỷ (an toàn tuyệt đối, không ảnh hưởng Creative hay Lunarian)
            if (profile.isFruitFlightGranted() && !profile.isFruitFlightActive()) {
                profile.setFruitFlightGranted(false);
                if (!profile.isFlameFlightActive()
                        && player.getGameMode() != GameMode.CREATIVE
                        && player.getGameMode() != GameMode.SPECTATOR) {
                    player.setFlying(false);
                    player.setAllowFlight(false);
                }
            } else if (profile.isFruitFlightActive() && !deepWater && !profile.isFruitNullified()) {
                if (!player.getAllowFlight()) {
                    player.setAllowFlight(true);
                }
            }

            // 1b. Nội tại & nhiệm vụ di chuyển của 10 Chủng Tộc (chạy mỗi 0.5 giây)
            if (plugin.getRaceManager() != null) {
                plugin.getRaceManager().tickRacePassives(player, profile, hasDevilFruit);
            }

            // 2. Quản lý Stamina (tốc độ hồi tăng theo Thuộc Tính Thể Lực)
            double drain = 0.0;
            if (profile.isArmamentActive()) {
                drain += armamentDrainHalfSec;
            }
            if (profile.isZoanHybridActive()) {
                drain += 1.5;
            }

            if (drain > 0.0) {
                if (!profile.consumeStamina(drain)) {
                    if (profile.isArmamentActive()) {
                        profile.setArmamentActive(false);
                        player.sendMessage(plugin.prefix().append(
                                Component.text("Cạn Stamina! Haki Vũ Trang đã tự tắt.", NamedTextColor.RED)));
                    }
                    if (profile.isZoanHybridActive()) {
                        profile.setZoanHybridActive(false);
                        if (plugin.getVisualAuraManager() != null) {
                            plugin.getVisualAuraManager().updatePlayerScale(player, profile);
                        }
                        player.sendMessage(plugin.prefix().append(
                                Component.text("Cạn Stamina! Đã trở về dạng người thường.", NamedTextColor.RED)));
                    }
                }
            } else if (!deepWater) {
                double regenHalfSec = (baseRegenPerSec + (profile.getStaminaStat() * 0.8)) * 0.5;
                profile.addStamina(regenHalfSec);
            }

            // 2b. Hồi máu thưởng từ Thuộc Tính Thể Chất (mỗi 1 giây khi không ở dưới nước sâu)
            if (tickCycle % 2 == 0 && !deepWater && !player.isDead() && profile.getVitality() > 0 && player.getFoodLevel() >= 10) {
                AttributeInstance maxHpAttr = player.getAttribute(Attribute.MAX_HEALTH);
                double maxHp = maxHpAttr != null ? maxHpAttr.getValue() : 20.0;
                if (player.getHealth() > 0.0 && player.getHealth() < maxHp) {
                    double heal = Math.min(2.0, profile.getVitality() * 0.08);
                    player.setHealth(Math.min(maxHp, player.getHealth() + heal));
                }
            }

            // 3. Hồi lượt né đòn Haki Quan Sát
            if (profile.getObservationDodges() < maxDodges && (now - profile.getLastDodgeRechargeMs()) >= rechargeMs) {
                profile.setObservationDodges(profile.getObservationDodges() + 1);
                profile.setLastDodgeRechargeMs(now);
            }

            // 4. Hiệu ứng Zoan Bán Thú & Nội tại định kỳ của 32 Trái Ác Quỷ
            DevilFruit activeFruit = fruitManager.getFruit(profile.getFruitId());
            if (activeFruit != null && !deepWater && !profile.isFruitNullified()) {
                if (profile.isZoanHybridActive()) {
                    activeFruit.onZoanHybridTick(player, profile);
                }
                tickDevilFruitPassives(player, profile, activeFruit);
            }

            // 5. Cập nhật BossBar Stamina + ActionBar Radar + Bảng chỉ số & đếm ngược hồi chiêu cạnh phải
            hakiManager.updateStaminaHud(player, profile);
            if (plugin.getScoreboardManager() != null) {
                plugin.getScoreboardManager().updatePlayer(player, profile);
            }
        }
    }

    private void tickDevilFruitPassives(Player player, PlayerProfile profile, DevilFruit fruit) {
        String id = fruit.getId();
        Location loc = player.getLocation();

        // 1. Gomu Gear 2/3/4/5 buffs định kỳ
        if ("gomu_gomu".equalsIgnoreCase(id)) {
            int gear = profile.getActiveGomuGear();
            if (gear == 2) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 1, true, false));
            } else if (gear == 3) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 1, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 0, true, false));
            } else if (gear == 4) {
                if (profile.isGomuSnakeman()) {
                    player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 3, true, false));
                    player.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 1, true, false));
                } else {
                    player.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 2, true, false));
                    player.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 1, true, false));
                    player.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 2, true, false));
                }
            } else if (gear == 5) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.RESISTANCE, 30, 1, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.REGENERATION, 30, 1, true, false));
                // Nhịp Trống Giải Phóng: tự hồi thêm +3 Stamina/0.5s
                profile.addStamina(3.0);
            }
            return;
        }

        // 2. Hie Hie no Mi: Ice Walk — đóng băng mặt nước dưới chân khi đi trên biển (chỉ khi không lặn sâu)
        if ("hie_hie".equalsIgnoreCase(id) && !player.isSneaking()) {
            Block below = loc.clone().add(0, -1.0, 0).getBlock();
            if (below.getType() == Material.WATER && loc.getBlock().getType() != Material.WATER) {
                SkillEffects.freezeNearbyWaterTemporary(plugin, loc, 2);
            }
        }

        // 3. Pika Pika: Tốc độ ánh sáng thường trực
        if ("pika_pika".equalsIgnoreCase(id)) {
            player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 0, true, false));
        }

        // 4. Magu Magu: Bơi cực nhanh trong dung nham + Mera hồi stamina gần lửa/lava
        if ("magu_magu".equalsIgnoreCase(id)) {
            player.addPotionEffect(new PotionEffect(PotionEffectType.FIRE_RESISTANCE, 40, 0, true, false));
            if (loc.getBlock().getType() == Material.LAVA) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 1, true, false));
            }
        } else if ("mera_mera".equalsIgnoreCase(id)) {
            Material cur = loc.getBlock().getType();
            Material below = loc.clone().add(0, -1.0, 0).getBlock().getType();
            if (cur == Material.FIRE || cur == Material.LAVA || below == Material.MAGMA_BLOCK || below == Material.CAMPFIRE) {
                profile.addStamina(3.5);
            }
        }

        // 5. Suna Suna: Tăng tốc độ khi đứng trên cát / sa mạc
        if ("suna_suna".equalsIgnoreCase(id)) {
            Material below = loc.clone().add(0, -0.5, 0).getBlock().getType();
            if (below == Material.SAND || below == Material.RED_SAND || below == Material.SANDSTONE) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 30, 0, true, false));
            }
        }

        // 6. Yomi Yomi: Chạy trên mặt nước khi đang nước rút (Brook's lightweight sprint)
        if ("yomi_yomi".equalsIgnoreCase(id) && player.isSprinting() && !player.isSneaking()) {
            Block below = loc.clone().add(0, -0.45, 0).getBlock();
            if (below.getType() == Material.WATER && loc.getBlock().getType() != Material.WATER) {
                Vector v = player.getVelocity();
                if (v.getY() < 0.08) {
                    v.setY(0.10);
                    player.setVelocity(v);
                }
                player.addPotionEffect(new PotionEffect(PotionEffectType.SPEED, 25, 1, true, false));
                player.getWorld().spawnParticle(Particle.SPLASH, loc.clone().add(0, 0.1, 0), 4, 0.25, 0.05, 0.25, 0.02, null, true);
            }
        }

        // 7. Hào quang chiến đấu định kỳ cho các Hình Thái Đặc Biệt (mỗi 1 giây)
        String form = profile.getActiveFruitForm();
        if (tickCycle % 2 == 0 && !form.isEmpty()) {
            if ("doku_demon".equals(form)) {
                for (Entity e : player.getWorld().getNearbyEntities(loc, 4.2, 3.0, 4.2)) {
                    if (e instanceof LivingEntity target && !target.equals(player)) {
                        SkillEffects.dealSkillDamage(plugin, player, profile, target, 2.5, 0.15,
                                new PotionEffect(PotionEffectType.POISON, 60, 1),
                                new PotionEffect(PotionEffectType.WITHER, 45, 0));
                    }
                }
            } else if ("seiryu_flame_dragon".equals(form)) {
                for (Entity e : player.getWorld().getNearbyEntities(loc, 4.8, 3.5, 4.8)) {
                    if (e instanceof LivingEntity target && !target.equals(player)) {
                        SkillEffects.dealSkillDamage(plugin, player, profile, target, 3.2, 0.35);
                        target.setFireTicks(Math.max(target.getFireTicks(), 80));
                    }
                }
            } else if ("gasu_shinokuni".equals(form)) {
                for (Entity e : player.getWorld().getNearbyEntities(loc, 4.0, 3.0, 4.0)) {
                    if (e instanceof LivingEntity target && !target.equals(player)) {
                        target.addPotionEffect(new PotionEffect(PotionEffectType.POISON, 50, 1));
                        target.addPotionEffect(new PotionEffect(PotionEffectType.WEAKNESS, 50, 0));
                    }
                }
            }
        }
    }

    /**
     * Kiểm tra người chơi có đang đứng trong nước sâu hơn 1 block hay không.
     */
    private boolean isInDeepWater(Player player) {
        Location loc = player.getLocation();
        Material feet = loc.getBlock().getType();
        Material body = loc.clone().add(0, 1.0, 0).getBlock().getType();
        Material below = loc.clone().add(0, -1.0, 0).getBlock().getType();
        if (feet != Material.WATER) {
            return false;
        }
        return body == Material.WATER || below == Material.WATER;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/command/FruitCommand.java',
      language: 'java',
      category: 'java',
      description: 'Lệnh /fruit (info, book, list, give, random, reload) kèm TabCompleter đầy đủ.',
      content: `package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.GameMode;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.ArrayList;
import java.util.List;

public final class FruitCommand implements CommandExecutor, TabCompleter {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final EncyclopediaGUI encyclopediaGUI;

    public FruitCommand(OnePiecePlugin plugin, FruitManager fruitManager,
                        HakiManager hakiManager, EncyclopediaGUI encyclopediaGUI) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.encyclopediaGUI = encyclopediaGUI;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (args.length == 0) {
            sendHelp(sender);
            return true;
        }

        String sub = args[0].toLowerCase();
        switch (sub) {
            case "info" -> handleInfo(sender);
            case "book" -> handleBook(sender);
            case "list" -> handleList(sender);
            case "give" -> handleGive(sender, args);
            case "random" -> handleRandom(sender, args);
            case "clear" -> handleClear(sender, args);
            case "remover" -> handleRemover(sender);
            case "reload" -> handleReload(sender);
            default -> sendHelp(sender);
        }
        return true;
    }

    private void handleInfo(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể dùng /fruit info.");
            return;
        }
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Đang nạp dữ liệu của bạn...", NamedTextColor.YELLOW)));
            return;
        }
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        player.sendMessage(Component.text("========== HỒ SƠ HẢI TẶC ==========", NamedTextColor.GOLD));
        if (fruit != null) {
            player.sendMessage(Component.text("Trái Ác Quỷ: ", NamedTextColor.GRAY)
                    .append(Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ")", fruit.getType().getColor())));
            player.sendMessage(Component.text("Hệ: ", NamedTextColor.GRAY)
                    .append(Component.text(fruit.getType().getDisplayName(), fruit.getType().getColor())));
            player.sendMessage(Component.text("Nội tại: ", NamedTextColor.GRAY)
                    .append(Component.text(fruit.getPassiveSummary(), NamedTextColor.WHITE)));
            StringBuilder skills = new StringBuilder();
            for (Skill s : fruit.getSkills()) {
                if (!skills.isEmpty()) skills.append(", ");
                skills.append(s.getDisplayName());
            }
            player.sendMessage(Component.text("Chiêu thức: ", NamedTextColor.GRAY)
                    .append(Component.text(skills.toString(), NamedTextColor.YELLOW)));
        } else {
            player.sendMessage(Component.text("Trái Ác Quỷ: ", NamedTextColor.GRAY)
                    .append(Component.text("Không có (Bơi tự do, không bị yếu dưới nước)", NamedTextColor.AQUA)));
        }
        player.sendMessage(Component.text(
                String.format("Stamina: %.0f/%.0f | Haki Vũ Trang Lv.%d | Quan Sát Lv.%d | Bá Vương Lv.%d",
                        profile.getStamina(), profile.getMaxStamina(),
                        profile.getArmamentLevel(), profile.getObservationLevel(), profile.getConquerorLevel()),
                NamedTextColor.AQUA
        ));
    }

    private void handleBook(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể mở Bách Khoa Trái Ác Quỷ.");
            return;
        }
        encyclopediaGUI.openCatalog(player, null, true, 0);
    }

    private void handleList(CommandSender sender) {
        String joined = String.join(", ", fruitManager.getAllFruitIds());
        sender.sendMessage(plugin.prefix().append(
                Component.text("32 Trái Ác Quỷ đang kích hoạt (" + fruitManager.getRegisteredFruitCount() + "): ", NamedTextColor.GOLD)
        ).append(Component.text(joined, NamedTextColor.WHITE)));
    }

    private void handleGive(CommandSender sender, String[] args) {
        if (!sender.hasPermission("onepiece.admin")) {
            sender.sendMessage(plugin.prefix().append(Component.text("Bạn không có quyền onepiece.admin!", NamedTextColor.RED)));
            return;
        }
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /fruit give <player> <fruit_id>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = Bukkit.getPlayerExact(args[1]);
        if (target == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tìm thấy người chơi: " + args[1], NamedTextColor.RED)));
            return;
        }
        DevilFruit fruit = fruitManager.getFruit(args[2]);
        if (fruit == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tìm thấy fruit_id: " + args[2] + " (dùng /fruit list để xem)", NamedTextColor.RED)));
            return;
        }
        fruitManager.assignFruit(target, fruit, false);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã cấp trái " + fruit.getJapaneseName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleRandom(CommandSender sender, String[] args) {
        if (!sender.hasPermission("onepiece.admin")) {
            sender.sendMessage(plugin.prefix().append(Component.text("Bạn không có quyền onepiece.admin!", NamedTextColor.RED)));
            return;
        }
        if (args.length < 2) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /fruit random <player>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = Bukkit.getPlayerExact(args[1]);
        if (target == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tìm thấy người chơi: " + args[1], NamedTextColor.RED)));
            return;
        }
        DevilFruit picked = fruitManager.getRandomFruit();
        fruitManager.assignFruit(target, picked, false);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã random trái " + picked.getJapaneseName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleClear(CommandSender sender, String[] args) {
        if (args.length >= 2) {
            if (!sender.hasPermission("onepiece.admin")) {
                sender.sendMessage(plugin.prefix().append(Component.text("Bạn không có quyền onepiece.admin!", NamedTextColor.RED)));
                return;
            }
            Player target = Bukkit.getPlayerExact(args[1]);
            if (target == null) {
                sender.sendMessage(plugin.prefix().append(Component.text("Không tìm thấy người chơi: " + args[1], NamedTextColor.RED)));
                return;
            }
            fruitManager.clearFruit(target, true);
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Đã xóa Trái Ác Quỷ của " + target.getName() + ".", NamedTextColor.GREEN)
            ));
            return;
        }
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Cách dùng từ console: /fruit clear <player>");
            return;
        }
        if (player.getGameMode() != GameMode.CREATIVE && !player.hasPermission("onepiece.admin")) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Lệnh /fruit clear chỉ dùng được trong chế độ Sáng tạo (Creative) hoặc quyền onepiece.admin!", NamedTextColor.RED)
            ));
            return;
        }
        fruitManager.clearFruit(player, true);
    }

    private void handleRemover(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể nhận Đá Hải Lâu Tẩy Trái.");
            return;
        }
        if (player.getGameMode() != GameMode.CREATIVE && !player.hasPermission("onepiece.admin")) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Chỉ nhận được Đá Hải Lâu Tẩy Trái khi đang ở chế độ Sáng tạo (Creative) hoặc có quyền onepiece.admin!", NamedTextColor.RED)
            ));
            return;
        }
        fruitManager.giveFruitRemoverItem(player);
        player.sendMessage(plugin.prefix().append(
                Component.text("Đã cấp vật phẩm Đá Hải Lâu Tẩy Trái (Sáng Tạo) vào túi đồ!", NamedTextColor.AQUA)
        ));
    }

    private void handleReload(CommandSender sender) {
        if (!sender.hasPermission("onepiece.admin")) {
            sender.sendMessage(plugin.prefix().append(Component.text("Bạn không có quyền onepiece.admin!", NamedTextColor.RED)));
            return;
        }
        plugin.reloadConfig();
        sender.sendMessage(plugin.prefix().append(Component.text("Đã nạp lại config.yml thành công!", NamedTextColor.GREEN)));
    }

    private void sendHelp(CommandSender sender) {
        sender.sendMessage(plugin.prefix().append(Component.text("Lệnh Trái Ác Quỷ:", NamedTextColor.GOLD)));
        sender.sendMessage(Component.text("  /fruit info - Xem trái hiện tại & thông số Haki", NamedTextColor.GRAY));
        sender.sendMessage(Component.text("  /fruit book - Mở Sách Bách Khoa 126 Trái Ác Quỷ", NamedTextColor.GRAY));
        sender.sendMessage(Component.text("  /fruit list - Xem danh sách 32 fruit_id", NamedTextColor.GRAY));
        boolean canCreative = sender.hasPermission("onepiece.admin")
                || (sender instanceof Player p && p.getGameMode() == GameMode.CREATIVE);
        if (canCreative) {
            sender.sendMessage(Component.text("  /fruit remover - Nhận Đá Hải Lâu Tẩy Trái (Chế độ Sáng tạo)", NamedTextColor.AQUA));
            sender.sendMessage(Component.text("  /fruit clear [player] - Xóa Trái Ác Quỷ hiện tại", NamedTextColor.AQUA));
        }
        if (sender.hasPermission("onepiece.admin")) {
            sender.sendMessage(Component.text("  /fruit give <player> <fruit_id> - Cấp trái", NamedTextColor.YELLOW));
            sender.sendMessage(Component.text("  /fruit random <player> - Random lại trái mới", NamedTextColor.YELLOW));
            sender.sendMessage(Component.text("  /fruit reload - Tải lại cấu hình", NamedTextColor.YELLOW));
        }
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (args.length == 1) {
            List<String> subs = new ArrayList<>(List.of("info", "book", "list"));
            boolean canCreative = sender.hasPermission("onepiece.admin")
                    || (sender instanceof Player p && p.getGameMode() == GameMode.CREATIVE);
            if (canCreative) {
                subs.addAll(List.of("remover", "clear"));
            }
            if (sender.hasPermission("onepiece.admin")) {
                subs.addAll(List.of("give", "random", "reload"));
            }
            return subs.stream().filter(s -> s.startsWith(args[0].toLowerCase())).toList();
        }
        if (args.length == 2 && (args[0].equalsIgnoreCase("give")
                || args[0].equalsIgnoreCase("random")
                || args[0].equalsIgnoreCase("clear"))) {
            return Bukkit.getOnlinePlayers().stream()
                    .map(Player::getName)
                    .filter(name -> name.toLowerCase().startsWith(args[1].toLowerCase()))
                    .toList();
        }
        if (args.length == 3 && args[0].equalsIgnoreCase("give")) {
            return fruitManager.getAllFruitIds().stream()
                    .filter(id -> id.startsWith(args[2].toLowerCase()))
                    .toList();
        }
        return List.of();
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/command/HakiCommand.java',
      language: 'java',
      category: 'java',
      description: 'Lệnh /haki <armament|observation|conqueror> kèm TabCompleter.',
      content: `package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.model.HakiType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.Arrays;
import java.util.List;

public final class HakiCommand implements CommandExecutor, TabCompleter {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;

    public HakiCommand(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể dùng /haki.");
            return true;
        }
        if (args.length < 1) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Cách dùng: /haki <armament|observation|conqueror>", NamedTextColor.YELLOW)
            ));
            return true;
        }
        HakiType type = HakiType.fromId(args[0]);
        if (type == null) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Loại Haki không hợp lệ! Chọn: armament, observation, conqueror.", NamedTextColor.RED)
            ));
            return true;
        }
        hakiManager.handleHakiActivation(player, type);
        return true;
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (args.length == 1) {
            return Arrays.stream(HakiType.values())
                    .map(HakiType::getId)
                    .filter(id -> id.startsWith(args[0].toLowerCase()))
                    .toList();
        }
        return List.of();
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/command/PlayerCommand.java',
      language: 'java',
      category: 'java',
      description: 'Hệ thống lệnh dành cho Người chơi: /myprofile [player], /skills, /syncitems và /codex.',
      content: `package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class PlayerCommand implements CommandExecutor, TabCompleter {

    private static final long SYNC_COOLDOWN_MS = 5_000L;

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final EncyclopediaGUI encyclopediaGUI;
    private final Map<UUID, Long> syncCooldowns = new ConcurrentHashMap<>();

    public PlayerCommand(OnePiecePlugin plugin, FruitManager fruitManager, EncyclopediaGUI encyclopediaGUI) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.encyclopediaGUI = encyclopediaGUI;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        String cmd = command.getName().toLowerCase();
        return switch (cmd) {
            case "myprofile" -> handleMyProfile(sender, args);
            case "skills" -> handleSkills(sender);
            case "syncitems" -> handleSyncItems(sender);
            case "codex" -> handleCodex(sender);
            default -> false;
        };
    }

    private boolean handleMyProfile(CommandSender sender, String[] args) {
        Player target;
        if (args.length >= 1) {
            boolean canInspectOthers = sender.hasPermission("onepiece.profile.others")
                    || sender.hasPermission("onepiece.admin")
                    || !(sender instanceof Player);
            if (!canInspectOthers && !sender.getName().equalsIgnoreCase(args[0])) {
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Bạn chỉ có thể xem hồ sơ của chính mình bằng /myprofile!", NamedTextColor.RED)
                ));
                return true;
            }
            target = Bukkit.getPlayerExact(args[0]);
            if (target == null) {
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Không tìm thấy người chơi đang online: " + args[0], NamedTextColor.RED)
                ));
                return true;
            }
        } else {
            if (!(sender instanceof Player player)) {
                sender.sendMessage("Cách dùng từ console: /myprofile <player>");
                return true;
            }
            target = player;
        }

        PlayerProfile profile = fruitManager.getCachedProfile(target.getUniqueId());
        if (profile == null) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Dữ liệu của " + target.getName() + " đang được nạp...", NamedTextColor.YELLOW)
            ));
            return true;
        }

        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        double conqCd = profile.getRemainingCooldownSeconds("haki_conqueror");

        sender.sendMessage(Component.text("========================================", NamedTextColor.DARK_GRAY));
        sender.sendMessage(Component.text("  HỒ SƠ HẢI TẶC: ", NamedTextColor.GOLD)
                .append(Component.text(target.getName() + " (Lv." + profile.getCharacterLevel() + ")", NamedTextColor.WHITE)));
        sender.sendMessage(Component.text("========================================", NamedTextColor.DARK_GRAY));

        sender.sendMessage(Component.text("• Tiền Truy Nã: ", NamedTextColor.GRAY)
                .append(Component.text(ProgressionManager.formatBounty(profile.getBounty()), NamedTextColor.GOLD)));
        if (profile.hasRace() && plugin.getRaceManager() != null) {
            com.onepiece.fruits.race.RaceType race = com.onepiece.fruits.race.RaceType.fromId(profile.getRaceId());
            if (race != null) {
                com.onepiece.fruits.race.RaceProgress rp = plugin.getRaceManager().getRaceProgress(target.getUniqueId(), race.getId());
                sender.sendMessage(Component.text("• Chủng Tộc: ", NamedTextColor.GRAY)
                        .append(Component.text(race.getViName() + " [" + rp.getEvolutionName() + " · Mastery Lv." + rp.getMasteryLevel() + "]", race.getColor()))
                        .append(Component.text(profile.getActiveTitle().isEmpty() ? "" : " | Danh hiệu: " + profile.getActiveTitle(), NamedTextColor.LIGHT_PURPLE)));
            }
        } else {
            sender.sendMessage(Component.text("• Chủng Tộc: ", NamedTextColor.GRAY)
                    .append(Component.text("Chưa chọn (Gõ /race để chọn miễn phí 1 lần!)", NamedTextColor.YELLOW)));
        }
        sender.sendMessage(Component.text("• Thuộc Tính Thể Lực (Vĩnh Viễn): ", NamedTextColor.GRAY)
                .append(Component.text("Thể Chất " + profile.getVitality()
                        + " | Thể Lực " + profile.getStaminaStat()
                        + " | Cận Chiến " + profile.getMeleeStat()
                        + " (Điểm dư: " + profile.getStatPoints() + ")", NamedTextColor.GREEN)));

        if (fruit != null) {
            sender.sendMessage(Component.text("• Trái Ác Quỷ: ", NamedTextColor.GRAY)
                    .append(Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ") ", fruit.getType().getColor()))
                    .append(Component.text("[" + fruit.getRarity().getDisplayName() + "]", fruit.getRarity().getColor())));
            sender.sendMessage(Component.text("• Thông Thạo Trái: ", NamedTextColor.GRAY)
                    .append(Component.text("Lv." + profile.getFruitMastery()
                            + String.format(" (%.0f/%.0f XP)", profile.getFruitMasteryXp(), profile.getXpForNextMasteryLevel()), NamedTextColor.GOLD)));
            sender.sendMessage(Component.text("• Nội tại: ", NamedTextColor.GRAY)
                    .append(Component.text(fruit.getPassiveSummary(), NamedTextColor.WHITE)));
        } else {
            sender.sendMessage(Component.text("• Trái Ác Quỷ: ", NamedTextColor.GRAY)
                    .append(Component.text("Không có (Bơi tự do, không bị phạt nước sâu)", NamedTextColor.AQUA)));
        }

        sender.sendMessage(Component.text("• Stamina: ", NamedTextColor.GRAY)
                .append(Component.text(String.format("%.0f / %.0f ", profile.getStamina(), profile.getMaxStamina()), NamedTextColor.YELLOW))
                .append(Component.text(buildBar(profile.getStamina(), profile.getMaxStamina()), NamedTextColor.GOLD)));

        sender.sendMessage(Component.text("• Haki Vũ Trang: ", NamedTextColor.GRAY)
                .append(profile.isArmamentUnlocked()
                        ? Component.text("Lv." + profile.getArmamentLevel() + (profile.isArmamentActive() ? " [Đang bật]" : " [Đã mở]"), NamedTextColor.RED)
                        : Component.text("[Chưa mở khóa — xem /stats]", NamedTextColor.DARK_GRAY)));

        sender.sendMessage(Component.text("• Haki Quan Sát: ", NamedTextColor.GRAY)
                .append(profile.isObservationUnlocked()
                        ? Component.text("Lv." + profile.getObservationLevel() + (profile.isObservationActive() ? " [Đang bật]" : " [Đã mở]")
                                + " · Né: " + profile.getObservationDodges() + "/" + maxDodges, NamedTextColor.AQUA)
                        : Component.text("[Chưa mở khóa — xem /stats]", NamedTextColor.DARK_GRAY)));

        sender.sendMessage(Component.text("• Haki Bá Vương: ", NamedTextColor.GRAY)
                .append(profile.isConquerorUnlocked()
                        ? Component.text("Lv." + profile.getConquerorLevel() + (conqCd > 0 ? String.format(" [Hồi: %.1fs]", conqCd) : " [Sẵn sàng]"), NamedTextColor.GOLD)
                        : Component.text("[Chưa thức tỉnh — cần Cuộn Haki Bá Vương]", NamedTextColor.DARK_GRAY)));

        if (profile.isSubmergedInDeepWater()) {
            sender.sendMessage(Component.text("⚠ Trạng thái: Đang chìm dưới nước sâu (Năng lực bị khóa)", NamedTextColor.BLUE));
        } else if (profile.isFruitNullified()) {
            sender.sendMessage(Component.text("⚠ Trạng thái: Đang bị bóng tối Yami vô hiệu hóa", NamedTextColor.DARK_PURPLE));
        }

        sender.sendMessage(Component.text("Lệnh hữu ích: /stats · /bounty top · /shop · /pack · /skills · /syncitems · /codex", NamedTextColor.DARK_GRAY));
        return true;
    }

    private boolean handleSkills(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể dùng /skills.");
            return true;
        }
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Đang nạp dữ liệu của bạn...", NamedTextColor.YELLOW)));
            return true;
        }
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        if (fruit == null) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Bạn hiện chưa sở hữu Trái Ác Quỷ nào (không có chiêu thức trái).", NamedTextColor.GRAY)
            ));
            return true;
        }

        player.sendMessage(Component.text("====== CHIÊU THỨC: " + fruit.getJapaneseName()
                + " (Thông Thạo Lv." + profile.getFruitMastery() + ") ======", fruit.getType().getColor()));
        List<Skill> skills = fruit.getSkills();
        for (int i = 0; i < skills.size(); i++) {
            Skill skill = skills.get(i);
            boolean unlocked = profile.isSkillUnlocked(i);
            int req = PlayerProfile.getRequiredMasteryForSkill(i);
            String tierLabel = PlayerProfile.getSkillTierLabel(i);
            String specialDesc = PlayerProfile.getSpecialAbilitySummary(fruit.getType(), i);
            double rem = profile.getRemainingCooldownSeconds(skill.getId());
            Component state;
            if (!unlocked) {
                state = Component.text("KHÓA - Cần Thông Thạo Lv." + req, NamedTextColor.RED);
            } else if (rem > 0) {
                state = Component.text(String.format("Đang hồi %.1fs", rem), NamedTextColor.YELLOW);
            } else {
                state = Component.text("Sẵn sàng", NamedTextColor.GREEN);
            }
            double baseCd = DevilFruit.getTierAdjustedBaseCooldown(skill, i);
            double effCd = Math.max(0.8, baseCd * profile.getMasteryCooldownMultiplier());
            double staCost = DevilFruit.getTierAdjustedStamina(skill, i);
            player.sendMessage(Component.text("• Chiêu " + (i + 1) + " [" + tierLabel + "]: " + skill.getDisplayName() + " ", NamedTextColor.GOLD)
                    .append(Component.text("[", NamedTextColor.DARK_GRAY))
                    .append(state)
                    .append(Component.text("]", NamedTextColor.DARK_GRAY)));
            player.sendMessage(Component.text("  " + skill.getDescription(), NamedTextColor.WHITE));
            if (specialDesc != null) {
                player.sendMessage(Component.text("  " + specialDesc, NamedTextColor.LIGHT_PURPLE));
            }
            player.sendMessage(Component.text(
                    String.format("  Hồi chiêu: %.1fs | Tiêu hao: %d Stamina", effCd, (int) staCost),
                    NamedTextColor.GRAY
            ));
        }
        player.sendMessage(Component.text("Gõ /stats để xem tiến độ mở khóa · /syncitems để nhận lại vật phẩm.", NamedTextColor.DARK_GRAY));
        return true;
    }

    private boolean handleSyncItems(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể dùng /syncitems.");
            return true;
        }
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Đang nạp dữ liệu của bạn...", NamedTextColor.YELLOW)));
            return true;
        }
        long now = System.currentTimeMillis();
        Long last = syncCooldowns.get(player.getUniqueId());
        if (last != null && (now - last) < SYNC_COOLDOWN_MS && !player.hasPermission("onepiece.admin")) {
            double left = (SYNC_COOLDOWN_MS - (now - last)) / 1000.0;
            player.sendMessage(plugin.prefix().append(
                    Component.text(String.format("Vui lòng chờ %.1fs trước khi đồng bộ lại vật phẩm.", left), NamedTextColor.RED)
            ));
            return true;
        }
        syncCooldowns.put(player.getUniqueId(), now);
        fruitManager.syncPlayerPluginItems(player, profile);
        player.sendMessage(plugin.prefix().append(
                Component.text("Đã đồng bộ lại toàn bộ Item Chiêu, Haki đã mở khóa và Sách Bách Khoa vào túi đồ!", NamedTextColor.GREEN)
        ));
        return true;
    }

    private boolean handleCodex(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể mở Sách Bách Khoa.");
            return true;
        }
        encyclopediaGUI.openCatalog(player, null, true, 0);
        return true;
    }

    private String buildBar(double current, double max) {
        int total = 10;
        int filled = max <= 0 ? 0 : (int) Math.round((Math.max(0.0, Math.min(current, max)) / max) * total);
        return "[" + "|".repeat(Math.max(0, filled)) + ".".repeat(Math.max(0, total - filled)) + "]";
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (command.getName().equalsIgnoreCase("myprofile") && args.length == 1) {
            boolean canInspectOthers = sender.hasPermission("onepiece.profile.others")
                    || sender.hasPermission("onepiece.admin")
                    || !(sender instanceof Player);
            if (!canInspectOthers) {
                return List.of();
            }
            String prefix = args[0].toLowerCase();
            return Bukkit.getOnlinePlayers().stream()
                    .map(Player::getName)
                    .filter(name -> name.toLowerCase().startsWith(prefix))
                    .toList();
        }
        return List.of();
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/command/AdminCommand.java',
      language: 'java',
      category: 'java',
      description: 'Hệ thống lệnh quản trị /opadmin đầy đủ (Trái vật lý, Tinh Chất Đá Biển, Cuộn Haki Bá Vương, Supply Drop, Thông Thạo, Điểm Tiềm Năng, Bounty, Haki, Stamina, Reset).',
      content: `package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.RaceManager;
import com.onepiece.fruits.manager.ResourcePackManager;
import com.onepiece.fruits.manager.SupplyDropManager;
import com.onepiece.fruits.manager.StructureManager;
import com.onepiece.fruits.model.FruitType;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.Location;
import org.bukkit.World;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

public final class AdminCommand implements CommandExecutor, TabCompleter {

    private static final List<String> SUBCOMMANDS = List.of(
            "help", "inspect", "race", "givefruit", "givefruititem", "randomfruit", "clearfruit",
            "giveessence", "givescroll", "giveweapon", "structure", "supplydrop",
            "setmastery", "addpoints", "setbounty",
            "sethaki", "setstamina", "heal", "resetcd", "sync",
            "giveremover", "resetplayer", "stats", "pack", "reload"
    );

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final ItemFactory itemFactory;
    private final SupplyDropManager supplyDropManager;
    private final ProgressionManager progressionManager;
    private final ResourcePackManager resourcePackManager;

    public AdminCommand(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager,
                        ItemFactory itemFactory, SupplyDropManager supplyDropManager,
                        ProgressionManager progressionManager, ResourcePackManager resourcePackManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.itemFactory = itemFactory;
        this.supplyDropManager = supplyDropManager;
        this.progressionManager = progressionManager;
        this.resourcePackManager = resourcePackManager;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!sender.hasPermission("onepiece.admin")) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Bạn không có quyền quản trị (onepiece.admin)!", NamedTextColor.RED)
            ));
            return true;
        }
        if (args.length == 0) {
            sendHelp(sender);
            return true;
        }

        switch (args[0].toLowerCase()) {
            case "help" -> sendHelp(sender);
            case "inspect" -> handleInspect(sender, args);
            case "race" -> handleRace(sender, args);
            case "givefruit" -> handleGiveFruit(sender, args);
            case "givefruititem" -> handleGiveFruitItem(sender, args);
            case "randomfruit" -> handleRandomFruit(sender, args);
            case "clearfruit" -> handleClearFruit(sender, args);
            case "giveessence" -> handleGiveEssence(sender, args);
            case "givescroll" -> handleGiveScroll(sender, args);
            case "giveweapon" -> handleGiveWeapon(sender, args);
            case "structure" -> handleStructure(sender, args);
            case "supplydrop" -> handleSupplyDrop(sender);
            case "setmastery" -> handleSetMastery(sender, args);
            case "addpoints" -> handleAddPoints(sender, args);
            case "setbounty" -> handleSetBounty(sender, args);
            case "sethaki" -> handleSetHaki(sender, args);
            case "setstamina" -> handleSetStamina(sender, args);
            case "heal" -> handleHeal(sender, args);
            case "resetcd" -> handleResetCooldown(sender, args);
            case "sync" -> handleSync(sender, args);
            case "giveremover" -> handleGiveRemover(sender, args);
            case "resetplayer" -> handleResetPlayer(sender, args);
            case "stats" -> handleStats(sender);
            case "pack" -> handlePack(sender, args);
            case "reload" -> handleReload(sender);
            default -> sendHelp(sender);
        }
        return true;
    }

    private void handleInspect(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin inspect <player>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        sender.sendMessage(Component.text("====== ADMIN INSPECT: " + target.getName() + " ======", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("Lv." + profile.getCharacterLevel()
                + " | Điểm=" + profile.getStatPoints()
                + " | VIT=" + profile.getVitality()
                + " STA=" + profile.getStaminaStat()
                + " MEL=" + profile.getMeleeStat()
                + " | Bounty=" + ProgressionManager.formatBounty(profile.getBounty()), NamedTextColor.GREEN));
        sender.sendMessage(Component.text("Fruit: ", NamedTextColor.GRAY)
                .append(fruit != null
                        ? Component.text(fruit.getId() + " (" + fruit.getJapaneseName() + " · Thông Thạo Lv." + profile.getFruitMastery() + ")", fruit.getType().getColor())
                        : Component.text("none (Không có Trái Ác Quỷ)", NamedTextColor.AQUA)));
        sender.sendMessage(Component.text(
                String.format("Stamina: %.0f/%.0f | Haki: Vũ Trang=%s(Lv.%d), Quan Sát=%s(Lv.%d), Bá Vương=%s(Lv.%d)",
                        profile.getStamina(), profile.getMaxStamina(),
                        profile.isArmamentUnlocked() ? "MỞ" : "KHÓA", profile.getArmamentLevel(),
                        profile.isObservationUnlocked() ? "MỞ" : "KHÓA", profile.getObservationLevel(),
                        profile.isConquerorUnlocked() ? "MỞ" : "KHÓA", profile.getConquerorLevel()),
                NamedTextColor.WHITE
        ));
    }

    private void handleGiveFruit(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin givefruit <player> <fruit_id>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin givefruit <player> <fruit_id>");
        if (target == null) return;
        DevilFruit fruit = fruitManager.getFruit(args[2]);
        if (fruit == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tồn tại fruit_id: " + args[2], NamedTextColor.RED)));
            return;
        }
        fruitManager.assignFruit(target, fruit, false);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã gán trực tiếp trái " + fruit.getJapaneseName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleGiveFruitItem(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin givefruititem <player> <fruit_id>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin givefruititem <player> <fruit_id>");
        if (target == null) return;
        DevilFruit fruit = fruitManager.getFruit(args[2]);
        if (fruit == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tồn tại fruit_id: " + args[2], NamedTextColor.RED)));
            return;
        }
        target.getInventory().addItem(itemFactory.createPhysicalFruitItem(fruit));
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã trao Trái Ác Quỷ vật lý " + fruit.getJapaneseName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleGiveEssence(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin giveessence <player>");
        if (target == null) return;
        target.getInventory().addItem(itemFactory.createSeaPrismEssenceItem());
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã trao Tinh Chất Đá Biển cho " + target.getName() + ".", NamedTextColor.AQUA)
        ));
    }

    private void handleGiveScroll(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin givescroll <player>");
        if (target == null) return;
        target.getInventory().addItem(itemFactory.createConquerorScrollItem());
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã trao Cuộn Thức Tỉnh Haki Bá Vương cho " + target.getName() + ".", NamedTextColor.GOLD)
        ));
    }

    private void handleSupplyDrop(CommandSender sender) {
        World world = (sender instanceof Player p) ? p.getWorld() : supplyDropManager.resolveDropWorld();
        Location loc = supplyDropManager.spawnSupplyDropNow(world);
        if (loc != null) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text(String.format("Đã thả Rương Sự Kiện tại X=%d, Y=%d, Z=%d!", loc.getBlockX(), loc.getBlockY(), loc.getBlockZ()), NamedTextColor.GREEN)
            ));
        }
    }

    private void handleSetMastery(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin setmastery <player> <0-200>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin setmastery <player> <0-200>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        int lvl;
        try {
            lvl = Integer.parseInt(args[2]);
        } catch (NumberFormatException ex) {
            sender.sendMessage(plugin.prefix().append(Component.text("Thông Thạo phải là số nguyên 0-200.", NamedTextColor.RED)));
            return;
        }
        profile.setFruitMastery(lvl);
        profile.setFruitMasteryXp(0.0);
        fruitManager.saveProfileAsync(profile);
        fruitManager.syncPlayerPluginItems(target, profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã đặt Thông Thạo Trái của " + target.getName() + " lên Lv." + profile.getFruitMastery() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleAddPoints(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin addpoints <player> <số_điểm>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin addpoints <player> <số_điểm>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        int pts;
        try {
            pts = Integer.parseInt(args[2]);
        } catch (NumberFormatException ex) {
            sender.sendMessage(plugin.prefix().append(Component.text("Số điểm phải là số nguyên.", NamedTextColor.RED)));
            return;
        }
        profile.addStatPoints(pts);
        fruitManager.saveProfileAsync(profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã cộng " + pts + " Điểm Tiềm Năng cho " + target.getName() + " (Tổng: " + profile.getStatPoints() + ").", NamedTextColor.GREEN)
        ));
    }

    private void handleSetBounty(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin setbounty <player> <berry>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin setbounty <player> <berry>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        long amount;
        try {
            amount = Long.parseLong(args[2]);
        } catch (NumberFormatException ex) {
            sender.sendMessage(plugin.prefix().append(Component.text("Số Berry phải là số nguyên dương.", NamedTextColor.RED)));
            return;
        }
        profile.setBounty(amount);
        fruitManager.saveProfileAsync(profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã đặt Tiền Truy Nã của " + target.getName() + " thành " + ProgressionManager.formatBounty(profile.getBounty()) + ".", NamedTextColor.GOLD)
        ));
    }

    private void handleRandomFruit(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin randomfruit <player>");
        if (target == null) return;
        DevilFruit picked = fruitManager.getWeightedRandomFruit();
        fruitManager.assignFruit(target, picked, false);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã random trái " + picked.getJapaneseName() + " [" + picked.getRarity().getDisplayName() + "] cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleClearFruit(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin clearfruit <player>");
        if (target == null) return;
        fruitManager.clearFruit(target, true);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã xóa sạch Trái Ác Quỷ của " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleSetHaki(CommandSender sender, String[] args) {
        if (args.length < 4) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Cách dùng: /opadmin sethaki <player> <armament|observation|conqueror|all> <1-10>", NamedTextColor.YELLOW)
            ));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin sethaki <player> <type> <level>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        int level;
        try {
            level = Integer.parseInt(args[3]);
        } catch (NumberFormatException ex) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cấp Haki phải là số nguyên từ 1 đến 10.", NamedTextColor.RED)));
            return;
        }
        if (level < 1 || level > 10) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cấp Haki hợp lệ nằm trong khoảng 1–10.", NamedTextColor.RED)));
            return;
        }

        String hakiArg = args[2].toLowerCase();
        switch (hakiArg) {
            case "armament" -> {
                profile.setArmamentUnlocked(true);
                profile.setArmamentLevel(level);
            }
            case "observation" -> {
                profile.setObservationUnlocked(true);
                profile.setObservationLevel(level);
            }
            case "conqueror" -> {
                profile.setConquerorUnlocked(true);
                profile.setConquerorLevel(level);
            }
            case "all" -> {
                profile.setArmamentUnlocked(true);
                profile.setObservationUnlocked(true);
                profile.setConquerorUnlocked(true);
                profile.setArmamentLevel(level);
                profile.setObservationLevel(level);
                profile.setConquerorLevel(level);
            }
            default -> {
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Loại Haki không hợp lệ! Chọn: armament, observation, conqueror hoặc all.", NamedTextColor.RED)
                ));
                return;
            }
        }
        fruitManager.saveProfileAsync(profile);
        fruitManager.syncPlayerPluginItems(target, profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã mở khóa & đặt Haki (" + hakiArg + ") của " + target.getName() + " lên Lv." + level + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleSetStamina(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Cách dùng: /opadmin setstamina <player> <current> [max]", NamedTextColor.YELLOW)
            ));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin setstamina <player> <current> [max]");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        double current;
        Double maxOpt = null;
        try {
            current = Double.parseDouble(args[2]);
            if (args.length >= 4) {
                maxOpt = Double.parseDouble(args[3]);
            }
        } catch (NumberFormatException ex) {
            sender.sendMessage(plugin.prefix().append(Component.text("Giá trị Stamina phải là số hợp lệ.", NamedTextColor.RED)));
            return;
        }

        if (maxOpt != null) {
            if (maxOpt < 20.0 || maxOpt > 10000.0) {
                sender.sendMessage(plugin.prefix().append(Component.text("Stamina tối đa phải trong khoảng 20 – 10000.", NamedTextColor.RED)));
                return;
            }
            profile.setMaxStamina(maxOpt);
        }
        profile.setStamina(current);
        fruitManager.saveProfileAsync(profile);
        hakiManager.updateStaminaHud(target, profile);

        sender.sendMessage(plugin.prefix().append(
                Component.text(String.format("Đã đặt Stamina của %s thành %.0f / %.0f.", target.getName(), profile.getStamina(), profile.getMaxStamina()), NamedTextColor.GREEN)
        ));
    }

    private void handleHeal(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin heal <player>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        profile.setStamina(profile.getMaxStamina());
        profile.setObservationDodges(maxDodges);
        profile.clearAllCooldowns();
        fruitManager.saveProfileAsync(profile);
        hakiManager.updateStaminaHud(target, profile);

        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã hồi đầy Stamina, lượt né Quan Sát và xóa toàn bộ hồi chiêu cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleResetCooldown(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin resetcd <player>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        profile.clearAllCooldowns();
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã xóa toàn bộ thời gian hồi chiêu của " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleSync(CommandSender sender, String[] args) {
        if (args.length < 2) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin sync <player|all>", NamedTextColor.YELLOW)));
            return;
        }
        if (args[1].equalsIgnoreCase("all")) {
            int count = 0;
            for (Player p : Bukkit.getOnlinePlayers()) {
                PlayerProfile prof = fruitManager.getCachedProfile(p.getUniqueId());
                if (prof != null) {
                    fruitManager.syncPlayerPluginItems(p, prof);
                    count++;
                }
            }
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Đã đồng bộ lại vật phẩm plugin cho " + count + " người chơi online.", NamedTextColor.GREEN)
            ));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin sync <player|all>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        fruitManager.syncPlayerPluginItems(target, profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã đồng bộ lại toàn bộ vật phẩm plugin cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleGiveRemover(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin giveremover <player>");
        if (target == null) return;
        fruitManager.giveFruitRemoverItem(target);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã cấp Đá Hải Lâu Creative cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleResetPlayer(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin resetplayer <player>");
        if (target == null) return;
        PlayerProfile fresh = fruitManager.resetPlayerProfile(target);
        hakiManager.updateStaminaHud(target, fresh);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã reset toàn bộ hồ sơ RPG One Piece của " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleStats(CommandSender sender) {
        int online = 0;
        int logia = 0;
        int zoan = 0;
        int paramecia = 0;
        int none = 0;
        for (Player p : Bukkit.getOnlinePlayers()) {
            online++;
            PlayerProfile prof = fruitManager.getCachedProfile(p.getUniqueId());
            if (prof == null) continue;
            DevilFruit fruit = fruitManager.getFruit(prof.getFruitId());
            if (fruit == null) {
                none++;
            } else if (fruit.getType() == FruitType.LOGIA) {
                logia++;
            } else if (fruit.getType().isZoan()) {
                zoan++;
            } else {
                paramecia++;
            }
        }
        sender.sendMessage(Component.text("====== THỐNG KÊ ONEPIECEFRUITS ======", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("• Tổng số trái kích hoạt: ", NamedTextColor.GRAY)
                .append(Component.text(String.valueOf(fruitManager.getRegisteredFruitCount()), NamedTextColor.YELLOW)));
        sender.sendMessage(Component.text("• Người chơi online: ", NamedTextColor.GRAY)
                .append(Component.text(String.valueOf(online), NamedTextColor.WHITE)));
        sender.sendMessage(Component.text(
                "• Phân bổ hệ: Logia=" + logia + " | Zoan=" + zoan + " | Paramecia=" + paramecia + " | Chưa có trái=" + none,
                NamedTextColor.AQUA
        ));
    }

    private void handlePack(CommandSender sender, String[] args) {
        String action = args.length >= 2 ? args[1].toLowerCase() : "status";
        switch (action) {
            case "syncgeyser" -> {
                ResourcePackManager.GeyserSyncResult res = resourcePackManager.syncGeyserPacks();
                sender.sendMessage(plugin.prefix().append(
                        Component.text(res.summary(), res.geyserFound() ? NamedTextColor.GREEN : NamedTextColor.YELLOW)
                ));
            }
            case "push" -> {
                if (args.length < 3) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin pack push <player|all>", NamedTextColor.YELLOW)));
                    return;
                }
                if (args[2].equalsIgnoreCase("all")) {
                    int sent = 0;
                    for (Player p : Bukkit.getOnlinePlayers()) {
                        if (!resourcePackManager.isBedrockPlayer(p)) {
                            resourcePackManager.sendPackToPlayer(p, false);
                            sent++;
                        }
                    }
                    sender.sendMessage(plugin.prefix().append(
                            Component.text("Đã gửi yêu cầu nạp Resource Pack tới " + sent + " người chơi PC online.", NamedTextColor.GREEN)
                    ));
                } else {
                    Player target = requireOnlinePlayer(sender, args, 2, "/opadmin pack push <player|all>");
                    if (target == null) return;
                    resourcePackManager.sendPackToPlayer(target, true);
                    sender.sendMessage(plugin.prefix().append(
                            Component.text("Đã gửi yêu cầu nạp Resource Pack cho " + target.getName() + ".", NamedTextColor.GREEN)
                    ));
                }
            }
            default -> {
                String url = resourcePackManager.getEffectiveJavaUrl();
                String sha1 = resourcePackManager.getEffectiveJavaSha1();
                ResourcePackManager.GeyserSyncResult g = resourcePackManager.getLastGeyserSync();
                sender.sendMessage(Component.text("====== TRẠNG THÁI AUTO RESOURCE PACK ======", NamedTextColor.GOLD));
                sender.sendMessage(Component.text("• Tự động nạp PC: ", NamedTextColor.GRAY)
                        .append(Component.text(resourcePackManager.isAutoEnabled() ? "BẬT" : "TẮT", resourcePackManager.isAutoEnabled() ? NamedTextColor.GREEN : NamedTextColor.RED))
                        .append(Component.text(" | Bắt buộc: " + (resourcePackManager.isRequired() ? "CÓ" : "KHÔNG"), NamedTextColor.YELLOW)));
                sender.sendMessage(Component.text("• URL Java Pack: ", NamedTextColor.GRAY)
                        .append(Component.text(url.isEmpty() ? "(Chưa có — build bằng GitHub Actions hoặc đặt trong config.yml)" : url, NamedTextColor.AQUA)));
                sender.sendMessage(Component.text("• SHA-1 Java Pack: ", NamedTextColor.GRAY)
                        .append(Component.text(sha1.isEmpty() ? "(Tự tính khi gửi)" : sha1, NamedTextColor.WHITE)));
                sender.sendMessage(Component.text("• Geyser PE Auto-Sync: ", NamedTextColor.GRAY)
                        .append(Component.text(g.summary(), g.geyserFound() ? NamedTextColor.GREEN : NamedTextColor.YELLOW)));
            }
        }
    }

    private void handleGiveWeapon(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Cách dùng: /opadmin giveweapon <player> <dagger|pistol|musket|bullet> [số_lượng]", NamedTextColor.YELLOW)
            ));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin giveweapon <player> <dagger|pistol|musket|bullet> [số_lượng]");
        if (target == null) return;

        String type = args[2].toLowerCase();
        int amount = 1;
        if (args.length >= 4) {
            try {
                amount = Math.max(1, Math.min(64, Integer.parseInt(args[3])));
            } catch (NumberFormatException ignored) {
                amount = 1;
            }
        }

        switch (type) {
            case "dagger" -> {
                target.getInventory().addItem(itemFactory.createPirateDaggerItem());
                sender.sendMessage(plugin.prefix().append(Component.text("Đã trao Dao Hải Tặc cho " + target.getName() + ".", NamedTextColor.GOLD)));
            }
            case "pistol" -> {
                target.getInventory().addItem(itemFactory.createFlintlockPistolItem());
                sender.sendMessage(plugin.prefix().append(Component.text("Đã trao Súng Lục Hỏa Mai Hải Tặc cho " + target.getName() + ".", NamedTextColor.RED)));
            }
            case "musket" -> {
                target.getInventory().addItem(itemFactory.createMarineMusketItem());
                sender.sendMessage(plugin.prefix().append(Component.text("Đã trao Súng Trường Hải Quân cho " + target.getName() + ".", NamedTextColor.AQUA)));
            }
            case "bullet" -> {
                int qty = args.length >= 4 ? amount : 8;
                target.getInventory().addItem(itemFactory.createLeadBulletItem(qty));
                sender.sendMessage(plugin.prefix().append(Component.text("Đã trao " + qty + " viên Đạn Chì cho " + target.getName() + ".", NamedTextColor.GRAY)));
            }
            default -> sender.sendMessage(plugin.prefix().append(
                    Component.text("Loại vũ khí không hợp lệ! Chọn: dagger, pistol, musket hoặc bullet.", NamedTextColor.RED)
            ));
        }
    }

    private void handleStructure(CommandSender sender, String[] args) {
        StructureManager sm = plugin.getStructureManager();
        if (sm == null) return;
        String action = args.length >= 2 ? args[1].toLowerCase() : "list";
        switch (action) {
            case "spawn" -> {
                if (!(sender instanceof Player player)) {
                    sender.sendMessage("Chỉ người chơi trong game mới dùng được /opadmin structure spawn.");
                    return;
                }
                if (args.length < 3) {
                    sender.sendMessage(plugin.prefix().append(
                            Component.text("Cách dùng: /opadmin structure spawn <pirate_house|abandoned_village|marine_outpost|pirate_ship|marine_ship>", NamedTextColor.YELLOW)
                    ));
                    return;
                }
                StructureManager.StructureType type = StructureManager.StructureType.fromId(args[2]);
                if (type == null) {
                    sender.sendMessage(plugin.prefix().append(
                            Component.text("Không tồn tại công trình: " + args[2] + ". Chọn: pirate_house, abandoned_village, marine_outpost, pirate_ship, marine_ship.", NamedTextColor.RED)
                    ));
                    return;
                }
                Location placed = sm.spawnStructure(type, player.getLocation());
                if (placed != null) {
                    sender.sendMessage(plugin.prefix().append(
                            Component.text(String.format("Đang dựng %s tại X=%d, Y=%d, Z=%d!",
                                    type.getDisplayName(), placed.getBlockX(), placed.getBlockY(), placed.getBlockZ()), NamedTextColor.GREEN)
                    ));
                }
            }
            case "toggle" -> {
                boolean enabled = sm.toggleAutoGeneration();
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Tự động sinh công trình khi khám phá chunk mới: " + (enabled ? "ĐÃ BẬT" : "ĐÃ TẮT"),
                                enabled ? NamedTextColor.GREEN : NamedTextColor.YELLOW)
                ));
            }
            default -> {
                sender.sendMessage(Component.text("====== CÔNG TRÌNH THẾ GIỚI ONE PIECE ======", NamedTextColor.GOLD));
                sender.sendMessage(Component.text("• Tự động sinh khi khám phá: ", NamedTextColor.GRAY)
                        .append(Component.text(sm.isAutoGenerationEnabled() ? "BẬT" : "TẮT",
                                sm.isAutoGenerationEnabled() ? NamedTextColor.GREEN : NamedTextColor.RED)));
                for (Map.Entry<StructureManager.StructureType, Integer> entry : sm.getSpawnCounts().entrySet()) {
                    StructureManager.StructureType t = entry.getKey();
                    sender.sendMessage(Component.text(
                            "  - " + t.getId() + " (" + t.getDisplayName() + " · " + (t.isOcean() ? "Ngoài khơi" : "Đất liền") + "): đã sinh " + entry.getValue(),
                            t.isOcean() ? NamedTextColor.AQUA : NamedTextColor.YELLOW
                    ));
                }
                sender.sendMessage(Component.text("  Dùng: /opadmin structure spawn <id> | /opadmin structure toggle", NamedTextColor.GRAY));
            }
        }
    }

    private void handleRace(CommandSender sender, String[] args) {
        RaceManager rm = plugin.getRaceManager();
        if (rm == null) return;
        if (args.length < 2) {
            sender.sendMessage(Component.text("====== QUẢN TRỊ CHỦNG TỘC (/opadmin race) ======", NamedTextColor.GOLD));
            sender.sendMessage(Component.text("  /opadmin race set <player> <race_id> - Gán Chủng Tộc cho người chơi", NamedTextColor.YELLOW));
            sender.sendMessage(Component.text("  /opadmin race reset <player> - Reset quyền chọn Chủng Tộc miễn phí 1 lần", NamedTextColor.AQUA));
            sender.sendMessage(Component.text("  /opadmin race setevo <player> <1-4> - Chỉnh bậc Tiến Hóa (I..IV)", NamedTextColor.GREEN));
            sender.sendMessage(Component.text("  /opadmin race setmastery <player> <1-6> - Chỉnh cấp Race Mastery (1..6)", NamedTextColor.GREEN));
            sender.sendMessage(Component.text("  /opadmin race giveticket <player> - Trao Vé Đổi Chủng Tộc", NamedTextColor.LIGHT_PURPLE));
            sender.sendMessage(Component.text("  /opadmin race givemat <player> <race_id> [amount] - Trao Nguyên Liệu Tiến Hóa Tộc", NamedTextColor.AQUA));
            sender.sendMessage(Component.text("  /opadmin race spawnboss <race_id> [awakening] - Triệu hồi Boss Chủng Tộc", NamedTextColor.RED));
            return;
        }
        String action = args[1].toLowerCase();
        switch (action) {
            case "set" -> {
                if (args.length < 4) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin race set <player> <race_id>", NamedTextColor.YELLOW)));
                    return;
                }
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race set <player> <race_id>");
                if (target == null) return;
                RaceType race = RaceType.fromId(args[3]);
                if (race == null) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Không tồn tại chủng tộc: " + args[3], NamedTextColor.RED)));
                    return;
                }
                rm.changeRace(target, race, true);
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã gán Chủng Tộc " + race.getViName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
                ));
            }
            case "reset" -> {
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race reset <player>");
                if (target == null) return;
                rm.resetRaceChoiceForPlayer(target);
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã reset quyền chọn Chủng Tộc của " + target.getName() + " (họ có thể chọn miễn phí 1 lần bằng /race).", NamedTextColor.AQUA)
                ));
            }
            case "setevo" -> {
                if (args.length < 4) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin race setevo <player> <1-4>", NamedTextColor.YELLOW)));
                    return;
                }
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race setevo <player> <1-4>");
                if (target == null) return;
                PlayerProfile prof = requireProfile(sender, target);
                if (prof == null || !prof.hasRace()) {
                    sender.sendMessage(plugin.prefix().append(Component.text(target.getName() + " chưa chọn Chủng Tộc!", NamedTextColor.RED)));
                    return;
                }
                int tier;
                try { tier = Integer.parseInt(args[3]); } catch (NumberFormatException ex) { tier = -1; }
                if (tier < 1 || tier > 4) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Bậc Tiến Hóa hợp lệ từ 1 đến 4.", NamedTextColor.RED)));
                    return;
                }
                RaceType race = RaceType.fromId(prof.getRaceId());
                RaceProgress rp = rm.getRaceProgress(target.getUniqueId(), prof.getRaceId());
                rp.setEvolutionTier(tier);
                if (race != null) {
                    prof.setActiveTitle(rm.buildTitleForProgress(race, rp));
                }
                plugin.getStorage().saveRaceProgressAsync(target.getUniqueId(), rp);
                fruitManager.saveProfileAsync(prof);
                fruitManager.syncPlayerPluginItems(target, prof);
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã đặt bậc Tiến Hóa Chủng Tộc của " + target.getName() + " thành Bậc " + tier + " (" + rp.getEvolutionName() + ").", NamedTextColor.GREEN)
                ));
            }
            case "setmastery" -> {
                if (args.length < 4) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin race setmastery <player> <1-6>", NamedTextColor.YELLOW)));
                    return;
                }
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race setmastery <player> <1-6>");
                if (target == null) return;
                PlayerProfile prof = requireProfile(sender, target);
                if (prof == null || !prof.hasRace()) {
                    sender.sendMessage(plugin.prefix().append(Component.text(target.getName() + " chưa chọn Chủng Tộc!", NamedTextColor.RED)));
                    return;
                }
                int lvl;
                try { lvl = Integer.parseInt(args[3]); } catch (NumberFormatException ex) { lvl = -1; }
                if (lvl < 1 || lvl > 6) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Race Mastery hợp lệ từ 1 đến 6.", NamedTextColor.RED)));
                    return;
                }
                RaceProgress rp = rm.getRaceProgress(target.getUniqueId(), prof.getRaceId());
                rp.setMasteryLevel(lvl);
                rp.setMasteryXp(0.0);
                plugin.getStorage().saveRaceProgressAsync(target.getUniqueId(), rp);
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã đặt Race Mastery của " + target.getName() + " lên Lv." + lvl + " (" + rp.getMasteryTitle() + ").", NamedTextColor.GREEN)
                ));
            }
            case "giveticket" -> {
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race giveticket <player>");
                if (target == null) return;
                target.getInventory().addItem(itemFactory.createRaceRerollTicketItem());
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã trao Vé Đổi Chủng Tộc cho " + target.getName() + ".", NamedTextColor.LIGHT_PURPLE)
                ));
            }
            case "givemat" -> {
                if (args.length < 4) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin race givemat <player> <race_id> [amount]", NamedTextColor.YELLOW)));
                    return;
                }
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race givemat <player> <race_id> [amount]");
                if (target == null) return;
                RaceType race = RaceType.fromId(args[3]);
                if (race == null) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Không tồn tại chủng tộc: " + args[3], NamedTextColor.RED)));
                    return;
                }
                int qty = 5;
                if (args.length >= 5) {
                    try { qty = Math.max(1, Math.min(64, Integer.parseInt(args[4]))); } catch (NumberFormatException ignored) {}
                }
                target.getInventory().addItem(itemFactory.createRaceMaterialItem(race.getMaterialId(), race.getMaterialName(), qty));
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã trao " + qty + "x " + race.getMaterialName() + " cho " + target.getName() + ".", NamedTextColor.AQUA)
                ));
            }
            case "spawnboss" -> {
                if (!(sender instanceof Player p)) {
                    sender.sendMessage("Chỉ người chơi trong game mới có thể triệu hồi Boss Chủng Tộc.");
                    return;
                }
                if (args.length < 3) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin race spawnboss <race_id> [awakening]", NamedTextColor.YELLOW)));
                    return;
                }
                RaceType race = RaceType.fromId(args[2]);
                if (race == null) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Không tồn tại chủng tộc: " + args[2], NamedTextColor.RED)));
                    return;
                }
                boolean awake = args.length >= 4 && args[3].equalsIgnoreCase("awakening");
                rm.summonRaceBoss(p, race, awake);
            }
            default -> sender.sendMessage(plugin.prefix().append(
                    Component.text("Lệnh race không hợp lệ! Dùng /opadmin race để xem hướng dẫn.", NamedTextColor.RED)
            ));
        }
    }

    private void handleReload(CommandSender sender) {
        plugin.reloadConfig();
        resourcePackManager.reloadMeta();
        resourcePackManager.syncGeyserPacks();
        supplyDropManager.startScheduler();
        sender.sendMessage(plugin.prefix().append(Component.text("Đã tải lại config.yml, Resource Pack & lịch Supply Drop thành công!", NamedTextColor.GREEN)));
    }

    private Player requireOnlinePlayer(CommandSender sender, String[] args, int index, String usage) {
        if (args.length <= index) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: " + usage, NamedTextColor.YELLOW)));
            return null;
        }
        Player target = Bukkit.getPlayerExact(args[index]);
        if (target == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tìm thấy người chơi online: " + args[index], NamedTextColor.RED)));
            return null;
        }
        return target;
    }

    private PlayerProfile requireProfile(CommandSender sender, Player target) {
        PlayerProfile profile = fruitManager.getCachedProfile(target.getUniqueId());
        if (profile == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Hồ sơ của " + target.getName() + " chưa sẵn sàng.", NamedTextColor.YELLOW)));
        }
        return profile;
    }

    private void sendHelp(CommandSender sender) {
        sender.sendMessage(Component.text("====== HỆ THỐNG LỆNH ADMIN (/opadmin) ======", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("  /opadmin inspect <player> - Soi hồ sơ RPG, Thông Thạo, Bounty & Haki", NamedTextColor.GRAY));
        sender.sendMessage(Component.text("  /opadmin race <set|reset|setevo|setmastery|giveticket|givemat|spawnboss> - Quản trị Chủng Tộc", NamedTextColor.LIGHT_PURPLE));
        sender.sendMessage(Component.text("  /opadmin givefruit|givefruititem <player> <fruit_id> - Gán hoặc trao Trái vật lý", NamedTextColor.YELLOW));
        sender.sendMessage(Component.text("  /opadmin giveessence|givescroll <player> - Trao Tinh Chất Đá Biển / Cuộn Bá Vương", NamedTextColor.AQUA));
        sender.sendMessage(Component.text("  /opadmin giveweapon <player> <dagger|pistol|musket|bullet> [n] - Trao Vũ Khí & Đạn", NamedTextColor.RED));
        sender.sendMessage(Component.text("  /opadmin structure <spawn <id>|list|toggle> - Triệu hồi Nhà, Làng bỏ hoang, Tàu Hải Tặc/Hải Quân", NamedTextColor.GREEN));
        sender.sendMessage(Component.text("  /opadmin supplydrop - Thả ngay Rương Sự Kiện tại thế giới hiện tại", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("  /opadmin setmastery <player> <0-200> | addpoints <player> <n> | setbounty <player> <berry>", NamedTextColor.GREEN));
        sender.sendMessage(Component.text("  /opadmin sethaki <player> <type|all> <1-10> | setstamina | heal | resetcd", NamedTextColor.AQUA));
        sender.sendMessage(Component.text("  /opadmin pack <status|syncgeyser|push <player|all>> - Quản lý tự nạp Resource Pack PC & PE", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("  /opadmin randomfruit|clearfruit|giveremover|sync|resetplayer|stats|reload", NamedTextColor.GRAY));
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (!sender.hasPermission("onepiece.admin")) {
            return List.of();
        }
        if (args.length == 1) {
            String p = args[0].toLowerCase();
            return SUBCOMMANDS.stream().filter(s -> s.startsWith(p)).toList();
        }
        String sub = args[0].toLowerCase();
        if (args.length == 2) {
            if (List.of("inspect", "givefruit", "givefruititem", "randomfruit", "clearfruit",
                    "giveessence", "givescroll", "giveweapon", "setmastery", "addpoints", "setbounty",
                    "sethaki", "setstamina", "heal", "resetcd", "giveremover", "resetplayer").contains(sub)) {
                return matchOnlinePlayers(args[1]);
            }
            if ("race".equals(sub)) {
                String p = args[1].toLowerCase();
                return List.of("set", "reset", "setevo", "setmastery", "giveticket", "givemat", "spawnboss")
                        .stream().filter(s -> s.startsWith(p)).toList();
            }
            if ("structure".equals(sub)) {
                String p = args[1].toLowerCase();
                return List.of("spawn", "list", "toggle").stream().filter(s -> s.startsWith(p)).toList();
            }
            if ("sync".equals(sub)) {
                List<String> out = new ArrayList<>();
                if ("all".startsWith(args[1].toLowerCase())) out.add("all");
                out.addAll(matchOnlinePlayers(args[1]));
                return out;
            }
            if ("pack".equals(sub)) {
                String p = args[1].toLowerCase();
                return List.of("status", "syncgeyser", "push").stream().filter(s -> s.startsWith(p)).toList();
            }
        }
        if (args.length == 3) {
            String p = args[2].toLowerCase();
            if ("race".equals(sub)) {
                String act = args[1].toLowerCase();
                if ("spawnboss".equals(act)) {
                    return Arrays.stream(RaceType.values()).map(RaceType::getId).filter(id -> id.startsWith(p)).toList();
                }
                return matchOnlinePlayers(args[2]);
            }
            if ("structure".equals(sub) && "spawn".equalsIgnoreCase(args[1])) {
                return List.of("pirate_house", "abandoned_village", "marine_outpost", "pirate_ship", "marine_ship")
                        .stream().filter(s -> s.startsWith(p)).toList();
            }
            if ("giveweapon".equals(sub)) {
                return List.of("dagger", "pistol", "musket", "bullet")
                        .stream().filter(s -> s.startsWith(p)).toList();
            }
            if ("pack".equals(sub) && "push".equalsIgnoreCase(args[1])) {
                List<String> out = new ArrayList<>();
                if ("all".startsWith(p)) out.add("all");
                out.addAll(matchOnlinePlayers(args[2]));
                return out;
            }
            if ("givefruit".equals(sub) || "givefruititem".equals(sub)) {
                return fruitManager.getAllFruitIds().stream().filter(id -> id.startsWith(p)).toList();
            }
            if ("sethaki".equals(sub)) {
                return List.of("armament", "observation", "conqueror", "all").stream()
                        .filter(h -> h.startsWith(p)).toList();
            }
            if ("setmastery".equals(sub)) {
                return List.of("0", "1", "2", "3", "10", "20").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("addpoints".equals(sub)) {
                return List.of("5", "10", "30").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("setbounty".equals(sub)) {
                return List.of("10000000", "50000000", "100000000").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("setstamina".equals(sub)) {
                return List.of("100", "200", "500").stream().filter(v -> v.startsWith(p)).toList();
            }
        }
        if (args.length == 4) {
            String p = args[3].toLowerCase();
            if ("race".equals(sub)) {
                String act = args[1].toLowerCase();
                if ("set".equals(act) || "givemat".equals(act)) {
                    return Arrays.stream(RaceType.values()).map(RaceType::getId).filter(id -> id.startsWith(p)).toList();
                }
                if ("setevo".equals(act)) {
                    return List.of("1", "2", "3", "4").stream().filter(v -> v.startsWith(p)).toList();
                }
                if ("setmastery".equals(act)) {
                    return List.of("1", "2", "3", "4", "5", "6").stream().filter(v -> v.startsWith(p)).toList();
                }
                if ("spawnboss".equals(act)) {
                    return List.of("awakening").stream().filter(v -> v.startsWith(p)).toList();
                }
            }
            if ("giveweapon".equals(sub) && "bullet".equalsIgnoreCase(args[2])) {
                return List.of("4", "8", "16", "32").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("sethaki".equals(sub)) {
                return List.of("1", "3", "5", "10").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("setstamina".equals(sub)) {
                return List.of("100", "200", "500").stream().filter(v -> v.startsWith(p)).toList();
            }
        }
        if (args.length == 5 && "race".equals(sub) && "givemat".equalsIgnoreCase(args[1])) {
            String p = args[4].toLowerCase();
            return List.of("3", "5", "15", "20").stream().filter(v -> v.startsWith(p)).toList();
        }
        return List.of();
    }

    private List<String> matchOnlinePlayers(String prefix) {
        String lower = prefix.toLowerCase();
        return Bukkit.getOnlinePlayers().stream()
                .map(Player::getName)
                .filter(name -> name.toLowerCase().startsWith(lower))
                .toList();
    }
}
`,
    },
  ];
}
