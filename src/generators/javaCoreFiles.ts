import { PLAYABLE_FRUITS } from '../data/pdfFruitsCatalog';
import { PluginConfig } from '../data/pluginConfig';

export interface ProjectFile {
  path: string;
  language: 'xml' | 'yaml' | 'java' | 'json' | 'markdown';
  category: 'build' | 'config' | 'java' | 'resourcepack';
  description: string;
  content: string;
}

export function generateCoreFiles(config: PluginConfig): ProjectFile[] {
  const fruitCmdYaml = PLAYABLE_FRUITS.map((f) => {
    const p = f.playable!;
    return `    ${p.fruitId}: ${config.fruitCmds[p.fruitId] ?? p.defaultFruitCmd}`;
  }).join('\n');

  const skillCmdYaml = PLAYABLE_FRUITS.flatMap((f) =>
    f.playable!.skills.map(
      (sk) => `    ${sk.id}: ${config.skillCmds[sk.id] ?? sk.defaultCmd}`
    )
  ).join('\n');

  const workflowResolveBlock = config.autoResolvePaper263
    ? `      - name: Resolve latest PaperMC 26.3 API version
        id: paper_ver
        shell: bash
        run: |
          if [ -n "\${{ github.event.inputs.paper_api_version }}" ]; then
            echo "version=\${{ github.event.inputs.paper_api_version }}" >> "$GITHUB_OUTPUT"
            exit 0
          fi
          META_URL="https://repo.papermc.io/repository/maven-public/io/papermc/paper/paper-api/maven-metadata.xml"
          LATEST_26_3=$(curl -fsSL "$META_URL" | grep -oE '<version>26\\.3[^<]*</version>' | sed -E 's#</?version>##g' | tail -n 1 || true)
          if [ -n "$LATEST_26_3" ]; then
            echo "Resolved Paper 26.3 version: $LATEST_26_3"
            echo "version=$LATEST_26_3" >> "$GITHUB_OUTPUT"
          else
            echo "Using pinned fallback version: ${config.paperApiVersion}"
            echo "version=${config.paperApiVersion}" >> "$GITHUB_OUTPUT"
          fi`
    : `      - name: Select configured PaperMC 26.3 API version
        id: paper_ver
        shell: bash
        run: |
          VER="\${{ github.event.inputs.paper_api_version }}"
          if [ -z "$VER" ]; then
            VER="${config.paperApiVersion}"
          fi
          echo "version=$VER" >> "$GITHUB_OUTPUT"`;

  return [
    {
      path: '.github/workflows/build.yml',
      language: 'yaml',
      category: 'build',
      description: 'GitHub Actions tự động cài JDK 25, biên dịch Maven và xuất file .jar lên Artifacts.',
      content: `name: Build ${config.pluginName} (PaperMC 26.3)

on:
  push:
    branches:
      - main
      - master
  workflow_dispatch:
    inputs:
      paper_api_version:
        description: 'Ghi đè phiên bản paper-api (để trống để tự dò bản 26.3 mới nhất)'
        required: false
        default: ''

permissions:
  contents: read

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup JDK 25 (PaperMC 26.3 requirement)
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '25'
          cache: 'maven'

${workflowResolveBlock}

      - name: Build plugin JAR with Maven
        run: mvn -B clean package -Dpaper.api.version="\${{ steps.paper_ver.outputs.version }}"

      - name: Upload compiled JAR artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${config.pluginName}-Paper-26.3
          path: target/${config.pluginName}-*.jar
          retention-days: 30
`,
    },
    {
      path: 'pom.xml',
      language: 'xml',
      category: 'build',
      description: 'Cấu hình Maven chuẩn PaperMC 26.3 và Java 25, không cần Maven Wrapper.',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.onepiece</groupId>
    <artifactId>${config.pluginName}</artifactId>
    <version>${config.pluginVersion}</version>
    <packaging>jar</packaging>

    <name>${config.pluginName}</name>
    <description>Plugin One Piece (32 Trái Ác Quỷ, Haki &amp; Bách Khoa PDF) cho PaperMC 26.3 + Geyser/Floodgate</description>

    <properties>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <java.version>25</java.version>
        <paper.api.version>${config.paperApiVersion}</paper.api.version>
    </properties>

    <repositories>
        <repository>
            <id>papermc</id>
            <url>https://repo.papermc.io/repository/maven-public/</url>
        </repository>
    </repositories>

    <dependencies>
        <dependency>
            <groupId>io.papermc.paper</groupId>
            <artifactId>paper-api</artifactId>
            <version>\${paper.api.version}</version>
            <scope>provided</scope>
        </dependency>
        <dependency>
            <groupId>org.xerial</groupId>
            <artifactId>sqlite-jdbc</artifactId>
            <version>3.47.2.0</version>
            <scope>provided</scope>
        </dependency>
    </dependencies>

    <build>
        <finalName>\${project.artifactId}-\${project.version}</finalName>
        <resources>
            <resource>
                <directory>src/main/resources</directory>
                <filtering>true</filtering>
            </resource>
        </resources>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.14.0</version>
                <configuration>
                    <release>\${java.version}</release>
                    <encoding>UTF-8</encoding>
                </configuration>
            </plugin>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-jar-plugin</artifactId>
                <version>3.4.2</version>
            </plugin>
        </plugins>
    </build>
</project>
`,
    },
    {
      path: 'README.md',
      language: 'markdown',
      category: 'build',
      description: 'Hướng dẫn đẩy code lên GitHub, tự động build file .jar và cài đặt Resource Pack Java/Geyser.',
      content: `# ${config.pluginName} — PaperMC 26.3 One Piece Plugin

Plugin Minecraft **PaperMC 26.3 (Java 25)** hỗ trợ đa nền tảng **Java + Bedrock (Geyser/Floodgate)** với **32 Trái Ác Quỷ chơi được trực tiếp**, **Sách Tra Cứu Bách Khoa 126 trái**, **Haki 3 loại** và **SQLite bất đồng bộ**.

## 1. Tự động biên dịch file .jar bằng GitHub Actions
1. Tạo repository mới trên GitHub và đẩy toàn bộ thư mục này lên nhánh \`main\`:
   \`\`\`bash
   git init
   git add .
   git commit -m "Initial OnePieceFruits Paper 26.3 plugin"
   git branch -M main
   git remote add origin <URL_REPO_CUA_BAN>
   git push -u origin main
   \`\`\`
2. Vào tab **Actions** trên GitHub -> chọn workflow **Build ${config.pluginName} (PaperMC 26.3)**.
3. Khi build xong, tải file \`.jar\` ở mục **Artifacts** và thả vào thư mục \`plugins/\` của server Paper 26.3.

## 2. Lệnh trong game
- \`/fruit info\` — Xem Trái Ác Quỷ hiện tại, nội tại và chỉ số Haki/Stamina.
- \`/fruit book\` — Mở Sách Tra Cứu Bách Khoa 126 Trái Ác Quỷ (tương thích cảm ứng PE).
- \`/fruit list\` — Xem danh sách 32 \`fruit_id\` đang kích hoạt trên máy chủ.
- \`/fruit give <player> <fruit_id>\` — (Admin) Cấp hoặc đổi Trái Ác Quỷ cho người chơi.
- \`/fruit random <player>\` — (Admin) Random lại một Trái Ác Quỷ ngẫu nhiên.
- \`/fruit reload\` — (Admin) Nạp lại cấu hình \`config.yml\`.
- \`/haki <armament|observation|conqueror>\` — Bật/tắt hoặc kích hoạt nhanh Haki.

## 3. Ghép Resource Pack Java & Bedrock Geyser
- **Java Edition (26.3):** Nén thư mục \`resourcepack/java/\` thành \`.zip\` và đưa vào \`server.properties\`.
- **Bedrock (Geyser):**
  1. Bật \`enable-custom-content: true\` trong \`plugins/Geyser-Spigot/config.yml\`.
  2. Chép \`resourcepack/geyser/custom_mappings/onepiece_mappings.json\` vào \`plugins/Geyser-Spigot/custom_mappings/\`.
  3. Nén thư mục \`resourcepack/bedrock/\` thành \`.mcpack\` và chép vào \`plugins/Geyser-Spigot/packs/\`.
`,
    },
    {
      path: 'src/main/resources/plugin.yml',
      language: 'yaml',
      category: 'config',
      description: 'Khai báo plugin PaperMC 26.3, lệnh, quyền hạn và thư viện SQLite.',
      content: `name: ${config.pluginName}
version: '\${project.version}'
main: com.onepiece.fruits.OnePiecePlugin
api-version: '26.3'
authors: [GrandLineForge]
description: Plugin One Piece (32 Trái Ác Quỷ, Haki 3 loại, Sách Tra Cứu Bách Khoa) hỗ trợ Geyser/Floodgate.
libraries:
  - org.xerial:sqlite-jdbc:3.47.2.0

commands:
  fruit:
    description: Quản lý Trái Ác Quỷ và Sách Tra Cứu Bách Khoa
    usage: /fruit <info|book|list|give|random|reload>
    permission: onepiece.use
  haki:
    description: Bật/tắt và kích hoạt nhanh Haki
    usage: /haki <armament|observation|conqueror>
    permission: onepiece.use

permissions:
  onepiece.use:
    description: Cho phép người chơi sử dụng lệnh cơ bản và năng lực Trái Ác Quỷ
    default: true
  onepiece.admin:
    description: Cho phép Admin cấp, random lại Trái Ác Quỷ và reload cấu hình
    default: op
`,
    },
    {
      path: 'src/main/resources/config.yml',
      language: 'yaml',
      category: 'config',
      description: 'Cấu hình cân bằng Haki, Stamina, nhược điểm nước và bảng ánh xạ CustomModelData cho Resource Pack.',
      content: `# =============================================================
# ${config.pluginName} - PaperMC 26.3 Configuration
# Hỗ trợ Cross-Play Java Edition & Bedrock Edition (Geyser/Floodgate)
# =============================================================

general:
  chat-prefix: "${config.chatPrefix}"
  give-encyclopedia-book-on-join: ${config.giveEncyclopediaBookOnJoin}
  give-haki-toggle-items-on-join: ${config.giveHakiToggleItemsOnJoin}
  # Bật true nếu bạn đã cài Java 26.3 Resource Pack có định nghĩa assets/onepiece/items/*
  use-item-model-component: ${config.useItemModelComponent}

water-weakness:
  enabled: true
  min-depth-blocks: 2
  sink-velocity: ${config.waterSinkStrength}

stamina:
  max: ${config.maxStamina}
  regen-per-second: ${config.staminaRegenPerSec}

haki:
  armament:
    drain-per-second: ${config.armamentDrainPerSec}
    damage-multiplier: ${config.armamentDamageMultiplier}
    damage-reduction: ${config.armamentDamageReduction}
  observation:
    max-dodges: ${config.observationMaxDodges}
    dodge-recharge-seconds: 12
    radar-range: ${config.observationRadarRange}
  conqueror:
    cooldown-seconds: ${config.conquerorCooldownSec}
    radius: ${config.conquerorRadius}
    stamina-cost: ${config.conquerorStaminaCost}

# =============================================================
# Bảng ánh xạ CustomModelData cho Java (.zip) & Geyser (.mcpack)
# =============================================================
custom-model-data:
  haki:
    armament: ${config.hakiCmds.armament}
    observation: ${config.hakiCmds.observation}
    conqueror: ${config.hakiCmds.conqueror}
    encyclopedia_book: ${config.hakiCmds.book}
  fruits:
${fruitCmdYaml}
  skills:
${skillCmdYaml}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/OnePiecePlugin.java',
      language: 'java',
      category: 'java',
      description: 'Lớp chính khởi chạy plugin, kết nối SQLite bất đồng bộ, đăng ký 32 trái, Haki, Sách và sự kiện.',
      content: `package com.onepiece.fruits;

import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.command.FruitCommand;
import com.onepiece.fruits.command.HakiCommand;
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
    }

    public Component prefix() {
        String raw = getConfig().getString("general.chat-prefix", "${config.chatPrefix}");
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
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/model/FruitType.java',
      language: 'java',
      category: 'java',
      description: 'Enum phân loại hệ Trái Ác Quỷ theo chuẩn Bách Khoa One Piece.',
      content: `package com.onepiece.fruits.model;

import net.kyori.adventure.text.format.NamedTextColor;

public enum FruitType {
    LOGIA("Hệ Tự Nhiên (Logia)", NamedTextColor.RED),
    ZOAN_NORMAL("Zoan Thường", NamedTextColor.GREEN),
    ZOAN_ANCIENT("Zoan Cổ Đại", NamedTextColor.DARK_AQUA),
    ZOAN_MYTHICAL("Zoan Thần Thoại", NamedTextColor.GOLD),
    PARAMECIA("Hệ Siêu Nhân (Paramecia)", NamedTextColor.AQUA),
    ARTIFICIAL("Trái Nhân Tạo", NamedTextColor.GRAY),
    MOVIE("Ngoại Truyện (Movie)", NamedTextColor.LIGHT_PURPLE);

    private final String displayName;
    private final NamedTextColor color;

    FruitType(String displayName, NamedTextColor color) {
        this.displayName = displayName;
        this.color = color;
    }

    public String getDisplayName() {
        return displayName;
    }

    public NamedTextColor getColor() {
        return color;
    }

    public boolean isZoan() {
        return this == ZOAN_NORMAL || this == ZOAN_ANCIENT || this == ZOAN_MYTHICAL;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/model/HakiType.java',
      language: 'java',
      category: 'java',
      description: 'Enum 3 loại Haki (Vũ Trang, Quan Sát, Bá Vương).',
      content: `package com.onepiece.fruits.model;

import net.kyori.adventure.text.format.NamedTextColor;

public enum HakiType {
    ARMAMENT("armament", "Haki Vũ Trang", NamedTextColor.DARK_RED),
    OBSERVATION("observation", "Haki Quan Sát", NamedTextColor.AQUA),
    CONQUEROR("conqueror", "Haki Bá Vương", NamedTextColor.GOLD);

    private final String id;
    private final String displayName;
    private final NamedTextColor color;

    HakiType(String id, String displayName, NamedTextColor color) {
        this.id = id;
        this.displayName = displayName;
        this.color = color;
    }

    public String getId() {
        return id;
    }

    public String getDisplayName() {
        return displayName;
    }

    public NamedTextColor getColor() {
        return color;
    }

    public static HakiType fromId(String input) {
        if (input == null) return null;
        for (HakiType type : values()) {
            if (type.id.equalsIgnoreCase(input)) {
                return type;
            }
        }
        return null;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/model/PlayerProfile.java',
      language: 'java',
      category: 'java',
      description: 'Hồ sơ người chơi lưu trong RAM (đồng bộ SQLite theo UUID) gồm Trái, Haki, Stamina và Cooldown.',
      content: `package com.onepiece.fruits.model;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class PlayerProfile {

    private final UUID uuid;
    private String fruitId;
    private int armamentLevel;
    private int observationLevel;
    private int conquerorLevel;
    private double stamina;
    private double maxStamina;

    // Trạng thái phiên chiến đấu (không cần ghi xuống DB)
    private volatile boolean armamentActive;
    private volatile boolean observationActive;
    private volatile boolean zoanHybridActive;
    private volatile boolean submergedInDeepWater;
    private volatile int observationDodges;
    private volatile long lastDodgeRechargeMs;
    private volatile long fruitNullifiedUntilMs;
    private volatile long yomiReviveCooldownUntilMs;

    private final Map<String, Long> skillCooldowns = new ConcurrentHashMap<>();

    public PlayerProfile(UUID uuid, String fruitId, int armamentLevel, int observationLevel,
                         int conquerorLevel, double stamina, double maxStamina, int initialDodges) {
        this.uuid = uuid;
        this.fruitId = fruitId;
        this.armamentLevel = armamentLevel;
        this.observationLevel = observationLevel;
        this.conquerorLevel = conquerorLevel;
        this.maxStamina = Math.max(20.0, maxStamina);
        this.stamina = Math.max(0.0, Math.min(stamina, this.maxStamina));
        this.observationDodges = initialDodges;
        this.lastDodgeRechargeMs = System.currentTimeMillis();
    }

    public UUID getUuid() {
        return uuid;
    }

    public String getFruitId() {
        return fruitId;
    }

    public void setFruitId(String fruitId) {
        this.fruitId = fruitId;
        this.zoanHybridActive = false;
        this.skillCooldowns.clear();
    }

    public int getArmamentLevel() {
        return armamentLevel;
    }

    public void setArmamentLevel(int armamentLevel) {
        this.armamentLevel = Math.max(1, armamentLevel);
    }

    public int getObservationLevel() {
        return observationLevel;
    }

    public void setObservationLevel(int observationLevel) {
        this.observationLevel = Math.max(1, observationLevel);
    }

    public int getConquerorLevel() {
        return conquerorLevel;
    }

    public void setConquerorLevel(int conquerorLevel) {
        this.conquerorLevel = Math.max(1, conquerorLevel);
    }

    public double getStamina() {
        return stamina;
    }

    public double getMaxStamina() {
        return maxStamina;
    }

    public void setMaxStamina(double maxStamina) {
        this.maxStamina = Math.max(20.0, maxStamina);
        this.stamina = Math.min(this.stamina, this.maxStamina);
    }

    public boolean consumeStamina(double amount) {
        if (this.stamina < amount) {
            return false;
        }
        this.stamina = Math.max(0.0, this.stamina - amount);
        return true;
    }

    public void addStamina(double amount) {
        this.stamina = Math.min(this.maxStamina, Math.max(0.0, this.stamina + amount));
    }

    public boolean isArmamentActive() {
        return armamentActive;
    }

    public void setArmamentActive(boolean armamentActive) {
        this.armamentActive = armamentActive;
    }

    public boolean isObservationActive() {
        return observationActive;
    }

    public void setObservationActive(boolean observationActive) {
        this.observationActive = observationActive;
    }

    public boolean isZoanHybridActive() {
        return zoanHybridActive;
    }

    public void setZoanHybridActive(boolean zoanHybridActive) {
        this.zoanHybridActive = zoanHybridActive;
    }

    public boolean isSubmergedInDeepWater() {
        return submergedInDeepWater;
    }

    public void setSubmergedInDeepWater(boolean submergedInDeepWater) {
        this.submergedInDeepWater = submergedInDeepWater;
    }

    public int getObservationDodges() {
        return observationDodges;
    }

    public void setObservationDodges(int observationDodges) {
        this.observationDodges = Math.max(0, observationDodges);
    }

    public long getLastDodgeRechargeMs() {
        return lastDodgeRechargeMs;
    }

    public void setLastDodgeRechargeMs(long lastDodgeRechargeMs) {
        this.lastDodgeRechargeMs = lastDodgeRechargeMs;
    }

    public boolean isFruitNullified() {
        return System.currentTimeMillis() < fruitNullifiedUntilMs;
    }

    public void nullifyFruitForSeconds(int seconds) {
        long target = System.currentTimeMillis() + (seconds * 1000L);
        if (target > this.fruitNullifiedUntilMs) {
            this.fruitNullifiedUntilMs = target;
        }
        this.zoanHybridActive = false;
    }

    public boolean canUseYomiRevive() {
        return System.currentTimeMillis() >= yomiReviveCooldownUntilMs;
    }

    public void markYomiReviveUsed(int cooldownSeconds) {
        this.yomiReviveCooldownUntilMs = System.currentTimeMillis() + (cooldownSeconds * 1000L);
    }

    public double getRemainingCooldownSeconds(String key) {
        Long until = skillCooldowns.get(key);
        if (until == null) return 0.0;
        long diff = until - System.currentTimeMillis();
        return diff <= 0 ? 0.0 : diff / 1000.0;
    }

    public void setCooldownSeconds(String key, double seconds) {
        skillCooldowns.put(key, System.currentTimeMillis() + (long) (seconds * 1000.0));
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/storage/SQLiteStorage.java',
      language: 'java',
      category: 'java',
      description: 'Tầng lưu trữ SQLite bất đồng bộ (SingleThreadExecutor + CompletableFuture) tránh khóa file và không gây lag TPS.',
      content: `package com.onepiece.fruits.storage;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.PlayerProfile;

import java.io.File;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.Collection;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.logging.Level;

public final class SQLiteStorage {

    private final OnePiecePlugin plugin;
    private final File dbFile;
    private final ExecutorService dbExecutor;
    private Connection connection;

    public SQLiteStorage(OnePiecePlugin plugin, File dbFile) {
        this.plugin = plugin;
        this.dbFile = dbFile;
        this.dbExecutor = Executors.newSingleThreadExecutor(r -> {
            Thread t = new Thread(r, "OnePiece-SQLite-Worker");
            t.setDaemon(true);
            return t;
        });
    }

    public void initialize() {
        if (!plugin.getDataFolder().exists()) {
            plugin.getDataFolder().mkdirs();
        }
        try {
            Class.forName("org.sqlite.JDBC");
            this.connection = DriverManager.getConnection("jdbc:sqlite:" + dbFile.getAbsolutePath());
            try (Statement st = connection.createStatement()) {
                st.execute("PRAGMA journal_mode=WAL;");
                st.execute("PRAGMA synchronous=NORMAL;");
                st.execute("""
                    CREATE TABLE IF NOT EXISTS player_profiles (
                        uuid TEXT PRIMARY KEY,
                        fruit_id TEXT NOT NULL,
                        armament_level INTEGER NOT NULL DEFAULT 1,
                        observation_level INTEGER NOT NULL DEFAULT 1,
                        conqueror_level INTEGER NOT NULL DEFAULT 1,
                        stamina REAL NOT NULL DEFAULT 100.0,
                        max_stamina REAL NOT NULL DEFAULT 100.0,
                        updated_at INTEGER NOT NULL
                    );
                """);
            }
        } catch (Exception ex) {
            plugin.getLogger().log(Level.SEVERE, "Failed to initialize SQLite database!", ex);
        }
    }

    private void ensureConnected() throws SQLException {
        if (connection == null || connection.isClosed()) {
            connection = DriverManager.getConnection("jdbc:sqlite:" + dbFile.getAbsolutePath());
        }
    }

    public CompletableFuture<Optional<PlayerProfile>> loadProfileAsync(UUID uuid, int defaultDodges) {
        return CompletableFuture.supplyAsync(() -> loadProfileSync(uuid, defaultDodges), dbExecutor);
    }

    private Optional<PlayerProfile> loadProfileSync(UUID uuid, int defaultDodges) {
        String sql = "SELECT fruit_id, armament_level, observation_level, conqueror_level, stamina, max_stamina "
                + "FROM player_profiles WHERE uuid = ?;";
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, uuid.toString());
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        return Optional.of(new PlayerProfile(
                                uuid,
                                rs.getString("fruit_id"),
                                rs.getInt("armament_level"),
                                rs.getInt("observation_level"),
                                rs.getInt("conqueror_level"),
                                rs.getDouble("stamina"),
                                rs.getDouble("max_stamina"),
                                defaultDodges
                        ));
                    }
                }
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error loading SQLite profile for " + uuid, ex);
        }
        return Optional.empty();
    }

    public CompletableFuture<Void> saveProfileAsync(PlayerProfile profile) {
        return CompletableFuture.runAsync(() -> saveProfileSync(profile), dbExecutor);
    }

    public void saveProfileSync(PlayerProfile profile) {
        if (profile == null || profile.getFruitId() == null) return;
        String sql = """
            INSERT INTO player_profiles (uuid, fruit_id, armament_level, observation_level, conqueror_level, stamina, max_stamina, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(uuid) DO UPDATE SET
                fruit_id = excluded.fruit_id,
                armament_level = excluded.armament_level,
                observation_level = excluded.observation_level,
                conqueror_level = excluded.conqueror_level,
                stamina = excluded.stamina,
                max_stamina = excluded.max_stamina,
                updated_at = excluded.updated_at;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, profile.getUuid().toString());
                ps.setString(2, profile.getFruitId());
                ps.setInt(3, profile.getArmamentLevel());
                ps.setInt(4, profile.getObservationLevel());
                ps.setInt(5, profile.getConquerorLevel());
                ps.setDouble(6, profile.getStamina());
                ps.setDouble(7, profile.getMaxStamina());
                ps.setLong(8, System.currentTimeMillis());
                ps.executeUpdate();
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error saving SQLite profile for " + profile.getUuid(), ex);
        }
    }

    public CompletableFuture<Void> saveAllAsync(Collection<PlayerProfile> profiles) {
        return CompletableFuture.runAsync(() -> {
            for (PlayerProfile p : profiles) {
                saveProfileSync(p);
            }
        }, dbExecutor);
    }

    public void shutdown() {
        dbExecutor.shutdown();
        try {
            dbExecutor.awaitTermination(5, TimeUnit.SECONDS);
        } catch (InterruptedException ignored) {
            Thread.currentThread().interrupt();
        }
        if (connection != null) {
            try {
                connection.close();
            } catch (SQLException ignored) {
            }
        }
    }
}
`,
    },
  ];
}
