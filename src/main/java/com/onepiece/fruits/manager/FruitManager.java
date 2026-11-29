package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.LogiaFruits;
import com.onepiece.fruits.fruit.ParameciaFruits;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.fruit.ZoanFruits;
import com.onepiece.fruits.model.FruitRarity;
import com.onepiece.fruits.model.HakiType;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import com.onepiece.fruits.storage.SQLiteStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.title.Title;
import org.bukkit.Bukkit;
import org.bukkit.GameMode;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.entity.Player;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.PlayerInventory;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

public final class FruitManager {

    public static final String NO_FRUIT_ID = "none";

    private final OnePiecePlugin plugin;
    private final SQLiteStorage storage;
    private final ItemFactory itemFactory;
    private final Map<String, DevilFruit> registeredFruits = new LinkedHashMap<>();
    private final Map<UUID, PlayerProfile> profiles = new ConcurrentHashMap<>();

    public FruitManager(OnePiecePlugin plugin, SQLiteStorage storage, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.storage = storage;
        this.itemFactory = itemFactory;
        registerAllFruits();
    }

    private void registerAllFruits() {
        for (DevilFruit f : LogiaFruits.createAll()) {
            registeredFruits.put(f.getId(), f);
        }
        for (DevilFruit f : ZoanFruits.createAll()) {
            registeredFruits.put(f.getId(), f);
        }
        for (DevilFruit f : ParameciaFruits.createAll()) {
            registeredFruits.put(f.getId(), f);
        }
    }

    public int getRegisteredFruitCount() {
        return registeredFruits.size();
    }

    public DevilFruit getFruit(String id) {
        if (id == null) return null;
        return registeredFruits.get(id.toLowerCase());
    }

    public Collection<DevilFruit> getAllFruits() {
        return Collections.unmodifiableCollection(registeredFruits.values());
    }

    public List<String> getAllFruitIds() {
        return new ArrayList<>(registeredFruits.keySet());
    }

    public DevilFruit getRandomFruit() {
        List<DevilFruit> list = new ArrayList<>(registeredFruits.values());
        return list.get(ThreadLocalRandom.current().nextInt(list.size()));
    }

    /**
     * Quay số Trái Ác Quỷ theo độ hiếm cấu hình (mặc định 70% Thường, 25% Hiếm, 5% Huyền Thoại).
     */
    public DevilFruit getWeightedRandomFruit() {
        int commonW = Math.max(0, plugin.getConfig().getInt("starter-rarity-weights.common", 70));
        int rareW = Math.max(0, plugin.getConfig().getInt("starter-rarity-weights.rare", 25));
        int legW = Math.max(0, plugin.getConfig().getInt("starter-rarity-weights.legendary", 5));
        int total = commonW + rareW + legW;
        if (total <= 0) {
            return getRandomFruit();
        }
        int roll = ThreadLocalRandom.current().nextInt(total);
        FruitRarity targetRarity;
        if (roll < commonW) {
            targetRarity = FruitRarity.COMMON;
        } else if (roll < commonW + rareW) {
            targetRarity = FruitRarity.RARE;
        } else {
            targetRarity = FruitRarity.LEGENDARY;
        }

        List<DevilFruit> pool = new ArrayList<>();
        for (DevilFruit fruit : registeredFruits.values()) {
            if (fruit.getRarity() == targetRarity) {
                pool.add(fruit);
            }
        }
        if (pool.isEmpty()) {
            return getRandomFruit();
        }
        return pool.get(ThreadLocalRandom.current().nextInt(pool.size()));
    }

    public PlayerProfile getCachedProfile(UUID uuid) {
        return profiles.get(uuid);
    }

    public void loadProfileForOnlinePlayer(Player player) {
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        double baseMaxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);

