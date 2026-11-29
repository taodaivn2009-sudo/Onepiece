package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.manager.ScoreboardManager;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.entity.Player;

public final class BoardCommand implements CommandExecutor {

    private final OnePiecePlugin plugin;
    private final ScoreboardManager scoreboardManager;

    public BoardCommand(OnePiecePlugin plugin, ScoreboardManager scoreboardManager) {
        this.plugin = plugin;
        this.scoreboardManager = scoreboardManager;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể dùng lệnh /board.");
            return true;
        }
        if (!scoreboardManager.isEnabledGlobally()) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Bảng chỉ số cạnh màn hình đang bị tắt trong cấu hình server.", NamedTextColor.YELLOW)
            ));
            return true;
        }
        boolean visible = scoreboardManager.toggleBoard(player);
        if (visible) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Đã BẬT bảng chỉ số & đếm ngược hồi chiêu ở cạnh màn hình!", NamedTextColor.GREEN)
            ));
        } else {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Đã TẮT bảng chỉ số cạnh màn hình. Gõ /board hoặc /hud để bật lại.", NamedTextColor.YELLOW)
            ));
        }
        return true;
    }
}
