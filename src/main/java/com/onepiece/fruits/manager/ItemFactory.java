package com.onepiece.fruits.manager;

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
