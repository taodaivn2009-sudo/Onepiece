package com.onepiece.fruits.listener;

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
