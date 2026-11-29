package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.gui.StatsGUI;
import com.onepiece.fruits.manager.FruitManager;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.entity.Player;

public final class StatsCommand implements CommandExecutor {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final StatsGUI statsGUI;

    public StatsCommand(OnePiecePlugin plugin, FruitManager fruitManager, StatsGUI statsGUI) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.statsGUI = statsGUI;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể mở Bảng Thuộc Tính (/stats).");
            return true;
        }
        statsGUI.open(player);
        return true;
    }
}
