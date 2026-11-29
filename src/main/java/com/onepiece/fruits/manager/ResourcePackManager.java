package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import net.kyori.adventure.resource.ResourcePackInfo;
import net.kyori.adventure.resource.ResourcePackRequest;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.player.PlayerJoinEvent;
import org.bukkit.event.player.PlayerResourcePackStatusEvent;
import org.bukkit.plugin.Plugin;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.lang.reflect.Method;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;
import java.util.Properties;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.logging.Level;

public final class ResourcePackManager implements Listener {

    private static final UUID PACK_UUID = UUID.nameUUIDFromBytes("OnePieceFruits-Java-26.3-Pack".getBytes(StandardCharsets.UTF_8));
    private static final String META_RESOURCE = "bundled-packs/pack-meta.properties";
    private static final String PE_PACK_RESOURCE = "bundled-packs/onepiece-pe-bedrock-pack.mcpack";
    private static final String GEYSER_MAP_RESOURCE = "bundled-packs/onepiece_mappings.json";

    public record GeyserSyncResult(boolean geyserFound, boolean packUpdated, boolean mappingUpdated,
                                   boolean customContentEnabled, String summary) {
    }

    private final OnePiecePlugin plugin;
    private final HttpClient httpClient;
    private final ConcurrentHashMap<String, String> dynamicHashCache = new ConcurrentHashMap<>();

    private String embeddedJavaUrl = "";
    private String embeddedJavaSha1 = "";
    private GeyserSyncResult lastGeyserSync = new GeyserSyncResult(false, false, false, false, "Chưa kiểm tra Geyser");

    public ResourcePackManager(OnePiecePlugin plugin) {
        this.plugin = plugin;
        this.httpClient = HttpClient.newBuilder()
                .followRedirects(HttpClient.Redirect.NORMAL)
                .connectTimeout(Duration.ofSeconds(10))
                .build();
        reloadMeta();
    }

    public void reloadMeta() {
        this.embeddedJavaUrl = "";
        this.embeddedJavaSha1 = "";
        try (InputStream in = plugin.getResource(META_RESOURCE)) {
            if (in != null) {
                Properties props = new Properties();
                props.load(in);
                this.embeddedJavaUrl = props.getProperty("java.pack.url", "").trim();
                this.embeddedJavaSha1 = props.getProperty("java.pack.sha1", "").trim().toLowerCase();
            }
        } catch (IOException ex) {
            plugin.getLogger().log(Level.WARNING, "Không thể đọc pack-meta.properties nhúng trong JAR", ex);
        }
    }

    public String getEffectiveJavaUrl() {
        String override = plugin.getConfig().getString("resource-pack.java-url", "").trim();
        return !override.isEmpty() ? override : embeddedJavaUrl;
    }

    public String getEffectiveJavaSha1() {
        String overrideUrl = plugin.getConfig().getString("resource-pack.java-url", "").trim();
        String overrideSha1 = plugin.getConfig().getString("resource-pack.java-sha1", "").trim().toLowerCase();
        if (!overrideSha1.isEmpty()) {
            return overrideSha1;
        }
        if (!overrideUrl.isEmpty()) {
            return dynamicHashCache.getOrDefault(overrideUrl, "");
        }
        return embeddedJavaSha1;
    }

    public boolean isAutoEnabled() {
        return plugin.getConfig().getBoolean("resource-pack.enabled", true);
    }

    public boolean isRequired() {
        return plugin.getConfig().getBoolean("resource-pack.required", false);
    }

    public GeyserSyncResult getLastGeyserSync() {
        return lastGeyserSync;
    }

