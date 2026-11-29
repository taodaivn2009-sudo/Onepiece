package com.onepiece.fruits;

import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.command.AdminCommand;
import com.onepiece.fruits.command.BountyCommand;
import com.onepiece.fruits.command.FruitCommand;
import com.onepiece.fruits.command.HakiCommand;
import com.onepiece.fruits.command.PackCommand;
import com.onepiece.fruits.command.PlayerCommand;
import com.onepiece.fruits.command.BoardCommand;
import com.onepiece.fruits.command.RaceCommand;
import com.onepiece.fruits.command.ShopCommand;
import com.onepiece.fruits.command.StatsCommand;
import com.onepiece.fruits.gui.RaceGUI;
import com.onepiece.fruits.gui.SeaPrismConfirmGUI;
import com.onepiece.fruits.gui.ShopGUI;
import com.onepiece.fruits.gui.StatsGUI;
import com.onepiece.fruits.listener.CombatListener;
import com.onepiece.fruits.listener.ItemProtectionListener;
import com.onepiece.fruits.listener.PlayerLifecycleListener;
import com.onepiece.fruits.listener.SkillInteractListener;
import com.onepiece.fruits.listener.WorldLootListener;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.RaceManager;
import com.onepiece.fruits.manager.ResourcePackManager;
import com.onepiece.fruits.manager.ScoreboardManager;
import com.onepiece.fruits.manager.StructureManager;
import com.onepiece.fruits.manager.SupplyDropManager;
import com.onepiece.fruits.manager.VisualAuraManager;
import com.onepiece.fruits.manager.WeaponManager;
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
    private ProgressionManager progressionManager;
    private SupplyDropManager supplyDropManager;
    private ResourcePackManager resourcePackManager;
    private ScoreboardManager scoreboardManager;
    private WeaponManager weaponManager;
    private StructureManager structureManager;
    private VisualAuraManager visualAuraManager;
    private RaceManager raceManager;
    private EncyclopediaGUI encyclopediaGUI;
    private StatsGUI statsGUI;
    private SeaPrismConfirmGUI seaPrismConfirmGUI;
    private ShopGUI shopGUI;
    private RaceGUI raceGUI;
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
        this.progressionManager = new ProgressionManager(this, fruitManager, hakiManager);
        this.supplyDropManager = new SupplyDropManager(this, fruitManager, itemFactory);
        this.resourcePackManager = new ResourcePackManager(this);
        this.scoreboardManager = new ScoreboardManager(this, fruitManager);
        this.weaponManager = new WeaponManager(this, fruitManager, hakiManager, itemFactory);
        this.structureManager = new StructureManager(this, fruitManager, itemFactory);
        this.visualAuraManager = new VisualAuraManager(this, fruitManager);
        this.raceManager = new RaceManager(this, storage, fruitManager, itemFactory);
        this.encyclopediaGUI = new EncyclopediaGUI(this, fruitManager);
        this.statsGUI = new StatsGUI(this, fruitManager, progressionManager);
        this.seaPrismConfirmGUI = new SeaPrismConfirmGUI(this, fruitManager, itemFactory);
        this.shopGUI = new ShopGUI(this, itemFactory);
        this.raceGUI = new RaceGUI(this, fruitManager, raceManager);

        // Tự động đồng bộ gói PE (.mcpack) & Geyser mapping nếu server có cài Geyser
        this.resourcePackManager.syncGeyserPacks();

        registerListeners();
        registerCommands();

        // Tác vụ chạy mỗi 10 tick (0.5 giây): kiểm tra nước, Haki, Stamina, hồi máu Thể Chất, Zoan & Chủng Tộc
        this.passiveTask = new PassiveTickTask(this, fruitManager, hakiManager)
                .runTaskTimer(this, 20L, 10L);

        // Tự động lưu dữ liệu người chơi xuống SQLite bất đồng bộ mỗi 3 phút
        this.autosaveTask = Bukkit.getScheduler().runTaskTimer(this, () ->
                fruitManager.saveAllOnlineProfilesAsync(), 20L * 180L, 20L * 180L);

        // Khởi chạy lịch thả Rương Sự Kiện, hàng đợi dựng Công Trình, AI bắn súng & Hiệu ứng biến hình 3D
        this.supplyDropManager.startScheduler();
        this.structureManager.startBuildQueue();
        this.weaponManager.startNpcGunnerAi();
        this.visualAuraManager.start();

        // Nạp lại dữ liệu cho người chơi đang online (hỗ trợ reload an toàn)
        for (Player player : Bukkit.getOnlinePlayers()) {
            fruitManager.loadProfileForOnlinePlayer(player);
        }

        getLogger().info("OnePieceFruits (Paper 26.3 RPG) enabled with "
                + fruitManager.getRegisteredFruitCount() + " playable Devil Fruits & 10 Races!");
    }

    @Override
    public void onDisable() {
        if (passiveTask != null) {
            passiveTask.cancel();
        }
        if (autosaveTask != null) {
            autosaveTask.cancel();
        }
        if (visualAuraManager != null) {
            visualAuraManager.stop();
        }
        if (supplyDropManager != null) {
            supplyDropManager.stopScheduler();
        }
        if (weaponManager != null) {
            weaponManager.stopNpcGunnerAi();
        }
        if (structureManager != null) {
            structureManager.stopBuildQueue();
        }
        if (hakiManager != null) {
            hakiManager.cleanupAllBossBars();
        }
        if (scoreboardManager != null) {
            scoreboardManager.cleanupAll();
        }
        if (raceManager != null) {
            raceManager.saveAllOnlineProgressBlocking();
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
        pm.registerEvents(new SkillInteractListener(this, fruitManager, hakiManager, itemFactory, encyclopediaGUI, seaPrismConfirmGUI, progressionManager), this);
        pm.registerEvents(new CombatListener(this, fruitManager, hakiManager, progressionManager), this);
        pm.registerEvents(new WorldLootListener(this, fruitManager, itemFactory, progressionManager), this);
        pm.registerEvents(structureManager, this);
        pm.registerEvents(resourcePackManager, this);
        pm.registerEvents(encyclopediaGUI, this);
        pm.registerEvents(statsGUI, this);
        pm.registerEvents(seaPrismConfirmGUI, this);
        pm.registerEvents(shopGUI, this);
        pm.registerEvents(raceGUI, this);
    }

    private void registerCommands() {
        PluginCommand statsCmd = getCommand("stats");
        if (statsCmd != null) {
            statsCmd.setExecutor(new StatsCommand(this, fruitManager, statsGUI));
        }
        PluginCommand bountyCmd = getCommand("bounty");
        if (bountyCmd != null) {
            BountyCommand bountyExecutor = new BountyCommand(this, fruitManager, storage);
            bountyCmd.setExecutor(bountyExecutor);
            bountyCmd.setTabCompleter(bountyExecutor);
        }
        PluginCommand shopCmd = getCommand("shop");
        if (shopCmd != null) {
            shopCmd.setExecutor(new ShopCommand(shopGUI));
        }
        PluginCommand packCmd = getCommand("pack");
        if (packCmd != null) {
            packCmd.setExecutor(new PackCommand(resourcePackManager));
        }
        PluginCommand boardCmd = getCommand("board");
        if (boardCmd != null) {
            boardCmd.setExecutor(new BoardCommand(this, scoreboardManager));
        }
        PluginCommand raceCmd = getCommand("race");
        if (raceCmd != null) {
            RaceCommand raceExecutor = new RaceCommand(this, fruitManager, raceManager, raceGUI);
            raceCmd.setExecutor(raceExecutor);
            raceCmd.setTabCompleter(raceExecutor);
        }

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
            AdminCommand adminExecutor = new AdminCommand(this, fruitManager, hakiManager, itemFactory, supplyDropManager, progressionManager, resourcePackManager);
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

    public ProgressionManager getProgressionManager() {
        return progressionManager;
    }

    public SupplyDropManager getSupplyDropManager() {
        return supplyDropManager;
    }

    public ResourcePackManager getResourcePackManager() {
        return resourcePackManager;
    }

    public ScoreboardManager getScoreboardManager() {
        return scoreboardManager;
    }

    public WeaponManager getWeaponManager() {
        return weaponManager;
    }

    public StructureManager getStructureManager() {
        return structureManager;
    }

    public VisualAuraManager getVisualAuraManager() {
        return visualAuraManager;
    }

    public RaceManager getRaceManager() {
        return raceManager;
    }

    public EncyclopediaGUI getEncyclopediaGUI() {
        return encyclopediaGUI;
    }

    public StatsGUI getStatsGUI() {
        return statsGUI;
    }

    public RaceGUI getRaceGUI() {
        return raceGUI;
    }
}
