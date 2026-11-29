import { ENCYCLOPEDIA_FRUITS } from '../data/pdfFruitsCatalog';
import { ProjectFile } from './javaCoreFiles';

function escapeJavaString(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, ' ');
}

export function generateSystemFiles(): ProjectFile[] {
  const catalogEntriesJava = ENCYCLOPEDIA_FRUITS.map((entry) => {
    const playableId = entry.playable ? `"${entry.playable.fruitId}"` : 'null';
    return `        new EncyclopediaEntry(${entry.index}, FruitType.${entry.category}, "${escapeJavaString(entry.japaneseName)}", "${escapeJavaString(entry.vietnameseName)}", "${escapeJavaString(entry.owner)}", "${escapeJavaString(entry.description)}", ${playableId})`;
  }).join(',\n');

  return [
    {
      path: 'src/main/java/com/onepiece/fruits/manager/ItemFactory.java',
      language: 'java',
      category: 'java',
      description: 'Tạo và kiểm tra Item Chiêu, Item Haki, Sách Tra Cứu hoàn toàn qua PersistentDataContainer (PDC) + CustomModelData.',
      content: `package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.model.HakiType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextDecoration;
import org.bukkit.Material;
import org.bukkit.NamespacedKey;
import org.bukkit.inventory.ItemFlag;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.meta.ItemMeta;
import org.bukkit.persistence.PersistentDataContainer;
import org.bukkit.persistence.PersistentDataType;

import java.util.List;

public final class ItemFactory {

    private final OnePiecePlugin plugin;
    private final NamespacedKey keyFruitId;
    private final NamespacedKey keySkillId;
    private final NamespacedKey keyHakiType;
    private final NamespacedKey keyItemRole;

    public ItemFactory(OnePiecePlugin plugin) {
        this.plugin = plugin;
        this.keyFruitId = new NamespacedKey(plugin, "fruit_id");
        this.keySkillId = new NamespacedKey(plugin, "skill_id");
        this.keyHakiType = new NamespacedKey(plugin, "haki_type");
        this.keyItemRole = new NamespacedKey(plugin, "item_role");
    }

    @SuppressWarnings("deprecation")
    private void applyResourcePackModel(ItemMeta meta, int customModelData, String modelPath) {
        if (customModelData > 0) {
            meta.setCustomModelData(customModelData);
        }
        if (plugin.getConfig().getBoolean("general.use-item-model-component", false) && modelPath != null) {
            meta.setItemModel(new NamespacedKey("onepiece", modelPath));
        }
    }

    public ItemStack createSkillItem(DevilFruit fruit, Skill skill) {
        ItemStack item = new ItemStack(skill.getIconMaterial());
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(skill.getDisplayName(), fruit.getType().getColor())
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ")", NamedTextColor.GRAY)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text(skill.getDescription(), NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Hồi chiêu: " + skill.getCooldownSeconds() + "s | Stamina: " + (int) skill.getStaminaCost(), NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để tung chiêu]", NamedTextColor.DARK_GRAY)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES, ItemFlag.HIDE_ENCHANTS);

            int cmd = plugin.getConfig().getInt("custom-model-data.skills." + skill.getId(), 0);
            applyResourcePackModel(meta, cmd, "skill_" + skill.getId());

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyItemRole, PersistentDataType.STRING, "SKILL");
            pdc.set(keyFruitId, PersistentDataType.STRING, fruit.getId());
            pdc.set(keySkillId, PersistentDataType.STRING, skill.getId());
            item.setItemMeta(meta);
        }
        return item;
    }

    public ItemStack createHakiItem(HakiType type) {
        Material mat = switch (type) {
            case ARMAMENT -> Material.NETHERITE_INGOT;
            case OBSERVATION -> Material.ENDER_EYE;
            case CONQUEROR -> Material.NETHER_STAR;
        };
        String desc = switch (type) {
            case ARMAMENT -> "Bật/tắt Haki Vũ Trang: Đánh xuyên Logia, tăng sát thương & giảm sát thương nhận vào.";
            case OBSERVATION -> "Bật/tắt Haki Quan Sát: Né đòn tự động & radar đo khoảng cách kẻ địch gần nhất.";
            case CONQUEROR -> "Kích hoạt Haki Bá Vương diện rộng gây choáng, chậm & đẩy lùi mục tiêu.";
        };
        ItemStack item = new ItemStack(mat);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(type.getDisplayName(), type.getColor())
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text(desc, NamedTextColor.WHITE).decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để kích hoạt]", NamedTextColor.DARK_GRAY)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES);

            int cmd = plugin.getConfig().getInt("custom-model-data.haki." + type.getId(), 0);
            applyResourcePackModel(meta, cmd, "haki_" + type.getId());

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyItemRole, PersistentDataType.STRING, "HAKI");
            pdc.set(keyHakiType, PersistentDataType.STRING, type.getId());
            item.setItemMeta(meta);
        }
        return item;
    }

    public ItemStack createEncyclopediaBookItem() {
        ItemStack item = new ItemStack(Material.BOOK);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Bách Khoa Trái Ác Quỷ", NamedTextColor.GOLD)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Tra cứu toàn bộ 126 Trái Ác Quỷ One Piece theo hệ.", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Hiển thị rõ 32 trái đang kích hoạt trên máy chủ.", NamedTextColor.GREEN)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để mở Sách]", NamedTextColor.DARK_GRAY)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            int cmd = plugin.getConfig().getInt("custom-model-data.haki.encyclopedia_book", 3100);
            applyResourcePackModel(meta, cmd, "encyclopedia_book");

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyItemRole, PersistentDataType.STRING, "BOOK");
            item.setItemMeta(meta);
        }
        return item;
    }

    public ItemStack createFruitRemoverItem() {
        ItemStack item = new ItemStack(Material.NETHERITE_SCRAP);
        ItemMeta meta = item.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text("Đá Hải Lâu Tẩy Trái (Sáng Tạo)", NamedTextColor.AQUA)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(List.of(
                    Component.text("Xóa ngay Trái Ác Quỷ hiện tại để thử trái mới hoặc trở về bình thường.", NamedTextColor.WHITE)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("Chỉ kích hoạt được trong chế độ Sáng tạo (Creative) hoặc quyền Admin.", NamedTextColor.YELLOW)
                            .decoration(TextDecoration.ITALIC, false),
                    Component.text("[PC: Chuột phải | PE: Chạm giữ để xóa Trái Ác Quỷ]", NamedTextColor.DARK_GRAY)
                            .decoration(TextDecoration.ITALIC, false)
            ));
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES);

            int cmd = plugin.getConfig().getInt("custom-model-data.haki.fruit_remover", 3101);
            applyResourcePackModel(meta, cmd, "fruit_remover");

            PersistentDataContainer pdc = meta.getPersistentDataContainer();
            pdc.set(keyItemRole, PersistentDataType.STRING, "REMOVER");
            item.setItemMeta(meta);
        }
        return item;
    }

    public boolean isPluginProtectedItem(ItemStack item) {
        if (item == null || item.getType().isAir() || !item.hasItemMeta()) {
            return false;
        }
        PersistentDataContainer pdc = item.getItemMeta().getPersistentDataContainer();
        return pdc.has(keyItemRole, PersistentDataType.STRING);
    }

    public String getItemRole(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        return item.getItemMeta().getPersistentDataContainer().get(keyItemRole, PersistentDataType.STRING);
    }

    public String getFruitId(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        return item.getItemMeta().getPersistentDataContainer().get(keyFruitId, PersistentDataType.STRING);
    }

    public String getSkillId(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        return item.getItemMeta().getPersistentDataContainer().get(keySkillId, PersistentDataType.STRING);
    }

    public HakiType getHakiType(ItemStack item) {
        if (!isPluginProtectedItem(item)) return null;
        String raw = item.getItemMeta().getPersistentDataContainer().get(keyHakiType, PersistentDataType.STRING);
        return HakiType.fromId(raw);
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/manager/HakiManager.java',
      language: 'java',
      category: 'java',
      description: 'Quản lý Haki Vũ Trang, Haki Quan Sát (né đòn + radar ActionBar không dùng Glowing), Haki Bá Vương và BossBar Stamina thân thiện PE.',
      content: `package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.HakiType;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.bossbar.BossBar;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Color;
import org.bukkit.Location;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.World;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.util.Vector;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class HakiManager {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final Map<UUID, BossBar> staminaBars = new ConcurrentHashMap<>();

    public HakiManager(OnePiecePlugin plugin, FruitManager fruitManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
    }

    public void handleHakiActivation(Player player, HakiType type) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Dữ liệu của bạn đang được tải...", NamedTextColor.YELLOW)));
            return;
        }
        switch (type) {
            case ARMAMENT -> toggleArmament(player, profile);
            case OBSERVATION -> toggleObservation(player, profile);
            case CONQUEROR -> triggerConqueror(player, profile);
        }
    }

    public void toggleArmament(Player player, PlayerProfile profile) {
        if (!profile.isArmamentActive()) {
            if (profile.getStamina() < 10.0) {
                player.sendMessage(plugin.prefix().append(Component.text("Không đủ Stamina để bật Haki Vũ Trang!", NamedTextColor.RED)));
                return;
            }
            profile.setArmamentActive(true);
            player.getWorld().playSound(player.getLocation(), Sound.ITEM_SHIELD_BLOCK, 0.9f, 0.7f);
            player.getWorld().spawnParticle(Particle.DUST, player.getLocation().add(0, 1, 0), 18, 0.45, 0.6, 0.45, 0,
                    new Particle.DustOptions(Color.fromRGB(25, 25, 30), 1.4f));
            player.sendMessage(plugin.prefix().append(Component.text("Đã BẬT Haki Vũ Trang (Đánh xuyên Logia).", NamedTextColor.DARK_RED)));
        } else {
            profile.setArmamentActive(false);
            player.sendMessage(plugin.prefix().append(Component.text("Đã TẮT Haki Vũ Trang.", NamedTextColor.GRAY)));
        }
    }

    public void toggleObservation(Player player, PlayerProfile profile) {
        boolean next = !profile.isObservationActive();
        profile.setObservationActive(next);
        player.getWorld().playSound(player.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0.9f, next ? 1.4f : 0.8f);
        player.sendMessage(plugin.prefix().append(
                Component.text(next
                        ? "Đã BẬT Haki Quan Sát (Né đòn tự động + Radar ActionBar)."
                        : "Đã TẮT Haki Quan Sát.",
                        next ? NamedTextColor.AQUA : NamedTextColor.GRAY)
        ));
    }

    public void triggerConqueror(Player player, PlayerProfile profile) {
        double rem = profile.getRemainingCooldownSeconds("haki_conqueror");
        if (rem > 0) {
            player.sendActionBar(Component.text(String.format("Haki Bá Vương đang hồi: %.1fs", rem), NamedTextColor.RED));
            return;
        }
        double cost = plugin.getConfig().getDouble("haki.conqueror.stamina-cost", 45.0);
        if (!profile.consumeStamina(cost)) {
            player.sendActionBar(Component.text("Không đủ Stamina cho Haki Bá Vương (" + (int) cost + ")!", NamedTextColor.RED));
            return;
        }
        double cd = plugin.getConfig().getDouble("haki.conqueror.cooldown-seconds", 45.0);
        double radius = plugin.getConfig().getDouble("haki.conqueror.radius", 12.0);
        profile.setCooldownSeconds("haki_conqueror", cd);

        Location center = player.getLocation();
        World world = player.getWorld();
        world.playSound(center, Sound.ENTITY_WARDEN_SONIC_BOOM, 1.3f, 0.65f);
        world.playSound(center, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 1.0f, 0.8f);

        Particle.DustOptions redBlack = new Particle.DustOptions(Color.fromRGB(165, 10, 25), 1.8f);
        for (int i = 0; i < 64; i++) {
            double angle = (2 * Math.PI * i) / 64.0;
            Location pt = center.clone().add(Math.cos(angle) * (radius * 0.65), 1.0, Math.sin(angle) * (radius * 0.65));
            world.spawnParticle(Particle.DUST, pt, 3, 0.25, 0.5, 0.25, 0, redBlack);
            world.spawnParticle(Particle.SQUID_INK, pt, 1, 0.2, 0.3, 0.2, 0.02);
        }

        int affected = 0;
        for (Entity e : world.getNearbyEntities(center, radius, radius * 0.7, radius)) {
            if (e instanceof LivingEntity target && !target.equals(player)) {
                Vector push = target.getLocation().toVector().subtract(center.toVector());
                if (push.lengthSquared() < 0.01) {
                    push = player.getLocation().getDirection();
                }
                push.normalize().multiply(1.35).setY(0.45);
                target.setVelocity(push);
                target.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 90, 3));
                target.addPotionEffect(new PotionEffect(PotionEffectType.WEAKNESS, 100, 2));
                target.addPotionEffect(new PotionEffect(PotionEffectType.DARKNESS, 60, 0));
                target.damage(4.0 + profile.getConquerorLevel(), player);
                affected++;
            }
        }
        player.sendMessage(plugin.prefix().append(
                Component.text("Bùng phát Haki Bá Vương! Áp đảo " + affected + " mục tiêu xung quanh.", NamedTextColor.GOLD)
        ));
    }

    /**
     * Thực hiện né đòn Haki Quan Sát (dịch chuyển ngắn + âm thanh + hạt khói).
     */
    public boolean tryObservationDodge(Player defender, PlayerProfile profile) {
        if (!profile.isObservationActive() || profile.getObservationDodges() <= 0 || profile.isSubmergedInDeepWater()) {
            return false;
        }
        profile.setObservationDodges(profile.getObservationDodges() - 1);
        Location loc = defender.getLocation();
        World world = defender.getWorld();

        // Dịch chuyển né nhẹ sang ngang 2.2 block nếu không kẹt tường
        Vector right = loc.getDirection().crossProduct(new Vector(0, 1, 0));
        if (right.lengthSquared() < 0.001) {
            right = new Vector(1, 0, 0);
        }
        right.normalize().multiply(Math.random() < 0.5 ? 2.2 : -2.2);
        Location dodgeLoc = loc.clone().add(right);
        if (!dodgeLoc.getBlock().getType().isSolid() && !dodgeLoc.clone().add(0, 1, 0).getBlock().getType().isSolid()) {
            defender.teleport(dodgeLoc);
        }
        world.playSound(defender.getLocation(), Sound.ENTITY_ENDERMAN_TELEPORT, 0.85f, 1.55f);
        world.spawnParticle(Particle.CLOUD, loc.clone().add(0, 1, 0), 14, 0.35, 0.5, 0.35, 0.03);
        defender.sendActionBar(Component.text("Haki Quan Sát: Đã né đòn! (Còn " + profile.getObservationDodges() + " lượt)", NamedTextColor.AQUA));
        return true;
    }

    /**
     * Cập nhật thanh BossBar Stamina dạng chữ thuần (100% tương thích PE / Bedrock không lỗi custom font).
     */
    public void updateStaminaHud(Player player, PlayerProfile profile) {
        double ratio = Math.max(0.0, Math.min(1.0, profile.getStamina() / profile.getMaxStamina()));
        StringBuilder status = new StringBuilder();
        status.append("Stamina: ").append((int) Math.round(profile.getStamina()))
                .append("/").append((int) Math.round(profile.getMaxStamina()));
        if (profile.isArmamentActive()) status.append(" | [Vu Trang]");
        if (profile.isObservationActive()) status.append(" | [Quan Sat: ").append(profile.getObservationDodges()).append("]");
        if (profile.isZoanHybridActive()) status.append(" | [Ban Thu]");
        if (profile.isSubmergedInDeepWater()) status.append(" | [BI KHOA NUOC]");

        BossBar.Color barColor = profile.isSubmergedInDeepWater()
                ? BossBar.Color.BLUE
                : (profile.isArmamentActive() ? BossBar.Color.RED : BossBar.Color.YELLOW);

        BossBar bar = staminaBars.computeIfAbsent(player.getUniqueId(), id -> {
            BossBar created = BossBar.bossBar(Component.text(status.toString()), (float) ratio, barColor, BossBar.Overlay.NOTCHED_10);
            player.showBossBar(created);
            return created;
        });

        bar.name(Component.text(status.toString(), profile.isSubmergedInDeepWater() ? NamedTextColor.AQUA : NamedTextColor.WHITE));
        bar.progress((float) ratio);
        bar.color(barColor);

        // Radar Haki Quan Sát hiển thị khoảng cách kẻ địch gần nhất lên ActionBar (KHÔNG dùng Glowing vì Bedrock không thấy)
        if (profile.isObservationActive() && !profile.isSubmergedInDeepWater()) {
            double range = plugin.getConfig().getDouble("haki.observation.radar-range", 32.0);
            LivingEntity nearest = null;
            double bestDistSq = range * range;
            Location loc = player.getLocation();

            for (Entity e : player.getWorld().getNearbyEntities(loc, range, range, range)) {
                if (e instanceof LivingEntity target && !target.equals(player) && !target.isDead()) {
                    double dSq = target.getLocation().distanceSquared(loc);
                    if (dSq < bestDistSq) {
                        bestDistSq = dSq;
                        nearest = target;
                    }
                }
            }
            if (nearest != null) {
                double dist = Math.sqrt(bestDistSq);
                String name = nearest instanceof Player p ? p.getName() : nearest.getType().name();
                player.sendActionBar(Component.text(
                        String.format("Quan Sat Radar | Gan nhat: %s (%.1fm) | Ne don: %d",
                                name, dist, profile.getObservationDodges()),
                        NamedTextColor.AQUA
                ));
            } else {
                player.sendActionBar(Component.text(
                        "Quan Sat Radar | Khong co muc tieu trong " + (int) range + "m | Ne don: " + profile.getObservationDodges(),
                        NamedTextColor.GRAY
                ));
            }
        }
    }

    public void removeBossBar(Player player) {
        BossBar bar = staminaBars.remove(player.getUniqueId());
        if (bar != null) {
            player.hideBossBar(bar);
        }
    }

    public void cleanupAllBossBars() {
        for (Player player : plugin.getServer().getOnlinePlayers()) {
            removeBossBar(player);
        }
        staminaBars.clear();
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/book/EncyclopediaEntry.java',
      language: 'java',
      category: 'java',
      description: 'Record đại diện 1 mục Trái Ác Quỷ trong Bách Khoa Toàn Thư trích xuất từ PDF.',
      content: `package com.onepiece.fruits.book;

import com.onepiece.fruits.model.FruitType;

public record EncyclopediaEntry(
        int number,
        FruitType type,
        String japaneseName,
        String vietnameseName,
        String owner,
        String description,
        String playableFruitId
) {
    public boolean isPlayableOnServer() {
        return playableFruitId != null && !playableFruitId.isBlank();
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/book/EncyclopediaCatalog.java',
      language: 'java',
      category: 'java',
      description: 'Danh mục đầy đủ 126 Trái Ác Quỷ One Piece trích xuất trực tiếp từ tài liệu PDF 12 trang đính kèm.',
      content: `package com.onepiece.fruits.book;

import com.onepiece.fruits.model.FruitType;

import java.util.List;

public final class EncyclopediaCatalog {

    private EncyclopediaCatalog() {
    }

    public static final List<EncyclopediaEntry> ALL_ENTRIES = List.of(
${catalogEntriesJava}
    );

    public static List<EncyclopediaEntry> byType(FruitType type) {
        return ALL_ENTRIES.stream().filter(e -> e.type() == type).toList();
    }

    public static List<EncyclopediaEntry> onlyPlayable() {
        return ALL_ENTRIES.stream().filter(EncyclopediaEntry::isPlayableOnServer).toList();
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/book/EncyclopediaGUI.java',
      language: 'java',
      category: 'java',
      description: 'Sách Tra Cứu Bách Khoa Trái Ác Quỷ dạng Inventory GUI phân trang 6 nhóm + mở Written Book chi tiết (mượt cho cả PC và PE).',
      content: `package com.onepiece.fruits.book;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.model.FruitType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextDecoration;
import org.bukkit.Bukkit;
import org.bukkit.Material;
import org.bukkit.Sound;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.event.inventory.InventoryClickEvent;
import org.bukkit.inventory.Inventory;
import org.bukkit.inventory.InventoryHolder;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.meta.BookMeta;
import org.bukkit.inventory.meta.ItemMeta;

import java.util.ArrayList;
import java.util.List;

public final class EncyclopediaGUI implements Listener {

    private static final int PAGE_SIZE = 36;
    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;

    public EncyclopediaGUI(OnePiecePlugin plugin, FruitManager fruitManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
    }

    public void openCatalog(Player player, FruitType filterType, boolean onlyPlayable, int page) {
        List<EncyclopediaEntry> entries;
        String titleSuffix;
        if (onlyPlayable) {
            entries = EncyclopediaCatalog.onlyPlayable();
            titleSuffix = "32 Trái Chơi Được";
        } else if (filterType != null) {
            entries = EncyclopediaCatalog.byType(filterType);
            titleSuffix = filterType.getDisplayName();
        } else {
            entries = EncyclopediaCatalog.ALL_ENTRIES;
            titleSuffix = "Tất Cả (126)";
        }

        int totalPages = Math.max(1, (int) Math.ceil(entries.size() / (double) PAGE_SIZE));
        int safePage = Math.max(0, Math.min(page, totalPages - 1));

        CatalogHolder holder = new CatalogHolder(filterType, onlyPlayable, safePage, totalPages, entries);
        Inventory inv = Bukkit.createInventory(
                holder,
                54,
                Component.text("Bách Khoa Trái Ác Quỷ • " + titleSuffix + " (" + (safePage + 1) + "/" + totalPages + ")", NamedTextColor.GOLD)
        );
        holder.setInventory(inv);

        // Hàng 0 (slots 0..8): Thanh lọc danh mục
        inv.setItem(0, makeTab(Material.NETHER_STAR, "32 Trái Chơi Được", onlyPlayable));
        inv.setItem(1, makeTab(Material.BOOK, "Tất Cả (126 Trái)", !onlyPlayable && filterType == null));
        inv.setItem(2, makeTab(Material.BLAZE_POWDER, "Hệ Logia (13)", !onlyPlayable && filterType == FruitType.LOGIA));
        inv.setItem(3, makeTab(Material.LEATHER, "Zoan Thường (19)", !onlyPlayable && filterType == FruitType.ZOAN_NORMAL));
        inv.setItem(4, makeTab(Material.BONE_BLOCK, "Zoan Cổ Đại (9)", !onlyPlayable && filterType == FruitType.ZOAN_ANCIENT));
        inv.setItem(5, makeTab(Material.GOLD_BLOCK, "Zoan Thần Thoại (9)", !onlyPlayable && filterType == FruitType.ZOAN_MYTHICAL));
        inv.setItem(6, makeTab(Material.HEART_OF_THE_SEA, "Hệ Paramecia (70)", !onlyPlayable && filterType == FruitType.PARAMECIA));
        inv.setItem(7, makeTab(Material.APPLE, "Nhân Tạo & SMILE", !onlyPlayable && filterType == FruitType.ARTIFICIAL));
        inv.setItem(8, makeTab(Material.MUSIC_DISC_13, "Ngoại Truyện (Movie)", !onlyPlayable && filterType == FruitType.MOVIE));

        // Hàng 1..4 (slots 9..44): Danh sách Trái Ác Quỷ
        int start = safePage * PAGE_SIZE;
        for (int i = 0; i < PAGE_SIZE; i++) {
            int idx = start + i;
            if (idx >= entries.size()) break;
            EncyclopediaEntry entry = entries.get(idx);
            inv.setItem(9 + i, createEntryIcon(entry));
        }

        // Hàng 5 (slots 45..53): Điều hướng trang
        if (safePage > 0) {
            inv.setItem(45, makeNavButton(Material.ARROW, "Trang Trước"));
        }
        inv.setItem(49, makeNavButton(Material.WRITTEN_BOOK, "Đọc Bản Tóm Tắt Sách"));
        if (safePage < totalPages - 1) {
            inv.setItem(53, makeNavButton(Material.ARROW, "Trang Sau"));
        }

        player.openInventory(inv);
        player.playSound(player.getLocation(), Sound.ITEM_BOOK_PAGE_TURN, 0.9f, 1.0f);
    }

    private ItemStack createEntryIcon(EncyclopediaEntry entry) {
        Material mat;
        if (entry.isPlayableOnServer()) {
            DevilFruit fruit = fruitManager.getFruit(entry.playableFruitId());
            mat = fruit != null ? fruit.getIconMaterial() : Material.ENCHANTED_GOLDEN_APPLE;
        } else {
            mat = switch (entry.type()) {
                case LOGIA -> Material.FIRE_CHARGE;
                case ZOAN_NORMAL -> Material.RABBIT_HIDE;
                case ZOAN_ANCIENT -> Material.BONE;
                case ZOAN_MYTHICAL -> Material.GOLD_NUGGET;
                case PARAMECIA -> Material.PAPER;
                case ARTIFICIAL -> Material.POISONOUS_POTATO;
                case MOVIE -> Material.AMETHYST_SHARD;
            };
        }

        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(entry.japaneseName(), entry.type().getColor())
                    .decoration(TextDecoration.ITALIC, false));
            List<Component> lore = new ArrayList<>();
            lore.add(Component.text(entry.vietnameseName() + " • " + entry.type().getDisplayName(), NamedTextColor.GRAY)
                    .decoration(TextDecoration.ITALIC, false));
            lore.add(Component.text("Người sở hữu: " + entry.owner(), NamedTextColor.YELLOW)
                    .decoration(TextDecoration.ITALIC, false));
            if (entry.isPlayableOnServer()) {
                lore.add(Component.text("[ĐANG KÍCH HOẠT TRÊN SERVER] ID: " + entry.playableFruitId(), NamedTextColor.GREEN)
                        .decoration(TextDecoration.ITALIC, false));
            } else {
                lore.add(Component.text("[Hồ sơ Bách Khoa tham khảo]", NamedTextColor.DARK_GRAY)
                        .decoration(TextDecoration.ITALIC, false));
            }
            lore.add(Component.text("Bấm để mở trang Sách đọc chi tiết.", NamedTextColor.AQUA)
                    .decoration(TextDecoration.ITALIC, false));
            meta.lore(lore);
            stack.setItemMeta(meta);
        }
        return stack;
    }

    private ItemStack makeTab(Material mat, String name, boolean active) {
        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text((active ? "[Đang xem] " : "") + name,
                    active ? NamedTextColor.GOLD : NamedTextColor.WHITE).decoration(TextDecoration.ITALIC, false));
            stack.setItemMeta(meta);
        }
        return stack;
    }

    private ItemStack makeNavButton(Material mat, String name) {
        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(Component.text(name, NamedTextColor.YELLOW).decoration(TextDecoration.ITALIC, false));
            stack.setItemMeta(meta);
        }
        return stack;
    }

    public void openDetailBook(Player player, EncyclopediaEntry entry) {
        ItemStack book = new ItemStack(Material.WRITTEN_BOOK);
        BookMeta meta = (BookMeta) book.getItemMeta();
        if (meta != null) {
            meta = meta.title(Component.text(entry.japaneseName()));
            meta = meta.author(Component.text("Bách Khoa One Piece"));

            StringBuilder page1 = new StringBuilder();
            page1.append(entry.japaneseName()).append("\\n")
                    .append("(").append(entry.vietnameseName()).append(")\\n\\n")
                    .append("Hệ: ").append(entry.type().getDisplayName()).append("\\n")
                    .append("Chủ nhân: ").append(entry.owner()).append("\\n\\n")
                    .append("Mô tả: ").append(entry.description());
            meta.addPages(Component.text(page1.toString()));

            if (entry.isPlayableOnServer()) {
                DevilFruit fruit = fruitManager.getFruit(entry.playableFruitId());
                if (fruit != null) {
                    StringBuilder page2 = new StringBuilder();
                    page2.append("TRẠNG THÁI SERVER\\n")
                            .append("ID: ").append(fruit.getId()).append("\\n\\n")
                            .append("Nội tại:\\n").append(fruit.getPassiveSummary()).append("\\n\\n")
                            .append("CHIÊU THỨC:\\n");
                    for (Skill sk : fruit.getSkills()) {
                        page2.append("- ").append(sk.getDisplayName())
                                .append(" (CD ").append((int) sk.getCooldownSeconds()).append("s, ST ")
                                .append((int) sk.getStaminaCost()).append(")\\n");
                    }
                    meta.addPages(Component.text(page2.toString()));
                }
            }
            book.setItemMeta(meta);
        }
        player.closeInventory();
        player.openBook(book);
    }

    private void openSummaryBook(Player player) {
        ItemStack book = new ItemStack(Material.WRITTEN_BOOK);
        BookMeta meta = (BookMeta) book.getItemMeta();
        if (meta != null) {
            meta = meta.title(Component.text("Cẩm Nang Đại Hải Trình"));
            meta = meta.author(Component.text("Grand Line Forge"));
            meta.addPages(
                    Component.text("BÁCH KHOA TRÁI ÁC QUỶ\\n\\nTổng hợp 126 Trái Ác Quỷ One Piece theo 3 hệ: Logia, Zoan (Thường, Cổ Đại, Thần Thoại) và Paramecia.\\n\\nHiện có 32 trái chơi được trực tiếp trên máy chủ."),
                    Component.text("QUY TẮC CHIẾN ĐẤU\\n\\n1. Chạm nước sâu > 1 block bị chậm, yếu, khóa chiêu và chìm nhẹ.\\n2. Hệ Logia miễn sát thương vật lý nếu kẻ địch không bật Haki Vũ Trang.\\n3. Dùng /haki hoặc Item Haki để bật Vũ Trang, Quan Sát và Bá Vương.")
            );
            book.setItemMeta(meta);
        }
        player.closeInventory();
        player.openBook(book);
    }

    @EventHandler
    public void onCatalogClick(InventoryClickEvent event) {
        if (!(event.getInventory().getHolder() instanceof CatalogHolder holder)) {
            return;
        }
        event.setCancelled(true);
        if (!(event.getWhoClicked() instanceof Player player)) {
            return;
        }
        int slot = event.getRawSlot();
        if (slot < 0 || slot >= 54) return;

        switch (slot) {
            case 0 -> openCatalog(player, null, true, 0);
            case 1 -> openCatalog(player, null, false, 0);
            case 2 -> openCatalog(player, FruitType.LOGIA, false, 0);
            case 3 -> openCatalog(player, FruitType.ZOAN_NORMAL, false, 0);
            case 4 -> openCatalog(player, FruitType.ZOAN_ANCIENT, false, 0);
            case 5 -> openCatalog(player, FruitType.ZOAN_MYTHICAL, false, 0);
            case 6 -> openCatalog(player, FruitType.PARAMECIA, false, 0);
            case 7 -> openCatalog(player, FruitType.ARTIFICIAL, false, 0);
            case 8 -> openCatalog(player, FruitType.MOVIE, false, 0);
            case 45 -> {
                if (holder.page > 0) {
                    openCatalog(player, holder.filterType, holder.onlyPlayable, holder.page - 1);
                }
            }
            case 49 -> openSummaryBook(player);
            case 53 -> {
                if (holder.page < holder.totalPages - 1) {
                    openCatalog(player, holder.filterType, holder.onlyPlayable, holder.page + 1);
                }
            }
            default -> {
                if (slot >= 9 && slot < 45) {
                    int idx = holder.page * PAGE_SIZE + (slot - 9);
                    if (idx >= 0 && idx < holder.entries.size()) {
                        openDetailBook(player, holder.entries.get(idx));
                    }
                }
            }
        }
    }

    private static final class CatalogHolder implements InventoryHolder {
        final FruitType filterType;
        final boolean onlyPlayable;
        final int page;
        final int totalPages;
        final List<EncyclopediaEntry> entries;
        private Inventory inventory;

        CatalogHolder(FruitType filterType, boolean onlyPlayable, int page, int totalPages, List<EncyclopediaEntry> entries) {
            this.filterType = filterType;
            this.onlyPlayable = onlyPlayable;
            this.page = page;
            this.totalPages = totalPages;
            this.entries = entries;
        }

        void setInventory(Inventory inventory) {
            this.inventory = inventory;
        }

        @Override
        public Inventory getInventory() {
            return inventory;
        }
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/listener/PlayerLifecycleListener.java',
      language: 'java',
      category: 'java',
      description: 'Xử lý vào/thoát server, random trái lần đầu, lọc sạch Item Chiêu khi chết và cấp lại đầy đủ khi hồi sinh.',
      content: `package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Bukkit;
import org.bukkit.GameMode;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.entity.PlayerDeathEvent;
import org.bukkit.event.player.PlayerGameModeChangeEvent;
import org.bukkit.event.player.PlayerJoinEvent;
import org.bukkit.event.player.PlayerQuitEvent;
import org.bukkit.event.player.PlayerRespawnEvent;

public final class PlayerLifecycleListener implements Listener {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final ItemFactory itemFactory;

    public PlayerLifecycleListener(OnePiecePlugin plugin, FruitManager fruitManager,
                                   HakiManager hakiManager, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.itemFactory = itemFactory;
    }

    @EventHandler
    public void onJoin(PlayerJoinEvent event) {
        fruitManager.loadProfileForOnlinePlayer(event.getPlayer());
    }

    @EventHandler
    public void onQuit(PlayerQuitEvent event) {
        Player player = event.getPlayer();
        hakiManager.removeBossBar(player);
        fruitManager.unloadAndSavePlayer(player.getUniqueId());
    }

    /**
     * Tự động cấp Đá Hải Lâu Tẩy Trái khi chuyển sang Chế độ Sáng tạo (Creative) và thu hồi khi về Sinh tồn.
     */
    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void onGameModeChange(PlayerGameModeChangeEvent event) {
        Player player = event.getPlayer();
        boolean enteringCreative = event.getNewGameMode() == GameMode.CREATIVE;
        boolean leavingCreative = player.getGameMode() == GameMode.CREATIVE && !enteringCreative;
        if (!enteringCreative && !leavingCreative) {
            return;
        }
        Bukkit.getScheduler().runTaskLater(plugin, () -> {
            if (!player.isOnline()) return;
            PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
            if (profile != null) {
                fruitManager.syncPlayerPluginItems(player, profile);
            }
        }, 1L);
    }

    /**
     * Người chơi chết KHÔNG mất Trái Ác Quỷ, KHÔNG mất Haki, và toàn bộ Item Chiêu/Haki/Sách bị lọc khỏi drops.
     */
    @EventHandler(priority = EventPriority.HIGHEST)
    public void onDeath(PlayerDeathEvent event) {
        event.getDrops().removeIf(itemFactory::isPluginProtectedItem);
        PlayerProfile profile = fruitManager.getCachedProfile(event.getEntity().getUniqueId());
        if (profile != null) {
            profile.setArmamentActive(false);
            profile.setZoanHybridActive(false);
        }
    }

    /**
     * Tự động cấp lại đầy đủ Item Chiêu, Item Haki và Sách Tra Cứu sau khi hồi sinh.
     */
    @EventHandler
    public void onRespawn(PlayerRespawnEvent event) {
        Player player = event.getPlayer();
        Bukkit.getScheduler().runTaskLater(plugin, () -> {
            if (!player.isOnline()) return;
            PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
            if (profile != null) {
                profile.addStamina(profile.getMaxStamina());
                fruitManager.syncPlayerPluginItems(player, profile);
            }
        }, 2L);
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/listener/ItemProtectionListener.java',
      language: 'java',
      category: 'java',
      description: 'Chống dupe và chống thất lạc toàn diện cho Item Chiêu, Item Haki và Sách (vứt, cất rương, kéo thả, ItemFrame, đổi tay phụ).',
      content: `package com.onepiece.fruits.listener;

import com.onepiece.fruits.manager.ItemFactory;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.inventory.InventoryAction;
import org.bukkit.event.inventory.InventoryClickEvent;
import org.bukkit.event.inventory.InventoryDragEvent;
import org.bukkit.event.inventory.InventoryType;
import org.bukkit.event.player.PlayerDropItemEvent;
import org.bukkit.event.player.PlayerInteractEntityEvent;
import org.bukkit.event.player.PlayerSwapHandItemsEvent;
import org.bukkit.inventory.Inventory;
import org.bukkit.inventory.ItemStack;

public final class ItemProtectionListener implements Listener {

    private final ItemFactory itemFactory;

    public ItemProtectionListener(ItemFactory itemFactory) {
        this.itemFactory = itemFactory;
    }

    @EventHandler(priority = EventPriority.HIGHEST, ignoreCancelled = true)
    public void onDrop(PlayerDropItemEvent event) {
        if (itemFactory.isPluginProtectedItem(event.getItemDrop().getItemStack())) {
            event.setCancelled(true);
        }
    }

    @EventHandler(priority = EventPriority.HIGHEST, ignoreCancelled = true)
    public void onSwapHand(PlayerSwapHandItemsEvent event) {
        if (itemFactory.isPluginProtectedItem(event.getMainHandItem())
                || itemFactory.isPluginProtectedItem(event.getOffHandItem())) {
            event.setCancelled(true);
        }
    }

    @EventHandler(priority = EventPriority.HIGHEST, ignoreCancelled = true)
    public void onInteractEntity(PlayerInteractEntityEvent event) {
        ItemStack main = event.getPlayer().getInventory().getItemInMainHand();
        ItemStack off = event.getPlayer().getInventory().getItemInOffHand();
        if (itemFactory.isPluginProtectedItem(main) || itemFactory.isPluginProtectedItem(off)) {
            // Chặn gắn Item Chiêu vào ItemFrame, ArmorStand, Allay...
            switch (event.getRightClicked().getType()) {
                case ITEM_FRAME, GLOW_ITEM_FRAME, ARMOR_STAND, ALLAY -> event.setCancelled(true);
                default -> {
                }
            }
        }
    }

    @EventHandler(priority = EventPriority.HIGHEST, ignoreCancelled = true)
    public void onInventoryClick(InventoryClickEvent event) {
        Inventory top = event.getView().getTopInventory();
        boolean containerOpen = top.getType() != InventoryType.CRAFTING && top.getType() != InventoryType.PLAYER;

        ItemStack current = event.getCurrentItem();
        ItemStack cursor = event.getCursor();

        // Chặn phím số 1-9 hoán đổi Item Chiêu vào rương
        if (event.getHotbarButton() >= 0 && containerOpen) {
            ItemStack hotbarItem = event.getWhoClicked().getInventory().getItem(event.getHotbarButton());
            if (itemFactory.isPluginProtectedItem(hotbarItem)) {
                event.setCancelled(true);
                return;
            }
        }

        // Chặn shift-click đẩy Item Chiêu vào rương/hopper/bundle
        if (event.isShiftClick() && containerOpen && itemFactory.isPluginProtectedItem(current)) {
            event.setCancelled(true);
            return;
        }

        // Chặn đặt trực tiếp con trỏ chứa Item Chiêu vào khoang trên (rương/lò/khung chế tạo)
        if (event.getClickedInventory() != null && event.getClickedInventory().equals(top)) {
            if (itemFactory.isPluginProtectedItem(cursor) || itemFactory.isPluginProtectedItem(current)) {
                if (containerOpen || top.getType() == InventoryType.CRAFTING) {
                    event.setCancelled(true);
                    return;
                }
            }
        }

        // Chặn vứt từ màn hình inventory bằng phím Q
        if ((event.getAction() == InventoryAction.DROP_ALL_SLOT || event.getAction() == InventoryAction.DROP_ONE_SLOT)
                && itemFactory.isPluginProtectedItem(current)) {
            event.setCancelled(true);
        }
    }

    @EventHandler(priority = EventPriority.HIGHEST, ignoreCancelled = true)
    public void onInventoryDrag(InventoryDragEvent event) {
        if (!itemFactory.isPluginProtectedItem(event.getOldCursor())) {
            return;
        }
        int topSize = event.getView().getTopInventory().getSize();
        for (int rawSlot : event.getRawSlots()) {
            if (rawSlot < topSize) {
                event.setCancelled(true);
                return;
            }
        }
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/listener/SkillInteractListener.java',
      language: 'java',
      category: 'java',
      description: 'Bắt sự kiện tung chiêu / bật Haki / mở Sách: chỉ nhận tay chính (EquipmentSlot.HAND) và tự hủy khi bấm block có chức năng.',
      content: `package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.manager.ItemFactory;
import com.onepiece.fruits.model.HakiType;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.GameMode;
import org.bukkit.block.Block;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.event.block.Action;
import org.bukkit.event.player.PlayerInteractEvent;
import org.bukkit.inventory.EquipmentSlot;
import org.bukkit.inventory.ItemStack;

public final class SkillInteractListener implements Listener {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final ItemFactory itemFactory;
    private final EncyclopediaGUI encyclopediaGUI;

    public SkillInteractListener(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager,
                                 ItemFactory itemFactory, EncyclopediaGUI encyclopediaGUI) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.itemFactory = itemFactory;
        this.encyclopediaGUI = encyclopediaGUI;
    }

    @EventHandler
    public void onInteract(PlayerInteractEvent event) {
        // Chỉ xử lý tay chính để tránh kích hoạt 2 lần trên cả Java và Bedrock Geyser
        if (event.getHand() != EquipmentSlot.HAND) {
            return;
        }

        Action action = event.getAction();
        if (action != Action.RIGHT_CLICK_AIR && action != Action.RIGHT_CLICK_BLOCK) {
            return;
        }

        ItemStack item = event.getItem();
        if (!itemFactory.isPluginProtectedItem(item)) {
            return;
        }

        // Hủy tung chiêu nếu người chơi đang bấm vào block có chức năng (rương, cửa, nút, bàn chế tạo...)
        if (action == Action.RIGHT_CLICK_BLOCK) {
            Block clicked = event.getClickedBlock();
            if (clicked != null && clicked.getType().isInteractable()) {
                return;
            }
        }

        event.setCancelled(true);
        Player player = event.getPlayer();
        String role = itemFactory.getItemRole(item);
        if (role == null) return;

        switch (role) {
            case "BOOK" -> encyclopediaGUI.openCatalog(player, null, true, 0);
            case "REMOVER" -> handleFruitRemover(player);
            case "HAKI" -> {
                HakiType type = itemFactory.getHakiType(item);
                if (type != null) {
                    hakiManager.handleHakiActivation(player, type);
                }
            }
            case "SKILL" -> handleFruitSkill(player, item);
            default -> {
            }
        }
    }

    private void handleFruitRemover(Player player) {
        if (player.getGameMode() != GameMode.CREATIVE && !player.hasPermission("onepiece.admin")) {
            player.sendActionBar(Component.text("Đá Hải Lâu Tẩy Trái chỉ dùng được trong chế độ Sáng tạo (Creative)!", NamedTextColor.RED));
            return;
        }
        fruitManager.clearFruit(player, true);
    }

    private void handleFruitSkill(Player player, ItemStack item) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendActionBar(Component.text("Đang tải dữ liệu Trái Ác Quỷ...", NamedTextColor.YELLOW));
            return;
        }

        if (profile.isSubmergedInDeepWater()) {
            player.sendActionBar(Component.text("Bạn đang chìm dưới nước sâu! Năng lực Trái Ác Quỷ bị khóa!", NamedTextColor.BLUE));
            return;
        }

        if (profile.isFruitNullified()) {
            player.sendActionBar(Component.text("Năng lực Trái Ác Quỷ đang bị bóng tối Yami vô hiệu hóa!", NamedTextColor.DARK_PURPLE));
            return;
        }

        String itemFruitId = itemFactory.getFruitId(item);
        String skillId = itemFactory.getSkillId(item);
        if (itemFruitId == null || skillId == null || !itemFruitId.equalsIgnoreCase(profile.getFruitId())) {
            fruitManager.syncPlayerPluginItems(player, profile);
            return;
        }

        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        if (fruit == null) return;

        Skill skill = fruit.getSkillById(skillId);
        if (skill == null) return;

        double remaining = profile.getRemainingCooldownSeconds(skill.getId());
        if (remaining > 0) {
            player.sendActionBar(Component.text(
                    String.format("%s đang hồi chiêu: %.1fs", skill.getDisplayName(), remaining),
                    NamedTextColor.RED
            ));
            return;
        }

        if (profile.getStamina() < skill.getStaminaCost()) {
            player.sendActionBar(Component.text(
                    "Không đủ Stamina! Cần " + (int) skill.getStaminaCost() + " Stamina.",
                    NamedTextColor.RED
            ));
            return;
        }

        if (skill.execute(plugin, player, profile)) {
            profile.consumeStamina(skill.getStaminaCost());
            profile.setCooldownSeconds(skill.getId(), skill.getCooldownSeconds());
        }
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/listener/CombatListener.java',
      language: 'java',
      category: 'java',
      description: 'Xử lý chiến đấu: Miễn nhiễm Logia vs Haki Vũ Trang, Né đòn Haki Quan Sát, Yami dị biệt, nội tại Yomi/Doku/Bomu/Gomu.',
      content: `package com.onepiece.fruits.listener;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.entity.Entity;
import org.bukkit.entity.Player;
import org.bukkit.entity.Projectile;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.entity.EntityDamageByEntityEvent;
import org.bukkit.event.entity.EntityDamageEvent;
import org.bukkit.projectiles.ProjectileSource;

public final class CombatListener implements Listener {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;

    public CombatListener(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
    }

    @EventHandler(priority = EventPriority.HIGH, ignoreCancelled = true)
    public void onEntityDamageByEntity(EntityDamageByEntityEvent event) {
        Player attacker = resolvePlayerAttacker(event.getDamager());
        PlayerProfile attackerProfile = attacker != null ? fruitManager.getCachedProfile(attacker.getUniqueId()) : null;

        // Tăng sát thương nếu kẻ tấn công bật Haki Vũ Trang
        if (attackerProfile != null && attackerProfile.isArmamentActive()) {
            double mult = plugin.getConfig().getDouble("haki.armament.damage-multiplier", 1.35);
            event.setDamage(event.getDamage() * mult);
        }

        if (!(event.getEntity() instanceof Player defender)) {
            return;
        }
        PlayerProfile defenderProfile = fruitManager.getCachedProfile(defender.getUniqueId());
        if (defenderProfile == null) return;

        // 1. Kiểm tra né đòn Haki Quan Sát
        if (hakiManager.tryObservationDodge(defender, defenderProfile)) {
            event.setCancelled(true);
            return;
        }

        DevilFruit defenderFruit = fruitManager.getFruit(defenderProfile.getFruitId());
        boolean attackerHasArmament = attackerProfile != null && attackerProfile.isArmamentActive();

        // 2. Hệ Logia miễn nhiễm sát thương vật lý nếu kẻ địch không bật Haki Vũ Trang (và không bị nước/Yami khóa)
        if (defenderFruit != null && defenderFruit.isLogiaIntangible()
                && !defenderProfile.isSubmergedInDeepWater()
                && !defenderProfile.isFruitNullified()) {
            boolean isPhysical = event.getCause() == EntityDamageEvent.DamageCause.ENTITY_ATTACK
                    || event.getCause() == EntityDamageEvent.DamageCause.ENTITY_SWEEP_ATTACK
                    || event.getCause() == EntityDamageEvent.DamageCause.PROJECTILE;
            if (isPhysical && !attackerHasArmament) {
                event.setCancelled(true);
                Particle p = defenderFruit.getLogiaParticle();
                if (p == Particle.DUST) {
                    defender.getWorld().spawnParticle(Particle.CLOUD, defender.getLocation().add(0, 1, 0), 14, 0.4, 0.6, 0.4, 0.03);
                } else {
                    defender.getWorld().spawnParticle(p, defender.getLocation().add(0, 1, 0), 16, 0.4, 0.6, 0.4, 0.04);
                }
                defender.getWorld().playSound(defender.getLocation(), Sound.ENTITY_BLAZE_SHOOT, 0.55f, 1.5f);
                if (attacker != null) {
                    attacker.sendActionBar(Component.text("Đòn đánh xuyên qua cơ thể Logia! Hãy bật Haki Vũ Trang.", NamedTextColor.RED));
                }
                return;
            }
        }

        // 3. Yami Yami dị biệt chịu thêm sát thương
        if (defenderFruit != null && defenderFruit.takesExtraDamageAsYami()) {
            event.setDamage(event.getDamage() * 1.35);
        }

        // 4. Giảm sát thương nhận vào khi người phòng thủ bật Haki Vũ Trang
        if (defenderProfile.isArmamentActive()) {
            double reduction = plugin.getConfig().getDouble("haki.armament.damage-reduction", 0.25);
            event.setDamage(event.getDamage() * (1.0 - reduction));
        }
    }

    @EventHandler(priority = EventPriority.HIGH, ignoreCancelled = true)
    public void onGeneralDamage(EntityDamageEvent event) {
        if (!(event.getEntity() instanceof Player player)) return;
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return;
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        if (fruit == null) return;

        EntityDamageEvent.DamageCause cause = event.getCause();

        // Miễn nhiễm nguyên tố theo từng Trái Ác Quỷ
        if (fruit.isImmuneToFire() && (cause == EntityDamageEvent.DamageCause.FIRE
                || cause == EntityDamageEvent.DamageCause.FIRE_TICK
                || cause == EntityDamageEvent.DamageCause.LAVA)) {
            event.setCancelled(true);
            return;
        }
        if (fruit.isImmuneToPoison() && (cause == EntityDamageEvent.DamageCause.POISON
                || cause == EntityDamageEvent.DamageCause.WITHER)) {
            event.setCancelled(true);
            return;
        }
        if (fruit.isImmuneToExplosion() && (cause == EntityDamageEvent.DamageCause.BLOCK_EXPLOSION
                || cause == EntityDamageEvent.DamageCause.ENTITY_EXPLOSION)) {
            event.setCancelled(true);
            return;
        }
        if (fruit.isImmuneToLightning() && cause == EntityDamageEvent.DamageCause.LIGHTNING) {
            event.setCancelled(true);
            return;
        }
        if ("gomu_gomu".equals(fruit.getId()) && cause == EntityDamageEvent.DamageCause.FALL) {
            event.setDamage(event.getDamage() * 0.25);
        }

        // Nội tại Yomi Yomi no Mi: Tự hồi sinh 1 lần khi nhận đòn chí tử (cooldown 180s)
        if ("yomi_yomi".equals(fruit.getId())
                && !profile.isSubmergedInDeepWater()
                && profile.canUseYomiRevive()
                && player.getHealth() - event.getFinalDamage() <= 0.0) {
            event.setCancelled(true);
            profile.markYomiReviveUsed(180);
            AttributeInstance maxAttr = player.getAttribute(Attribute.MAX_HEALTH);
            double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
            player.setHealth(Math.max(4.0, maxHp * 0.5));
            player.getWorld().spawnParticle(Particle.SOUL_FIRE_FLAME, player.getLocation().add(0, 1, 0), 35, 0.7, 1.0, 0.7, 0.06);
            player.getWorld().playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.2f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Yomi Yomi no Mi: Linh hồn bạn đã quay trở lại thân xác! (Hồi chiêu 180s)", NamedTextColor.AQUA)
            ));
        }
    }

    private Player resolvePlayerAttacker(Entity damager) {
        if (damager instanceof Player p) return p;
        if (damager instanceof Projectile proj) {
            ProjectileSource src = proj.getShooter();
            if (src instanceof Player p) return p;
        }
        return null;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/task/PassiveTickTask.java',
      language: 'java',
      category: 'java',
      description: 'Tác vụ định kỳ 0.5 giây: kiểm tra nước sâu > 1 block, trừ/hồi Stamina, nạp lượt né Quan Sát, hiệu ứng Zoan và cập nhật BossBar/ActionBar.',
      content: `package com.onepiece.fruits.task;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.entity.Player;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.scheduler.BukkitRunnable;
import org.bukkit.util.Vector;

public final class PassiveTickTask extends BukkitRunnable {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;

    public PassiveTickTask(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
    }

    @Override
    public void run() {
        boolean waterEnabled = plugin.getConfig().getBoolean("water-weakness.enabled", true);
        double sinkVel = plugin.getConfig().getDouble("water-weakness.sink-velocity", 0.14);
        double regenHalfSec = plugin.getConfig().getDouble("stamina.regen-per-second", 8.0) * 0.5;
        double armamentDrainHalfSec = plugin.getConfig().getDouble("haki.armament.drain-per-second", 5.0) * 0.5;
        int maxDodges = plugin.getConfig().getInt("haki.observation.max-dodges", 3);
        long rechargeMs = plugin.getConfig().getLong("haki.observation.dodge-recharge-seconds", 12L) * 1000L;

        long now = System.currentTimeMillis();

        for (Player player : Bukkit.getOnlinePlayers()) {
            PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
            if (profile == null) continue;

            // 1. Nhược điểm nước sâu > 1 block (chỉ áp dụng nếu người chơi đang sở hữu Trái Ác Quỷ)
            boolean hasDevilFruit = fruitManager.getFruit(profile.getFruitId()) != null;
            boolean deepWater = waterEnabled && hasDevilFruit && isInDeepWater(player);
            profile.setSubmergedInDeepWater(deepWater);
            if (deepWater) {
                player.addPotionEffect(new PotionEffect(PotionEffectType.SLOWNESS, 30, 2, true, false));
                player.addPotionEffect(new PotionEffect(PotionEffectType.WEAKNESS, 30, 2, true, false));
                profile.setZoanHybridActive(false);
                Vector v = player.getVelocity();
                if (v.getY() > -sinkVel) {
                    v.setY(-sinkVel);
                    player.setVelocity(v);
                }
            }

            // 2. Quản lý Stamina (Haki Vũ Trang & Zoan Bán Thú trừ nhẹ, tắt thì hồi)
            double drain = 0.0;
            if (profile.isArmamentActive()) {
                drain += armamentDrainHalfSec;
            }
            if (profile.isZoanHybridActive()) {
                drain += 1.5;
            }

            if (drain > 0.0) {
                if (!profile.consumeStamina(drain)) {
                    if (profile.isArmamentActive()) {
                        profile.setArmamentActive(false);
                        player.sendMessage(plugin.prefix().append(
                                Component.text("Cạn Stamina! Haki Vũ Trang đã tự tắt.", NamedTextColor.RED)));
                    }
                    if (profile.isZoanHybridActive()) {
                        profile.setZoanHybridActive(false);
                        player.sendMessage(plugin.prefix().append(
                                Component.text("Cạn Stamina! Đã trở về dạng người thường.", NamedTextColor.RED)));
                    }
                }
            } else if (!deepWater) {
                profile.addStamina(regenHalfSec);
            }

            // 3. Hồi lượt né đòn Haki Quan Sát
            if (profile.getObservationDodges() < maxDodges && (now - profile.getLastDodgeRechargeMs()) >= rechargeMs) {
                profile.setObservationDodges(profile.getObservationDodges() + 1);
                profile.setLastDodgeRechargeMs(now);
            }

            // 4. Hiệu ứng Zoan Bán Thú định kỳ
            if (profile.isZoanHybridActive() && !deepWater && !profile.isFruitNullified()) {
                DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
                if (fruit != null) {
                    fruit.onZoanHybridTick(player, profile);
                }
            }

            // 5. Cập nhật BossBar Stamina + ActionBar Radar
            hakiManager.updateStaminaHud(player, profile);
        }
    }

    /**
     * Kiểm tra người chơi có đang đứng trong nước sâu hơn 1 block hay không.
     */
    private boolean isInDeepWater(Player player) {
        Location loc = player.getLocation();
        Material feet = loc.getBlock().getType();
        Material body = loc.clone().add(0, 1.0, 0).getBlock().getType();
        Material below = loc.clone().add(0, -1.0, 0).getBlock().getType();
        if (feet != Material.WATER) {
            return false;
        }
        return body == Material.WATER || below == Material.WATER;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/command/FruitCommand.java',
      language: 'java',
      category: 'java',
      description: 'Lệnh /fruit (info, book, list, give, random, reload) kèm TabCompleter đầy đủ.',
      content: `package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.book.EncyclopediaGUI;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.fruit.Skill;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.GameMode;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.ArrayList;
import java.util.List;

public final class FruitCommand implements CommandExecutor, TabCompleter {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final EncyclopediaGUI encyclopediaGUI;

    public FruitCommand(OnePiecePlugin plugin, FruitManager fruitManager,
                        HakiManager hakiManager, EncyclopediaGUI encyclopediaGUI) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.encyclopediaGUI = encyclopediaGUI;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (args.length == 0) {
            sendHelp(sender);
            return true;
        }

        String sub = args[0].toLowerCase();
        switch (sub) {
            case "info" -> handleInfo(sender);
            case "book" -> handleBook(sender);
            case "list" -> handleList(sender);
            case "give" -> handleGive(sender, args);
            case "random" -> handleRandom(sender, args);
            case "clear" -> handleClear(sender, args);
            case "remover" -> handleRemover(sender);
            case "reload" -> handleReload(sender);
            default -> sendHelp(sender);
        }
        return true;
    }

    private void handleInfo(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể dùng /fruit info.");
            return;
        }
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Đang nạp dữ liệu của bạn...", NamedTextColor.YELLOW)));
            return;
        }
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        player.sendMessage(Component.text("========== HỒ SƠ HẢI TẶC ==========", NamedTextColor.GOLD));
        if (fruit != null) {
            player.sendMessage(Component.text("Trái Ác Quỷ: ", NamedTextColor.GRAY)
                    .append(Component.text(fruit.getJapaneseName() + " (" + fruit.getVietnameseName() + ")", fruit.getType().getColor())));
            player.sendMessage(Component.text("Hệ: ", NamedTextColor.GRAY)
                    .append(Component.text(fruit.getType().getDisplayName(), fruit.getType().getColor())));
            player.sendMessage(Component.text("Nội tại: ", NamedTextColor.GRAY)
                    .append(Component.text(fruit.getPassiveSummary(), NamedTextColor.WHITE)));
            StringBuilder skills = new StringBuilder();
            for (Skill s : fruit.getSkills()) {
                if (!skills.isEmpty()) skills.append(", ");
                skills.append(s.getDisplayName());
            }
            player.sendMessage(Component.text("Chiêu thức: ", NamedTextColor.GRAY)
                    .append(Component.text(skills.toString(), NamedTextColor.YELLOW)));
        } else {
            player.sendMessage(Component.text("Trái Ác Quỷ: ", NamedTextColor.GRAY)
                    .append(Component.text("Không có (Bơi tự do, không bị yếu dưới nước)", NamedTextColor.AQUA)));
        }
        player.sendMessage(Component.text(
                String.format("Stamina: %.0f/%.0f | Haki Vũ Trang Lv.%d | Quan Sát Lv.%d | Bá Vương Lv.%d",
                        profile.getStamina(), profile.getMaxStamina(),
                        profile.getArmamentLevel(), profile.getObservationLevel(), profile.getConquerorLevel()),
                NamedTextColor.AQUA
        ));
    }

    private void handleBook(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể mở Bách Khoa Trái Ác Quỷ.");
            return;
        }
        encyclopediaGUI.openCatalog(player, null, true, 0);
    }

    private void handleList(CommandSender sender) {
        String joined = String.join(", ", fruitManager.getAllFruitIds());
        sender.sendMessage(plugin.prefix().append(
                Component.text("32 Trái Ác Quỷ đang kích hoạt (" + fruitManager.getRegisteredFruitCount() + "): ", NamedTextColor.GOLD)
        ).append(Component.text(joined, NamedTextColor.WHITE)));
    }

    private void handleGive(CommandSender sender, String[] args) {
        if (!sender.hasPermission("onepiece.admin")) {
            sender.sendMessage(plugin.prefix().append(Component.text("Bạn không có quyền onepiece.admin!", NamedTextColor.RED)));
            return;
        }
        if (args.length < 3) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /fruit give <player> <fruit_id>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = Bukkit.getPlayerExact(args[1]);
        if (target == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tìm thấy người chơi: " + args[1], NamedTextColor.RED)));
            return;
        }
        DevilFruit fruit = fruitManager.getFruit(args[2]);
        if (fruit == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tìm thấy fruit_id: " + args[2] + " (dùng /fruit list để xem)", NamedTextColor.RED)));
            return;
        }
        fruitManager.assignFruit(target, fruit, false);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã cấp trái " + fruit.getJapaneseName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleRandom(CommandSender sender, String[] args) {
        if (!sender.hasPermission("onepiece.admin")) {
            sender.sendMessage(plugin.prefix().append(Component.text("Bạn không có quyền onepiece.admin!", NamedTextColor.RED)));
            return;
        }
        if (args.length < 2) {
            sender.sendMessage(plugin.prefix().append(Component.text("Cách dùng: /fruit random <player>", NamedTextColor.YELLOW)));
            return;
        }
        Player target = Bukkit.getPlayerExact(args[1]);
        if (target == null) {
            sender.sendMessage(plugin.prefix().append(Component.text("Không tìm thấy người chơi: " + args[1], NamedTextColor.RED)));
            return;
        }
        DevilFruit picked = fruitManager.getRandomFruit();
        fruitManager.assignFruit(target, picked, false);
        sender.sendMessage(plugin.prefix().append(
                Component.text("Đã random trái " + picked.getJapaneseName() + " cho " + target.getName() + ".", NamedTextColor.GREEN)
        ));
    }

    private void handleClear(CommandSender sender, String[] args) {
        if (args.length >= 2) {
            if (!sender.hasPermission("onepiece.admin")) {
                sender.sendMessage(plugin.prefix().append(Component.text("Bạn không có quyền onepiece.admin!", NamedTextColor.RED)));
                return;
            }
            Player target = Bukkit.getPlayerExact(args[1]);
            if (target == null) {
                sender.sendMessage(plugin.prefix().append(Component.text("Không tìm thấy người chơi: " + args[1], NamedTextColor.RED)));
                return;
            }
            fruitManager.clearFruit(target, true);
            sender.sendMessage(plugin.prefix().append(
                    Component.text("Đã xóa Trái Ác Quỷ của " + target.getName() + ".", NamedTextColor.GREEN)
            ));
            return;
        }
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Cách dùng từ console: /fruit clear <player>");
            return;
        }
        if (player.getGameMode() != GameMode.CREATIVE && !player.hasPermission("onepiece.admin")) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Lệnh /fruit clear chỉ dùng được trong chế độ Sáng tạo (Creative) hoặc quyền onepiece.admin!", NamedTextColor.RED)
            ));
            return;
        }
        fruitManager.clearFruit(player, true);
    }

    private void handleRemover(CommandSender sender) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể nhận Đá Hải Lâu Tẩy Trái.");
            return;
        }
        if (player.getGameMode() != GameMode.CREATIVE && !player.hasPermission("onepiece.admin")) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Chỉ nhận được Đá Hải Lâu Tẩy Trái khi đang ở chế độ Sáng tạo (Creative) hoặc có quyền onepiece.admin!", NamedTextColor.RED)
            ));
            return;
        }
        fruitManager.giveFruitRemoverItem(player);
        player.sendMessage(plugin.prefix().append(
                Component.text("Đã cấp vật phẩm Đá Hải Lâu Tẩy Trái (Sáng Tạo) vào túi đồ!", NamedTextColor.AQUA)
        ));
    }

    private void handleReload(CommandSender sender) {
        if (!sender.hasPermission("onepiece.admin")) {
            sender.sendMessage(plugin.prefix().append(Component.text("Bạn không có quyền onepiece.admin!", NamedTextColor.RED)));
            return;
        }
        plugin.reloadConfig();
        sender.sendMessage(plugin.prefix().append(Component.text("Đã nạp lại config.yml thành công!", NamedTextColor.GREEN)));
    }

    private void sendHelp(CommandSender sender) {
        sender.sendMessage(plugin.prefix().append(Component.text("Lệnh Trái Ác Quỷ:", NamedTextColor.GOLD)));
        sender.sendMessage(Component.text("  /fruit info - Xem trái hiện tại & thông số Haki", NamedTextColor.GRAY));
        sender.sendMessage(Component.text("  /fruit book - Mở Sách Bách Khoa 126 Trái Ác Quỷ", NamedTextColor.GRAY));
        sender.sendMessage(Component.text("  /fruit list - Xem danh sách 32 fruit_id", NamedTextColor.GRAY));
        boolean canCreative = sender.hasPermission("onepiece.admin")
                || (sender instanceof Player p && p.getGameMode() == GameMode.CREATIVE);
        if (canCreative) {
            sender.sendMessage(Component.text("  /fruit remover - Nhận Đá Hải Lâu Tẩy Trái (Chế độ Sáng tạo)", NamedTextColor.AQUA));
            sender.sendMessage(Component.text("  /fruit clear [player] - Xóa Trái Ác Quỷ hiện tại", NamedTextColor.AQUA));
        }
        if (sender.hasPermission("onepiece.admin")) {
            sender.sendMessage(Component.text("  /fruit give <player> <fruit_id> - Cấp trái", NamedTextColor.YELLOW));
            sender.sendMessage(Component.text("  /fruit random <player> - Random lại trái mới", NamedTextColor.YELLOW));
            sender.sendMessage(Component.text("  /fruit reload - Tải lại cấu hình", NamedTextColor.YELLOW));
        }
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (args.length == 1) {
            List<String> subs = new ArrayList<>(List.of("info", "book", "list"));
            boolean canCreative = sender.hasPermission("onepiece.admin")
                    || (sender instanceof Player p && p.getGameMode() == GameMode.CREATIVE);
            if (canCreative) {
                subs.addAll(List.of("remover", "clear"));
            }
            if (sender.hasPermission("onepiece.admin")) {
                subs.addAll(List.of("give", "random", "reload"));
            }
            return subs.stream().filter(s -> s.startsWith(args[0].toLowerCase())).toList();
        }
        if (args.length == 2 && (args[0].equalsIgnoreCase("give")
                || args[0].equalsIgnoreCase("random")
                || args[0].equalsIgnoreCase("clear"))) {
            return Bukkit.getOnlinePlayers().stream()
                    .map(Player::getName)
                    .filter(name -> name.toLowerCase().startsWith(args[1].toLowerCase()))
                    .toList();
        }
        if (args.length == 3 && args[0].equalsIgnoreCase("give")) {
            return fruitManager.getAllFruitIds().stream()
                    .filter(id -> id.startsWith(args[2].toLowerCase()))
                    .toList();
        }
        return List.of();
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/command/HakiCommand.java',
      language: 'java',
      category: 'java',
      description: 'Lệnh /haki <armament|observation|conqueror> kèm TabCompleter.',
      content: `package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.HakiManager;
import com.onepiece.fruits.model.HakiType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.Arrays;
import java.util.List;

public final class HakiCommand implements CommandExecutor, TabCompleter {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;

    public HakiCommand(OnePiecePlugin plugin, FruitManager fruitManager, HakiManager hakiManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới có thể dùng /haki.");
            return true;
        }
        if (args.length < 1) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Cách dùng: /haki <armament|observation|conqueror>", NamedTextColor.YELLOW)
            ));
            return true;
        }
        HakiType type = HakiType.fromId(args[0]);
        if (type == null) {
            player.sendMessage(plugin.prefix().append(
                    Component.text("Loại Haki không hợp lệ! Chọn: armament, observation, conqueror.", NamedTextColor.RED)
            ));
            return true;
        }
        hakiManager.handleHakiActivation(player, type);
        return true;
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (args.length == 1) {
            return Arrays.stream(HakiType.values())
                    .map(HakiType::getId)
                    .filter(id -> id.startsWith(args[0].toLowerCase()))
                    .toList();
        }
        return List.of();
    }
}
`,
    },
  ];
}
