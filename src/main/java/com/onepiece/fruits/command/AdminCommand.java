package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.model.FruitType;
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

public final class AdminCommand implements CommandExecutor, TabCompleter {

    private static final List<String> SUBCOMMANDS = List.of(
            "help", "inspect", "givefruit", "randomfruit", "clearfruit",
            "sethaki", "setstamina", "heal", "resetcd", "sync",
            "giveremover", "resetplayer", "stats", "reload"
    );

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;

    public AdminCommand(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!sender.hasPermission("onepiece.admin")) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Bạn không có quyền quản trị (onepiece.admin)!", NamedTextColor.RED)
            ));
            return true;
        }
        if (args.length == 0) {
            sendHelp(sender);
            return true;
        }

        switch (args[0].toLowerCase()) {
            case "help" -> sendHelp(sender);
            case "inspect" -> handleInspect(sender, args);
            case "givefruit" -> handleGiveFruit(sender, args);
            case "randomfruit" -> handleRandomFruit(sender, args);
            case "clearfruit" -> handleClearFruit(sender, args);
            case "sethaki" -> handleSetHaki(sender, args);
            case "setstamina" -> handleSetStamina(sender, args);
            case "heal" -> handleHeal(sender, args);
            case "resetcd" -> handleResetCooldown(sender, args);
            case "sync" -> handleSync(sender, args);
            case "giveremover" -> handleGiveRemover(sender, args);
            case "resetplayer" -> handleResetPlayer(sender, args);
            case "stats" -> handleStats(sender);
            case "reload" -> handleReload(sender);
            default -> sendHelp(sender);
        }
        return true;
    }

    private void handleInspect(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin inspect <player>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);

        sender.sendMessage(Component.text("====== ADMIN INSPECT: " + target.getName() + " ======", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("UUID: ", NamedTextColor.GRAY)
                .append(Component.text(target.getUniqueId().toString(), NamedTextColor.WHITE))
                .append(Component.text(" | Mode: " + target.getGameMode().name(), NamedTextColor.AQUA)));
        sender.sendMessage(Component.text("Fruit: ", NamedTextColor.GRAY)
                .append(fruit != null
                        ? Component.text(fruit.getId() + " (" + fruit.getJapaneseName() + " - " + fruit.getType().getDisplayName() + ")", fruit.getType().getColor())
                        : Component.text("none (Không có Trái Ác Quỷ)", NamedTextColor.AQUA)));
        sender.sendMessage(Component.text(
                String.format("Stamina: %.1f / %.1f | Haki: Vũ Trang Lv.%d (%s), Quan Sát Lv.%d (%s, né %d/%d), Bá Vương Lv.%d",
                        profile.getStamina(), profile.getMaxStamina(),
                        profile.getArmamentLevel(), profile.isArmamentActive() ? "ON" : "OFF",
                        profile.getObservationLevel(), profile.isObservationActive() ? "ON" : "OFF",
                        profile.getObservationDodges(), maxDodges,
                        profile.getConquerorLevel()),
                NamedTextColor.WHITE
        ));
        sender.sendMessage(Component.text(
                "Trạng thái: Zoan=" + profile.isZoanHybridActive()
                        + " | Nước sâu=" + profile.isSubmergedInDeepWater()
                        + " | Yami khóa=" + profile.isFruitNullified()
                        + String.format(" | Yomi CD=%.1fs", profile.getRemainingYomiReviveSeconds()),
                NamedTextColor.GRAY
        ));
    }

    private void handleGiveFruit(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin givefruit <player> <fruit_id>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin givefruit <player> <fruit_id>");
        if (target == null) return;
        DevilFruit fruit = fruitManager.getFruit(args[2]);
        if (fruit == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tồn tại fruit_id: " + args[2], NamedTextColor.RED)));
            return;
        }
        fruitManager.assignFruit(target, fruit, false);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã cấp " + fruit.getJapaneseName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleRandomFruit(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin randomfruit <player>");
        if (target == null) return;
        DevilFruit picked = fruitManager.getRandomFruit();
        fruitManager.assignFruit(target, picked, false);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã random trái " + picked.getJapaneseName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleClearFruit(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin clearfruit <player>");
        if (target == null) return;
        fruitManager.clearFruit(target, true);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã xóa sạch Trái Ác Quỷ của " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleSetHaki(CommandSender sender, String[] args) {
        if (args.length < 4) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Cách dùng: /opadmin sethaki <player> <armament|observation|conqueror|all> <1-10>", NamedTextColor.YELLOW)
            ));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin sethaki <player> <type> <level>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        int level;
        try {
            level = Integer.parseInt(args[3]);
        } catch (NumberFormatException ex) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cấp Haki phải là số nguyên từ 1 đến 10.", NamedTextColor.RED)));
            return;
        }
        if (level < 1 || level > 10) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cấp Haki hợp lệ nằm trong khoảng 1–10.", NamedTextColor.RED)));
            return;
        }

        String hakiArg = args[2].toLowerCase();
        switch (hakiArg) {
            case "armament" -> profile.setArmamentLevel(level);
            case "observation" -> profile.setObservationLevel(level);
            case "conqueror" -> profile.setConquerorLevel(level);
            case "all" -> {
                profile.setArmamentLevel(level);
                profile.setObservationLevel(level);
                profile.setConquerorLevel(level);
            }
            default -> {
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Loại Haki không hợp lệ! Chọn: armament, observation, conqueror hoặc all.", NamedTextColor.RED)
                ));
                return;
            }
        }
        fruitManager.saveProfileAsync(profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã đặt Haki (" + hakiArg + ") của " + target.getName() + " lên Lv." + level + ".", NamedTextColor.GREEN)
        ));
        target.sendMessage(plugin.prefix().append(
                Component.text("Admin đã cập nhật cấp Haki (" + hakiArg + ") của bạn thành Lv." + level + "!", NamedTextColor.AQUA)
        ));
    }

    private void handleSetStamina(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Cách dùng: /opadmin setstamina <player> <current> [max]", NamedTextColor.YELLOW)
            ));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin setstamina <player> <current> [max]");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        double current;
        Double maxOpt = null;
        try {
            current = Double.parseDouble(args[2]);
            if (args.length >= 4) {
                maxOpt = Double.parseDouble(args[3]);
            }
        } catch (NumberFormatException ex) {
            sender.sendMessage(plugin.prefix().append(Component.text("Giá trị Stamina phải là số hợp lệ.", NamedTextColor.RED)));
            return;
        }

        if (maxOpt != null) {
            if (maxOpt < 20.0 || maxOpt > 10000.0) {
                sender.sendMessage(plugin.prefix().append(Component.text("Stamina tối đa phải trong khoảng 20 – 10000.", NamedTextColor.RED)));
                return;
            }
            profile.setMaxStamina(maxOpt);
        }
        profile.setStamina(current);
        fruitManager.saveProfileAsync(profile);
        hakiManager.updateStaminaHud(target, profile);

        sender.sendMessage(plugin.prefix().append(
                Component.text(String.format("Đã đặt Stamina của %s thành %.0f / %.0f.", target.getName(), profile.getStamina(), profile.getMaxStamina()), NamedTextColor.GREEN)
        ));
    }

    private void handleHeal(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin heal <player>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        profile.setStamina(profile.getMaxStamina());
        profile.setObservationDodges(maxDodges);
        profile.clearAllCooldowns();
        fruitManager.saveProfileAsync(profile);
        hakiManager.updateStaminaHud(target, profile);

        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã hồi đầy Stamina, lượt né Quan Sát và xóa toàn bộ hồi chiêu cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
        target.sendMessage(plugin.prefix().append(
                Component.text("Admin đã hồi đầy Stamina và làm mới toàn bộ chiêu thức cho bạn!", NamedTextColor.AQUA)
        ));
    }

    private void handleResetCooldown(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin resetcd <player>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        profile.clearAllCooldowns();
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã xóa toàn bộ thời gian hồi chiêu của " + target.getName() + ".", NamedTextColor.GREEN)
        ));
        target.sendMessage(plugin.prefix().append(
                Component.text("Toàn bộ chiêu thức & Haki của bạn đã được làm mới hồi chiêu!", NamedTextColor.AQUA)
        ));
    }

    private void handleSync(CommandSender sender, String[] args) {
        if (args.length < 2) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin sync <player|all>", NamedTextColor.YELLOW)));
            return;
        }
        if (args[1].equalsIgnoreCase("all")) {
            int count = 0;
            for (Player p : Bukkit.getOnlinePlayers()) {
                PlayerProfile prof = fruitManager.getCachedProfile(p.getUniqueId());
                if (prof != null) {
                    fruitManager.syncPlayerPluginItems(p, prof);
                    count++;
                }
            }
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Đã đồng bộ lại vật phẩm plugin cho " + count + " người chơi online.", NamedTextColor.GREEN)
            ));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin sync <player|all>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        fruitManager.syncPlayerPluginItems(target, profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã đồng bộ lại toàn bộ vật phẩm plugin cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleGiveRemover(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin giveremover <player>");
        if (target == null) return;
        fruitManager.giveFruitRemoverItem(target);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã cấp Đá Hải Lâu Tẩy Trái cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
        target.sendMessage(plugin.prefix().append(
                Component.text("Admin đã cấp cho bạn vật phẩm Đá Hải Lâu Tẩy Trái!", NamedTextColor.AQUA)
        ));
    }

    private void handleResetPlayer(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin resetplayer <player>");
        if (target == null) return;
        PlayerProfile fresh = fruitManager.resetPlayerProfile(target);
        hakiManager.updateStaminaHud(target, fresh);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã reset toàn bộ hồ sơ One Piece (Trái, Haki Lv.1, Stamina mặc định) của " + target.getName() + ".", NamedTextColor.GREEN)
        ));
        target.sendMessage(plugin.prefix().append(
                Component.text("Hồ sơ Trái Ác Quỷ & Haki của bạn đã được Admin đặt lại mặc định.", NamedTextColor.YELLOW)
        ));
    }

    private void handleStats(CommandSender sender) {
        int online = 0;
        int logia = 0;
        int zoan = 0;
        int paramecia = 0;
        int none = 0;
        for (Player p : Bukkit.getOnlinePlayers()) {
            online++;
            PlayerProfile prof = fruitManager.getCachedProfile(p.getUniqueId());
            if (prof == null) continue;
            DevilFruit fruit = fruitManager.getFruit(prof.getFruitId());
            if (fruit == null) {
                none++;
            } else if (fruit.getType() == FruitType.LOGIA) {
                logia++;
            } else if (fruit.getType().isZoan()) {
                zoan++;
            } else {
                paramecia++;
            }
        }
        sender.sendMessage(Component.text("====== THỐNG KÊ ONEPIECEFRUITS ======", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("• Tổng số trái kích hoạt: ", NamedTextColor.GRAY)
                .append(Component.text(String.valueOf(fruitManager.getRegisteredFruitCount()), NamedTextColor.YELLOW)));
        sender.sendMessage(Component.text("• Người chơi online: ", NamedTextColor.GRAY)
                .append(Component.text(String.valueOf(online), NamedTextColor.WHITE)));
        sender.sendMessage(Component.text(
                "• Phân bổ hệ: Logia=" + logia + " | Zoan=" + zoan + " | Paramecia=" + paramecia + " | Chưa có trái=" + none,
                NamedTextColor.AQUA
        ));
    }

    private void handleReload(CommandSender sender) {
        plugin.reloadConfig();
        sender.sendMessage(plugin.prefix().append(Component.text("Đã tải lại config.yml thành công!", NamedTextColor.GREEN)));
    }

    private Player requireOnlinePlayer(CommandSender sender, String[] args, int index, String usage) {
        if (args.length <= index) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: " + usage, NamedTextColor.YELLOW)));
            return null;
        }
        Player target = Bukkit.getPlayerExact(args[index]);
        if (target == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tìm thấy người chơi online: " + args[index], NamedTextColor.RED)));
            return null;
        }
        return target;
    }

    private PlayerProfile requireProfile(CommandSender sender, Player target) {
        PlayerProfile profile = fruitManager.getCachedProfile(target.getUniqueId());
        if (profile == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Hồ sơ của " + target.getName() + " chưa sẵn sàng.", NamedTextColor.YELLOW)));
        }
        return profile;
    }

    private void sendHelp(CommandSender sender) {
        sender.sendMessage(Component.text("====== HỆ THỐNG LỆNH ADMIN (/opadmin) ======", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("  /opadmin inspect <player> - Soi hồ sơ Trái, Haki, Stamina & UUID", NamedTextColor.GRAY));
        sender.sendMessage(Component.text("  /opadmin givefruit <player> <fruit_id> - Cấp 1 trong 32 Trái Ác Quỷ", NamedTextColor.YELLOW));
        sender.sendMessage(Component.text("  /opadmin randomfruit <player> - Random lại Trái Ác Quỷ mới", NamedTextColor.YELLOW));
        sender.sendMessage(Component.text("  /opadmin clearfruit <player> - Xóa sạch Trái Ác Quỷ", NamedTextColor.YELLOW));
        sender.sendMessage(Component.text("  /opadmin sethaki <player> <armament|observation|conqueror|all> <1-10>", NamedTextColor.AQUA));
        sender.sendMessage(Component.text("  /opadmin setstamina <player> <current> [max] - Đặt Stamina", NamedTextColor.AQUA));
        sender.sendMessage(Component.text("  /opadmin heal <player> - Hồi đầy Stamina, né đòn & xóa hồi chiêu", NamedTextColor.GREEN));
        sender.sendMessage(Component.text("  /opadmin resetcd <player> - Xóa hồi chiêu mọi chiêu thức & Haki", NamedTextColor.GREEN));
        sender.sendMessage(Component.text("  /opadmin sync <player|all> - Cấp lại toàn bộ vật phẩm plugin", NamedTextColor.GRAY));
        sender.sendMessage(Component.text("  /opadmin giveremover <player> - Cấp Đá Hải Lâu Tẩy Trái", NamedTextColor.GRAY));
        sender.sendMessage(Component.text("  /opadmin resetplayer <player> - Reset hồ sơ về mặc định", NamedTextColor.RED));
        sender.sendMessage(Component.text("  /opadmin stats | reload - Thống kê server & tải lại config.yml", NamedTextColor.GRAY));
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (!sender.hasPermission("onepiece.admin")) {
            return List.of();
        }
        if (args.length == 1) {
            String p = args[0].toLowerCase();
            return SUBCOMMANDS.stream().filter(s -> s.startsWith(p)).toList();
        }
        String sub = args[0].toLowerCase();
        if (args.length == 2) {
            if (List.of("inspect", "givefruit", "randomfruit", "clearfruit", "sethaki",
                    "setstamina", "heal", "resetcd", "giveremover", "resetplayer").contains(sub)) {
                return matchOnlinePlayers(args[1]);
            }
            if ("sync".equals(sub)) {
                List<String> out = new ArrayList<>();
                if ("all".startsWith(args[1].toLowerCase())) out.add("all");
                out.addAll(matchOnlinePlayers(args[1]));
                return out;
            }
        }
        if (args.length == 3) {
            String p = args[2].toLowerCase();
            if ("givefruit".equals(sub)) {
                return fruitManager.getAllFruitIds().stream().filter(id -> id.startsWith(p)).toList();
            }
            if ("sethaki".equals(sub)) {
                return List.of("armament", "observation", "conqueror", "all").stream()
                        .filter(h -> h.startsWith(p)).toList();
            }
            if ("setstamina".equals(sub)) {
                return List.of("100", "200", "500").stream().filter(v -> v.startsWith(p)).toList();
            }
        }
        if (args.length == 4) {
            String p = args[3].toLowerCase();
            if ("sethaki".equals(sub)) {
                return List.of("1", "3", "5", "10").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("setstamina".equals(sub)) {
                return List.of("100", "200", "500").stream().filter(v -> v.startsWith(p)).toList();
            }
        }
        return List.of();
    }

    private List<String> matchOnlinePlayers(String prefix) {
        String lower = prefix.toLowerCase();
        return Bukkit.getOnlinePlayers().stream()
                .map(Player::getName)
                .filter(name -> name.toLowerCase().startsWith(lower))
                .toList();
    }
}
