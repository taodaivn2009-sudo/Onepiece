package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.RaceManager;
import com.onepiece.fruits.manager.ResourcePackManager;
import com.onepiece.fruits.manager.SupplyDropManager;
import com.onepiece.fruits.manager.StructureManager;
import com.onepiece.fruits.model.FruitType;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.Location;
import org.bukkit.World;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

public final class AdminCommand implements CommandExecutor, TabCompleter {

    private static final List<String> SUBCOMMANDS = List.of(
            "help", "inspect", "race", "givefruit", "givefruititem", "randomfruit", "clearfruit",
            "giveessence", "givescroll", "giveweapon", "structure", "supplydrop",
            "setmastery", "addpoints", "setbounty",
            "sethaki", "setstamina", "heal", "resetcd", "sync",
            "giveremover", "resetplayer", "stats", "pack", "reload"
    );

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final ItemFactory itemFactory;
    private final SupplyDropManager supplyDropManager;
    private final ProgressionManager progressionManager;
    private final ResourcePackManager resourcePackManager;

    public AdminCommand(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager,
                        ItemFactory itemFactory, SupplyDropManager supplyDropManager,
                        ProgressionManager progressionManager, ResourcePackManager resourcePackManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.itemFactory = itemFactory;
        this.supplyDropManager = supplyDropManager;
        this.progressionManager = progressionManager;
        this.resourcePackManager = resourcePackManager;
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
            case "race" -> handleRace(sender, args);
            case "givefruit" -> handleGiveFruit(sender, args);
            case "givefruititem" -> handleGiveFruitItem(sender, args);
            case "randomfruit" -> handleRandomFruit(sender, args);
            case "clearfruit" -> handleClearFruit(sender, args);
            case "giveessence" -> handleGiveEssence(sender, args);
            case "givescroll" -> handleGiveScroll(sender, args);
            case "giveweapon" -> handleGiveWeapon(sender, args);
            case "structure" -> handleStructure(sender, args);
            case "supplydrop" -> handleSupplyDrop(sender);
            case "setmastery" -> handleSetMastery(sender, args);
            case "addpoints" -> handleAddPoints(sender, args);
            case "setbounty" -> handleSetBounty(sender, args);
            case "sethaki" -> handleSetHaki(sender, args);
            case "setstamina" -> handleSetStamina(sender, args);
            case "heal" -> handleHeal(sender, args);
            case "resetcd" -> handleResetCooldown(sender, args);
            case "sync" -> handleSync(sender, args);
            case "giveremover" -> handleGiveRemover(sender, args);
            case "resetplayer" -> handleResetPlayer(sender, args);
            case "stats" -> handleStats(sender);
            case "pack" -> handlePack(sender, args);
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
        sender.sendMessage(Component.text("====== ADMIN INSPECT: " + target.getName() + " ======", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("Lv." + profile.getCharacterLevel()
                + " | Điểm=" + profile.getStatPoints()
                + " | VIT=" + profile.getVitality()
                + " STA=" + profile.getStaminaStat()
                + " MEL=" + profile.getMeleeStat()
                + " | Bounty=" + ProgressionManager.formatBounty(profile.getBounty()), NamedTextColor.GREEN));
        sender.sendMessage(Component.text("Fruit: ", NamedTextColor.GRAY)
                .append(fruit != null
                        ? Component.text(fruit.getId() + " (" + fruit.getJapaneseName() + " · Thông Thạo Lv." + profile.getFruitMastery() + ")", fruit.getType().getColor())
                        : Component.text("none (Không có Trái Ác Quỷ)", NamedTextColor.AQUA)));
        sender.sendMessage(Component.text(
                String.format("Stamina: %.0f/%.0f | Haki: Vũ Trang=%s(Lv.%d), Quan Sát=%s(Lv.%d), Bá Vương=%s(Lv.%d)",
                        profile.getStamina(), profile.getMaxStamina(),
                        profile.isArmamentUnlocked() ? "MỞ" : "KHÓA", profile.getArmamentLevel(),
                        profile.isObservationUnlocked() ? "MỞ" : "KHÓA", profile.getObservationLevel(),
                        profile.isConquerorUnlocked() ? "MỞ" : "KHÓA", profile.getConquerorLevel()),
                NamedTextColor.WHITE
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
                Component.text("Đã gán trực tiếp trái " + fruit.getJapaneseName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleGiveFruitItem(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin givefruititem <player> <fruit_id>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin givefruititem <player> <fruit_id>");
        if (target == null) return;
        DevilFruit fruit = fruitManager.getFruit(args[2]);
        if (fruit == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tồn tại fruit_id: " + args[2], NamedTextColor.RED)));
            return;
        }
        target.getInventory().addItem(itemFactory.createPhysicalFruitItem(fruit));
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã trao Trái Ác Quỷ vật lý " + fruit.getJapaneseName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleGiveEssence(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin giveessence <player>");
        if (target == null) return;
        target.getInventory().addItem(itemFactory.createSeaPrismEssenceItem());
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã trao Tinh Chất Đá Biển cho " + target.getName() + ".", NamedTextColor.AQUA)
        ));
    }

    private void handleGiveScroll(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin givescroll <player>");
        if (target == null) return;
        target.getInventory().addItem(itemFactory.createConquerorScrollItem());
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã trao Cuộn Thức Tỉnh Haki Bá Vương cho " + target.getName() + ".", NamedTextColor.GOLD)
        ));
    }

