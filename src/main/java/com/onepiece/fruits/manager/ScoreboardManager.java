package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.model.PlayerProfile;
import io.papermc.paper.scoreboard.numbers.NumberFormat;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextDecoration;
import org.bukkit.Bukkit;
import org.bukkit.entity.Player;
import org.bukkit.scoreboard.Criteria;
import org.bukkit.scoreboard.DisplaySlot;
import org.bukkit.scoreboard.Objective;
import org.bukkit.scoreboard.Scoreboard;
import org.bukkit.scoreboard.Team;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class ScoreboardManager {

    private static final String OBJECTIVE_NAME = "op_sidebar";
    private static final String[] LINE_ENTRIES = {
            "§0§r", "§1§r", "§2§r", "§3§r", "§4§r",
            "§5§r", "§6§r", "§7§r", "§8§r", "§9§r",
            "§a§r", "§b§r", "§c§r", "§d§r", "§e§r"
    };

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final Map<UUID, Scoreboard> playerBoards = new ConcurrentHashMap<>();
    private final Set<UUID> hiddenPlayers = ConcurrentHashMap.newKeySet();

    public ScoreboardManager(OnePiecePlugin plugin, FruitManager fruitManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
    }

    public boolean isEnabledGlobally() {
        return plugin.getConfig().getBoolean("sidebar.enabled", true);
    }

    public boolean isHidden(UUID uuid) {
        return hiddenPlayers.contains(uuid);
    }

    public boolean toggleBoard(Player player) {
        UUID id = player.getUniqueId();
        if (hiddenPlayers.contains(id)) {
            hiddenPlayers.remove(id);
            PlayerProfile profile = fruitManager.getCachedProfile(id);
            if (profile != null) {
                updatePlayer(player, profile);
            }
            return true;
        } else {
            hiddenPlayers.add(id);
            removePlayerBoardOnly(player);
            return false;
        }
    }

    public void updatePlayer(Player player, PlayerProfile profile) {
        if (player == null || !player.isOnline() || profile == null) {
            return;
        }
        if (!isEnabledGlobally() || hiddenPlayers.contains(player.getUniqueId())) {
            if (playerBoards.containsKey(player.getUniqueId())) {
                removePlayerBoardOnly(player);
            }
            return;
        }

        org.bukkit.scoreboard.ScoreboardManager bukkitMgr = Bukkit.getScoreboardManager();
        if (bukkitMgr == null) {
            return;
        }

        Scoreboard board = playerBoards.computeIfAbsent(player.getUniqueId(), uuid -> createBoard(bukkitMgr));
        Objective obj = board.getObjective(OBJECTIVE_NAME);
        if (obj == null) {
            board = createBoard(bukkitMgr);
            playerBoards.put(player.getUniqueId(), board);
            obj = board.getObjective(OBJECTIVE_NAME);
            if (obj == null) return;
        }

        if (player.getScoreboard() != board) {
            player.setScoreboard(board);
        }

        List<Component> lines = buildLines(profile);
        int maxLines = Math.min(lines.size(), LINE_ENTRIES.length);

        for (int i = 0; i < LINE_ENTRIES.length; i++) {
            String entry = LINE_ENTRIES[i];
            Team team = board.getTeam("op_ln_" + i);
            if (i < maxLines) {
                if (team == null) {
                    team = board.registerNewTeam("op_ln_" + i);
                    team.addEntry(entry);
                }
                team.prefix(lines.get(i));
                obj.getScore(entry).setScore(maxLines - i);
            } else {
                board.resetScores(entry);
            }
        }
    }

    private Scoreboard createBoard(org.bukkit.scoreboard.ScoreboardManager bukkitMgr) {
        Scoreboard board = bukkitMgr.getNewScoreboard();
        Component title = Component.text("☠ ONE PIECE RPG ☠", NamedTextColor.GOLD, TextDecoration.BOLD);
        Objective obj = board.registerNewObjective(OBJECTIVE_NAME, Criteria.DUMMY, title);
        obj.setDisplaySlot(DisplaySlot.SIDEBAR);
        obj.numberFormat(NumberFormat.blank());
        for (int i = 0; i < LINE_ENTRIES.length; i++) {
            Team team = board.registerNewTeam("op_ln_" + i);
            team.addEntry(LINE_ENTRIES[i]);
        }
        return board;
    }

    private List<Component> buildLines(PlayerProfile profile) {
        List<Component> lines = new ArrayList<>(15);

        // 1. Cấp nhân vật + Điểm tiềm năng
        Component levelLine = Component.text("Cấp: ", NamedTextColor.GRAY)
                .append(Component.text("Lv." + profile.getCharacterLevel(), NamedTextColor.GREEN, TextDecoration.BOLD));
        if (profile.getStatPoints() > 0) {
            levelLine = levelLine.append(Component.text(" (+" + profile.getStatPoints() + "đ)", NamedTextColor.YELLOW));
        }
        lines.add(levelLine);

        // 1b. Chủng Tộc & Bậc Tiến Hóa
        if (profile.hasRace() && plugin.getRaceManager() != null) {
            com.onepiece.fruits.race.RaceType race = com.onepiece.fruits.race.RaceType.fromId(profile.getRaceId());
            if (race != null) {
                com.onepiece.fruits.race.RaceProgress rp = plugin.getRaceManager().getRaceProgress(profile.getUuid(), race.getId());
                String roman = switch (rp.getEvolutionTier()) {
                    case 1 -> "I";
                    case 2 -> "II";
                    case 3 -> "III";
                    default -> "IV";
                };
                lines.add(Component.text("Tộc: ", NamedTextColor.GRAY)
                        .append(Component.text(trimText(race.getViName(), 12) + " [" + roman + "]", race.getColor(), TextDecoration.BOLD)));
            }
        } else {
            lines.add(Component.text("Tộc: ", NamedTextColor.GRAY)
                    .append(Component.text("Chưa chọn (/race)", NamedTextColor.YELLOW)));
        }

        // 2. Trái Ác Quỷ & Thông Thạo
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        if (fruit != null) {
            lines.add(Component.text("Trái: ", NamedTextColor.GRAY)
                    .append(Component.text(trimText(fruit.getJapaneseName(), 16), fruit.getType().getColor(), TextDecoration.BOLD)));
            int dmgPct = (int) Math.round((profile.getMasteryDamageMultiplier() - 1.0) * 100.0);
            int cdPct = (int) Math.round((1.0 - profile.getMasteryCooldownMultiplier()) * 100.0);
            lines.add(Component.text("TT: ", NamedTextColor.GRAY)
                    .append(Component.text("Lv." + profile.getFruitMastery(), NamedTextColor.GOLD))
                    .append(Component.text(" +" + dmgPct + "%", NamedTextColor.GREEN))
                    .append(Component.text(" -" + cdPct + "%CD", NamedTextColor.AQUA)));
        } else {
            lines.add(Component.text("Trái: ", NamedTextColor.GRAY)
                    .append(Component.text("Chưa có trái", NamedTextColor.WHITE)));
        }

        // 3. Thuộc tính Thể Lực
        lines.add(Component.text("Chỉ số: ", NamedTextColor.GRAY)
                .append(Component.text("V:" + profile.getVitality(), NamedTextColor.RED))
                .append(Component.text(" S:" + profile.getStaminaStat(), NamedTextColor.AQUA))
                .append(Component.text(" M:" + profile.getMeleeStat(), NamedTextColor.YELLOW)));

        // 4. Stamina
        double curSta = profile.getStamina();
        double maxSta = Math.max(1.0, profile.getMaxStamina());
        double ratio = curSta / maxSta;
        NamedTextColor staColor = ratio >= 0.5 ? NamedTextColor.AQUA : (ratio >= 0.25 ? NamedTextColor.YELLOW : NamedTextColor.RED);
        lines.add(Component.text("Stamina: ", NamedTextColor.GRAY)
                .append(Component.text((int) Math.round(curSta) + "/" + (int) Math.round(maxSta), staColor)));

        // 5. Trạng thái Haki gọn 1 dòng
        Component hakiLine = Component.text("Haki: ", NamedTextColor.GRAY)
                .append(hakiTag("VT", profile.isArmamentUnlocked(), profile.isArmamentActive(), NamedTextColor.RED))
                .append(Component.text(" "))
                .append(hakiTag("QS", profile.isObservationUnlocked(), profile.isObservationActive(), NamedTextColor.AQUA))
                .append(Component.text(" "))
                .append(hakiTag("BV", profile.isConquerorUnlocked(), false, NamedTextColor.GOLD));
        lines.add(hakiLine);

        // 6. Tiền Truy Nã
        lines.add(Component.text("Truy Nã: ", NamedTextColor.GRAY)
                .append(Component.text(formatCompactBounty(profile.getBounty()) + " Berry", NamedTextColor.GOLD)));

        // 7. Khu vực Đếm Ngược Hồi Chiêu
        if (profile.isSubmergedInDeepWater()) {
            lines.add(Component.text("⚠ DƯỚI NƯỚC: KHÓA CHIÊU!", NamedTextColor.RED, TextDecoration.BOLD));
        } else {
            lines.add(Component.text("▾ Hồi Chiêu:", NamedTextColor.YELLOW, TextDecoration.BOLD));
        }

        if (fruit != null) {
            List<Skill> skills = fruit.getSkills();
            for (int i = 0; i < skills.size() && lines.size() < LINE_ENTRIES.length; i++) {
                if (!profile.isSkillUnlocked(i)) {
                    continue;
                }
                Skill sk = skills.get(i);
                double rem = profile.getRemainingCooldownSeconds(sk.getId());
                String shortName = trimText(shortSkillName(sk.getDisplayName()), 11);
                if (rem > 0.05) {
                    lines.add(Component.text("⏳ C" + (i + 1) + " " + shortName + ": ", NamedTextColor.RED)
                            .append(Component.text(String.format(Locale.US, "%.1fs", rem), NamedTextColor.YELLOW, TextDecoration.BOLD)));
                } else {
                    lines.add(Component.text("✔ C" + (i + 1) + " " + shortName + ": ", NamedTextColor.GREEN)
                            .append(Component.text("OK", NamedTextColor.GREEN, TextDecoration.BOLD)));
                }
            }
        } else {
            lines.add(Component.text("  Chưa có chiêu trái", NamedTextColor.DARK_GRAY));
        }

        // Đếm ngược Kỹ Năng Chủng Tộc đang hồi chiêu (nếu còn dòng trống)
        if (profile.hasRace() && lines.size() < LINE_ENTRIES.length) {
            com.onepiece.fruits.race.RaceType race = com.onepiece.fruits.race.RaceType.fromId(profile.getRaceId());
            if (race != null) {
                for (int slot = 1; slot <= 4 && lines.size() < LINE_ENTRIES.length; slot++) {
                    double rRem = profile.getRemainingCooldownSeconds("race_" + race.getId() + "_" + slot);
                    if (rRem > 0.05) {
                        lines.add(Component.text("⏳ T" + slot + " " + trimText(race.getSkillName(slot), 10) + ": ", race.getColor())
                                .append(Component.text(String.format(Locale.US, "%.1fs", rRem), NamedTextColor.YELLOW, TextDecoration.BOLD)));
                    }
                }
            }
        }

        // Đếm ngược Haki Bá Vương nếu đã mở và đang hồi chiêu
        if (profile.isConquerorUnlocked()) {
            double conqRem = profile.getRemainingCooldownSeconds("haki_conqueror");
            if (conqRem > 0.05 && lines.size() < LINE_ENTRIES.length) {
                lines.add(Component.text("⏳ Bá Vương: ", NamedTextColor.GOLD)
                        .append(Component.text(String.format(Locale.US, "%.1fs", conqRem), NamedTextColor.RED, TextDecoration.BOLD)));
            }
        }

        return lines;
    }

    private Component hakiTag(String label, boolean unlocked, boolean active, NamedTextColor activeColor) {
        if (!unlocked) {
            return Component.text("[" + label + "]", NamedTextColor.DARK_GRAY);
        }
        if (active) {
            return Component.text("[" + label + "★]", activeColor, TextDecoration.BOLD);
        }
        return Component.text("[" + label + "]", NamedTextColor.GREEN);
    }

    private String shortSkillName(String displayName) {
        if (displayName == null) return "";
        int paren = displayName.indexOf('(');
        String base = paren > 0 ? displayName.substring(0, paren).trim() : displayName.trim();
        return base.isEmpty() ? displayName.trim() : base;
    }

    private String trimText(String text, int maxLen) {
        if (text == null) return "";
        if (text.length() <= maxLen) return text;
        return text.substring(0, Math.max(1, maxLen - 1)) + "..";
    }

    private String formatCompactBounty(long bounty) {
        if (bounty >= 1_000_000_000L) {
            return String.format(Locale.US, "%.2fB", bounty / 1_000_000_000.0);
        }
        if (bounty >= 1_000_000L) {
            return String.format(Locale.US, "%.1fM", bounty / 1_000_000.0);
        }
        if (bounty >= 1_000L) {
            return String.format(Locale.US, "%.1fK", bounty / 1_000.0);
        }
        return String.valueOf(Math.max(0L, bounty));
    }

    private void removePlayerBoardOnly(Player player) {
        playerBoards.remove(player.getUniqueId());
        org.bukkit.scoreboard.ScoreboardManager bukkitMgr = Bukkit.getScoreboardManager();
        if (bukkitMgr != null && player.isOnline()) {
            player.setScoreboard(bukkitMgr.getMainScoreboard());
        }
    }

    public void removePlayer(Player player) {
        if (player == null) return;
        hiddenPlayers.remove(player.getUniqueId());
        removePlayerBoardOnly(player);
    }

    public void cleanupAll() {
        org.bukkit.scoreboard.ScoreboardManager bukkitMgr = Bukkit.getScoreboardManager();
        for (Player player : Bukkit.getOnlinePlayers()) {
            if (bukkitMgr != null && playerBoards.containsKey(player.getUniqueId())) {
                player.setScoreboard(bukkitMgr.getMainScoreboard());
            }
        }
        playerBoards.clear();
        hiddenPlayers.clear();
    }
}
