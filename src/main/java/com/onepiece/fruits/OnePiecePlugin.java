package com.onepiece.fruits;

import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.command.AdminCommand;
import com.onepiece.fruits.command.FruitCommand;
import com.onepiece.fruits.command.HakiCommand;
import com.onepiece.fruits.command.PlayerCommand;
import com.onepiece.fruits.listener.CombatListener;
import com.onepiece.fruits.listener.ItemProtectionListener;
import com.onepiece.fruits.listener.PlayerLifecycleListener;
import com.onepiece.fruits.listener.SkillInteractListener;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.storage.SQLiteStorage;
import com.onepiece.fruits.task.PassiveTickTask;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.command.PluginCommand;
import org.bukkit.entity.Player;
import org.bukkit.plugin.PluginManager;
import org.bukkit.plugin.java.JavaPlugin;
import org.bukkit.scheduler.BukkitTask;

import java.io.File;

public final class OnePiecePlugin extends JavaPlugin {

    private SQLiteStorage storage;
    private ItemFactory itemFactory;
    private FruitManager fruitManager;
    private HakiManager hakiManager;
    private EncyclopediaGUI encyclopediaGUI;
    private BukkitTask passiveTask;
    private BukkitTask autosaveTask;

    @Override
    public void onEnable() {
        saveDefaultConfig();

        File dbFile = new File(getDataFolder(), "onepiece.db");
        this.storage = new SQLiteStorage(this, dbFile);
        this.storage.initialize();

        this.itemFactory = new ItemFactory(this);
        this.fruitManager = new FruitManager(this, storage, itemFactory);
        this.hakiManager = new HakiManager(this, fruitManager);
        this.encyclopediaGUI = new EncyclopediaGUI(this, fruitManager);

        registerListeners();
        registerCommands();

        // Tác vụ chạy mỗi 10 tick (0.5 giây): kiểm tra nước, Haki, Stamina BossBar/ActionBar, Zoan
        this.passiveTask = new PassiveTickTask(this, fruitManager, hakiManager)
                .runTaskTimer(this, 20L, 10L);

        // Tự động lưu dữ liệu người chơi xuống SQLite bất đồng bộ mỗi 3 phút
        this.autosaveTask = Bukkit.getScheduler().runTaskTimer(this, () ->
                fruitManager.saveAllOnlineProfilesAsync(), 20L * 180L, 20L * 180L);

        // Nạp lại dữ liệu cho người chơi đang online (hỗ trợ reload an toàn)
        for (Player player : Bukkit.getOnlinePlayers()) {
            fruitManager.loadProfileForOnlinePlayer(player);
        }

        getLogger().info("OnePieceFruits (Paper 26.3) enabled with "
                + fruitManager.getRegisteredFruitCount() + " playable Devil Fruits!");
    }

    @Override
    public void onDisable() {
        if (passiveTask != null) {
            passiveTask.cancel();
        }
        if (autosaveTask != null) {
            autosaveTask.cancel();
        }
        if (hakiManager != null) {
            hakiManager.cleanupAllBossBars();
        }
        if (fruitManager != null) {
            fruitManager.saveAllOnlineProfilesBlocking();
        }
        if (storage != null) {
            storage.shutdown();
        }
        getLogger().info("OnePieceFruits disabled cleanly.");
    }

    private void registerListeners() {
        PluginManager pm = getServer().getPluginManager();
        pm.registerEvents(new PlayerLifecycleListener(this, fruitManager, hakiManager, itemFactory), this);
        pm.registerEvents(new ItemProtectionListener(itemFactory), this);
        pm.registerEvents(new SkillInteractListener(this, fruitManager, hakiManager, itemFactory, encyclopediaGUI), this);
        pm.registerEvents(new CombatListener(this, fruitManager, hakiManager), this);
        pm.registerEvents(encyclopediaGUI, this);
    }

    private void registerCommands() {
        PluginCommand fruitCmd = getCommand("fruit");
        if (fruitCmd != null) {
            FruitCommand executor = new FruitCommand(this, fruitManager, hakiManager, encyclopediaGUI);
            fruitCmd.setExecutor(executor);
            fruitCmd.setTabCompleter(executor);
        }
        PluginCommand hakiCmd = getCommand("haki");
        if (hakiCmd != null) {
            HakiCommand executor = new HakiCommand(this, fruitManager, hakiManager);
            hakiCmd.setExecutor(executor);
            hakiCmd.setTabCompleter(executor);
        }

        PlayerCommand playerExecutor = new PlayerCommand(this, fruitManager, encyclopediaGUI);
        for (String name : new String[]{"myprofile", "skills", "syncitems", "codex"}) {
            PluginCommand cmd = getCommand(name);
            if (cmd != null) {
                cmd.setExecutor(playerExecutor);
                cmd.setTabCompleter(playerExecutor);
            }
        }

        PluginCommand adminCmd = getCommand("opadmin");
        if (adminCmd != null) {
            AdminCommand adminExecutor = new AdminCommand(this, fruitManager, hakiManager);
            adminCmd.setExecutor(adminExecutor);
            adminCmd.setTabCompleter(adminExecutor);
        }
    }

    public Component prefix() {
        String raw = getConfig().getString("general.chat-prefix", "[OnePiece]");
        return Component.text(raw + " ", NamedTextColor.GOLD);
    }

    public SQLiteStorage getStorage() {
        return storage;
    }

    public ItemFactory getItemFactory() {
        return itemFactory;
    }

    public FruitManager getFruitManager() {
        return fruitManager;
    }

    public HakiManager getHakiManager() {
        return hakiManager;
    }

    public EncyclopediaGUI getEncyclopediaGUI() {
        return encyclopediaGUI;
    }
}