    private void handleSupplyDrop(CommandSender sender) {
        World world = (sender instanceof Player p) ? p.getWorld() : supplyDropManager.resolveDropWorld();
        Location loc = supplyDropManager.spawnSupplyDropNow(world);
        if (loc != null) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text(String.format("Đã thả Rương Sự Kiện tại X=%d, Y=%d, Z=%d!", loc.getBlockX(), loc.getBlockY(), loc.getBlockZ()), NamedTextColor.GREEN)
            ));
        }
    }

    private void handleSetMastery(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin setmastery <player> <0-200>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin setmastery <player> <0-200>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        int lvl;
        try {
            lvl = Integer.parseInt(args[2]);
        } catch (NumberFormatException ex) {
            sender.sendMessage(plugin.prefix().append(Component.text("Thông Thạo phải là số nguyên 0-200.", NamedTextColor.RED)));
            return;
        }
        profile.setFruitMastery(lvl);
        profile.setFruitMasteryXp(0.0);
        fruitManager.saveProfileAsync(profile);
        fruitManager.syncPlayerPluginItems(target, profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã đặt Thông Thạo Trái của " + target.getName() + " lên Lv." + profile.getFruitMastery() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleAddPoints(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin addpoints <player> <số_điểm>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin addpoints <player> <số_điểm>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        int pts;
        try {
            pts = Integer.parseInt(args[2]);
        } catch (NumberFormatException ex) {
            sender.sendMessage(plugin.prefix().append(Component.text("Số điểm phải là số nguyên.", NamedTextColor.RED)));
            return;
        }
        profile.addStatPoints(pts);
        fruitManager.saveProfileAsync(profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã cộng " + pts + " Điểm Tiềm Năng cho " + target.getName() + " (Tổng: " + profile.getStatPoints() + ").", NamedTextColor.GREEN)
        ));
    }

    private void handleSetBounty(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin setbounty <player> <berry>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin setbounty <player> <berry>");
        if (target == null) return;
        PlayerProfile profile = requireProfile(sender, target);
        if (profile == null) return;

        long amount;
        try {
            amount = Long.parseLong(args[2]);
        } catch (NumberFormatException ex) {
            sender.sendMessage(plugin.prefix().append(Component.text("Số Berry phải là số nguyên dương.", NamedTextColor.RED)));
            return;
        }
        profile.setBounty(amount);
        fruitManager.saveProfileAsync(profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã đặt Tiền Truy Nã của " + target.getName() + " thành " + ProgressionManager.formatBounty(profile.getBounty()) + ".", NamedTextColor.GOLD)
        ));
    }

    private void handleRandomFruit(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin randomfruit <player>");
        if (target == null) return;
        DevilFruit picked = fruitManager.getWeightedRandomFruit();
        fruitManager.assignFruit(target, picked, false);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã random trái " + picked.getJapaneseName() + " [" + picked.getRarity().getDisplayName() + "] cho " + target.getName() + ".", NamedTextColor.GREEN)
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
            case "armament" -> {
                profile.setArmamentUnlocked(true);
                profile.setArmamentLevel(level);
            }
            case "observation" -> {
                profile.setObservationUnlocked(true);
                profile.setObservationLevel(level);
            }
            case "conqueror" -> {
                profile.setConquerorUnlocked(true);
                profile.setConquerorLevel(level);
            }
            case "all" -> {
                profile.setArmamentUnlocked(true);
                profile.setObservationUnlocked(true);
                profile.setConquerorUnlocked(true);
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
        fruitManager.syncPlayerPluginItems(target, profile);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã mở khóa & đặt Haki (" + hakiArg + ") của " + target.getName() + " lên Lv." + level + ".", NamedTextColor.GREEN)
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
                Component.text("Đã cấp Đá Hải Lâu Creative cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleResetPlayer(CommandSender sender, String[] args) {
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin resetplayer <player>");
        if (target == null) return;
        PlayerProfile fresh = fruitManager.resetPlayerProfile(target);
        hakiManager.updateStaminaHud(target, fresh);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã reset toàn bộ hồ sơ RPG One Piece của " + target.getName() + ".", NamedTextColor.GREEN)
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

    private void handlePack(CommandSender sender, String[] args) {
        String action = args.length >= 2 ? args[1].toLowerCase() : "status";
        switch (action) {
            case "syncgeyser" -> {
                ResourcePackManager.GeyserSyncResult res = resourcePackManager.syncGeyserPacks();
                sender.sendMessage(plugin.prefix().append(
                        Component.text(res.summary(), res.geyserFound() ? NamedTextColor.GREEN : NamedTextColor.YELLOW)
                ));
            }
            case "push" -> {
                if (args.length < 3) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin pack push <player|all>", NamedTextColor.YELLOW)));
                    return;
                }
                if (args[2].equalsIgnoreCase("all")) {
                    int sent = 0;
                    for (Player p : Bukkit.getOnlinePlayers()) {
                        if (!resourcePackManager.isBedrockPlayer(p)) {
                            resourcePackManager.sendPackToPlayer(p, false);
                            sent++;
                        }
                    }
                    sender.sendMessage(plugin.prefix().append(
                            Component.text("Đã gửi yêu cầu nạp Resource Pack tới " + sent + " người chơi PC online.", NamedTextColor.GREEN)
                    ));
                } else {
                    Player target = requireOnlinePlayer(sender, args, 2, "/opadmin pack push <player|all>");
                    if (target == null) return;
                    resourcePackManager.sendPackToPlayer(target, true);
                    sender.sendMessage(plugin.prefix().append(
                            Component.text("Đã gửi yêu cầu nạp Resource Pack cho " + target.getName() + ".", NamedTextColor.GREEN)
                    ));
                }
            }
            default -> {
                String url = resourcePackManager.getEffectiveJavaUrl();
                String sha1 = resourcePackManager.getEffectiveJavaSha1();
                ResourcePackManager.GeyserSyncResult g = resourcePackManager.getLastGeyserSync();
                sender.sendMessage(Component.text("====== TRẠNG THÁI AUTO RESOURCE PACK ======", NamedTextColor.GOLD));
                sender.sendMessage(Component.text("• Tự động nạp PC: ", NamedTextColor.GRAY)
                        .append(Component.text(resourcePackManager.isAutoEnabled() ? "BẬT" : "TẮT", resourcePackManager.isAutoEnabled() ? NamedTextColor.GREEN : NamedTextColor.RED))
                        .append(Component.text(" | Bắt buộc: " + (resourcePackManager.isRequired() ? "CÓ" : "KHÔNG"), NamedTextColor.YELLOW)));
                sender.sendMessage(Component.text("• URL Java Pack: ", NamedTextColor.GRAY)
                        .append(Component.text(url.isEmpty() ? "(Chưa có — build bằng GitHub Actions hoặc đặt trong config.yml)" : url, NamedTextColor.AQUA)));
                sender.sendMessage(Component.text("• SHA-1 Java Pack: ", NamedTextColor.GRAY)
                        .append(Component.text(sha1.isEmpty() ? "(Tự tính khi gửi)" : sha1, NamedTextColor.WHITE)));
                sender.sendMessage(Component.text("• Geyser PE Auto-Sync: ", NamedTextColor.GRAY)
                        .append(Component.text(g.summary(), g.geyserFound() ? NamedTextColor.GREEN : NamedTextColor.YELLOW)));
            }
        }
    }

    private void handleGiveWeapon(CommandSender sender, String[] args) {
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Cách dùng: /opadmin giveweapon <player> <dagger|pistol|musket|bullet> [số_lượng]", NamedTextColor.YELLOW)
            ));
            return;
        }
        Player target = requireOnlinePlayer(sender, args, 1, "/opadmin giveweapon <player> <dagger|pistol|musket|bullet> [số_lượng]");
        if (target == null) return;

        String type = args[2].toLowerCase();
        int amount = 1;
        if (args.length >= 4) {
            try {
                amount = Math.max(1, Math.min(64, Integer.parseInt(args[3])));
            } catch (NumberFormatException ignored) {
                amount = 1;
            }
        }

        switch (type) {
            case "dagger" -> {
                target.getInventory().addItem(itemFactory.createPirateDaggerItem());
                sender.sendMessage(plugin.prefix().append(Component.text("Đã trao Dao Hải Tặc cho " + target.getName() + ".", NamedTextColor.GOLD)));
            }
            case "pistol" -> {
                target.getInventory().addItem(itemFactory.createFlintlockPistolItem());
                sender.sendMessage(plugin.prefix().append(Component.text("Đã trao Súng Lục Hỏa Mai Hải Tặc cho " + target.getName() + ".", NamedTextColor.RED)));
            }
            case "musket" -> {
                target.getInventory().addItem(itemFactory.createMarineMusketItem());
                sender.sendMessage(plugin.prefix().append(Component.text("Đã trao Súng Trường Hải Quân cho " + target.getName() + ".", NamedTextColor.AQUA)));
            }
            case "bullet" -> {
                int qty = args.length >= 4 ? amount : 8;
                target.getInventory().addItem(itemFactory.createLeadBulletItem(qty));
                sender.sendMessage(plugin.prefix().append(Component.text("Đã trao " + qty + " viên Đạn Chì cho " + target.getName() + ".", NamedTextColor.GRAY)));
            }
            default -> sender.sendMessage(plugin.prefix().append(
                    Component.text("Loại vũ khí không hợp lệ! Chọn: dagger, pistol, musket hoặc bullet.", NamedTextColor.RED)
            ));
        }
    }

    private void handleStructure(CommandSender sender, String[] args) {
        StructureManager sm = plugin.getStructureManager();
        if (sm == null) return;
        String action = args.length >= 2 ? args[1].toLowerCase() : "list";
        switch (action) {
            case "spawn" -> {
                if (!(sender instanceof Player player)) {
                    sender.sendMessage("Chỉ người chơi trong game mới dùng được /opadmin structure spawn.");
                    return;
                }
                if (args.length < 3) {
                    sender.sendMessage(plugin.prefix().append(
                            Component.text("Cách dùng: /opadmin structure spawn <pirate_house|abandoned_village|marine_outpost|pirate_ship|marine_ship>", NamedTextColor.YELLOW)
                    ));
                    return;
                }
                StructureManager.StructureType type = StructureManager.StructureType.fromId(args[2]);
                if (type == null) {
                    sender.sendMessage(plugin.prefix().append(
                            Component.text("Không tồn tại công trình: " + args[2] + ". Chọn: pirate_house, abandoned_village, marine_outpost, pirate_ship, marine_ship.", NamedTextColor.RED)
                    ));
                    return;
                }
                Location placed = sm.spawnStructure(type, player.getLocation());
                if (placed != null) {
                    sender.sendMessage(plugin.prefix().append(
                            Component.text(String.format("Đang dựng %s tại X=%d, Y=%d, Z=%d!",
                                    type.getDisplayName(), placed.getBlockX(), placed.getBlockY(), placed.getBlockZ()), NamedTextColor.GREEN)
                    ));
                }
            }
            case "toggle" -> {
                boolean enabled = sm.toggleAutoGeneration();
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Tự động sinh công trình khi khám phá chunk mới: " + (enabled ? "ĐÃ BẬT" : "ĐÃ TẮT"),
                                enabled ? NamedTextColor.GREEN : NamedTextColor.YELLOW)
                ));
            }
            default -> {
                sender.sendMessage(Component.text("====== CÔNG TRÌNH THẾ GIỚI ONE PIECE ======", NamedTextColor.GOLD));
                sender.sendMessage(Component.text("• Tự động sinh khi khám phá: ", NamedTextColor.GRAY)
                        .append(Component.text(sm.isAutoGenerationEnabled() ? "BẬT" : "TẮT",
                                sm.isAutoGenerationEnabled() ? NamedTextColor.GREEN : NamedTextColor.RED)));
                for (Map.Entry<StructureManager.StructureType, Integer> entry : sm.getSpawnCounts().entrySet()) {
                    StructureManager.StructureType t = entry.getKey();
                    sender.sendMessage(Component.text(
                            "  - " + t.getId() + " (" + t.getDisplayName() + " · " + (t.isOcean() ? "Ngoài khơi" : "Đất liền") + "): đã sinh " + entry.getValue(),
                            t.isOcean() ? NamedTextColor.AQUA : NamedTextColor.YELLOW
                    ));
                }
                sender.sendMessage(Component.text("  Dùng: /opadmin structure spawn <id> | /opadmin structure toggle", NamedTextColor.GRAY));
            }
        }
    }

    private void handleRace(CommandSender sender, String[] args) {
        RaceManager rm = plugin.getRaceManager();
        if (rm == null) return;
        if (args.length < 2) {
            sender.sendMessage(Component.text("====== QUẢN TRỊ CHỦNG TỘC (/opadmin race) ======", NamedTextColor.GOLD));
            sender.sendMessage(Component.text("  /opadmin race set <player> <race_id> - Gán Chủng Tộc cho người chơi", NamedTextColor.YELLOW));
            sender.sendMessage(Component.text("  /opadmin race reset <player> - Reset quyền chọn Chủng Tộc miễn phí 1 lần", NamedTextColor.AQUA));
            sender.sendMessage(Component.text("  /opadmin race setevo <player> <1-4> - Chỉnh bậc Tiến Hóa (I..IV)", NamedTextColor.GREEN));
            sender.sendMessage(Component.text("  /opadmin race setmastery <player> <1-6> - Chỉnh cấp Race Mastery (1..6)", NamedTextColor.GREEN));
            sender.sendMessage(Component.text("  /opadmin race giveticket <player> - Trao Vé Đổi Chủng Tộc", NamedTextColor.LIGHT_PURPLE));
            sender.sendMessage(Component.text("  /opadmin race givemat <player> <race_id> [amount] - Trao Nguyên Liệu Tiến Hóa Tộc", NamedTextColor.AQUA));
            sender.sendMessage(Component.text("  /opadmin race spawnboss <race_id> [awakening] - Triệu hồi Boss Chủng Tộc", NamedTextColor.RED));
            return;
        }
        String action = args[1].toLowerCase();
        switch (action) {
            case "set" -> {
                if (args.length < 4) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin race set <player> <race_id>", NamedTextColor.YELLOW)));
                    return;
                }
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race set <player> <race_id>");
                if (target == null) return;
                RaceType race = RaceType.fromId(args[3]);
                if (race == null) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Không tồn tại chủng tộc: " + args[3], NamedTextColor.RED)));
                    return;
                }
                rm.changeRace(target, race, true);
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã gán Chủng Tộc " + race.getViName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
                ));
            }
            case "reset" -> {
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race reset <player>");
                if (target == null) return;
                rm.resetRaceChoiceForPlayer(target);
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã reset quyền chọn Chủng Tộc của " + target.getName() + " (họ có thể chọn miễn phí 1 lần bằng /race).", NamedTextColor.AQUA)
                ));
            }
            case "setevo" -> {
                if (args.length < 4) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin race setevo <player> <1-4>", NamedTextColor.YELLOW)));
                    return;
                }
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race setevo <player> <1-4>");
                if (target == null) return;
                PlayerProfile prof = requireProfile(sender, target);
                if (prof == null || !prof.hasRace()) {
                    sender.sendMessage(plugin.prefix().append(Component.text(target.getName() + " chưa chọn Chủng Tộc!", NamedTextColor.RED)));
                    return;
                }
                int tier;
                try { tier = Integer.parseInt(args[3]); } catch (NumberFormatException ex) { tier = -1; }
                if (tier < 1 || tier > 4) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Bậc Tiến Hóa hợp lệ từ 1 đến 4.", NamedTextColor.RED)));
                    return;
                }
                RaceType race = RaceType.fromId(prof.getRaceId());
                RaceProgress rp = rm.getRaceProgress(target.getUniqueId(), prof.getRaceId());
                rp.setEvolutionTier(tier);
                if (race != null) {
                    prof.setActiveTitle(rm.buildTitleForProgress(race, rp));
                }
                plugin.getStorage().saveRaceProgressAsync(target.getUniqueId(), rp);
                fruitManager.saveProfileAsync(prof);
                fruitManager.syncPlayerPluginItems(target, prof);
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã đặt bậc Tiến Hóa Chủng Tộc của " + target.getName() + " thành Bậc " + tier + " (" + rp.getEvolutionName() + ").", NamedTextColor.GREEN)
                ));
            }
            case "setmastery" -> {
                if (args.length < 4) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin race setmastery <player> <1-6>", NamedTextColor.YELLOW)));
                    return;
                }
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race setmastery <player> <1-6>");
                if (target == null) return;
                PlayerProfile prof = requireProfile(sender, target);
                if (prof == null || !prof.hasRace()) {
                    sender.sendMessage(plugin.prefix().append(Component.text(target.getName() + " chưa chọn Chủng Tộc!", NamedTextColor.RED)));
                    return;
                }
                int lvl;
                try { lvl = Integer.parseInt(args[3]); } catch (NumberFormatException ex) { lvl = -1; }
                if (lvl < 1 || lvl > 6) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Race Mastery hợp lệ từ 1 đến 6.", NamedTextColor.RED)));
                    return;
                }
                RaceProgress rp = rm.getRaceProgress(target.getUniqueId(), prof.getRaceId());
                rp.setMasteryLevel(lvl);
                rp.setMasteryXp(0.0);
                plugin.getStorage().saveRaceProgressAsync(target.getUniqueId(), rp);
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã đặt Race Mastery của " + target.getName() + " lên Lv." + lvl + " (" + rp.getMasteryTitle() + ").", NamedTextColor.GREEN)
                ));
            }
            case "giveticket" -> {
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race giveticket <player>");
                if (target == null) return;
                target.getInventory().addItem(itemFactory.createRaceRerollTicketItem());
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã trao Vé Đổi Chủng Tộc cho " + target.getName() + ".", NamedTextColor.LIGHT_PURPLE)
                ));
            }
            case "givemat" -> {
                if (args.length < 4) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin race givemat <player> <race_id> [amount]", NamedTextColor.YELLOW)));
                    return;
                }
                Player target = requireOnlinePlayer(sender, args, 2, "/opadmin race givemat <player> <race_id> [amount]");
                if (target == null) return;
                RaceType race = RaceType.fromId(args[3]);
                if (race == null) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Không tồn tại chủng tộc: " + args[3], NamedTextColor.RED)));
                    return;
                }
                int qty = 5;
                if (args.length >= 5) {
                    try { qty = Math.max(1, Math.min(64, Integer.parseInt(args[4]))); } catch (NumberFormatException ignored) {}
                }
                target.getInventory().addItem(itemFactory.createRaceMaterialItem(race.getMaterialId(), race.getMaterialName(), qty));
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Đã trao " + qty + "x " + race.getMaterialName() + " cho " + target.getName() + ".", NamedTextColor.AQUA)
                ));
            }
            case "spawnboss" -> {
                if (!(sender instanceof Player p)) {
                    sender.sendMessage("Chỉ người chơi trong game mới có thể triệu hồi Boss Chủng Tộc.");
                    return;
                }
                if (args.length < 3) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /opadmin race spawnboss <race_id> [awakening]", NamedTextColor.YELLOW)));
                    return;
                }
                RaceType race = RaceType.fromId(args[2]);
                if (race == null) {
                    sender.sendMessage(plugin.prefix().append(Component.text("Không tồn tại chủng tộc: " + args[2], NamedTextColor.RED)));
                    return;
                }
                boolean awake = args.length >= 4 && args[3].equalsIgnoreCase("awakening");
                rm.summonRaceBoss(p, race, awake);
            }
            default -> sender.sendMessage(plugin.prefix().append(
                    Component.text("Lệnh race không hợp lệ! Dùng /opadmin race để xem hướng dẫn.", NamedTextColor.RED)
            ));
        }
    }

    private void handleReload(CommandSender sender) {
        plugin.reloadConfig();
        resourcePackManager.reloadMeta();
        resourcePackManager.syncGeyserPacks();
        supplyDropManager.startScheduler();
        sender.sendMessage(plugin.prefix().append(Component.text("Đã tải lại config.yml, Resource Pack & lịch Supply Drop thành công!", NamedTextColor.GREEN)));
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
        sender.sendMessage(Component.text("  /opadmin inspect <player> - Soi hồ sơ RPG, Thông Thạo, Bounty & Haki", NamedTextColor.GRAY));
        sender.sendMessage(Component.text("  /opadmin race <set|reset|setevo|setmastery|giveticket|givemat|spawnboss> - Quản trị Chủng Tộc", NamedTextColor.LIGHT_PURPLE));
        sender.sendMessage(Component.text("  /opadmin givefruit|givefruititem <player> <fruit_id> - Gán hoặc trao Trái vật lý", NamedTextColor.YELLOW));
        sender.sendMessage(Component.text("  /opadmin giveessence|givescroll <player> - Trao Tinh Chất Đá Biển / Cuộn Bá Vương", NamedTextColor.AQUA));
        sender.sendMessage(Component.text("  /opadmin giveweapon <player> <dagger|pistol|musket|bullet> [n] - Trao Vũ Khí & Đạn", NamedTextColor.RED));
        sender.sendMessage(Component.text("  /opadmin structure <spawn <id>|list|toggle> - Triệu hồi Nhà, Làng bỏ hoang, Tàu Hải Tặc/Hải Quân", NamedTextColor.GREEN));
        sender.sendMessage(Component.text("  /opadmin supplydrop - Thả ngay Rương Sự Kiện tại thế giới hiện tại", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("  /opadmin setmastery <player> <0-200> | addpoints <player> <n> | setbounty <player> <berry>", NamedTextColor.GREEN));
        sender.sendMessage(Component.text("  /opadmin sethaki <player> <type|all> <1-10> | setstamina | heal | resetcd", NamedTextColor.AQUA));
        sender.sendMessage(Component.text("  /opadmin pack <status|syncgeyser|push <player|all>> - Quản lý tự nạp Resource Pack PC & PE", NamedTextColor.GOLD));
        sender.sendMessage(Component.text("  /opadmin randomfruit|clearfruit|giveremover|sync|resetplayer|stats|reload", NamedTextColor.GRAY));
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
            if (List.of("inspect", "givefruit", "givefruititem", "randomfruit", "clearfruit",
                    "giveessence", "givescroll", "giveweapon", "setmastery", "addpoints", "setbounty",
                    "sethaki", "setstamina", "heal", "resetcd", "giveremover", "resetplayer").contains(sub)) {
                return matchOnlinePlayers(args[1]);
            }
            if ("race".equals(sub)) {
                String p = args[1].toLowerCase();
                return List.of("set", "reset", "setevo", "setmastery", "giveticket", "givemat", "spawnboss")
                        .stream().filter(s -> s.startsWith(p)).toList();
            }
            if ("structure".equals(sub)) {
                String p = args[1].toLowerCase();
                return List.of("spawn", "list", "toggle").stream().filter(s -> s.startsWith(p)).toList();
            }
            if ("sync".equals(sub)) {
                List<String> out = new ArrayList<>();
                if ("all".startsWith(args[1].toLowerCase())) out.add("all");
                out.addAll(matchOnlinePlayers(args[1]));
                return out;
            }
            if ("pack".equals(sub)) {
                String p = args[1].toLowerCase();
                return List.of("status", "syncgeyser", "push").stream().filter(s -> s.startsWith(p)).toList();
            }
        }
        if (args.length == 3) {
            String p = args[2].toLowerCase();
            if ("race".equals(sub)) {
                String act = args[1].toLowerCase();
                if ("spawnboss".equals(act)) {
                    return Arrays.stream(RaceType.values()).map(RaceType::getId).filter(id -> id.startsWith(p)).toList();
                }
                return matchOnlinePlayers(args[2]);
            }
            if ("structure".equals(sub) && "spawn".equalsIgnoreCase(args[1])) {
                return List.of("pirate_house", "abandoned_village", "marine_outpost", "pirate_ship", "marine_ship")
                        .stream().filter(s -> s.startsWith(p)).toList();
            }
            if ("giveweapon".equals(sub)) {
                return List.of("dagger", "pistol", "musket", "bullet")
                        .stream().filter(s -> s.startsWith(p)).toList();
            }
            if ("pack".equals(sub) && "push".equalsIgnoreCase(args[1])) {
                List<String> out = new ArrayList<>();
                if ("all".startsWith(p)) out.add("all");
                out.addAll(matchOnlinePlayers(args[2]));
                return out;
            }
            if ("givefruit".equals(sub) || "givefruititem".equals(sub)) {
                return fruitManager.getAllFruitIds().stream().filter(id -> id.startsWith(p)).toList();
            }
            if ("sethaki".equals(sub)) {
                return List.of("armament", "observation", "conqueror", "all").stream()
                        .filter(h -> h.startsWith(p)).toList();
            }
            if ("setmastery".equals(sub)) {
                return List.of("0", "1", "2", "3", "10", "20").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("addpoints".equals(sub)) {
                return List.of("5", "10", "30").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("setbounty".equals(sub)) {
                return List.of("10000000", "50000000", "100000000").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("setstamina".equals(sub)) {
                return List.of("100", "200", "500").stream().filter(v -> v.startsWith(p)).toList();
            }
        }
        if (args.length == 4) {
            String p = args[3].toLowerCase();
            if ("race".equals(sub)) {
                String act = args[1].toLowerCase();
                if ("set".equals(act) || "givemat".equals(act)) {
                    return Arrays.stream(RaceType.values()).map(RaceType::getId).filter(id -> id.startsWith(p)).toList();
                }
                if ("setevo".equals(act)) {
                    return List.of("1", "2", "3", "4").stream().filter(v -> v.startsWith(p)).toList();
                }
                if ("setmastery".equals(act)) {
                    return List.of("1", "2", "3", "4", "5", "6").stream().filter(v -> v.startsWith(p)).toList();
                }
                if ("spawnboss".equals(act)) {
                    return List.of("awakening").stream().filter(v -> v.startsWith(p)).toList();
                }
            }
            if ("giveweapon".equals(sub) && "bullet".equalsIgnoreCase(args[2])) {
                return List.of("4", "8", "16", "32").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("sethaki".equals(sub)) {
                return List.of("1", "3", "5", "10").stream().filter(v -> v.startsWith(p)).toList();
            }
            if ("setstamina".equals(sub)) {
                return List.of("100", "200", "500").stream().filter(v -> v.startsWith(p)).toList();
            }
        }
        if (args.length == 5 && "race".equals(sub) && "givemat".equalsIgnoreCase(args[1])) {
            String p = args[4].toLowerCase();
            return List.of("3", "5", "15", "20").stream().filter(v -> v.startsWith(p)).toList();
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