    /**
     * Tự động nhận diện người chơi Bedrock/PE (qua Floodgate API bằng reflection hoặc chuẩn UUID Bedrock).
     */
    public boolean isBedrockPlayer(Player player) {
        if (player == null) return false;
        try {
            Class<?> apiClass = Class.forName("org.geysermc.floodgate.api.FloodgateApi");
            Method getInstance = apiClass.getMethod("getInstance");
            Object api = getInstance.invoke(null);
            if (api != null) {
                Method isFloodgate = apiClass.getMethod("isFloodgatePlayer", UUID.class);
                Object result = isFloodgate.invoke(api, player.getUniqueId());
                if (result instanceof Boolean b && b) {
                    return true;
                }
            }
        } catch (Throwable ignored) {
            // Floodgate không cài đặt trên server thuần Java — dùng kiểm tra dự phòng bên dưới
        }
        return player.getUniqueId().getMostSignificantBits() == 0L;
    }

    /**
     * Tự động đồng bộ gói Bedrock (.mcpack) và Geyser Custom Item v2 mapping từ trong .jar sang thư mục Geyser.
     */
    public GeyserSyncResult syncGeyserPacks() {
        if (!plugin.getConfig().getBoolean("resource-pack.auto-sync-geyser", true)) {
            this.lastGeyserSync = new GeyserSyncResult(false, false, false, false, "Đã tắt auto-sync-geyser trong config.yml");
            return this.lastGeyserSync;
        }

        File geyserDir = resolveGeyserDataFolder();
        if (geyserDir == null) {
            this.lastGeyserSync = new GeyserSyncResult(false, false, false, false, "Không phát hiện Geyser-Spigot/Geyser-Paper (server thuần Java)");
            return this.lastGeyserSync;
        }

        boolean packUpdated = false;
        boolean mappingUpdated = false;
        try {
            Path packsDir = geyserDir.toPath().resolve("packs");
            Path mapDir = geyserDir.toPath().resolve("custom_mappings");
            Files.createDirectories(packsDir);
            Files.createDirectories(mapDir);

            packUpdated = extractResourceIfChanged(PE_PACK_RESOURCE, packsDir.resolve("onepiece-pe-bedrock-pack.mcpack"));
            mappingUpdated = extractResourceIfChanged(GEYSER_MAP_RESOURCE, mapDir.resolve("onepiece_mappings.json"));
        } catch (Exception ex) {
            plugin.getLogger().log(Level.WARNING, "Lỗi khi tự đồng bộ gói PE sang Geyser", ex);
            this.lastGeyserSync = new GeyserSyncResult(true, false, false, false, "Lỗi ghi file sang Geyser: " + ex.getMessage());
            return this.lastGeyserSync;
        }

        boolean customEnabled = checkGeyserCustomContentEnabled(geyserDir.toPath().resolve("config.yml"));
        String summary;
        if (packUpdated || mappingUpdated) {
            summary = "Đã tự đồng bộ gói PE (.mcpack) & mapping mới nhất sang " + geyserDir.getName() + "! (Nếu Geyser đã bật trước đó, hãy restart 1 lần)";
            plugin.getLogger().info("[OnePiecePack] " + summary);
        } else {
            summary = "Gói PE (.mcpack) và mapping trong " + geyserDir.getName() + " đã đồng bộ bản mới nhất.";
            plugin.getLogger().info("[OnePiecePack] " + summary);
        }
        if (!customEnabled) {
            plugin.getLogger().warning("[OnePiecePack] Lưu ý: Hãy đảm bảo 'enable-custom-content: true' trong " + geyserDir.getPath() + "/config.yml để PE hiển thị đầy đủ 162 hình ảnh!");
        }

        this.lastGeyserSync = new GeyserSyncResult(true, packUpdated, mappingUpdated, customEnabled, summary);
        return this.lastGeyserSync;
    }

    private File resolveGeyserDataFolder() {
        for (String name : new String[]{"Geyser-Spigot", "Geyser-Paper", "Geyser-Bukkit"}) {
            Plugin geyser = Bukkit.getPluginManager().getPlugin(name);
            if (geyser != null) {
                return geyser.getDataFolder();
            }
        }
        File pluginsDir = plugin.getDataFolder().getParentFile();
        if (pluginsDir != null && pluginsDir.isDirectory()) {
            for (String dirName : new String[]{"Geyser-Spigot", "Geyser-Paper", "Geyser-Bukkit"}) {
                File candidate = new File(pluginsDir, dirName);
                if (candidate.exists() && candidate.isDirectory()) {
                    return candidate;
                }
            }
            File[] children = pluginsDir.listFiles();
            if (children != null) {
                for (File child : children) {
                    if (child.isDirectory() && child.getName().toLowerCase().startsWith("geyser")) {
                        return child;
                    }
                }
            }
        }
        return null;
    }

