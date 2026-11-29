package com.onepiece.fruits.manager;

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
