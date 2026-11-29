package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ItemFactory;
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

    public SkillInteractListener(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager,
                                 ItemFactory itemFactory, EncyclopediaGUI encyclopediaGUI) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.itemFactory = itemFactory;
        this.encyclopediaGUI = encyclopediaGUI;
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
        if (!itemFactory.isPluginProtectedItem(item)) {
            return;
        }

        // Hủy tung chiêu nếu người chơi đang bấm vào block có chức năng (rương, cửa, nút, bàn chế tạo...)
        if (action == Action.RIGHT_CLICK_BLOCK) {
            Block clicked = event.getClickedBlock();
            if (clicked != null && clicked.getType().isInteractable()) {
                return;
            }
        }

        event.setCancelled(true);
        Player player = event.getPlayer();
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

        double remaining = profile.getRemainingCooldownSeconds(skill.getId());
        if (remaining > 0) {
            player.sendActionBar(Component.text(
                    String.format("%s đang hồi chiêu: %.1fs", skill.getDisplayName(), remaining),
                    NamedTextColor.RED
            ));
            return;
        }

        if (profile.getStamina() < skill.getStaminaCost()) {
            player.sendActionBar(Component.text(
                    "Không đủ Stamina! Cần " + (int) skill.getStaminaCost() + " Stamina.",
                    NamedTextColor.RED
            ));
            return;
        }

        if (skill.execute(plugin, player, profile)) {
            profile.consumeStamina(skill.getStaminaCost());
            profile.setCooldownSeconds(skill.getId(), skill.getCooldownSeconds());
        }
    }
}
