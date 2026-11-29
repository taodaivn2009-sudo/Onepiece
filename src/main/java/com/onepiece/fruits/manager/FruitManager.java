package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.LogiaFruits;
import com.onepiece.fruits.fruit.ParameciaFruits;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.fruit.ZoanFruits;
import com.onepiece.fruits.model.HakiType;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.storage.SQLiteStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.title.Title;
import org.bukkit.Bukkit;
import org.bukkit.GameMode;
import org.bukkit.Particle;
import org.bukkit.Sound;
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

    public PlayerProfile getCachedProfile(UUID uuid) {
        return profiles.get(uuid);
    }

    public void loadProfileForOnlinePlayer(Player player) {
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        double maxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);

        storage.loadProfileAsync(player.getUniqueId(), maxDodges).thenAccept(opt ->
                Bukkit.getScheduler().runTask(plugin, () -> {
                    if (!player.isOnline()) return;
                    if (opt.isPresent()) {
                        PlayerProfile loaded = opt.get();
                        String savedId = loaded.getFruitId();
                        if (!NO_FRUIT_ID.equalsIgnoreCase(savedId) && getFruit(savedId) == null) {
                            loaded.setFruitId(getRandomFruit().getId());
                            storage.saveProfileAsync(loaded);
                        }
                        profiles.put(player.getUniqueId(), loaded);
                        syncPlayerPluginItems(player, loaded);
                    } else {
                        // Người chơi mới: tự động random 1 trong 32 Trái Ác Quỷ
                        DevilFruit picked = getRandomFruit();
                        PlayerProfile created = new PlayerProfile(
                                player.getUniqueId(),
                                picked.getId(),
                                1, 1, 1,
                                maxStamina, maxStamina,
                                maxDodges
                        );
                        profiles.put(player.getUniqueId(), created);
                        storage.saveProfileAsync(created);
                        syncPlayerPluginItems(player, created);
                        announceFruitReceived(player, picked, true);
                    }
                })
        );
    }

    public void assignFruit(Player target, DevilFruit fruit, boolean isFirstJoin) {
        PlayerProfile profile = profiles.get(target.getUniqueId());
        double maxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        if (profile == null) {
            profile = new PlayerProfile(target.getUniqueId(), fruit.getId(), 1, 1, 1, maxStamina, maxStamina, maxDodges);
            profiles.put(target.getUniqueId(), profile);
        } else {
            profile.setFruitId(fruit.getId());
        }
        storage.saveProfileAsync(profile);
        syncPlayerPluginItems(target, profile);
        announceFruitReceived(target, fruit, isFirstJoin);
    }

    public void announceFruitReceived(Player player, DevilFruit fruit, boolean firstJoin) {
        Title title = Title.title(
                Component.text(fruit.getVietnameseName(), fruit.getType().getColor()),
                Component.text(fruit.getJapaneseName() + " • " + fruit.getType().getDisplayName(), NamedTextColor.GRAY),
                Title.Times.times(Duration.ofMillis(400), Duration.ofSeconds(3), Duration.ofMillis(600))
        );
        player.showTitle(title);
        player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 0.9f, 1.0f);

        String intro = firstJoin
                ? "Chào mừng tới Đại Hải Trình! Bạn vừa nhận ngẫu nhiên Trái Ác Quỷ: "
                : "Bạn đã sở hữu sức mạnh mới: ";
        player.sendMessage(plugin.prefix()
                .append(Component.text(intro, NamedTextColor.WHITE))
                .append(Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ")", fruit.getType().getColor())));
        player.sendMessage(plugin.prefix()
                .append(Component.text("Nội tại: ", NamedTextColor.YELLOW))
                .append(Component.text(fruit.getPassiveSummary(), NamedTextColor.GRAY)));
    }

    /**
     * Xóa Trái Ác Quỷ hiện tại của người chơi (dùng cho Đá Hải Lâu Creative hoặc lệnh /fruit clear).
     */
    public boolean clearFruit(Player target, boolean notifySelf) {
        PlayerProfile profile = profiles.get(target.getUniqueId());
        double maxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        if (profile == null) {
            profile = new PlayerProfile(target.getUniqueId(), NO_FRUIT_ID, 1, 1, 1, maxStamina, maxStamina, maxDodges);
            profiles.put(target.getUniqueId(), profile);
        }
        boolean hadFruit = !NO_FRUIT_ID.equalsIgnoreCase(profile.getFruitId()) && getFruit(profile.getFruitId()) != null;
        profile.setFruitId(NO_FRUIT_ID);
        profile.setZoanHybridActive(false);
        profile.setSubmergedInDeepWater(false);
        storage.saveProfileAsync(profile);
        syncPlayerPluginItems(target, profile);

        target.getWorld().playSound(target.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 1.0f, 0.85f);
        target.getWorld().spawnParticle(Particle.CLOUD, target.getLocation().add(0, 1.0, 0), 22, 0.5, 0.6, 0.5, 0.04);

        if (notifySelf) {
            if (hadFruit) {
                target.sendMessage(plugin.prefix().append(
                        Component.text("Đã xóa sạch Trái Ác Quỷ bằng Đá Hải Lâu! Bạn không còn bị yếu khi xuống nước sâu.", NamedTextColor.AQUA)
                ));
                target.sendActionBar(Component.text("Đã xóa Trái Ác Quỷ hiện tại!", NamedTextColor.AQUA));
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
     * Xóa item chiêu cũ (định danh qua PDC) và cấp lại đầy đủ 2-3 Item Chiêu + Item Haki + Sách Tra Cứu (+ Đá Hải Lâu nếu đang ở Creative).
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
            for (Skill skill : fruit.getSkills()) {
                giveOrDropSafe(player, itemFactory.createSkillItem(fruit, skill));
            }
        }

        if (plugin.getConfig().getBoolean("general.give-haki-toggle-items-on-join", true)) {
            giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.ARMAMENT));
            giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.OBSERVATION));
            giveOrDropSafe(player, itemFactory.createHakiItem(HakiType.CONQUEROR));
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
        double maxStamina = plugin.getConfig().getDouble("stamina.max", 100.0);
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        PlayerProfile fresh = new PlayerProfile(
                target.getUniqueId(),
                NO_FRUIT_ID,
                1, 1, 1,
                maxStamina, maxStamina,
                maxDodges
        );
        profiles.put(target.getUniqueId(), fresh);
        storage.saveProfileAsync(fresh);
        syncPlayerPluginItems(target, fresh);
        return fresh;
    }

    public void unloadAndSavePlayer(UUID uuid) {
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
