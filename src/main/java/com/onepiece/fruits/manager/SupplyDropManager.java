package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.World;
import org.bukkit.block.Block;
import org.bukkit.block.Chest;
import org.bukkit.entity.Player;
import org.bukkit.inventory.Inventory;
import org.bukkit.inventory.ItemStack;
import org.bukkit.scheduler.BukkitRunnable;
import org.bukkit.scheduler.BukkitTask;

import java.util.concurrent.ThreadLocalRandom;

public final class SupplyDropManager {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final ItemFactory itemFactory;
    private BukkitTask scheduleTask;

    public SupplyDropManager(OnePiecePlugin plugin, FruitManager fruitManager, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.itemFactory = itemFactory;
    }

    public void startScheduler() {
        stopScheduler();
        if (!plugin.getConfig().getBoolean("world-loot.supply-drop.enabled", true)) {
            return;
        }
        long minutes = Math.max(15L, plugin.getConfig().getLong("world-loot.supply-drop.interval-minutes", 150L));
        long periodTicks = minutes * 60L * 20L;
        this.scheduleTask = Bukkit.getScheduler().runTaskTimer(plugin, () -> {
            if (Bukkit.getOnlinePlayers().isEmpty()) {
                return;
            }
            World world = resolveDropWorld();
            if (world != null) {
                spawnSupplyDropNow(world);
            }
        }, periodTicks, periodTicks);
    }

    public void stopScheduler() {
        if (scheduleTask != null) {
            scheduleTask.cancel();
            scheduleTask = null;
        }
    }

    public World resolveDropWorld() {
        String name = plugin.getConfig().getString("world-loot.supply-drop.world", "world");
        World w = Bukkit.getWorld(name);
        if (w != null) return w;
        for (World candidate : Bukkit.getWorlds()) {
            if (candidate.getEnvironment() == World.Environment.NORMAL) {
                return candidate;
            }
        }
        return Bukkit.getWorlds().isEmpty() ? null : Bukkit.getWorlds().get(0);
    }

    public Location spawnSupplyDropNow(World world) {
        if (world == null) return null;
        int radius = Math.max(100, plugin.getConfig().getInt("world-loot.supply-drop.radius-blocks", 1200));
        Location spawn = world.getSpawnLocation();
        ThreadLocalRandom rng = ThreadLocalRandom.current();

        Location chosen = null;
        for (int attempt = 0; attempt < 25; attempt++) {
            int x = spawn.getBlockX() + rng.nextInt(-radius, radius + 1);
            int z = spawn.getBlockZ() + rng.nextInt(-radius, radius + 1);
            Block surface = world.getHighestBlockAt(x, z);
            Material surfaceType = surface.getType();
            if (surfaceType.isSolid() && surfaceType != Material.LAVA && surfaceType != Material.WATER && surfaceType != Material.CACTUS) {
                Block above = surface.getRelative(0, 1, 0);
                if (above.getType().isAir()) {
                    chosen = above.getLocation();
                    break;
                }
            }
        }
        if (chosen == null) {
            Block fallback = world.getHighestBlockAt(spawn.getBlockX() + 12, spawn.getBlockZ() + 12);
            chosen = fallback.getRelative(0, 1, 0).getLocation();
        }

        Block chestBlock = chosen.getBlock();
        chestBlock.setType(Material.CHEST);
        if (chestBlock.getState() instanceof Chest chest) {
            chest.customName(Component.text("Rương Kho Báu Sự Kiện (Supply Drop)", NamedTextColor.GOLD));
            chest.update();

            Inventory inv = chest.getBlockInventory();
            DevilFruit fruit = fruitManager.getWeightedRandomFruit();
            inv.setItem(13, itemFactory.createPhysicalFruitItem(fruit));

            double essenceChance = plugin.getConfig().getDouble("world-loot.supply-drop.seaprism-essence-chance", 0.50);
            if (rng.nextDouble() < essenceChance) {
                inv.setItem(11, itemFactory.createSeaPrismEssenceItem());
            }

            double scrollChance = plugin.getConfig().getDouble("world-loot.supply-drop.conqueror-scroll-chance", 0.35);
            if (rng.nextDouble() < scrollChance) {
                inv.setItem(15, itemFactory.createConquerorScrollItem());
            }

            inv.setItem(4, new ItemStack(Material.GOLDEN_APPLE, rng.nextInt(2, 5)));
            inv.setItem(22, new ItemStack(Material.DIAMOND, rng.nextInt(4, 11)));
        }

        final Location dropLoc = chosen.clone().add(0.5, 0.5, 0.5);
        Bukkit.broadcast(Component.text("========================================", NamedTextColor.GOLD));
        Bukkit.broadcast(plugin.prefix().append(
                Component.text("RƯƠNG SỰ KIỆN (SUPPLY DROP) VỪA RƠI XUỐNG!", NamedTextColor.GOLD)
        ));
        Bukkit.broadcast(Component.text(
                String.format("  Tọa độ: X=%d, Y=%d, Z=%d (Thế giới: %s)",
                        chosen.getBlockX(), chosen.getBlockY(), chosen.getBlockZ(), world.getName()),
                NamedTextColor.AQUA
        ));
        Bukkit.broadcast(Component.text("  Bên trong chứa Trái Ác Quỷ hiếm & kho báu! Mau tới tranh giành!", NamedTextColor.YELLOW));
        Bukkit.broadcast(Component.text("========================================", NamedTextColor.GOLD));

        for (Player p : Bukkit.getOnlinePlayers()) {
            p.playSound(p.getLocation(), Sound.ENTITY_ENDER_DRAGON_GROWL, 0.5f, 1.25f);
        }

        // Cột hiệu ứng hạt ánh sáng định vị trong 60 giây
        new BukkitRunnable() {
            int ticks = 0;

            @Override
            public void run() {
                if (ticks >= 120 || chestBlock.getType() != Material.CHEST) {
                    cancel();
                    return;
                }
                for (double y = 0.5; y <= 14.0; y += 1.5) {
                    world.spawnParticle(Particle.TOTEM_OF_UNDYING, dropLoc.clone().add(0, y, 0), 3, 0.2, 0.2, 0.2, 0.02);
                }
                ticks++;
            }
        }.runTaskTimer(plugin, 0L, 10L);

        return chosen;
    }
}
