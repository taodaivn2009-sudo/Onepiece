package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.storage.SQLiteStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.ArrayList;
import java.util.List;

public final class BountyCommand implements CommandExecutor, TabCompleter {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final SQLiteStorage storage;

    public BountyCommand(OnePiecePlugin plugin, FruitManager fruitManager, SQLiteStorage storage) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.storage = storage;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (args.length >= 1 && args[0].equalsIgnoreCase("top")) {
            showTopBounties(sender);
            return true;
        }

        Player target;
        if (args.length >= 1) {
            target = Bukkit.getPlayerExact(args[0]);
            if (target == null) {
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Không tìm thấy người chơi online: " + args[0], NamedTextColor.RED)
                ));
                return true;
            }
        } else if (sender instanceof Player p) {
            target = p;
        } else {
            showTopBounties(sender);
            return true;
        }

        PlayerProfile profile = fruitManager.getCachedProfile(target.getUniqueId());
        if (profile == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Đang tải dữ liệu truy nã...", NamedTextColor.YELLOW)));
            return true;
        }

        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        sender.sendMessage(Component.text("====== LỆNH TRUY NÃ (WANTED) ======", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("• Hải tặc: ", NamedTextColor.GRAY)
                .append(Component.text(target.getName(), NamedTextColor.WHITE))
                .append(Component.text(" (Lv." + profile.getCharacterLevel() + ")", NamedTextColor.GREEN)));
        sender.sendMessage(Component.text("• Trái Ác Quỷ: ", NamedTextColor.GRAY)
                .append(fruit != null
                        ? Component.text(fruit.getJapaneseName(), fruit.getType().getColor())
                        : Component.text("Không có", NamedTextColor.AQUA)));
        sender.sendMessage(Component.text("• Mức Truy Nã: ", NamedTextColor.GRAY)
                .append(Component.text(ProgressionManager.formatBounty(profile.getBounty()), NamedTextColor.GOLD)));
        sender.sendMessage(Component.text("Gõ /bounty top để xem Top 10 Hải Tặc toàn server!", NamedTextColor.DARK_GRAY));
        return true;
    }

    private void showTopBounties(CommandSender sender) {
        storage.loadTopBountiesAsync(10).thenAccept(entries ->
                Bukkit.getScheduler().runTask(plugin, () -> {
                    sender.sendMessage(Component.text("====== TOP 10 TIỀN TRUY NÃ ĐẠI HẢI TRÌNH ======", NamedTextColor.GOLD));
                    if (entries.isEmpty()) {
                        sender.sendMessage(Component.text("Chưa có hải tặc nào bị truy nã! Hãy săn Boss hoặc PvP để ghi danh.", NamedTextColor.GRAY));
                        return;
                    }
                    int rank = 1;
                    for (SQLiteStorage.BountyEntry entry : entries) {
                        DevilFruit fruit = fruitManager.getFruit(entry.fruitId());
                        String fruitLabel = fruit != null ? fruit.getJapaneseName() : "Không trái";
                        NamedTextColor rankColor = rank == 1 ? NamedTextColor.GOLD
                                : (rank == 2 ? NamedTextColor.AQUA : (rank == 3 ? NamedTextColor.GREEN : NamedTextColor.WHITE));
                        sender.sendMessage(Component.text("#" + rank + " ", rankColor)
                                .append(Component.text(entry.playerName(), NamedTextColor.WHITE))
                                .append(Component.text(" — " + ProgressionManager.formatBounty(entry.bounty()), NamedTextColor.YELLOW))
                                .append(Component.text(" (" + fruitLabel + " · Lv." + entry.characterLevel() + ")", NamedTextColor.GRAY)));
                        rank++;
                    }
                })
        );
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (args.length == 1) {
            String p = args[0].toLowerCase();
            List<String> out = new ArrayList<>();
            if ("top".startsWith(p)) out.add("top");
            for (Player pl : Bukkit.getOnlinePlayers()) {
                if (pl.getName().toLowerCase().startsWith(p)) {
                    out.add(pl.getName());
                }
            }
            return out;
        }
        return List.of();
    }
}
