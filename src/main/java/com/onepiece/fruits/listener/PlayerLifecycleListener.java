package com.onepiece.fruits.listener;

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
