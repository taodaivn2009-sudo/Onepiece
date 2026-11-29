package com.onepiece.fruits.storage;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;

import java.io.File;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.logging.Level;

public final class SQLiteStorage {

    public record BountyEntry(UUID uuid, String playerName, long bounty, String fruitId, int characterLevel) {
    }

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
                        player_name TEXT NOT NULL DEFAULT '',
                        fruit_id TEXT NOT NULL,
                        armament_level INTEGER NOT NULL DEFAULT 1,
                        observation_level INTEGER NOT NULL DEFAULT 1,
                        conqueror_level INTEGER NOT NULL DEFAULT 1,
                        stamina REAL NOT NULL DEFAULT 100.0,
                        max_stamina REAL NOT NULL DEFAULT 100.0,
                        character_level INTEGER NOT NULL DEFAULT 1,
                        character_xp REAL NOT NULL DEFAULT 0.0,
                        stat_points INTEGER NOT NULL DEFAULT 0,
                        vitality INTEGER NOT NULL DEFAULT 0,
                        stamina_stat INTEGER NOT NULL DEFAULT 0,
                        melee_stat INTEGER NOT NULL DEFAULT 0,
                        fruit_mastery INTEGER NOT NULL DEFAULT 0,
                        fruit_mastery_xp REAL NOT NULL DEFAULT 0.0,
                        bounty INTEGER NOT NULL DEFAULT 0,
                        armament_unlocked INTEGER NOT NULL DEFAULT 0,
                        observation_unlocked INTEGER NOT NULL DEFAULT 0,
                        conqueror_unlocked INTEGER NOT NULL DEFAULT 0,
                        melee_damage_dealt REAL NOT NULL DEFAULT 0.0,
                        mobs_killed INTEGER NOT NULL DEFAULT 0,
                        damage_taken REAL NOT NULL DEFAULT 0.0,
                        race_id TEXT NOT NULL DEFAULT 'none',
                        race_chosen INTEGER NOT NULL DEFAULT 0,
                        race_sub_variant TEXT NOT NULL DEFAULT '',
                        active_title TEXT NOT NULL DEFAULT '',
                        updated_at INTEGER NOT NULL
                    );
                """);
                st.execute("""
                    CREATE TABLE IF NOT EXISTS player_race_progress (
                        uuid TEXT NOT NULL,
                        race_id TEXT NOT NULL,
                        evolution_tier INTEGER NOT NULL DEFAULT 1,
                        mastery_level INTEGER NOT NULL DEFAULT 1,
                        mastery_xp REAL NOT NULL DEFAULT 0.0,
                        core_quest_mask INTEGER NOT NULL DEFAULT 0,
                        quests_completed INTEGER NOT NULL DEFAULT 0,
                        q1 REAL NOT NULL DEFAULT 0.0,
                        q2 REAL NOT NULL DEFAULT 0.0,
                        q3 REAL NOT NULL DEFAULT 0.0,
                        q4 REAL NOT NULL DEFAULT 0.0,
                        q5 REAL NOT NULL DEFAULT 0.0,
                        boss_defeated INTEGER NOT NULL DEFAULT 0,
                        awakening_boss_defeated INTEGER NOT NULL DEFAULT 0,
                        hidden_quest_done INTEGER NOT NULL DEFAULT 0,
                        daily_date TEXT NOT NULL DEFAULT '',
                        daily_progress INTEGER NOT NULL DEFAULT 0,
                        daily_claimed INTEGER NOT NULL DEFAULT 0,
                        updated_at INTEGER NOT NULL,
                        PRIMARY KEY (uuid, race_id)
                    );
                """);
            }
            // Migrate an toàn nếu máy chủ đã có file onepiece.db từ phiên bản cũ
            migrateColumn("player_name", "TEXT NOT NULL DEFAULT ''");
            migrateColumn("character_level", "INTEGER NOT NULL DEFAULT 1");
            migrateColumn("character_xp", "REAL NOT NULL DEFAULT 0.0");
            migrateColumn("stat_points", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("vitality", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("stamina_stat", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("melee_stat", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("fruit_mastery", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("fruit_mastery_xp", "REAL NOT NULL DEFAULT 0.0");
            migrateColumn("bounty", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("armament_unlocked", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("observation_unlocked", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("conqueror_unlocked", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("melee_damage_dealt", "REAL NOT NULL DEFAULT 0.0");
            migrateColumn("mobs_killed", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("damage_taken", "REAL NOT NULL DEFAULT 0.0");
            migrateColumn("race_id", "TEXT NOT NULL DEFAULT 'none'");
            migrateColumn("race_chosen", "INTEGER NOT NULL DEFAULT 0");
            migrateColumn("race_sub_variant", "TEXT NOT NULL DEFAULT ''");
            migrateColumn("active_title", "TEXT NOT NULL DEFAULT ''");
        } catch (Exception ex) {
            plugin.getLogger().log(Level.SEVERE, "Failed to initialize SQLite database!", ex);
        }
    }

    private void migrateColumn(String columnName, String columnDef) {
        try (Statement st = connection.createStatement()) {
            st.execute("ALTER TABLE player_profiles ADD COLUMN " + columnName + " " + columnDef + ";");
        } catch (SQLException ignored) {
            // Cột đã tồn tại
        }
    }

    private void ensureConnected() throws SQLException {
        if (connection == null || connection.isClosed()) {
            connection = DriverManager.getConnection("jdbc:sqlite:" + dbFile.getAbsolutePath());
        }
    }

    public CompletableFuture<Optional<PlayerProfile>> loadProfileAsync(UUID uuid, String fallbackName, int defaultDodges) {
        return CompletableFuture.supplyAsync(() -> loadProfileSync(uuid, fallbackName, defaultDodges), dbExecutor);
    }

    private Optional<PlayerProfile> loadProfileSync(UUID uuid, String fallbackName, int defaultDodges) {
        String sql = """
            SELECT player_name, fruit_id, armament_level, observation_level, conqueror_level, stamina, max_stamina,
                   character_level, character_xp, stat_points, vitality, stamina_stat, melee_stat,
                   fruit_mastery, fruit_mastery_xp, bounty,
                   armament_unlocked, observation_unlocked, conqueror_unlocked,
                   melee_damage_dealt, mobs_killed, damage_taken,
                   race_id, race_chosen, race_sub_variant, active_title
            FROM player_profiles WHERE uuid = ?;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, uuid.toString());
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        String savedName = rs.getString("player_name");
                        String effectiveName = (fallbackName != null && !fallbackName.isBlank())
                                ? fallbackName
                                : (savedName != null && !savedName.isBlank() ? savedName : uuid.toString().substring(0, 8));
                        return Optional.of(new PlayerProfile(
                                uuid,
                                effectiveName,
                                rs.getString("fruit_id"),
                                rs.getInt("armament_level"),
                                rs.getInt("observation_level"),
                                rs.getInt("conqueror_level"),
                                rs.getDouble("stamina"),
                                rs.getDouble("max_stamina"),
                                defaultDodges,
                                rs.getInt("character_level"),
                                rs.getDouble("character_xp"),
                                rs.getInt("stat_points"),
                                rs.getInt("vitality"),
                                rs.getInt("stamina_stat"),
                                rs.getInt("melee_stat"),
                                rs.getInt("fruit_mastery"),
                                rs.getDouble("fruit_mastery_xp"),
                                rs.getLong("bounty"),
                                rs.getInt("armament_unlocked") == 1,
                                rs.getInt("observation_unlocked") == 1,
                                rs.getInt("conqueror_unlocked") == 1,
                                rs.getDouble("melee_damage_dealt"),
                                rs.getInt("mobs_killed"),
                                rs.getDouble("damage_taken"),
                                rs.getString("race_id"),
                                rs.getInt("race_chosen") == 1,
                                rs.getString("race_sub_variant"),
                                rs.getString("active_title")
                        ));
                    }
                }
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error loading SQLite profile for " + uuid, ex);
        }
        return Optional.empty();
    }

    public CompletableFuture<List<BountyEntry>> loadTopBountiesAsync(int limit) {
        return CompletableFuture.supplyAsync(() -> loadTopBountiesSync(limit), dbExecutor);
    }

    private List<BountyEntry> loadTopBountiesSync(int limit) {
        List<BountyEntry> out = new ArrayList<>();
        String sql = """
            SELECT uuid, player_name, bounty, fruit_id, character_level
            FROM player_profiles
            WHERE bounty > 0
            ORDER BY bounty DESC, character_level DESC
            LIMIT ?;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setInt(1, Math.max(1, Math.min(50, limit)));
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        UUID id = UUID.fromString(rs.getString("uuid"));
                        String name = rs.getString("player_name");
                        if (name == null || name.isBlank()) name = id.toString().substring(0, 8);
                        out.add(new BountyEntry(
                                id,
                                name,
                                rs.getLong("bounty"),
                                rs.getString("fruit_id"),
                                rs.getInt("character_level")
                        ));
                    }
                }
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error loading Top Bounties from SQLite", ex);
        }
        return out;
    }

    public CompletableFuture<Void> saveProfileAsync(PlayerProfile profile) {
        return CompletableFuture.runAsync(() -> saveProfileSync(profile), dbExecutor);
    }

    public void saveProfileSync(PlayerProfile profile) {
        if (profile == null || profile.getFruitId() == null) return;
        String sql = """
            INSERT INTO player_profiles (
                uuid, player_name, fruit_id, armament_level, observation_level, conqueror_level,
                stamina, max_stamina, character_level, character_xp, stat_points,
                vitality, stamina_stat, melee_stat, fruit_mastery, fruit_mastery_xp, bounty,
                armament_unlocked, observation_unlocked, conqueror_unlocked,
                melee_damage_dealt, mobs_killed, damage_taken,
                race_id, race_chosen, race_sub_variant, active_title, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(uuid) DO UPDATE SET
                player_name = excluded.player_name,
                fruit_id = excluded.fruit_id,
                armament_level = excluded.armament_level,
                observation_level = excluded.observation_level,
                conqueror_level = excluded.conqueror_level,
                stamina = excluded.stamina,
                max_stamina = excluded.max_stamina,
                character_level = excluded.character_level,
                character_xp = excluded.character_xp,
                stat_points = excluded.stat_points,
                vitality = excluded.vitality,
                stamina_stat = excluded.stamina_stat,
                melee_stat = excluded.melee_stat,
                fruit_mastery = excluded.fruit_mastery,
                fruit_mastery_xp = excluded.fruit_mastery_xp,
                bounty = excluded.bounty,
                armament_unlocked = excluded.armament_unlocked,
                observation_unlocked = excluded.observation_unlocked,
                conqueror_unlocked = excluded.conqueror_unlocked,
                melee_damage_dealt = excluded.melee_damage_dealt,
                mobs_killed = excluded.mobs_killed,
                damage_taken = excluded.damage_taken,
                race_id = excluded.race_id,
                race_chosen = excluded.race_chosen,
                race_sub_variant = excluded.race_sub_variant,
                active_title = excluded.active_title,
                updated_at = excluded.updated_at;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, profile.getUuid().toString());
                ps.setString(2, profile.getPlayerName());
                ps.setString(3, profile.getFruitId());
                ps.setInt(4, profile.getArmamentLevel());
                ps.setInt(5, profile.getObservationLevel());
                ps.setInt(6, profile.getConquerorLevel());
                ps.setDouble(7, profile.getStamina());
                ps.setDouble(8, profile.getMaxStamina());
                ps.setInt(9, profile.getCharacterLevel());
                ps.setDouble(10, profile.getCharacterXp());
                ps.setInt(11, profile.getStatPoints());
                ps.setInt(12, profile.getVitality());
                ps.setInt(13, profile.getStaminaStat());
                ps.setInt(14, profile.getMeleeStat());
                ps.setInt(15, profile.getFruitMastery());
                ps.setDouble(16, profile.getFruitMasteryXp());
                ps.setLong(17, profile.getBounty());
                ps.setInt(18, profile.isArmamentUnlocked() ? 1 : 0);
                ps.setInt(19, profile.isObservationUnlocked() ? 1 : 0);
                ps.setInt(20, profile.isConquerorUnlocked() ? 1 : 0);
                ps.setDouble(21, profile.getMeleeDamageDealt());
                ps.setInt(22, profile.getMobsKilled());
                ps.setDouble(23, profile.getDamageTaken());
                ps.setString(24, profile.getRaceId());
                ps.setInt(25, profile.hasChosenRace() ? 1 : 0);
                ps.setString(26, profile.getRaceSubVariant());
                ps.setString(27, profile.getActiveTitle());
                ps.setLong(28, System.currentTimeMillis());
                ps.executeUpdate();
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error saving SQLite profile for " + profile.getUuid(), ex);
        }
    }

    public CompletableFuture<Map<String, RaceProgress>> loadAllRaceProgressAsync(UUID uuid) {
        return CompletableFuture.supplyAsync(() -> loadAllRaceProgressSync(uuid), dbExecutor);
    }

    private Map<String, RaceProgress> loadAllRaceProgressSync(UUID uuid) {
        Map<String, RaceProgress> map = new HashMap<>();
        String sql = """
            SELECT race_id, evolution_tier, mastery_level, mastery_xp, core_quest_mask, quests_completed,
                   q1, q2, q3, q4, q5, boss_defeated, awakening_boss_defeated, hidden_quest_done,
                   daily_date, daily_progress, daily_claimed
            FROM player_race_progress WHERE uuid = ?;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, uuid.toString());
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        String raceId = rs.getString("race_id");
                        RaceProgress rp = new RaceProgress(
                                raceId,
                                rs.getInt("evolution_tier"),
                                rs.getInt("mastery_level"),
                                rs.getDouble("mastery_xp"),
                                rs.getInt("core_quest_mask"),
                                rs.getInt("quests_completed"),
                                rs.getDouble("q1"),
                                rs.getDouble("q2"),
                                rs.getDouble("q3"),
                                rs.getDouble("q4"),
                                rs.getDouble("q5"),
                                rs.getInt("boss_defeated") == 1,
                                rs.getInt("awakening_boss_defeated") == 1,
                                rs.getInt("hidden_quest_done") == 1,
                                rs.getString("daily_date"),
                                rs.getInt("daily_progress"),
                                rs.getInt("daily_claimed") == 1
                        );
                        map.put(raceId, rp);
                    }
                }
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error loading SQLite race progress for " + uuid, ex);
        }
        return map;
    }

    public CompletableFuture<Void> saveRaceProgressAsync(UUID uuid, RaceProgress rp) {
        return CompletableFuture.runAsync(() -> saveRaceProgressSync(uuid, rp), dbExecutor);
    }

    public void saveRaceProgressSync(UUID uuid, RaceProgress rp) {
        if (uuid == null || rp == null || rp.getRaceId() == null) return;
        String sql = """
            INSERT INTO player_race_progress (
                uuid, race_id, evolution_tier, mastery_level, mastery_xp, core_quest_mask, quests_completed,
                q1, q2, q3, q4, q5, boss_defeated, awakening_boss_defeated, hidden_quest_done,
                daily_date, daily_progress, daily_claimed, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(uuid, race_id) DO UPDATE SET
                evolution_tier = excluded.evolution_tier,
                mastery_level = excluded.mastery_level,
                mastery_xp = excluded.mastery_xp,
                core_quest_mask = excluded.core_quest_mask,
                quests_completed = excluded.quests_completed,
                q1 = excluded.q1,
                q2 = excluded.q2,
                q3 = excluded.q3,
                q4 = excluded.q4,
                q5 = excluded.q5,
                boss_defeated = excluded.boss_defeated,
                awakening_boss_defeated = excluded.awakening_boss_defeated,
                hidden_quest_done = excluded.hidden_quest_done,
                daily_date = excluded.daily_date,
                daily_progress = excluded.daily_progress,
                daily_claimed = excluded.daily_claimed,
                updated_at = excluded.updated_at;
        """;
        try {
            ensureConnected();
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, uuid.toString());
                ps.setString(2, rp.getRaceId());
                ps.setInt(3, rp.getEvolutionTier());
                ps.setInt(4, rp.getMasteryLevel());
                ps.setDouble(5, rp.getMasteryXp());
                ps.setInt(6, rp.getCoreQuestMask());
                ps.setInt(7, rp.getQuestsCompleted());
                ps.setDouble(8, rp.getQ1());
                ps.setDouble(9, rp.getQ2());
                ps.setDouble(10, rp.getQ3());
                ps.setDouble(11, rp.getQ4());
                ps.setDouble(12, rp.getQ5());
                ps.setInt(13, rp.isBossDefeated() ? 1 : 0);
                ps.setInt(14, rp.isAwakeningBossDefeated() ? 1 : 0);
                ps.setInt(15, rp.isHiddenQuestDone() ? 1 : 0);
                ps.setString(16, rp.getDailyDate());
                ps.setInt(17, rp.getDailyProgress());
                ps.setInt(18, rp.isDailyClaimed() ? 1 : 0);
                ps.setLong(19, System.currentTimeMillis());
                ps.executeUpdate();
            }
        } catch (SQLException ex) {
            plugin.getLogger().log(Level.SEVERE, "Error saving SQLite race progress for " + uuid, ex);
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
