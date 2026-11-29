package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.gui.RaceGUI;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.RaceManager;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.List;

public final class RaceCommand implements CommandExecutor, TabCompleter {

    private static final List<String> SUBS = List.of("info", "quest", "evolve", "mode", "boss", "reroll", "list");

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final RaceManager raceManager;
    private final RaceGUI raceGUI;

    public RaceCommand(OnePiecePlugin plugin, FruitManager fruitManager, RaceManager raceManager, RaceGUI raceGUI) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.raceManager = raceManager;
        this.raceGUI = raceGUI;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (args.length >= 1 && args[0].equalsIgnoreCase("list")) {
            sender.sendMessage(Component.text("====== 10 CHỦNG TỘC GRANDLINE ONE PIECE ======", NamedTextColor.GOLD));
            for (RaceType r : RaceType.values()) {
                sender.sendMessage(Component.text("• " + r.getId() + " — " + r.getVietnameseName()
                        + " [" + r.getRarityLabel() + "] (" + r.getPlaystyle() + ")", r.getColor()));
            }
            return true;
        }
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới dùng được /race. Admin dùng /opadmin race.");
            return true;
        }
        if (args.length == 0) {
            raceGUI.openMain(player);
            return true;
        }

        switch (args[0].toLowerCase()) {
            case "info" -> showInfo(player);
            case "quest" -> raceGUI.openQuests(player);
            case "evolve" -> raceManager.tryEvolve(player);
            case "mode" -> raceManager.toggleRaceMode(player);
            case "boss" -> raceManager.summonRaceBoss(player, null, false);
            case "reroll" -> {
                PlayerProfile prof = fruitManager.getCachedProfile(player.getUniqueId());
                if (prof == null || !prof.hasChosenRace()) {
                    raceGUI.openSelection(player, false);
                    return true;
                }
                long beliCost = plugin.getConfig().getLong("races.reroll-beli-cost", 25_000_000L);
                boolean allowBeli = plugin.getConfig().getBoolean("races.allow-beli-reroll", true);
                if (raceManager.hasRerollTicket(player) || (allowBeli && prof.getBounty() >= beliCost)) {
                    raceGUI.openSelection(player, true);
                } else {
                    player.sendMessage(plugin.prefix().append(Component.text(
                            "Bạn cần 1 Vé Đổi Chủng Tộc (mua tại /shop) hoặc " + ProgressionManager.formatBounty(beliCost) + " để đổi Chủng Tộc!",
                            NamedTextColor.RED)));
                }
            }
            default -> raceGUI.openMain(player);
        }
        return true;
    }

    private void showInfo(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || !profile.hasRace()) {
            player.sendMessage(plugin.prefix().append(Component.text("Bạn chưa chọn Chủng Tộc! Gõ /race để chọn 1 lần duy nhất.", NamedTextColor.YELLOW)));
            return;
        }
        RaceType r = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = raceManager.getActiveProgress(profile);
        if (r == null || rp == null) return;

        player.sendMessage(Component.text("====== HỒ SƠ CHỦNG TỘC ======", NamedTextColor.GOLD));
        player.sendMessage(Component.text("• Chủng tộc: ", NamedTextColor.GRAY)
                .append(Component.text(r.getVietnameseName() + " (" + r.getEnglishName() + ") [" + r.getRarityLabel() + "]", r.getColor())));
        player.sendMessage(Component.text("• Tiến Hóa: ", NamedTextColor.GRAY)
                .append(Component.text("Cấp " + RaceType.getEvolutionLabel(rp.getEvolutionTier()), NamedTextColor.GOLD))
                .append(Component.text(" | Mastery: Lv." + rp.getMasteryLevel() + "/6 [" + RaceType.getMasteryRankName(rp.getMasteryLevel()) + "]", NamedTextColor.AQUA)));
        player.sendMessage(Component.text("• Nội tại (" + r.getPassiveName() + "): ", NamedTextColor.GRAY)
                .append(Component.text(r.getPassiveSummary(), NamedTextColor.WHITE)));
        for (int s = 1; s <= 4; s++) {
            boolean unlocked = rp.isSkillSlotUnlocked(s);
            player.sendMessage(Component.text("  " + (unlocked ? "✔ " : "✖ ") + r.getSkillName(s) + ": ", unlocked ? NamedTextColor.GREEN : NamedTextColor.RED)
                    .append(Component.text(r.getSkillDesc(s), NamedTextColor.GRAY)));
        }
        player.sendMessage(Component.text("Lệnh: /race | /race quest | /race evolve | /race mode | /race boss | /race reroll", NamedTextColor.DARK_GRAY));
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (args.length == 1) {
            String p = args[0].toLowerCase();
            return SUBS.stream().filter(s -> s.startsWith(p)).toList();
        }
        return List.of();
    }
}
