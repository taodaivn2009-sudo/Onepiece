package com.onepiece.fruits.command;

import com.onepiece.fruits.manager.ResourcePackManager;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.entity.Player;

public final class PackCommand implements CommandExecutor {

    private final ResourcePackManager resourcePackManager;

    public PackCommand(ResourcePackManager resourcePackManager) {
        this.resourcePackManager = resourcePackManager;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể dùng /pack. Admin hãy dùng /opadmin pack status.");
            return true;
        }
        resourcePackManager.sendPackToPlayer(player, true);
        return true;
    }
}