        storage.loadProfileAsync(player.getUniqueId(), player.getName(), maxDodges).thenAccept(opt ->
                Bukkit.getScheduler().runTask(plugin, () -> {
                    if (!player.isOnline()) return;
                    if (opt.isPresent()) {
                        PlayerProfile loaded = opt.get();
                        loaded.setPlayerName(player.getName());
                        String savedId = loaded.getFruitId();
                        if (!NO_FRUIT_ID.equalsIgnoreCase(savedId) && getFruit(savedId) == null) {
                            loaded.setFruitId(getWeightedRandomFruit().getId());
                            storage.saveProfileAsync(loaded);
                        }
                        profiles.put(player.getUniqueId(), loaded);
                        if (plugin.getRaceManager() != null) {
                            plugin.getRaceManager().loadAllProgressForPlayer(player.getUniqueId(), loaded.getRaceId());
                        }
                        applyPhysicalStats(player, loaded);
                        syncPlayerPluginItems(player, loaded);
                        promptRaceSelectionIfNeeded(player, loaded);
                    } else {
                        // Giai đoạn 1: Người chơi mới tự động nhận ngẫu nhiên 1 Trái (70% Thường / 25% Hiếm / 5% Huyền Thoại) ở Thông Thạo 0
                        DevilFruit picked = getWeightedRandomFruit();
                        PlayerProfile created = PlayerProfile.createNewStarter(
                                player.getUniqueId(),
                                player.getName(),
                                picked.getId(),
                                baseMaxStamina,
                                maxDodges
                        );
                        profiles.put(player.getUniqueId(), created);
                        storage.saveProfileAsync(created);
                        if (plugin.getRaceManager() != null) {
                            plugin.getRaceManager().loadAllProgressForPlayer(player.getUniqueId(), created.getRaceId());
                        }
                        applyPhysicalStats(player, created);
                        syncPlayerPluginItems(player, created);
                        announceFruitReceived(player, picked, true);
                        promptRaceSelectionIfNeeded(player, created);
                    }
                })
        );
    }

    private void promptRaceSelectionIfNeeded(Player player, PlayerProfile profile) {
        if (profile.hasChosenRace() && profile.hasRace()) {
            return;
        }
        player.sendMessage(plugin.prefix().append(
                Component.text("Bạn chưa chọn Chủng Tộc! Đang mở bảng chọn 1 trong 10 Chủng Tộc MIỄN PHÍ 1 LẦN (hoặc gõ /race bất cứ lúc nào).", NamedTextColor.GOLD)
        ));
        Bukkit.getScheduler().runTaskLater(plugin, () -> {
            if (player.isOnline() && plugin.getRaceGUI() != null) {
                PlayerProfile latest = profiles.get(player.getUniqueId());
                if (latest != null && (!latest.hasChosenRace() || !latest.hasRace())) {
                    plugin.getRaceGUI().openSelection(player, false);
                }
            }
        }, 30L);
    }

    /**
     * Đồng bộ Thuộc Tính Thể Lực (Thể Chất -> Máu tối đa, Thể Lực -> Stamina tối đa) & Chỉ số Chủng Tộc.
     */
    public void applyPhysicalStats(Player player, PlayerProfile profile) {
        double baseMaxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        double targetMaxStamina = baseMaxStamina + (profile.getStaminaStat() * 15.0);
        profile.setMaxStamina(targetMaxStamina);

        double raceHpMult = plugin.getRaceManager() != null
                ? plugin.getRaceManager().getRaceMaxHealthMultiplier(profile)
                : 1.0;

        AttributeInstance maxHpAttr = player.getAttribute(Attribute.MAX_HEALTH);
        if (maxHpAttr != null) {
            double targetMaxHp = Math.round((20.0 + (profile.getVitality() * 2.0)) * raceHpMult * 2.0) / 2.0;
            if (Math.abs(maxHpAttr.getBaseValue() - targetMaxHp) > 0.01) {
                maxHpAttr.setBaseValue(targetMaxHp);
                if (player.getHealth() > targetMaxHp) {
                    player.setHealth(targetMaxHp);
                }
            }
        }
        if (plugin.getRaceManager() != null) {
            plugin.getRaceManager().applyRaceAttributes(player, profile);
        } else if (plugin.getVisualAuraManager() != null) {
            plugin.getVisualAuraManager().updatePlayerScale(player, profile);
        }
    }

    public void assignFruit(Player target, DevilFruit fruit, boolean isFirstJoin) {
        PlayerProfile profile = profiles.get(target.getUniqueId());
        double baseMaxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        if (profile == null) {
            profile = PlayerProfile.createNewStarter(target.getUniqueId(), target.getName(), fruit.getId(), baseMaxStamina, maxDodges);
            profiles.put(target.getUniqueId(), profile);
        } else {
            profile.setFruitId(fruit.getId());
            profile.setFruitMastery(0);
            profile.setFruitMasteryXp(0.0);
        }
        applyPhysicalStats(target, profile);
        storage.saveProfileAsync(profile);
        syncPlayerPluginItems(target, profile);
        announceFruitReceived(target, fruit, isFirstJoin);
    }

    /**
     * Ăn Trái Ác Quỷ vật lý nhặt từ rương/Boss/Supply Drop.
     * AN TOÀN CHO PE: Nếu đã có trái thì HỦY thao tác và báo lỗi (không nổ chết).
     */
    public boolean eatPhysicalFruit(Player player, DevilFruit fruit, ItemStack handItem) {
        PlayerProfile profile = profiles.get(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Dữ liệu của bạn đang được nạp...", NamedTextColor.YELLOW)));
            return false;
        }
        DevilFruit current = getFruit(profile.getFruitId());
        if (current != null) {
            player.playSound(player.getLocation(), Sound.ENTITY_VILLAGER_NO, 1.0f, 0.9f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Không thể ăn 2 Trái Ác Quỷ cùng lúc! Bạn đang sở hữu ", NamedTextColor.RED)
                            .append(Component.text(current.getJapaneseName(), current.getType().getColor()))
                            .append(Component.text(". Hãy dùng Tinh Chất Đá Biển để tẩy trái trước!", NamedTextColor.YELLOW))
            ));
            player.sendActionBar(Component.text("Đã có Trái Ác Quỷ! Dùng Tinh Chất Đá Biển để tẩy trước.", NamedTextColor.RED));
            return false;
        }

        // Tiêu thụ 1 Trái Ác Quỷ vật lý
        if (handItem.getAmount() > 1) {
            handItem.setAmount(handItem.getAmount() - 1);
        } else {
            player.getInventory().setItemInMainHand(null);
        }

        player.getWorld().spawnParticle(Particle.TOTEM_OF_UNDYING, player.getLocation().add(0, 1.0, 0), 32, 0.5, 0.8, 0.5, 0.12);
        assignFruit(player, fruit, false);
        return true;
    }

    public void announceFruitReceived(Player player, DevilFruit fruit, boolean firstJoin) {
        Title title = Title.title(
                Component.text(fruit.getVietnameseName(), fruit.getType().getColor()),
                Component.text(fruit.getJapaneseName() + " • [" + fruit.getRarity().getDisplayName() + "]", fruit.getRarity().getColor()),
                Title.Times.times(Duration.ofMillis(400), Duration.ofSeconds(3), Duration.ofMillis(600))
        );
        player.showTitle(title);
        player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 0.9f, 1.0f);

        String intro = firstJoin
                ? "Chào mừng tới Đại Hải Trình! Bạn vừa nhận Trái Ác Quỷ khởi đầu: "
                : "Bạn vừa sở hữu sức mạnh Trái Ác Quỷ mới: ";
        player.sendMessage(plugin.prefix()
                .append(Component.text(intro, NamedTextColor.WHITE))
                .append(Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ") ", fruit.getType().getColor()))
                .append(Component.text("[" + fruit.getRarity().getDisplayName() + "]", fruit.getRarity().getColor())));
        player.sendMessage(plugin.prefix()
                .append(Component.text("Nội tại: ", NamedTextColor.YELLOW))
                .append(Component.text(fruit.getPassiveSummary(), NamedTextColor.GRAY)));
        player.sendMessage(plugin.prefix()
                .append(Component.text("Thông Thạo hiện tại: Lv.0 (mở sẵn 2 chiêu đầu hồi nhanh • cứ lên 1 cấp mở 1 chiêu mới, +8% sát thương & -5% hồi chiêu). Dùng ", NamedTextColor.AQUA))
                .append(Component.text("/stats", NamedTextColor.GOLD))
                .append(Component.text(" để xem tiến độ nâng cấp!", NamedTextColor.AQUA)));
    }

    /**
     * Xóa sạch Trái Ác Quỷ & Thông Thạo Trái, GIỮ NGUYÊN Cấp Nhân Vật, Thể Chất, Thể Lực, Cận Chiến, Bounty và Haki.
     */
    public boolean clearFruit(Player target, boolean notifySelf) {
        PlayerProfile profile = profiles.get(target.getUniqueId());
        double baseMaxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        if (profile == null) {
            profile = PlayerProfile.createNewStarter(target.getUniqueId(), target.getName(), NO_FRUIT_ID, baseMaxStamina, maxDodges);
            profiles.put(target.getUniqueId(), profile);
        }
        boolean hadFruit = !NO_FRUIT_ID.equalsIgnoreCase(profile.getFruitId()) && getFruit(profile.getFruitId()) != null;
        profile.resetFruitProgressionOnly();
        storage.saveProfileAsync(profile);
        syncPlayerPluginItems(target, profile);

        target.getWorld().playSound(target.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 1.0f, 0.85f);
        target.getWorld().spawnParticle(Particle.CLOUD, target.getLocation().add(0, 1.0, 0), 22, 0.5, 0.6, 0.5, 0.04);

        if (notifySelf) {
            if (hadFruit) {
                target.sendMessage(plugin.prefix().append(
                        Component.text("Đã xóa sạch Trái Ác Quỷ & Thông Thạo Trái! Toàn bộ Cấp độ, Thuộc tính Thể lực, Tiền Truy Nã và Haki của bạn vẫn được giữ nguyên.", NamedTextColor.AQUA)
                ));
                target.sendActionBar(Component.text("Đã tẩy Trái Ác Quỷ! Bạn có thể ăn trái mới.", NamedTextColor.AQUA));
            } else {
                target.sendActionBar(Component.text("Bạn hiện không mang Trái Ác Quỷ nào.", NamedTextColor.GRAY));
            }
        }
        return hadFruit;
    }

    public void giveFruitRemoverItem(Player player) {
        PlayerInventory inv = player.getInventory();
        for (int slot = 0; slot < inv.getSize(); slot++) {
            if ("REMOVER".equals(itemFactory.getItemRole(inv.getItem(slot)))) {
                inv.setItem(slot, null);
            }
        }
        giveOrDropSafe(player, itemFactory.createFruitRemoverItem());
    }

    /**
     * Đồng bộ Item Chiêu (hiển thị trạng thái mở khóa theo Cấp Thông Thạo), Item Haki (chỉ cấp loại đã mở khóa) và Sách Bách Khoa.
     */
    public void syncPlayerPluginItems(Player player, PlayerProfile profile) {
        PlayerInventory inv = player.getInventory();
        for (int slot = 0; slot < inv.getSize(); slot++) {
            ItemStack item = inv.getItem(slot);
            if (itemFactory.isPluginProtectedItem(item)) {
                inv.setItem(slot, null);
            }
        }

        DevilFruit fruit = NO_FRUIT_ID.equalsIgnoreCase(profile.getFruitId())
                ? null
                : getFruit(profile.getFruitId());
        if (fruit != null) {
            List<Skill> skills = fruit.getSkills();
            for (int i = 0; i < skills.size(); i++) {
                if (!profile.isSkillUnlocked(i)) {
                    // Ẩn hoàn toàn chiêu chưa mở khóa để trống ô đồ; tự động xuất hiện khi đạt mốc Thông Thạo
                    continue;
                }
                int reqMastery = PlayerProfile.getRequiredMasteryForSkill(i);
                giveOrDropSafe(player, itemFactory.createSkillItem(fruit, skills.get(i), i, true, reqMastery));
            }
        }

        if (plugin.getConfig().getBoolean("general.give-haki-toggle-items-on-join", true)) {
            if (profile.isArmamentUnlocked()) {
                giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.ARMAMENT));
            }
            if (profile.isObservationUnlocked()) {
                giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.OBSERVATION));
            }
            if (profile.isConquerorUnlocked()) {
                giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.CONQUEROR));
            }
        }

        // Cấp các kỹ năng Chủng Tộc đã mở khóa theo bậc Tiến Hóa (I..IV) & Công tắc Flame Mode (Lunarian)
        if (profile.hasRace() && plugin.getRaceManager() != null) {
            RaceType race = RaceType.fromId(profile.getRaceId());
            if (race != null) {
                RaceProgress rp = plugin.getRaceManager().getRaceProgress(player.getUniqueId(), race.getId());
                for (int slot = 1; slot <= 4; slot++) {
                    if (rp.isSkillSlotUnlocked(slot)) {
                        giveOrDropSafe(player, itemFactory.createRaceSkillItem(race, slot));
                    }
                }
                if (race == RaceType.LUNARIAN) {
                    giveOrDropSafe(player, itemFactory.createFlameModeToggleItem());
                }
            }
        }

        if (plugin.getConfig().getBoolean("general.give-encyclopedia-book-on-join", true)) {
            giveOrDropSafe(player, itemFactory.createEncyclopediaBookItem());
        }

        if (player.getGameMode() == GameMode.CREATIVE
                && plugin.getConfig().getBoolean("general.give-creative-remover-in-creative", true)) {
            giveOrDropSafe(player, itemFactory.createFruitRemoverItem());
        }
    }

    private void giveOrDropSafe(Player player, ItemStack stack) {
        PlayerInventory inv = player.getInventory();
        int emptySlot = inv.firstEmpty();
        if (emptySlot != -1) {
            inv.setItem(emptySlot, stack);
        } else {
            inv.addItem(stack);
        }
    }

    public void saveProfileAsync(PlayerProfile profile) {
        if (profile != null) {
            storage.saveProfileAsync(profile);
        }
    }

    public PlayerProfile resetPlayerProfile(Player target) {
        double baseMaxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        PlayerProfile fresh = PlayerProfile.createNewStarter(
                target.getUniqueId(),
                target.getName(),
                NO_FRUIT_ID,
                baseMaxStamina,
                maxDodges
        );
        profiles.put(target.getUniqueId(), fresh);
        applyPhysicalStats(target, fresh);
        storage.saveProfileAsync(fresh);
        syncPlayerPluginItems(target, fresh);
        return fresh;
    }

    public void unloadAndSavePlayer(UUID uuid) {
        if (plugin.getRaceManager() != null) {
            plugin.getRaceManager().unloadPlayer(uuid);
        }
        PlayerProfile profile = profiles.remove(uuid);
        if (profile != null) {
            storage.saveProfileAsync(profile);
        }
    }

    public void saveAllOnlineProfilesAsync() {
        storage.saveAllAsync(new ArrayList<>(profiles.values()));
    }

    public void saveAllOnlineProfilesBlocking() {
        for (PlayerProfile profile : profiles.values()) {
            storage.saveProfileSync(profile);
        }
    }
}
