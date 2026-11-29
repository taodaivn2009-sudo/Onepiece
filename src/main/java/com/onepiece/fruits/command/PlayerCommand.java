package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class PlayerCommand implements CommandExecutor, TabCompleter {

    private static final long SYNC_COOLDOWN_MS = 5_000L;

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final EncyclopediaGUI encyclopediaGUI;
    private final Map<UUID, Long> syncCooldowns = new ConcurrentHashMap<>();

    public PlayerCommand(OnePiecePlugin plugin, FruitManager fruitManager, EncyclopediaGUI encyclopediaGUI) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.encyclopediaGUI = encyclopediaGUI;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        String cmd = command.getName().toLowerCase();
        return switch (cmd) {
            case "myprofile" -> handleMyProfile(sender, args);
            case "skills" -> handleSkills(sender);
            case "syncitems" -> handleSyncItems(sender);
            case "codex" -> handleCodex(sender);
            default -> false;
        };
    }

    private boolean handleMyProfile(CommandSender sender, String[] args) {
        Player target;
        if (args.length >= 1) {
            boolean canInspectOthers = sender.hasPermission("onepiece.profile.others")
                    || sender.hasPermission("onepiece.admin")
                    || !(sender instanceof Player);
            if (!canInspectOthers && !sender.getName().equalsIgnoreCase(args[0])) {
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Bạn chỉ có thể xem hồ sơ của chính mình bằng /myprofile!", NamedTextColor.RED)
                ));
                return true;
            }
            target = Bukkit.getPlayerExact(args[0]);
            if (target == null) {
                sender.sendMessage(plugin.prefix().append(
                        Component.text("Không tìm thấy người chơi đang online: " + args[0], NamedTextColor.RED)
                ));
                return true;
            }
        } else {
            if (!(sender instanceof Player player)) {
                sender.sendMessage("Cách dùng từ console: /myprofile <player>");
                return true;
            }
            target = player;
        }

        PlayerProfile profile = fruitManager.getCachedProfile(target.getUniqueId());
        if (profile == null) {
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Dữ liệu của " + target.getName() + " đang được nạp...", NamedTextColor.YELLOW)
            ));
            return true;
        }

        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        double conqCd = profile.getRemainingCooldownSeconds("haki_conqueror");

        sender.sendMessage(Component.text("========================================", NamedTextColor.DARK_GRAY));
        sender.sendMessage(Component.text("  HỒ SƠ HẢI TẶC: ", NamedTextColor.GOLD)
                .append(Component.text(target.getName() + " (Lv." + profile.getCharacterLevel() + ")", NamedTextColor.WHITE)));
        sender.sendMessage(Component.text("========================================", NamedTextColor.DARK_GRAY));

        sender.sendMessage(Component.text("• Tiền Truy Nã: ", NamedTextColor.GRAY)
                .append(Component.text(ProgressionManager.formatBounty(profile.getBounty()), NamedTextColor.GOLD)));
        if (profile.hasRace() && plugin.getRaceManager() != null) {
            com.onepiece.fruits.race.RaceType race = com.onepiece.fruits.race.RaceType.fromId(profile.getRaceId());
            if (race != null) {
                com.onepiece.fruits.race.RaceProgress rp = plugin.getRaceManager().getRaceProgress(target.getUniqueId(), race.getId());
                sender.sendMessage(Component.text("• Chủng Tộc: ", NamedTextColor.GRAY)
                        .append(Component.text(race.getViName() + " [" + rp.getEvolutionName() + " · Mastery Lv." + rp.getMasteryLevel() + "]", race.getColor()))
                        .append(Component.text(profile.getActiveTitle().isEmpty() ? "" : " | Danh hiệu: " + profile.getActiveTitle(), NamedTextColor.LIGHT_PURPLE)));
            }
        } else {
            sender.sendMessage(Component.text("• Chủng Tộc: ", NamedTextColor.GRAY)
                    .append(Component.text("Chưa chọn (Gõ /race để chọn miễn phí 1 lần!)", NamedTextColor.YELLOW)));
        }
        sender.sendMessage(Component.text("• Thuộc Tính Thể Lực (Vĩnh Viễn): ", NamedTextColor.GRAY)
                .append(Component.text("Thể Chất " + profile.getVitality()
                        + " | Thể Lực " + profile.getStaminaStat()
                        + " | Cận Chiến " + profile.getMeleeStat()
                        + " (Điểm dư: " + profile.getStatPoints() + ")", NamedTextColor.GREEN)));

        if (fruit != null) {
            sender.sendMessage(Component.text("• Trái Ác Quỷ: ", NamedTextColor.GRAY)
                    .append(Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ") ", fruit.getType().getColor()))
                    .append(Component.text("[" + fruit.getRarity().getDisplayName() + "]", fruit.getRarity().getColor())));
            sender.sendMessage(Component.text("• Thông Thạo Trái: ", NamedTextColor.GRAY)
                    .append(Component.text("Lv." + profile.getFruitMastery()
                            + String.format(" (%.0f/%.0f XP)", profile.getFruitMasteryXp(), profile.getXpForNextMasteryLevel()), NamedTextColor.GOLD)));
            sender.sendMessage(Component.text("• Nội tại: ", NamedTextColor.GRAY)
                    .append(Component.text(fruit.getPassiveSummary(), NamedTextColor.WHITE)));
        } else {
            sender.sendMessage(Component.text("• Trái Ác Quỷ: ", NamedTextColor.GRAY)
                    .append(Component.text("Không có (Bơi tự do, không bị phạt nước sâu)", NamedTextColor.AQUA)));
        }

        sender.sendMessage(Component.text("• Stamina: ", NamedTextColor.GRAY)
                .append(Component.text(String.format("%.0f / %.0f ", profile.getStamina(), profile.getMaxStamina()), NamedTextColor.YELLOW))
                .append(Component.text(buildBar(profile.getStamina(), profile.getMaxStamina()), NamedTextColor.GOLD)));

        sender.sendMessage(Component.text("• Haki Vũ Trang: ", NamedTextColor.GRAY)
                .append(profile.isArmamentUnlocked()
                        ? Component.text("Lv." + profile.getArmamentLevel() + (profile.isArmamentActive() ? " [Đang bật]" : " [Đã mở]"), NamedTextColor.RED)
                        : Component.text("[Chưa mở khóa — xem /stats]", NamedTextColor.DARK_GRAY)));

        sender.sendMessage(Component.text("• Haki Quan Sát: ", NamedTextColor.GRAY)
                .append(profile.isObservationUnlocked()
                        ? Component.text("Lv." + profile.getObservationLevel() + (profile.isObservationActive() ? " [Đang bật]" : " [Đã mở]")
                                + " · Né: " + profile.getObservationDodges() + "/" + maxDodges, NamedTextColor.AQUA)
                        : Component.text("[Chưa mở khóa — xem /stats]", NamedTextColor.DARK_GRAY)));

        sender.sendMessage(Component.text("• Haki Bá Vương: ", NamedTextColor.GRAY)
                .append(profile.isConquerorUnlocked()
                        ? Component.text("Lv." + profile.getConquerorLevel() + (conqCd > 0 ? String.format(" [Hồi: %.1fs]", conqCd) : " [Sẵn sàng]"), NamedTextColor.GOLD)
                        : Component.text("[Chưa thức tỉnh — cần Cuộn Haki Bá Vương]", NamedTextColor.DARK_GRAY)));

        if (profile.isSubmergedInDeepWater()) {
            sender.sendMessage(Component.text("⚠ Trạng thái: Đang chìm dưới nước sâu (Năng lực bị khóa)", NamedTextColor.BLUE));
        } else if (profile.isFruitNullified()) {
            sender.sendMessage(Component.text("⚠ Trạng thái: Đang bị bóng tối Yami vô hiệu hóa", NamedTextColor.DARK_PURPLE));
        }

        sender.sendMessage(Component.text("Lệnh hữu ích: /stats · /bounty top · /shop · /pack · /skills · /syncitems · /codex", NamedTextColor.DARK_GRAY));
        return true;
    }

    private boolean handleSkills(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể dùng /skills.");
            return true;
        }
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Đang nạp dữ liệu của bạn...", NamedTextColor.YELLOW)));
            return true;
        }
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        if (fruit == null) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Bạn hiện chưa sở hữu Trái Ác Quỷ nào (không có chiêu thức trái).", NamedTextColor.GRAY)
            ));
            return true;
        }

        player.sendMessage(Component.text("====== CHIÊU THỨC: " + fruit.getJapaneseName()
                + " (Thông Thạo Lv." + profile.getFruitMastery() + ") ======", fruit.getType().getColor()));
        List<Skill> skills = fruit.getSkills();
        for (int i = 0; i < skills.size(); i++) {
            Skill skill = skills.get(i);
            boolean unlocked = profile.isSkillUnlocked(i);
            int req = PlayerProfile.getRequiredMasteryForSkill(i);
            String tierLabel = PlayerProfile.getSkillTierLabel(i);
            String specialDesc = PlayerProfile.getSpecialAbilitySummary(fruit.getType(), i);
            double rem = profile.getRemainingCooldownSeconds(skill.getId());
            Component state;
            if (!unlocked) {
                state = Component.text("KHÓA - Cần Thông Thạo Lv." + req, NamedTextColor.RED);
            } else if (rem > 0) {
                state = Component.text(String.format("Đang hồi %.1fs", rem), NamedTextColor.YELLOW);
            } else {
                state = Component.text("Sẵn sàng", NamedTextColor.GREEN);
            }
            double baseCd = DevilFruit.getTierAdjustedBaseCooldown(skill, i);
            double effCd = Math.max(0.8, baseCd * profile.getMasteryCooldownMultiplier());
            double staCost = DevilFruit.getTierAdjustedStamina(skill, i);
            player.sendMessage(Component.text("• Chiêu " + (i + 1) + " [" + tierLabel + "]: " + skill.getDisplayName() + " ", NamedTextColor.GOLD)
                    .append(Component.text("[", NamedTextColor.DARK_GRAY))
                    .append(state)
                    .append(Component.text("]", NamedTextColor.DARK_GRAY)));
            player.sendMessage(Component.text("  " + skill.getDescription(), NamedTextColor.WHITE));
            if (specialDesc != null) {
                player.sendMessage(Component.text("  " + specialDesc, NamedTextColor.LIGHT_PURPLE));
            }
            player.sendMessage(Component.text(
                    String.format("  Hồi chiêu: %.1fs | Tiêu hao: %d Stamina", effCd, (int) staCost),
                    NamedTextColor.GRAY
            ));
        }
        player.sendMessage(Component.text("Gõ /stats để xem tiến độ mở khóa · /syncitems để nhận lại vật phẩm.", NamedTextColor.DARK_GRAY));
        return true;
    }

    private boolean handleSyncItems(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể dùng /syncitems.");
            return true;
        }
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Đang nạp dữ liệu của bạn...", NamedTextColor.YELLOW)));
            return true;
        }
        long now = System.currentTimeMillis();
        Long last = syncCooldowns.get(player.getUniqueId());
        if (last != null && (now - last) < SYNC_COOLDOWN_MS && !player.hasPermission("onepiece.admin")) {
            double left = (SYNC_COOLDOWN_MS - (now - last)) / 1000.0;
            player.sendMessage(plugin.prefix().append(
                    Component.text(String.format("Vui lòng chờ %.1fs trước khi đồng bộ lại vật phẩm.", left), NamedTextColor.RED)
            ));
            return true;
        }
        syncCooldowns.put(player.getUniqueId(), now);
        fruitManager.syncPlayerPluginItems(player, profile);
        player.sendMessage(plugin.prefix().append(
                Component.text("Đã đồng bộ lại toàn bộ Item Chiêu, Haki đã mở khóa và Sách Bách Khoa vào túi đồ!", NamedTextColor.GREEN)
        ));
        return true;
    }

    private boolean handleCodex(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể mở Sách Bách Khoa.");
            return true;
        }
        encyclopediaGUI.openCatalog(player, null, true, 0);
        return true;
    }

    private String buildBar(double current, double max) {
        int total = 10;
        int filled = max <= 0 ? 0 : (int) Math.round((Math.max(0.0, Math.min(current, max)) / max) * total);
        return "[" + "|".repeat(Math.max(0, filled)) + ".".repeat(Math.max(0, total - filled)) + "]";
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (command.getName().equalsIgnoreCase("myprofile") && args.length == 1) {
            boolean canInspectOthers = sender.hasPermission("onepiece.profile.others")
                    || sender.hasPermission("onepiece.admin")
                    || !(sender instanceof Player);
            if (!canInspectOthers) {
                return List.of();
            }
            String prefix = args[0].toLowerCase();
            return Bukkit.getOnlinePlayers().stream()
                    .map(Player::getName)
                    .filter(name -> name.toLowerCase().startsWith(prefix))
                    .toList();
        }
        return List.of();
    }
}
