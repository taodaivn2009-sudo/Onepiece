package com.onepiece.fruits.command;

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
            if (sender.hasPermission("onepiece.admin")) {
                subs.addAll(List.of("give", "random", "reload"));
            }
            return subs.stream().filter(s -> s.startsWith(args[0].toLowerCase())).toList();
        }
        if (args.length == 2 && (args[0].equalsIgnoreCase("give") || args[0].equalsIgnoreCase("random"))) {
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
