package com.onepiece.fruits.command;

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