    private boolean extractResourceIfChanged(String resourcePath, Path targetFile) throws Exception {
        try (InputStream in = plugin.getResource(resourcePath)) {
            if (in == null) {
                return false;
            }
            byte[] embeddedBytes = in.readAllBytes();
            String newHash = sha1Hex(embeddedBytes);
            if (Files.exists(targetFile)) {
                String currentHash = sha1Hex(Files.readAllBytes(targetFile));
                if (newHash.equalsIgnoreCase(currentHash)) {
                    return false;
                }
            }
            Files.write(targetFile, embeddedBytes);
            return true;
        }
    }

    private boolean checkGeyserCustomContentEnabled(Path geyserConfig) {
        if (!Files.exists(geyserConfig)) {
            return true;
        }
        try {
            String content = Files.readString(geyserConfig, StandardCharsets.UTF_8);
            for (String line : content.split("\\r?\\n")) {
                String trimmed = line.trim();
                if (trimmed.startsWith("#")) continue;
                if (trimmed.startsWith("enable-custom-content:")) {
                    return trimmed.toLowerCase().contains("true");
                }
            }
        } catch (IOException ignored) {
        }
        return true;
    }

    @EventHandler(priority = EventPriority.MONITOR)
    public void onPlayerJoin(PlayerJoinEvent event) {
        if (!isAutoEnabled()) {
            return;
        }
        Player player = event.getPlayer();
        if (isBedrockPlayer(player)) {
            return;
        }
        long delayTicks = Math.max(1L, plugin.getConfig().getLong("resource-pack.join-delay-ticks", 20L));
        Bukkit.getScheduler().runTaskLater(plugin, () -> {
            if (player.isOnline()) {
                sendPackToPlayer(player, false);
            }
        }, delayTicks);
    }

