import { ProjectFile } from './javaCoreFiles';

export function generateWorldFiles(): ProjectFile[] {
  return [
    {
      path: 'src/main/java/com/onepiece/fruits/manager/WeaponManager.java',
      language: 'java',
      category: 'java',
      description: 'Hệ thống Vũ Khí One Piece: Súng Lục Hỏa Mai, Súng Trường Hải Quân, Đạn Chì cực hiếm, đạn bay hiển thị rõ cho PC & PE, hỗ trợ phủ Haki Vũ Trang xuyên Logia & AI bắn súng cho Cướp Biển/Hải Quân.',
      content: `package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.model.PlayerProfile;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.Color;
import org.bukkit.GameMode;
import org.bukkit.Location;
import org.bukkit.NamespacedKey;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.World;
import org.bukkit.entity.Entity;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Mob;
import org.bukkit.entity.Player;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.PlayerInventory;
import org.bukkit.persistence.PersistentDataContainer;
import org.bukkit.persistence.PersistentDataType;
import org.bukkit.scheduler.BukkitRunnable;
import org.bukkit.scheduler.BukkitTask;
import org.bukkit.util.Vector;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

public final class WeaponManager {

    private static final ThreadLocal<Boolean> PROCESSING_BULLET_DAMAGE =
            ThreadLocal.withInitial(() -> Boolean.FALSE);

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final HakiManager hakiManager;
    private final ItemFactory itemFactory;
    private final NamespacedKey keyNpcRole;
    private final NamespacedKey keyNpcNextShot;
    private BukkitTask npcGunnerTask;

    public WeaponManager(OnePiecePlugin plugin, FruitManager fruitManager,
                         HakiManager hakiManager, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.hakiManager = hakiManager;
        this.itemFactory = itemFactory;
        this.keyNpcRole = new NamespacedKey(plugin, "op_npc_role");
        this.keyNpcNextShot = new NamespacedKey(plugin, "op_npc_next_shot");
    }

    public static boolean isProcessingBulletDamage() {
        return Boolean.TRUE.equals(PROCESSING_BULLET_DAMAGE.get());
    }

    public void startNpcGunnerAi() {
        stopNpcGunnerAi();
        this.npcGunnerTask = Bukkit.getScheduler().runTaskTimer(plugin, this::tickNpcGunners, 40L, 15L);
    }

    public void stopNpcGunnerAi() {
        if (npcGunnerTask != null) {
            npcGunnerTask.cancel();
            npcGunnerTask = null;
        }
    }

    /**
     * Xử lý người chơi bắn Súng Lục Hỏa Mai hoặc Súng Trường Hải Quân (PC: Chuột phải | PE: Chạm giữ).
     */
    public boolean handlePlayerFire(Player player, ItemStack gunItem, String weaponType) {
        if (player == null || weaponType == null) return false;
        boolean isMusket = "MARINE_MUSKET".equalsIgnoreCase(weaponType);
        boolean isPistol = "FLINTLOCK_PISTOL".equalsIgnoreCase(weaponType);
        if (!isMusket && !isPistol) {
            return false;
        }

        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendActionBar(Component.text("Đang tải dữ liệu nhân vật...", NamedTextColor.YELLOW));
            return false;
        }

        String cdKey = isMusket ? "weapon_musket" : "weapon_pistol";
        double remaining = profile.getRemainingCooldownSeconds(cdKey);
        if (remaining > 0.05) {
            player.sendActionBar(Component.text(
                    String.format("Đang nạp đạn %s: %.1fs", isMusket ? "Súng Trường" : "Súng Hỏa Mai", remaining),
                    NamedTextColor.YELLOW
            ));
            return false;
        }

        // Kiểm tra & tiêu thụ 1 viên Đạn Chì (miễn phí ở chế độ Creative)
        if (player.getGameMode() != GameMode.CREATIVE && !consumeOneLeadBullet(player)) {
            player.playSound(player.getLocation(), Sound.BLOCK_DISPENSER_FAIL, 0.9f, 1.4f);
            player.sendActionBar(Component.text("Hết Đạn Chì! Hãy tìm Đạn Chì từ Hải Quân, Cướp Biển hoặc rương tàu.", NamedTextColor.RED));
            return false;
        }

        double cooldown = isMusket
                ? plugin.getConfig().getDouble("weapons.musket.cooldown-seconds", 2.2)
                : plugin.getConfig().getDouble("weapons.pistol.cooldown-seconds", 1.4);
        double baseDamage = isMusket
                ? plugin.getConfig().getDouble("weapons.musket.damage", 11.5)
                : plugin.getConfig().getDouble("weapons.pistol.damage", 8.0);
        double maxRange = isMusket
                ? plugin.getConfig().getDouble("weapons.musket.range", 44.0)
                : plugin.getConfig().getDouble("weapons.pistol.range", 30.0);

        boolean hakiImbued = profile.isArmamentActive() && !profile.isSubmergedInDeepWater();
        double finalDamage = baseDamage;
        if (hakiImbued) {
            double hakiMult = plugin.getConfig().getDouble("haki.armament.damage-multiplier", 1.35);
            finalDamage = baseDamage * hakiMult + (profile.getArmamentLevel() * 0.4);
        }

        profile.setCooldownSeconds(cdKey, cooldown);

        Location eye = player.getEyeLocation();
        Vector dir = eye.getDirection().normalize();
        Location muzzle = eye.clone().add(dir.clone().multiply(0.85));

        fireBulletProjectile(player, muzzle, dir, finalDamage, maxRange, isMusket ? 3.2 : 2.7, hakiImbued, isMusket, null);

        if (hakiImbued) {
            player.sendActionBar(Component.text("★ Đạn Phủ Haki Vũ Trang (Xuyên Logia)!", NamedTextColor.DARK_RED));
        }
        return true;
    }

    private boolean consumeOneLeadBullet(Player player) {
        PlayerInventory inv = player.getInventory();
        for (int slot = 0; slot < 36; slot++) {
            ItemStack stack = inv.getItem(slot);
            if (itemFactory.isLeadBullet(stack)) {
                if (stack.getAmount() > 1) {
                    stack.setAmount(stack.getAmount() - 1);
                } else {
                    inv.setItem(slot, null);
                }
                return true;
            }
        }
        ItemStack offhand = inv.getItemInOffHand();
        if (itemFactory.isLeadBullet(offhand)) {
            if (offhand.getAmount() > 1) {
                offhand.setAmount(offhand.getAmount() - 1);
            } else {
                inv.setItemInOffHand(null);
            }
            return true;
        }
        return false;
    }

    /**
     * AI bắn súng tầm xa cho Xạ Thủ Cướp Biển, Thuyền Trưởng & Lính/Sĩ Quan/Đại Tá Hải Quân.
     */
    private void tickNpcGunners() {
        if (!plugin.getConfig().getBoolean("weapons.npc-guns-enabled", true)) {
            return;
        }
        long now = System.currentTimeMillis();
        Set<UUID> processed = new HashSet<>();

        for (Player player : Bukkit.getOnlinePlayers()) {
            if (player.isDead() || player.getGameMode() == GameMode.CREATIVE || player.getGameMode() == GameMode.SPECTATOR) {
                continue;
            }
            World world = player.getWorld();
            for (Entity entity : world.getNearbyEntities(player.getLocation(), 36.0, 18.0, 36.0)) {
                if (!(entity instanceof LivingEntity npc) || npc instanceof Player || npc.isDead()) {
                    continue;
                }
                if (!processed.add(npc.getUniqueId())) {
                    continue;
                }
                PersistentDataContainer pdc = npc.getPersistentDataContainer();
                String role = pdc.get(keyNpcRole, PersistentDataType.STRING);
                if (role == null) continue;

                boolean isGunner = "pirate_gunner".equals(role)
                        || "pirate_captain".equals(role)
                        || "marine_rifleman".equals(role)
                        || "marine_officer".equals(role)
                        || "marine_captain".equals(role);
                if (!isGunner) continue;

                long nextShot = pdc.getOrDefault(keyNpcNextShot, PersistentDataType.LONG, 0L);
                if (now < nextShot) continue;

                Player target = findNearestTargetPlayer(npc, 32.0);
                if (target == null) continue;

                double distSq = npc.getLocation().distanceSquared(target.getLocation());
                boolean isMusket = role.startsWith("marine_");
                double maxRange = isMusket ? 32.0 : 24.0;
                if (distSq > maxRange * maxRange || distSq < 9.0) {
                    continue;
                }
                if (!npc.hasLineOfSight(target)) {
                    continue;
                }

                if (npc instanceof Mob mob && mob.getTarget() == null) {
                    mob.setTarget(target);
                }

                // Tốc độ bắn & sát thương phân cấp theo vai trò
                long cdMs;
                double dmg;
                double spread;
                switch (role) {
                    case "pirate_captain" -> {
                        cdMs = 2400L;
                        dmg = 7.5;
                        spread = 0.045;
                    }
                    case "marine_captain" -> {
                        cdMs = 2200L;
                        dmg = 8.5;
                        spread = 0.035;
                    }
                    case "marine_officer" -> {
                        cdMs = 2600L;
                        dmg = 6.5;
                        spread = 0.05;
                    }
                    case "marine_rifleman" -> {
                        cdMs = 3100L;
                        dmg = 5.0;
                        spread = 0.075;
                    }
                    default -> { // pirate_gunner
                        cdMs = 3000L;
                        dmg = 4.5;
                        spread = 0.085;
                    }
                }
                pdc.set(keyNpcNextShot, PersistentDataType.LONG, now + cdMs + ThreadLocalRandom.current().nextLong(0L, 650L));

                Location npcEye = npc.getEyeLocation();
                Location targetMid = target.getLocation().add(0, 1.1, 0);
                Vector dir = targetMid.toVector().subtract(npcEye.toVector()).normalize();
                ThreadLocalRandom rng = ThreadLocalRandom.current();
                dir.add(new Vector(
                        rng.nextDouble(-spread, spread),
                        rng.nextDouble(-spread * 0.6, spread * 0.6),
                        rng.nextDouble(-spread, spread)
                )).normalize();

                // Xoay hướng nhìn NPC về phía mục tiêu trước khi bắn
                Location look = npc.getLocation();
                look.setDirection(dir);
                npc.setRotation(look.getYaw(), look.getPitch());

                String faction = role.startsWith("marine_") ? "marine" : "pirate";
                fireBulletProjectile(npc, npcEye.clone().add(dir.clone().multiply(0.75)), dir, dmg, maxRange + 4.0, isMusket ? 2.1 : 1.85, false, isMusket, faction);
            }
        }
    }

    private Player findNearestTargetPlayer(LivingEntity npc, double maxDist) {
        Player best = null;
        double bestSq = maxDist * maxDist;
        Location loc = npc.getLocation();
        for (Player p : npc.getWorld().getPlayers()) {
            if (p.isDead() || p.getGameMode() == GameMode.CREATIVE || p.getGameMode() == GameMode.SPECTATOR) {
                continue;
            }
            double dSq = p.getLocation().distanceSquared(loc);
            if (dSq < bestSq) {
                bestSq = dSq;
                best = p;
            }
        }
        return best;
    }

    /**
     * Bắn viên đạn di chuyển từng tick với vệt khói & tia lửa cưỡng bức hiển thị xa (PC & PE đều thấy rõ đạn bay).
     */
    public void fireBulletProjectile(LivingEntity shooter, Location origin, Vector direction,
                                     double damage, double maxRange, double speedPerTick,
                                     boolean hakiImbued, boolean isMusket, String shooterFaction) {
        World world = origin.getWorld();
        if (world == null) return;

        // Hiệu ứng nòng súng & tiếng nổ
        world.playSound(origin, Sound.ENTITY_FIREWORK_ROCKET_BLAST, isMusket ? 1.15f : 0.95f, isMusket ? 0.65f : 0.95f);
        world.playSound(origin, Sound.ENTITY_GENERIC_EXPLODE, 0.35f, isMusket ? 1.45f : 1.75f);
        world.spawnParticle(Particle.SMOKE, origin, 8, 0.14, 0.14, 0.14, 0.04, null, true);
        world.spawnParticle(Particle.FLAME, origin, 5, 0.08, 0.08, 0.08, 0.03, null, true);

        final Vector stepVec = direction.clone().normalize();
        final Particle.DustOptions hakiDust = new Particle.DustOptions(Color.fromRGB(165, 16, 36), 1.15f);
        final Particle.DustOptions leadDust = new Particle.DustOptions(Color.fromRGB(235, 224, 192), 0.9f);

        new BukkitRunnable() {
            final Location current = origin.clone();
            double traveled = 0.0;

            @Override
            public void run() {
                if (!world.isChunkLoaded(current.getBlockX() >> 4, current.getBlockZ() >> 4)) {
                    cancel();
                    return;
                }
                int subSteps = Math.max(3, (int) Math.ceil(speedPerTick / 0.55));
                double stepLen = speedPerTick / subSteps;

                for (int s = 0; s < subSteps; s++) {
                    current.add(stepVec.getX() * stepLen, stepVec.getY() * stepLen, stepVec.getZ() * stepLen);
                    traveled += stepLen;

                    // Va chạm khối rắn
                    if (current.getBlock().getType().isSolid()) {
                        world.spawnParticle(Particle.SMOKE, current, 6, 0.12, 0.12, 0.12, 0.03, null, true);
                        world.spawnParticle(Particle.CRIT, current, 5, 0.12, 0.12, 0.12, 0.06, null, true);
                        world.playSound(current, Sound.BLOCK_STONE_HIT, 0.7f, 1.5f);
                        cancel();
                        return;
                    }

                    // Vẽ vệt đạn bay (force = true cho cả PC & PE nhìn thấy từ xa)
                    if (s % 2 == 0) {
                        world.spawnParticle(Particle.DUST, current, 1, 0.02, 0.02, 0.02, 0.0, hakiImbued ? hakiDust : leadDust, true);
                        world.spawnParticle(Particle.SMOKE, current, 1, 0.03, 0.03, 0.03, 0.0, null, true);
                    }

                    // Kiểm tra trúng mục tiêu
                    for (Entity e : world.getNearbyEntities(current, 0.65, 0.65, 0.65)) {
                        if (!(e instanceof LivingEntity target) || target.equals(shooter) || target.isDead()) {
                            continue;
                        }
                        if (shooterFaction != null && isSameNpcFaction(target, shooterFaction)) {
                            continue;
                        }
                        handleBulletImpact(shooter, target, current, damage, hakiImbued);
                        cancel();
                        return;
                    }

                    if (traveled >= maxRange) {
                        cancel();
                        return;
                    }
                }
            }
        }.runTaskTimer(plugin, 0L, 1L);
    }

    private boolean isSameNpcFaction(LivingEntity target, String shooterFaction) {
        String role = target.getPersistentDataContainer().get(keyNpcRole, PersistentDataType.STRING);
        if (role == null) return false;
        if ("marine".equals(shooterFaction)) {
            return role.startsWith("marine_");
        }
        return role.startsWith("pirate_");
    }

    private void handleBulletImpact(LivingEntity shooter, LivingEntity target, Location hitLoc,
                                    double damage, boolean hakiImbued) {
        World world = hitLoc.getWorld();
        if (target instanceof Player defender) {
            PlayerProfile defProfile = fruitManager.getCachedProfile(defender.getUniqueId());
            if (defProfile != null) {
                // 1. Haki Quan Sát né đạn
                if (hakiManager.tryObservationDodge(defender, defProfile)) {
                    return;
                }
                // 2. Hệ Logia miễn nhiễm đạn thường nếu không phủ Haki Vũ Trang
                DevilFruit defFruit = fruitManager.getFruit(defProfile.getFruitId());
                if (defFruit != null && defFruit.isLogiaIntangible()
                        && !defProfile.isSubmergedInDeepWater()
                        && !defProfile.isFruitNullified()
                        && !hakiImbued) {
                    if (world != null) {
                        Particle lp = defFruit.getLogiaParticle();
                        world.spawnParticle(lp == Particle.DUST ? Particle.CLOUD : lp, hitLoc, 14, 0.35, 0.45, 0.35, 0.04, null, true);
                        world.playSound(hitLoc, Sound.ENTITY_BLAZE_SHOOT, 0.55f, 1.55f);
                    }
                    if (shooter instanceof Player sp) {
                        sp.sendActionBar(Component.text("Đạn xuyên qua cơ thể Logia! Hãy bật Haki Vũ Trang để bắn Đạn Haki.", NamedTextColor.RED));
                    }
                    return;
                }
                // 3. Giảm sát thương nếu mục tiêu bật Haki Vũ Trang
                if (defProfile.isArmamentActive()) {
                    double red = plugin.getConfig().getDouble("haki.armament.damage-reduction", 0.25);
                    damage *= (1.0 - red);
                }
            }
        }

        if (world != null) {
            world.spawnParticle(Particle.CRIT, hitLoc, 10, 0.2, 0.2, 0.2, 0.08, null, true);
            if (hakiImbued) {
                world.spawnParticle(Particle.DUST, hitLoc, 12, 0.25, 0.25, 0.25, 0.0,
                        new Particle.DustOptions(Color.fromRGB(165, 16, 36), 1.4f), true);
            }
            world.playSound(hitLoc, Sound.ENTITY_ARROW_HIT_PLAYER, 0.85f, hakiImbued ? 0.75f : 1.15f);
        }

        PROCESSING_BULLET_DAMAGE.set(Boolean.TRUE);
        try {
            target.damage(damage, shooter);
        } finally {
            PROCESSING_BULLET_DAMAGE.set(Boolean.FALSE);
        }
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/manager/StructureManager.java',
      language: 'java',
      category: 'java',
      description: 'Hệ thống công trình tự sinh theo lưới không lag & lệnh Admin: Nhà Cướp Biển, Làng Bỏ Hoang, Tháp Canh Hải Quân (đất liền) và Chiến Thuyền Hải Tặc, Chiến Hạm Hải Quân (ngoài khơi) kèm NPC cầm Dao/Súng & rương kho báu.',
      content: `package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextDecoration;
import org.bukkit.Bukkit;
import org.bukkit.Chunk;
import org.bukkit.Color;
import org.bukkit.HeightMap;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.NamespacedKey;
import org.bukkit.World;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.block.Block;
import org.bukkit.block.Chest;
import org.bukkit.entity.EntityType;
import org.bukkit.entity.Zombie;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.world.ChunkLoadEvent;
import org.bukkit.inventory.EntityEquipment;
import org.bukkit.inventory.Inventory;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.meta.LeatherArmorMeta;
import org.bukkit.persistence.PersistentDataContainer;
import org.bukkit.persistence.PersistentDataType;
import org.bukkit.scheduler.BukkitRunnable;
import org.bukkit.scheduler.BukkitTask;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

public final class StructureManager implements Listener {

    public enum StructureType {
        PIRATE_HOUSE("pirate_house", "Nhà Gỗ Cướp Biển", false, 1),
        ABANDONED_VILLAGE("abandoned_village", "Làng Bỏ Hoang", false, 2),
        MARINE_OUTPOST("marine_outpost", "Tháp Canh Hải Quân", false, 2),
        PIRATE_SHIP("pirate_ship", "Chiến Thuyền Hải Tặc", true, 3),
        MARINE_SHIP("marine_ship", "Chiến Hạm Hải Quân", true, 3);

        private final String id;
        private final String displayName;
        private final boolean ocean;
        private final int tier;

        StructureType(String id, String displayName, boolean ocean, int tier) {
            this.id = id;
            this.displayName = displayName;
            this.ocean = ocean;
            this.tier = tier;
        }

        public String getId() {
            return id;
        }

        public String getDisplayName() {
            return displayName;
        }

        public boolean isOcean() {
            return ocean;
        }

        public int getTier() {
            return tier;
        }

        public static StructureType fromId(String raw) {
            if (raw == null) return null;
            for (StructureType t : values()) {
                if (t.id.equalsIgnoreCase(raw)) return t;
            }
            return null;
        }
    }

    private record BlockOp(World world, int x, int y, int z, Material material) {}

    private record BuildJob(List<BlockOp> blocks, List<Runnable> postActions) {}

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final ItemFactory itemFactory;
    private final NamespacedKey keyNpcRole;
    private final Set<String> generatedRegions = ConcurrentHashMap.newKeySet();
    private final Map<StructureType, Integer> spawnCounts = new EnumMap<>(StructureType.class);
    private final Queue<BuildJob> pendingJobs = new ArrayDeque<>();
    private BuildJob activeJob;
    private int activeBlockIndex = 0;
    private BukkitTask buildQueueTask;

    public StructureManager(OnePiecePlugin plugin, FruitManager fruitManager, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.itemFactory = itemFactory;
        this.keyNpcRole = new NamespacedKey(plugin, "op_npc_role");
        for (StructureType t : StructureType.values()) {
            spawnCounts.put(t, 0);
        }
    }

    public void startBuildQueue() {
        stopBuildQueue();
        // Đặt tối đa 180 block/tick để dựng tàu & làng mượt mà tuyệt đối không tụt TPS
        this.buildQueueTask = new BukkitRunnable() {
            @Override
            public void run() {
                int budget = 180;
                while (budget > 0) {
                    if (activeJob == null) {
                        activeJob = pendingJobs.poll();
                        activeBlockIndex = 0;
                        if (activeJob == null) {
                            return;
                        }
                    }
                    List<BlockOp> ops = activeJob.blocks();
                    while (activeBlockIndex < ops.size() && budget > 0) {
                        BlockOp op = ops.get(activeBlockIndex++);
                        if (op.world() != null && op.y() >= op.world().getMinHeight() + 1 && op.y() < op.world().getMaxHeight() - 1) {
                            op.world().getBlockAt(op.x(), op.y(), op.z()).setType(op.material(), false);
                        }
                        budget--;
                    }
                    if (activeBlockIndex >= ops.size()) {
                        for (Runnable post : activeJob.postActions()) {
                            try {
                                post.run();
                            } catch (Exception ignored) {
                            }
                        }
                        activeJob = null;
                        activeBlockIndex = 0;
                    }
                }
            }
        }.runTaskTimer(plugin, 20L, 1L);
    }

    public void stopBuildQueue() {
        if (buildQueueTask != null) {
            buildQueueTask.cancel();
            buildQueueTask = null;
        }
        pendingJobs.clear();
        activeJob = null;
    }

    public boolean isAutoGenerationEnabled() {
        return plugin.getConfig().getBoolean("structures.enabled", true);
    }

    public boolean toggleAutoGeneration() {
        boolean next = !isAutoGenerationEnabled();
        plugin.getConfig().set("structures.enabled", next);
        plugin.saveConfig();
        return next;
    }

    public Map<StructureType, Integer> getSpawnCounts() {
        return spawnCounts;
    }

    /**
     * Tự động sinh công trình cân bằng khi người chơi khám phá chunk mới trên Overworld.
     */
    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void onChunkLoad(ChunkLoadEvent event) {
        if (!event.isNewChunk() || !isAutoGenerationEnabled()) {
            return;
        }
        Chunk chunk = event.getChunk();
        World world = chunk.getWorld();
        if (world.getEnvironment() != World.Environment.NORMAL) {
            return;
        }

        int cx = chunk.getX();
        int cz = chunk.getZ();
        int blockX = (cx << 4) + 8;
        int blockZ = (cz << 4) + 8;

        Location spawn = world.getSpawnLocation();
        int minSpawnDist = plugin.getConfig().getInt("structures.min-spawn-distance", 160);
        double dxSpawn = blockX - spawn.getX();
        double dzSpawn = blockZ - spawn.getZ();
        if ((dxSpawn * dxSpawn) + (dzSpawn * dzSpawn) < (double) minSpawnDist * minSpawnDist) {
            return;
        }

        long seed = world.getSeed();
        int landGrid = Math.max(8, plugin.getConfig().getInt("structures.land-region-chunks", 14));
        int oceanGrid = Math.max(8, plugin.getConfig().getInt("structures.ocean-region-chunks", 12));

        // 1. Kiểm tra lưới Đại Dương (Chiến Thuyền Hải Tặc / Chiến Hạm Hải Quân)
        if (matchesRegionCandidate(seed ^ 0x51A7BEEFL, cx, cz, oceanGrid)) {
            String regionKey = world.getName() + ":ocean:" + Math.floorDiv(cx, oceanGrid) + ":" + Math.floorDiv(cz, oceanGrid);
            if (!generatedRegions.contains(regionKey)) {
                double oceanChance = plugin.getConfig().getDouble("structures.ocean-spawn-chance", 0.58);
                if (ThreadLocalRandom.current().nextDouble() < oceanChance && isOpenOceanArea(world, blockX, blockZ)) {
                    generatedRegions.add(regionKey);
                    StructureType shipType = ThreadLocalRandom.current().nextDouble() < 0.55
                            ? StructureType.PIRATE_SHIP
                            : StructureType.MARINE_SHIP;
                    int seaY = world.getSeaLevel();
                    spawnStructure(shipType, new Location(world, blockX, seaY, blockZ));
                    return;
                }
            }
        }

        // 2. Kiểm tra lưới Đất Liền (Nhà Gỗ Cướp Biển / Làng Bỏ Hoang / Tháp Canh Hải Quân)
        if (matchesRegionCandidate(seed ^ 0x1A4D9C33L, cx, cz, landGrid)) {
            String regionKey = world.getName() + ":land:" + Math.floorDiv(cx, landGrid) + ":" + Math.floorDiv(cz, landGrid);
            if (!generatedRegions.contains(regionKey)) {
                double landChance = plugin.getConfig().getDouble("structures.land-spawn-chance", 0.55);
                if (ThreadLocalRandom.current().nextDouble() < landChance && isSuitableLandArea(world, blockX, blockZ)) {
                    generatedRegions.add(regionKey);
                    double roll = ThreadLocalRandom.current().nextDouble();
                    StructureType landType;
                    if (roll < 0.46) {
                        landType = StructureType.PIRATE_HOUSE;
                    } else if (roll < 0.74) {
                        landType = StructureType.ABANDONED_VILLAGE;
                    } else {
                        landType = StructureType.MARINE_OUTPOST;
                    }
                    int surfaceY = world.getHighestBlockYAt(blockX, blockZ, HeightMap.MOTION_BLOCKING_NO_LEAVES);
                    spawnStructure(landType, new Location(world, blockX, surfaceY, blockZ));
                }
            }
        }
    }

    private boolean matchesRegionCandidate(long salt, int cx, int cz, int grid) {
        int rx = Math.floorDiv(cx, grid);
        int rz = Math.floorDiv(cz, grid);
        long h = salt;
        h ^= rx * 341873128712L;
        h ^= rz * 132897987541L;
        h = (h ^ (h >>> 30)) * 0xbf58476d1ce4e5b9L;
        h = (h ^ (h >>> 27)) * 0x94d049bb133111ebL;
        h = h ^ (h >>> 31);
        int margin = grid >= 10 ? 2 : 1;
        int span = Math.max(1, grid - (margin * 2));
        int offX = margin + (int) Math.floorMod(h, span);
        int offZ = margin + (int) Math.floorMod(h >>> 16, span);
        return cx == (rx * grid + offX) && cz == (rz * grid + offZ);
    }

    private boolean isOpenOceanArea(World world, int cx, int cz) {
        int sea = world.getSeaLevel();
        String biomeKey = world.getBiome(cx, sea, cz).getKey().getKey().toUpperCase(Locale.ROOT);
        if (!biomeKey.contains("OCEAN")) {
            return false;
        }
        int[] offsets = {-8, 0, 8};
        for (int ox : offsets) {
            for (int oz : offsets) {
                Block surf = world.getBlockAt(cx + ox, sea - 1, cz + oz);
                Block deep = world.getBlockAt(cx + ox, sea - 4, cz + oz);
                Block above = world.getBlockAt(cx + ox, sea + 2, cz + oz);
                if (surf.getType() != Material.WATER || deep.getType() != Material.WATER || !above.getType().isAir()) {
                    return false;
                }
            }
        }
        return true;
    }

    private boolean isSuitableLandArea(World world, int cx, int cz) {
        int y = world.getHighestBlockYAt(cx, cz, HeightMap.MOTION_BLOCKING_NO_LEAVES);
        if (y < world.getSeaLevel() || y > 130) {
            return false;
        }
        String biomeKey = world.getBiome(cx, y, cz).getKey().getKey().toUpperCase(Locale.ROOT);
        if (biomeKey.contains("OCEAN") || biomeKey.contains("RIVER")) {
            return false;
        }
        Material mat = world.getBlockAt(cx, y, cz).getType();
        if (!mat.isSolid() || mat == Material.WATER || mat == Material.LAVA || mat == Material.ICE || mat == Material.PACKED_ICE) {
            return false;
        }
        int minH = y;
        int maxH = y;
        int[][] corners = {{-5, -5}, {5, -5}, {-5, 5}, {5, 5}};
        for (int[] c : corners) {
            int hy = world.getHighestBlockYAt(cx + c[0], cz + c[1], HeightMap.MOTION_BLOCKING_NO_LEAVES);
            Material cm = world.getBlockAt(cx + c[0], hy, cz + c[1]).getType();
            if (!cm.isSolid() || cm == Material.WATER || cm == Material.LAVA) {
                return false;
            }
            if (hy < minH) minH = hy;
            if (hy > maxH) maxH = hy;
        }
        return (maxH - minH) <= 5;
    }

    /**
     * Dựng công trình (tự động hoặc qua lệnh Admin). Trả về tọa độ trung tâm công trình.
     */
    public Location spawnStructure(StructureType type, Location origin) {
        if (type == null || origin == null || origin.getWorld() == null) {
            return null;
        }
        World world = origin.getWorld();
        int bx = origin.getBlockX();
        int bz = origin.getBlockZ();
        int by;
        if (type.isOcean()) {
            // Nếu đang ở trên vùng nước thì canh chuẩn mặt biển; nếu Admin đứng trên đất/không trung thì đặt ngay chân
            Block checkWater = world.getBlockAt(bx, world.getSeaLevel() - 1, bz);
            by = (checkWater.getType() == Material.WATER) ? world.getSeaLevel() : Math.max(world.getSeaLevel(), origin.getBlockY());
        } else {
            by = origin.getBlockY();
            if (world.getBlockAt(bx, by, bz).getType().isAir()) {
                by = world.getHighestBlockYAt(bx, bz, HeightMap.MOTION_BLOCKING_NO_LEAVES);
            }
        }

        List<BlockOp> ops = new ArrayList<>();
        List<Runnable> post = new ArrayList<>();

        switch (type) {
            case PIRATE_HOUSE -> buildPirateHouse(world, bx, by, bz, ops, post);
            case ABANDONED_VILLAGE -> buildAbandonedVillage(world, bx, by, bz, ops, post);
            case MARINE_OUTPOST -> buildMarineOutpost(world, bx, by, bz, ops, post);
            case PIRATE_SHIP -> buildPirateShip(world, bx, by, bz, ops, post);
            case MARINE_SHIP -> buildMarineShip(world, bx, by, bz, ops, post);
        }

        pendingJobs.add(new BuildJob(ops, post));
        spawnCounts.put(type, spawnCounts.getOrDefault(type, 0) + 1);
        return new Location(world, bx, by, bz);
    }

    // =========================================================================
    // 1. NHÀ GỖ CƯỚP BIỂN (Đất liền - Cấp 1)
    // =========================================================================
    private void buildPirateHouse(World w, int cx, int baseY, int cz, List<BlockOp> ops, List<Runnable> post) {
        addFoundation(w, cx - 4, cx + 4, cz - 4, cz + 4, baseY, Material.COBBLESTONE, ops);

        // Sàn & dọn không gian bên trong
        for (int x = -4; x <= 4; x++) {
            for (int z = -4; z <= 4; z++) {
                ops.add(new BlockOp(w, cx + x, baseY, cz + z, Material.SPRUCE_PLANKS));
                for (int y = 1; y <= 6; y++) {
                    ops.add(new BlockOp(w, cx + x, baseY + y, cz + z, Material.AIR));
                }
            }
        }

        // Tường gỗ & cột góc
        for (int y = 1; y <= 4; y++) {
            for (int x = -4; x <= 4; x++) {
                for (int z = -4; z <= 4; z++) {
                    boolean border = Math.abs(x) == 4 || Math.abs(z) == 4;
                    if (!border) continue;
                    boolean corner = Math.abs(x) == 4 && Math.abs(z) == 4;
                    if (z == 4 && x == 0 && (y == 1 || y == 2)) continue; // Cửa chính
                    if (y == 2 && ((Math.abs(x) == 4 && z == 0) || (z == -4 && Math.abs(x) == 2))) {
                        ops.add(new BlockOp(w, cx + x, baseY + y, cz + z, Material.GLASS_PANE));
                    } else {
                        ops.add(new BlockOp(w, cx + x, baseY + y, cz + z, corner ? Material.SPRUCE_LOG : Material.OAK_PLANKS));
                    }
                }
            }
        }

        // Mái dốc gỗ tối
        for (int step = 0; step <= 3; step++) {
            for (int x = -4 + step; x <= 4 - step; x++) {
                for (int z = -5; z <= 5; z++) {
                    if (step == 3 || x == -4 + step || x == 4 - step) {
                        ops.add(new BlockOp(w, cx + x, baseY + 5 + step, cz + z, Material.DARK_OAK_PLANKS));
                    }
                }
            }
        }

        // Nội thất: thùng hàng, bàn chế tạo, đèn lồng & rương kho báu
        ops.add(new BlockOp(w, cx - 3, baseY + 1, cz - 3, Material.BARREL));
        ops.add(new BlockOp(w, cx - 2, baseY + 1, cz - 3, Material.CRAFTING_TABLE));
        ops.add(new BlockOp(w, cx + 3, baseY + 1, cz - 3, Material.BARREL));
        ops.add(new BlockOp(w, cx, baseY + 4, cz, Material.LANTERN));
        ops.add(new BlockOp(w, cx + 1, baseY + 3, cz + 5, Material.LANTERN));

        Location chestLoc = new Location(w, cx, baseY + 1, cz - 3);
        ops.add(new BlockOp(w, cx, baseY + 1, cz - 3, Material.CHEST));
        post.add(() -> populateStructureChest(chestLoc, StructureType.PIRATE_HOUSE, false));

        // Cướp biển gác nhà: chủ yếu cầm Dao, 35% có 1 tên cầm Súng Hỏa Mai
        post.add(() -> {
            spawnCustomNpc(new Location(w, cx - 1.5, baseY + 1, cz + 1.5), "pirate_dagger");
            if (ThreadLocalRandom.current().nextDouble() < 0.35) {
                spawnCustomNpc(new Location(w, cx + 1.5, baseY + 1, cz + 1.5), "pirate_gunner");
            } else {
                spawnCustomNpc(new Location(w, cx + 1.5, baseY + 1, cz + 1.5), "pirate_dagger");
            }
            if (ThreadLocalRandom.current().nextBoolean()) {
                spawnCustomNpc(new Location(w, cx, baseY + 1, cz + 6.5), "pirate_dagger");
            }
        });
    }

    // =========================================================================
    // 2. LÀNG BỎ HOANG (Đất liền - Cấp 2: 3 nhà đổ nát + giếng cạn)
    // =========================================================================
    private void buildAbandonedVillage(World w, int cx, int baseY, int cz, List<BlockOp> ops, List<Runnable> post) {
        // Giếng đá cạn rêu phong ở giữa làng
        addFoundation(w, cx - 2, cx + 2, cz - 2, cz + 2, baseY, Material.MOSSY_COBBLESTONE, ops);
        for (int x = -1; x <= 1; x++) {
            for (int z = -1; z <= 1; z++) {
                boolean rim = Math.abs(x) == 1 || Math.abs(z) == 1;
                ops.add(new BlockOp(w, cx + x, baseY, cz + z, rim ? Material.MOSSY_COBBLESTONE : Material.GRAVEL));
                ops.add(new BlockOp(w, cx + x, baseY + 1, cz + z, rim ? Material.COBBLESTONE_WALL : Material.AIR));
            }
        }
        ops.add(new BlockOp(w, cx - 1, baseY + 2, cz - 1, Material.OAK_FENCE));
        ops.add(new BlockOp(w, cx + 1, baseY + 2, cz + 1, Material.OAK_FENCE));
        ops.add(new BlockOp(w, cx - 1, baseY + 3, cz - 1, Material.OAK_SLAB));
        ops.add(new BlockOp(w, cx, baseY + 3, cz, Material.COBWEB));

        // 3 ngôi nhà bỏ hoang xung quanh giếng
        int[][] houseCenters = {{-9, -7}, {9, -6}, {0, 10}};
        for (int idx = 0; idx < houseCenters.length; idx++) {
            int hx = cx + houseCenters[idx][0];
            int hz = cz + houseCenters[idx][1];
            int hy = w.getHighestBlockYAt(hx, hz, HeightMap.MOTION_BLOCKING_NO_LEAVES);
            if (hy < w.getSeaLevel() - 1) hy = baseY;
            buildRuinedHouse(w, hx, hy, hz, idx == 2, ops, post);
        }

        // Đội hình Cướp Biển chiếm Làng Bỏ Hoang (Dao + Súng + Đội Trưởng)
        post.add(() -> {
            spawnCustomNpc(new Location(w, cx + 2.5, baseY + 1, cz + 2.5), "pirate_captain");
            spawnCustomNpc(new Location(w, cx - 3.5, baseY + 1, cz - 2.5), "pirate_gunner");
            spawnCustomNpc(new Location(w, cx + 4.5, baseY + 1, cz - 3.5), "pirate_dagger");
            spawnCustomNpc(new Location(w, cx - 2.5, baseY + 1, cz + 5.5), "pirate_dagger");
            if (ThreadLocalRandom.current().nextDouble() < 0.6) {
                spawnCustomNpc(new Location(w, cx + 3.0, baseY + 1, cz + 6.5), "pirate_gunner");
            }
        });
    }

    private void buildRuinedHouse(World w, int hx, int hy, int hz, boolean mainHouse, List<BlockOp> ops, List<Runnable> post) {
        ThreadLocalRandom rng = ThreadLocalRandom.current();
        addFoundation(w, hx - 3, hx + 3, hz - 3, hz + 3, hy, Material.MOSSY_COBBLESTONE, ops);

        for (int x = -3; x <= 3; x++) {
            for (int z = -3; z <= 3; z++) {
                ops.add(new BlockOp(w, hx + x, hy, hz + z, rng.nextDouble() < 0.45 ? Material.MOSSY_COBBLESTONE : Material.OAK_PLANKS));
                for (int y = 1; y <= 5; y++) {
                    ops.add(new BlockOp(w, hx + x, hy + y, hz + z, Material.AIR));
                }
            }
        }

        // Tường đổ nát có lỗ thủng & mạng nhện
        for (int y = 1; y <= 3; y++) {
            for (int x = -3; x <= 3; x++) {
                for (int z = -3; z <= 3; z++) {
                    boolean border = Math.abs(x) == 3 || Math.abs(z) == 3;
                    if (!border) continue;
                    if (z == 3 && x == 0 && y <= 2) continue; // Cửa đổ
                    if (y == 3 && rng.nextDouble() < 0.30) continue; // Tường sụp một phần
                    boolean corner = Math.abs(x) == 3 && Math.abs(z) == 3;
                    Material wallMat = corner
                            ? Material.OAK_LOG
                            : (rng.nextDouble() < 0.42 ? Material.MOSSY_COBBLESTONE : Material.CRACKED_STONE_BRICKS);
                    ops.add(new BlockOp(w, hx + x, hy + y, hz + z, wallMat));
                }
            }
        }

        // Mái mục nát & mạng nhện bên trong
        for (int x = -3; x <= 3; x++) {
            for (int z = -3; z <= 3; z++) {
                if (rng.nextDouble() < 0.62) {
                    ops.add(new BlockOp(w, hx + x, hy + 4, hz + z, Material.SPRUCE_PLANKS));
                }
            }
        }
        ops.add(new BlockOp(w, hx - 2, hy + 3, hz - 2, Material.COBWEB));
        ops.add(new BlockOp(w, hx + 2, hy + 3, hz + 2, Material.COBWEB));
        ops.add(new BlockOp(w, hx - 2, hy + 1, hz - 2, Material.BARREL));

        Location chestLoc = new Location(w, hx, hy + 1, hz - 2);
        ops.add(new BlockOp(w, hx, hy + 1, hz - 2, Material.CHEST));
        post.add(() -> populateStructureChest(chestLoc, StructureType.ABANDONED_VILLAGE, mainHouse));
        post.add(() -> spawnCustomNpc(new Location(w, hx + 1.0, hy + 1, hz + 1.0), "pirate_dagger"));
    }

    // =========================================================================
    // 3. THÁP CANH HẢI QUÂN (Đất liền - Cấp 2)
    // =========================================================================
    private void buildMarineOutpost(World w, int cx, int baseY, int cz, List<BlockOp> ops, List<Runnable> post) {
        addFoundation(w, cx - 4, cx + 4, cz - 4, cz + 4, baseY, Material.STONE_BRICKS, ops);

        // Nền & dọn không gian
        for (int x = -4; x <= 4; x++) {
            for (int z = -4; z <= 4; z++) {
                ops.add(new BlockOp(w, cx + x, baseY, cz + z, Material.SMOOTH_STONE));
                for (int y = 1; y <= 13; y++) {
                    ops.add(new BlockOp(w, cx + x, baseY + y, cz + z, Material.AIR));
                }
            }
        }

        // Thân tháp trắng - xanh Hải Quân (tầng 1: y=1..4, sàn tầng 2: y=5, tầng 2: y=6..9, sân thượng: y=10)
        for (int y = 1; y <= 10; y++) {
            for (int x = -3; x <= 3; x++) {
                for (int z = -3; z <= 3; z++) {
                    boolean border = Math.abs(x) == 3 || Math.abs(z) == 3;
                    if (y == 5 || y == 10) {
                        if (x == 0 && z == -2 && y == 5) continue; // Lỗ cầu thang
                        ops.add(new BlockOp(w, cx + x, baseY + y, cz + z, Material.QUARTZ_BLOCK));
                        continue;
                    }
                    if (!border) continue;
                    if (z == 3 && x == 0 && (y == 1 || y == 2)) continue; // Cổng vào
                    if ((y == 2 || y == 7) && (x == 0 || z == 0)) {
                        ops.add(new BlockOp(w, cx + x, baseY + y, cz + z, Material.LIGHT_BLUE_STAINED_GLASS));
                        continue;
                    }
                    boolean corner = Math.abs(x) == 3 && Math.abs(z) == 3;
                    ops.add(new BlockOp(w, cx + x, baseY + y, cz + z, corner ? Material.BLUE_CONCRETE : Material.WHITE_CONCRETE));
                }
            }
        }

        // Lan can răng cưa trên đỉnh & Cột cờ Hải Quân
        for (int x = -4; x <= 4; x++) {
            for (int z = -4; z <= 4; z++) {
                boolean rim = Math.abs(x) == 4 || Math.abs(z) == 4;
                if (!rim) continue;
                ops.add(new BlockOp(w, cx + x, baseY + 10, cz + z, Material.BLUE_CONCRETE));
                if ((x + z) % 2 == 0) {
                    ops.add(new BlockOp(w, cx + x, baseY + 11, cz + z, Material.WHITE_CONCRETE));
                }
            }
        }
        for (int y = 11; y <= 15; y++) {
            ops.add(new BlockOp(w, cx, baseY + y, cz, Material.IRON_BARS));
        }
        ops.add(new BlockOp(w, cx + 1, baseY + 15, cz, Material.BLUE_WOOL));
        ops.add(new BlockOp(w, cx + 2, baseY + 15, cz, Material.WHITE_WOOL));
        ops.add(new BlockOp(w, cx + 1, baseY + 14, cz, Material.WHITE_WOOL));
        ops.add(new BlockOp(w, cx + 2, baseY + 14, cz, Material.BLUE_WOOL));

        // Đèn biển & Thang leo
        ops.add(new BlockOp(w, cx, baseY + 4, cz, Material.SEA_LANTERN));
        ops.add(new BlockOp(w, cx, baseY + 9, cz, Material.SEA_LANTERN));
        for (int y = 1; y <= 9; y++) {
            ops.add(new BlockOp(w, cx, baseY + y, cz - 2, Material.LADDER));
        }

        // 2 Rương quân nhu (tầng 1 + tầng 2)
        Location chest1 = new Location(w, cx - 2, baseY + 1, cz - 2);
        Location chest2 = new Location(w, cx + 2, baseY + 6, cz - 2);
        ops.add(new BlockOp(w, cx - 2, baseY + 1, cz - 2, Material.CHEST));
        ops.add(new BlockOp(w, cx + 2, baseY + 6, cz - 2, Material.CHEST));
        post.add(() -> populateStructureChest(chest1, StructureType.MARINE_OUTPOST, false));
        post.add(() -> populateStructureChest(chest2, StructureType.MARINE_OUTPOST, true));

        // Lính Hải Quân cầm Súng Trường + Sĩ Quan
        post.add(() -> {
            spawnCustomNpc(new Location(w, cx - 1.5, baseY + 1, cz + 4.5), "marine_rifleman");
            spawnCustomNpc(new Location(w, cx + 1.5, baseY + 1, cz + 4.5), "marine_rifleman");
            spawnCustomNpc(new Location(w, cx, baseY + 6, cz + 1.0), "marine_officer");
            spawnCustomNpc(new Location(w, cx - 1.5, baseY + 11, cz + 1.5), "marine_rifleman");
        });
    }

    // =========================================================================
    // 4. CHIẾN THUYỀN HẢI TẶC (Ngoài khơi - Cấp 3: Buồm Đen)
    // =========================================================================
    private void buildPirateShip(World w, int cx, int seaY, int cz, List<BlockOp> ops, List<Runnable> post) {
        buildShipHullAndDeck(w, cx, seaY, cz,
                Material.DARK_OAK_PLANKS, Material.SPRUCE_PLANKS, Material.DARK_OAK_FENCE,
                Material.RED_CONCRETE, Material.BLACK_WOOL, Material.WHITE_WOOL, ops);

        // 3 Rương: 2 rương hầm hàng + 1 rương Khoang Thuyền Trưởng
        Location holdChest1 = new Location(w, cx - 2, seaY - 1, cz - 3);
        Location holdChest2 = new Location(w, cx + 2, seaY - 1, cz - 3);
        Location captainChest = new Location(w, cx, seaY + 3, cz + 7);
        ops.add(new BlockOp(w, cx - 2, seaY - 1, cz - 3, Material.CHEST));
        ops.add(new BlockOp(w, cx + 2, seaY - 1, cz - 3, Material.CHEST));
        ops.add(new BlockOp(w, cx, seaY + 3, cz + 7, Material.CHEST));
        post.add(() -> populateStructureChest(holdChest1, StructureType.PIRATE_SHIP, false));
        post.add(() -> populateStructureChest(holdChest2, StructureType.PIRATE_SHIP, false));
        post.add(() -> populateStructureChest(captainChest, StructureType.PIRATE_SHIP, true));

        // Thủy thủ Hải Tặc (Dao + Súng) + Thuyền Trưởng Hải Tặc
        post.add(() -> {
            spawnCustomNpc(new Location(w, cx, seaY + 3, cz + 5.5), "pirate_captain");
            spawnCustomNpc(new Location(w, cx - 2.0, seaY + 2, cz - 1.5), "pirate_gunner");
            spawnCustomNpc(new Location(w, cx + 2.0, seaY + 2, cz + 1.5), "pirate_gunner");
            spawnCustomNpc(new Location(w, cx, seaY + 2, cz - 4.5), "pirate_dagger");
            spawnCustomNpc(new Location(w, cx - 1.5, seaY + 2, cz + 2.5), "pirate_dagger");
            spawnCustomNpc(new Location(w, cx + 1.5, seaY - 1, cz), "pirate_dagger");
        });
    }

    // =========================================================================
    // 5. CHIẾN HẠM HẢI QUÂN (Ngoài khơi - Cấp 3: Buồm Trắng Viền Xanh)
    // =========================================================================
    private void buildMarineShip(World w, int cx, int seaY, int cz, List<BlockOp> ops, List<Runnable> post) {
        buildShipHullAndDeck(w, cx, seaY, cz,
                Material.WHITE_CONCRETE, Material.BIRCH_PLANKS, Material.OAK_FENCE,
                Material.BLUE_CONCRETE, Material.WHITE_WOOL, Material.BLUE_WOOL, ops);

        // 3 Rương quân nhu: 2 rương hầm + 1 rương Đại Tá Hải Quân
        Location holdChest1 = new Location(w, cx - 2, seaY - 1, cz - 3);
        Location holdChest2 = new Location(w, cx + 2, seaY - 1, cz - 3);
        Location admiralChest = new Location(w, cx, seaY + 3, cz + 7);
        ops.add(new BlockOp(w, cx - 2, seaY - 1, cz - 3, Material.CHEST));
        ops.add(new BlockOp(w, cx + 2, seaY - 1, cz - 3, Material.CHEST));
        ops.add(new BlockOp(w, cx, seaY + 3, cz + 7, Material.CHEST));
        post.add(() -> populateStructureChest(holdChest1, StructureType.MARINE_SHIP, false));
        post.add(() -> populateStructureChest(holdChest2, StructureType.MARINE_SHIP, false));
        post.add(() -> populateStructureChest(admiralChest, StructureType.MARINE_SHIP, true));

        // Đội hình Lính Hải Quân cầm Súng Trường + Sĩ Quan + Đại Tá Hải Quân
        post.add(() -> {
            spawnCustomNpc(new Location(w, cx, seaY + 3, cz + 5.5), "marine_captain");
            spawnCustomNpc(new Location(w, cx - 2.0, seaY + 2, cz + 1.5), "marine_officer");
            spawnCustomNpc(new Location(w, cx + 2.0, seaY + 2, cz - 1.5), "marine_rifleman");
            spawnCustomNpc(new Location(w, cx - 2.0, seaY + 2, cz - 4.0), "marine_rifleman");
            spawnCustomNpc(new Location(w, cx + 1.5, seaY + 2, cz + 2.5), "marine_rifleman");
            spawnCustomNpc(new Location(w, cx, seaY - 1, cz), "marine_rifleman");
        });
    }

    private void buildShipHullAndDeck(World w, int cx, int seaY, int cz,
                                      Material hullMat, Material deckMat, Material fenceMat,
                                      Material trimMat, Material sailMain, Material sailAccent,
                                      List<BlockOp> ops) {
        // Thân tàu dài z = -9..+9 (19 block), rộng tối đa x = -4..+4
        for (int z = -9; z <= 9; z++) {
            int halfW;
            if (Math.abs(z) >= 9) halfW = 1;
            else if (Math.abs(z) == 8) halfW = 2;
            else if (Math.abs(z) == 7) halfW = 3;
            else halfW = 4;

            for (int x = -halfW; x <= halfW; x++) {
                // Đáy tàu (y = seaY - 2)
                if (Math.abs(x) <= Math.max(1, halfW - 1)) {
                    ops.add(new BlockOp(w, cx + x, seaY - 2, cz + z, hullMat));
                }
                // Khoang hầm (y = seaY - 1, seaY)
                boolean shell = Math.abs(x) == halfW || Math.abs(z) == 9;
                ops.add(new BlockOp(w, cx + x, seaY - 1, cz + z, shell ? hullMat : Material.AIR));
                ops.add(new BlockOp(w, cx + x, seaY, cz + z, shell ? trimMat : Material.AIR));

                // Boong chính (y = seaY + 1)
                if (Math.abs(z) <= 8) {
                    boolean hatch = (x == 0 && (z == -2 || z == -1));
                    ops.add(new BlockOp(w, cx + x, seaY + 1, cz + z, hatch ? Material.AIR : deckMat));
                }
                // Lan can boong (y = seaY + 2)
                if (shell && Math.abs(z) <= 8) {
                    ops.add(new BlockOp(w, cx + x, seaY + 2, cz + z, fenceMat));
                } else {
                    for (int airY = 2; airY <= 6; airY++) {
                        ops.add(new BlockOp(w, cx + x, seaY + airY, cz + z, Material.AIR));
                    }
                }
            }
        }

        // Mũi tàu nhọn vươn về phía z = -10..-12
        ops.add(new BlockOp(w, cx, seaY + 2, cz - 10, hullMat));
        ops.add(new BlockOp(w, cx, seaY + 2, cz - 11, trimMat));
        ops.add(new BlockOp(w, cx, seaY + 3, cz - 12, fenceMat));

        // Khoang Thuyền Trưởng ở đuôi tàu (z = 4..8, y = seaY + 2..5)
        for (int z = 4; z <= 8; z++) {
            int hw = z == 8 ? 2 : 3;
            for (int x = -hw; x <= hw; x++) {
                ops.add(new BlockOp(w, cx + x, seaY + 2, cz + z, deckMat));
                boolean wall = Math.abs(x) == hw || z == 4 || z == 8;
                for (int y = 3; y <= 5; y++) {
                    if (z == 4 && x == 0 && (y == 3 || y == 4)) {
                        ops.add(new BlockOp(w, cx + x, seaY + y, cz + z, Material.AIR));
                    } else if (wall) {
                        boolean win = y == 4 && ((Math.abs(x) == hw && z == 6) || (z == 8 && Math.abs(x) == 1));
                        ops.add(new BlockOp(w, cx + x, seaY + y, cz + z, win ? Material.GLASS_PANE : hullMat));
                    } else {
                        ops.add(new BlockOp(w, cx + x, seaY + y, cz + z, Material.AIR));
                    }
                }
                ops.add(new BlockOp(w, cx + x, seaY + 6, cz + z, trimMat));
            }
        }
        ops.add(new BlockOp(w, cx, seaY + 5, cz + 6, Material.LANTERN));

        // Đại bác trang trí hai bên mạn tàu
        ops.add(new BlockOp(w, cx - 3, seaY + 2, cz - 2, Material.POLISHED_BLACKSTONE));
        ops.add(new BlockOp(w, cx + 3, seaY + 2, cz - 2, Material.POLISHED_BLACKSTONE));
        ops.add(new BlockOp(w, cx - 3, seaY + 2, cz + 1, Material.POLISHED_BLACKSTONE));
        ops.add(new BlockOp(w, cx + 3, seaY + 2, cz + 1, Material.POLISHED_BLACKSTONE));

        // Cột buồm chính (z = -1, cao từ seaY + 1 tới seaY + 14) & Cánh buồm rộng
        for (int y = 1; y <= 14; y++) {
            ops.add(new BlockOp(w, cx, seaY + y, cz - 1, Material.SPRUCE_LOG));
        }
        for (int x = -4; x <= 4; x++) {
            ops.add(new BlockOp(w, cx + x, seaY + 11, cz - 1, Material.SPRUCE_LOG));
            ops.add(new BlockOp(w, cx + x, seaY + 5, cz - 1, Material.SPRUCE_LOG));
            for (int y = 6; y <= 10; y++) {
                boolean emblem = (Math.abs(x) <= 1 && y == 8) || (x == 0 && (y == 7 || y == 9));
                int bowOut = (y >= 7 && y <= 9 && Math.abs(x) <= 2) ? -2 : -1;
                ops.add(new BlockOp(w, cx + x, seaY + y, cz + bowOut, emblem ? sailAccent : sailMain));
            }
        }
        // Cờ hiệu trên đỉnh cột buồm
        ops.add(new BlockOp(w, cx, seaY + 14, cz, trimMat));
        ops.add(new BlockOp(w, cx, seaY + 14, cz + 1, sailAccent));
        ops.add(new BlockOp(w, cx, seaY + 14, cz + 2, trimMat));

        // Đèn lồng & Thùng hàng trong hầm
        ops.add(new BlockOp(w, cx, seaY + 3, cz - 5, Material.LANTERN));
        ops.add(new BlockOp(w, cx - 2, seaY - 1, cz + 1, Material.BARREL));
        ops.add(new BlockOp(w, cx + 2, seaY - 1, cz + 1, Material.BARREL));
    }

    private void addFoundation(World w, int minX, int maxX, int minZ, int maxZ, int baseY, Material mat, List<BlockOp> ops) {
        for (int x = minX; x <= maxX; x++) {
            for (int z = minZ; z <= maxZ; z++) {
                for (int y = baseY - 1; y >= baseY - 10; y--) {
                    Material cur = w.getBlockAt(x, y, z).getType();
                    if (cur.isSolid() && cur != Material.WATER && cur != Material.LAVA) {
                        break;
                    }
                    ops.add(new BlockOp(w, x, y, z, mat));
                }
            }
        }
    }

    // =========================================================================
    // ĐIỀN RƯƠNG KHO BÁU: Lương thực + Nguyên liệu + Trái Ác Quỷ + Đá Biển + Súng/Đạn CỰC HIẾM
    // =========================================================================
    private void populateStructureChest(Location loc, StructureType type, boolean captainChest) {
        Block block = loc.getBlock();
        if (block.getType() != Material.CHEST) {
            block.setType(Material.CHEST, false);
        }
        if (!(block.getState() instanceof Chest chest)) {
            return;
        }
        String chestTitle = captainChest
                ? "Rương Kho Báu " + type.getDisplayName() + " ★"
                : "Rương Tiếp Tế " + type.getDisplayName();
        chest.customName(Component.text(chestTitle, captainChest ? NamedTextColor.GOLD : NamedTextColor.YELLOW));
        chest.update(true, false);

        Inventory inv = chest.getBlockInventory();
        inv.clear();
        ThreadLocalRandom rng = ThreadLocalRandom.current();
        List<ItemStack> items = new ArrayList<>();

        // 1. LƯƠNG THỰC (Luôn có trong mọi rương)
        Material[] foods = {
                Material.BREAD, Material.COOKED_BEEF, Material.COOKED_PORKCHOP,
                Material.COOKED_COD, Material.COOKED_SALMON, Material.BAKED_POTATO, Material.APPLE
        };
        int foodStacks = 2 + rng.nextInt(2 + type.getTier());
        for (int i = 0; i < foodStacks; i++) {
            Material f = foods[rng.nextInt(foods.length)];
            items.add(new ItemStack(f, rng.nextInt(3, 8 + type.getTier() * 2)));
        }
        if (captainChest || rng.nextDouble() < 0.25 * type.getTier()) {
            items.add(new ItemStack(Material.GOLDEN_APPLE, rng.nextInt(1, captainChest ? 4 : 2)));
        }

        // 2. NGUYÊN LIỆU CHẾ TẠO & KHOÁNG SẢN (Luôn có trong mọi rương)
        Material[] commonMats = {
                Material.OAK_PLANKS, Material.SPRUCE_LOG, Material.COAL, Material.IRON_INGOT,
                Material.STRING, Material.LEATHER, Material.GUNPOWDER, Material.COPPER_INGOT
        };
        int matStacks = 2 + rng.nextInt(2 + type.getTier());
        for (int i = 0; i < matStacks; i++) {
            Material m = commonMats[rng.nextInt(commonMats.length)];
            items.add(new ItemStack(m, rng.nextInt(3, 10 + type.getTier() * 3)));
        }
        if (type.getTier() >= 2) {
            items.add(new ItemStack(Material.GOLD_INGOT, rng.nextInt(2, 6 + type.getTier() * 2)));
            items.add(new ItemStack(Material.EMERALD, rng.nextInt(1, 4 + type.getTier())));
        }
        if (type.getTier() >= 3 || captainChest) {
            items.add(new ItemStack(Material.DIAMOND, rng.nextInt(1, captainChest ? 6 : 3)));
        }

        // 3. TRÁI ÁC QUỶ VẬT LÝ (Cân bằng tăng dần theo bậc công trình)
        double fruitChance = switch (type) {
            case PIRATE_HOUSE -> plugin.getConfig().getDouble("structures.loot.house-fruit-chance", 0.10);
            case ABANDONED_VILLAGE -> plugin.getConfig().getDouble("structures.loot.village-fruit-chance", 0.16);
            case MARINE_OUTPOST -> plugin.getConfig().getDouble("structures.loot.outpost-fruit-chance", 0.15);
            case PIRATE_SHIP -> plugin.getConfig().getDouble("structures.loot.pirate-ship-fruit-chance", 0.30);
            case MARINE_SHIP -> plugin.getConfig().getDouble("structures.loot.marine-ship-fruit-chance", 0.24);
        };
        if (captainChest) fruitChance = Math.min(0.60, fruitChance * 1.45);
        if (rng.nextDouble() < fruitChance) {
            DevilFruit picked = fruitManager.getWeightedRandomFruit();
            items.add(itemFactory.createPhysicalFruitItem(picked));
        }

        // 4. TINH CHẤT ĐÁ BIỂN (Xóa Trái Ác Quỷ - Hải Quân có tỷ lệ cao hơn)
        double essenceChance = switch (type) {
            case PIRATE_HOUSE -> plugin.getConfig().getDouble("structures.loot.house-seaprism-chance", 0.12);
            case ABANDONED_VILLAGE -> plugin.getConfig().getDouble("structures.loot.village-seaprism-chance", 0.22);
            case MARINE_OUTPOST -> plugin.getConfig().getDouble("structures.loot.outpost-seaprism-chance", 0.28);
            case PIRATE_SHIP -> plugin.getConfig().getDouble("structures.loot.pirate-ship-seaprism-chance", 0.30);
            case MARINE_SHIP -> plugin.getConfig().getDouble("structures.loot.marine-ship-seaprism-chance", 0.42);
        };
        if (captainChest) essenceChance = Math.min(0.70, essenceChance * 1.35);
        if (rng.nextDouble() < essenceChance) {
            items.add(itemFactory.createSeaPrismEssenceItem());
        }

        // 5. VŨ KHÍ: Dao Hải Tặc (vừa) + SÚNG & ĐẠN CHÌ (CỰC HIẾM)
        if (type == StructureType.PIRATE_HOUSE || type == StructureType.ABANDONED_VILLAGE || type == StructureType.PIRATE_SHIP) {
            if (rng.nextDouble() < 0.18) {
                items.add(itemFactory.createPirateDaggerItem());
            }
        }
        double gunChance = switch (type) {
            case PIRATE_HOUSE -> plugin.getConfig().getDouble("weapons.loot.chest-house-gun-chance", 0.008);
            case ABANDONED_VILLAGE -> plugin.getConfig().getDouble("weapons.loot.chest-village-gun-chance", 0.018);
            case MARINE_OUTPOST -> plugin.getConfig().getDouble("weapons.loot.chest-outpost-gun-chance", 0.022);
            case PIRATE_SHIP -> plugin.getConfig().getDouble("weapons.loot.chest-pirate-ship-gun-chance", 0.035);
            case MARINE_SHIP -> plugin.getConfig().getDouble("weapons.loot.chest-marine-ship-gun-chance", 0.042);
        };
        if (captainChest) gunChance = Math.min(0.08, gunChance * 1.5);
        if (rng.nextDouble() < gunChance) {
            boolean marineGun = (type == StructureType.MARINE_OUTPOST || type == StructureType.MARINE_SHIP);
            items.add(marineGun ? itemFactory.createMarineMusketItem() : itemFactory.createFlintlockPistolItem());
        }

        double bulletChance = switch (type) {
            case PIRATE_HOUSE -> plugin.getConfig().getDouble("weapons.loot.chest-house-bullet-chance", 0.03);
            case ABANDONED_VILLAGE -> plugin.getConfig().getDouble("weapons.loot.chest-village-bullet-chance", 0.06);
            case MARINE_OUTPOST -> plugin.getConfig().getDouble("weapons.loot.chest-outpost-bullet-chance", 0.08);
            case PIRATE_SHIP -> plugin.getConfig().getDouble("weapons.loot.chest-pirate-ship-bullet-chance", 0.10);
            case MARINE_SHIP -> plugin.getConfig().getDouble("weapons.loot.chest-marine-ship-bullet-chance", 0.12);
        };
        if (captainChest) bulletChance = Math.min(0.20, bulletChance * 1.4);
        if (rng.nextDouble() < bulletChance) {
            items.add(itemFactory.createLeadBulletItem(rng.nextInt(2, captainChest ? 6 : 4)));
        }

        // Cơ hội nhỏ Cuộn Haki Bá Vương ở rương Thuyền Trưởng / Đại Tá tàu lớn
        if (captainChest && type.getTier() >= 3 && rng.nextDouble() < 0.08) {
            items.add(itemFactory.createConquerorScrollItem());
        }

        // Rải ngẫu nhiên các món đồ vào 27 ô rương cho tự nhiên
        for (ItemStack stack : items) {
            for (int tries = 0; tries < 20; tries++) {
                int slot = rng.nextInt(inv.getSize());
                if (inv.getItem(slot) == null) {
                    inv.setItem(slot, stack);
                    break;
                }
            }
        }
    }

    // =========================================================================
    // SINH NPC CƯỚP BIỂN & HẢI QUÂN PHÂN CẤP (Cầm Dao / Súng + Đồng phục màu chuẩn PC & PE)
    // =========================================================================
    public void spawnCustomNpc(Location loc, String role) {
        World world = loc.getWorld();
        if (world == null) return;
        Zombie npc = (Zombie) world.spawnEntity(loc, EntityType.ZOMBIE);
        npc.setAdult();
        npc.setCanBreakDoors(false);
        npc.setCanPickupItems(false);
        npc.setCustomNameVisible(true);
        npc.setRemoveWhenFarAway(false);

        PersistentDataContainer pdc = npc.getPersistentDataContainer();
        pdc.set(keyNpcRole, PersistentDataType.STRING, role);

        double maxHp;
        double attackDmg;
        double speed;
        Component displayName;
        Color hatColor;
        Color chestColor;
        Color legColor;
        Color bootColor;
        ItemStack weapon;

        switch (role) {
            case "pirate_gunner" -> {
                maxHp = 28.0;
                attackDmg = 4.5;
                speed = 0.25;
                displayName = Component.text("☠ Xạ Thủ Cướp Biển", NamedTextColor.RED);
                hatColor = Color.fromRGB(32, 26, 30);
                chestColor = Color.fromRGB(168, 28, 36);
                legColor = Color.fromRGB(48, 42, 46);
                bootColor = Color.fromRGB(36, 26, 22);
                weapon = itemFactory.createFlintlockPistolItem();
            }
            case "pirate_captain" -> {
                maxHp = 85.0;
                attackDmg = 8.5;
                speed = 0.28;
                displayName = Component.text("☠★ Thuyền Trưởng Hải Tặc", NamedTextColor.DARK_RED, TextDecoration.BOLD);
                hatColor = Color.fromRGB(22, 18, 24);
                chestColor = Color.fromRGB(190, 20, 32);
                legColor = Color.fromRGB(28, 24, 30);
                bootColor = Color.fromRGB(218, 165, 32);
                weapon = itemFactory.createFlintlockPistolItem();
            }
            case "marine_rifleman" -> {
                maxHp = 32.0;
                attackDmg = 5.0;
                speed = 0.25;
                displayName = Component.text("⚓ Lính Hải Quân", NamedTextColor.AQUA);
                hatColor = Color.fromRGB(240, 245, 255);
                chestColor = Color.fromRGB(232, 240, 252);
                legColor = Color.fromRGB(28, 72, 168);
                bootColor = Color.fromRGB(26, 36, 58);
                weapon = itemFactory.createMarineMusketItem();
            }
            case "marine_officer" -> {
                maxHp = 52.0;
                attackDmg = 6.5;
                speed = 0.27;
                displayName = Component.text("⚓ Sĩ Quan Hải Quân", NamedTextColor.BLUE, TextDecoration.BOLD);
                hatColor = Color.fromRGB(24, 86, 196);
                chestColor = Color.fromRGB(245, 248, 255);
                legColor = Color.fromRGB(22, 56, 138);
                bootColor = Color.fromRGB(24, 28, 42);
                weapon = itemFactory.createMarineMusketItem();
            }
            case "marine_captain" -> {
                maxHp = 95.0;
                attackDmg = 9.0;
                speed = 0.28;
                displayName = Component.text("⚓★ Đại Tá Hải Quân", NamedTextColor.GOLD, TextDecoration.BOLD);
                hatColor = Color.fromRGB(245, 248, 255);
                chestColor = Color.fromRGB(240, 246, 255);
                legColor = Color.fromRGB(18, 62, 164);
                bootColor = Color.fromRGB(218, 165, 32);
                weapon = itemFactory.createMarineMusketItem();
            }
            default -> { // pirate_dagger
                maxHp = 24.0;
                attackDmg = 5.5;
                speed = 0.27;
                displayName = Component.text("☠ Cướp Biển", NamedTextColor.GOLD);
                hatColor = Color.fromRGB(154, 26, 34);
                chestColor = Color.fromRGB(46, 38, 42);
                legColor = Color.fromRGB(68, 52, 40);
                bootColor = Color.fromRGB(34, 24, 20);
                weapon = itemFactory.createPirateDaggerItem();
            }
        }

        npc.customName(displayName);
        AttributeInstance hpAttr = npc.getAttribute(Attribute.MAX_HEALTH);
        if (hpAttr != null) {
            hpAttr.setBaseValue(maxHp);
            npc.setHealth(maxHp);
        }
        AttributeInstance dmgAttr = npc.getAttribute(Attribute.ATTACK_DAMAGE);
        if (dmgAttr != null) {
            dmgAttr.setBaseValue(attackDmg);
        }
        AttributeInstance spdAttr = npc.getAttribute(Attribute.MOVEMENT_SPEED);
        if (spdAttr != null) {
            spdAttr.setBaseValue(speed);
        }
        AttributeInstance followAttr = npc.getAttribute(Attribute.FOLLOW_RANGE);
        if (followAttr != null) {
            followAttr.setBaseValue(36.0);
        }

        EntityEquipment eq = npc.getEquipment();
        if (eq != null) {
            eq.setHelmet(dyedLeather(Material.LEATHER_HELMET, hatColor));
            eq.setChestplate(dyedLeather(Material.LEATHER_CHESTPLATE, chestColor));
            eq.setLeggings(dyedLeather(Material.LEATHER_LEGGINGS, legColor));
            eq.setBoots(dyedLeather(Material.LEATHER_BOOTS, bootColor));
            eq.setItemInMainHand(weapon);
            if ("pirate_captain".equals(role)) {
                eq.setItemInOffHand(itemFactory.createPirateDaggerItem());
            }
            // Tắt drop ngẫu nhiên mặc định để kiểm soát chính xác tỷ lệ rơi CỰC HIẾM trong WorldLootListener
            eq.setHelmetDropChance(0.0f);
            eq.setChestplateDropChance(0.0f);
            eq.setLeggingsDropChance(0.0f);
            eq.setBootsDropChance(0.0f);
            eq.setItemInMainHandDropChance(0.0f);
            eq.setItemInOffHandDropChance(0.0f);
        }
    }

    private ItemStack dyedLeather(Material mat, Color color) {
        ItemStack stack = new ItemStack(mat);
        if (stack.getItemMeta() instanceof LeatherArmorMeta meta) {
            meta.setColor(color);
            meta.setUnbreakable(true);
            stack.setItemMeta(meta);
        }
        return stack;
    }
}
`,
    },
  ];
}
