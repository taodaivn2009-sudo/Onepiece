package com.onepiece.fruits.storage;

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