    public void sendPackToPlayer(Player player, boolean manualRequest) {
        if (player == null || !player.isOnline()) return;

        if (isBedrockPlayer(player)) {
            if (manualRequest) {
                player.sendMessage(plugin.prefix().append(
                        Component.text("Bạn đang chơi bản PE/Bedrock — Geyser đã tự động đẩy gói tài nguyên One Piece ngay khi bạn vào server!", NamedTextColor.AQUA)
                ));
            }
            return;
        }

        String url = getEffectiveJavaUrl();
        if (url == null || url.isBlank()) {
            if (manualRequest) {
                player.sendMessage(plugin.prefix().append(
                        Component.text("Server chưa cấu hình URL gói tài nguyên PC (kiểm tra mục resource-pack trong config.yml hoặc bản build GitHub Releases).", NamedTextColor.YELLOW)
                ));
            }
            return;
        }

        String sha1 = getEffectiveJavaSha1();
        if (isValidSha1(sha1)) {
            dispatchAdventurePack(player, url, sha1);
            return;
        }

        // Nếu Admin tự dán link tải riêng mà không điền SHA-1 -> tự tải bất đồng bộ 1 lần để tính mã SHA-1 chuẩn
        if (manualRequest) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Đang chuẩn bị gói tài nguyên One Piece cho bạn...", NamedTextColor.YELLOW)
            ));
        }
        resolveSha1Async(url).thenAccept(computed -> {
            if (computed == null || !isValidSha1(computed)) {
                Bukkit.getScheduler().runTask(plugin, () -> {
                    if (manualRequest && player.isOnline()) {
                        player.sendMessage(plugin.prefix().append(
                                Component.text("Không thể kiểm tra tệp Resource Pack từ đường dẫn hiện tại. Hãy báo Admin kiểm tra /opadmin pack status.", NamedTextColor.RED)
                        ));
                    }
                });
                return;
            }
            Bukkit.getScheduler().runTask(plugin, () -> {
                if (player.isOnline()) {
                    dispatchAdventurePack(player, url, computed);
                }
            });
        });
    }

    private void dispatchAdventurePack(Player player, String url, String sha1Hex) {
        try {
            String promptRaw = plugin.getConfig().getString(
                    "resource-pack.prompt-message",
                    "Tải gói tài nguyên OnePieceFruits (162 hình ảnh Trái Ác Quỷ, Chiêu & Haki 16x16)?"
            );
            ResourcePackInfo info = ResourcePackInfo.resourcePackInfo()
                    .id(PACK_UUID)
                    .uri(URI.create(url))
                    .hash(sha1Hex.toLowerCase())
                    .build();

            ResourcePackRequest request = ResourcePackRequest.resourcePackRequest()
                    .packs(info)
                    .prompt(Component.text(promptRaw, NamedTextColor.GOLD))
                    .required(isRequired())
                    .replace(false)
                    .build();

            player.sendResourcePacks(request);
        } catch (Exception ex) {
            plugin.getLogger().log(Level.WARNING, "Không thể gửi Resource Pack cho " + player.getName() + ": " + ex.getMessage());
        }
    }

    private CompletableFuture<String> resolveSha1Async(String url) {
        String cached = dynamicHashCache.get(url);
        if (cached != null && isValidSha1(cached)) {
            return CompletableFuture.completedFuture(cached);
        }
        return CompletableFuture.supplyAsync(() -> {
            try {
                HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                        .timeout(Duration.ofSeconds(15))
                        .GET()
                        .build();
                HttpResponse<byte[]> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofByteArray());
                if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                    String hash = sha1Hex(resp.body());
                    dynamicHashCache.put(url, hash);
                    return hash;
                }
            } catch (Exception ex) {
                plugin.getLogger().warning("[OnePiecePack] Không thể tính SHA-1 cho URL " + url + ": " + ex.getMessage());
            }
            return null;
        });
    }

    @EventHandler
    public void onPackStatus(PlayerResourcePackStatusEvent event) {
        if (!PACK_UUID.equals(event.getID())) {
            return;
        }
        Player player = event.getPlayer();
        switch (event.getStatus()) {
            case SUCCESSFULLY_LOADED -> player.sendActionBar(
                    Component.text("✔ Đã tự động nạp gói tài nguyên OnePieceFruits (162 hình ảnh 16x16)!", NamedTextColor.GREEN)
            );
            case DECLINED -> {
                if (isRequired()) {
                    String kickMsg = plugin.getConfig().getString(
                            "resource-pack.kick-message",
                            "Server yêu cầu bật gói tài nguyên OnePieceFruits! Hãy bật 'Server Resource Packs: Enabled' rồi vào lại."
                    );
                    player.kick(Component.text(kickMsg, NamedTextColor.RED));
                } else {
                    player.sendMessage(plugin.prefix().append(
                            Component.text("Bạn đã từ chối tải gói tài nguyên. Gõ /pack bất cứ lúc nào để nạp hình ảnh Trái Ác Quỷ 16x16!", NamedTextColor.YELLOW)
                    ));
                }
            }
            case FAILED_DOWNLOAD, INVALID_URL, FAILED_RELOAD -> player.sendMessage(plugin.prefix().append(
                    Component.text("Không thể tải gói tài nguyên lúc này (lỗi mạng hoặc link). Hãy thử lại bằng lệnh /pack!", NamedTextColor.RED)
            ));
            default -> {
            }
        }
    }

    private static boolean isValidSha1(String s) {
        return s != null && s.matches("^[0-9a-fA-F]{40}$");
    }

    private static String sha1Hex(byte[] bytes) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-1");
        return HexFormat.of().formatHex(md.digest(bytes));
    }
}
