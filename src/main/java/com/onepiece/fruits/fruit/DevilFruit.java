package com.onepiece.fruits.fruit;

import com.onepiece.fruits.model.FruitRarity;
import com.onepiece.fruits.model.FruitType;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.entity.Player;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

public abstract class DevilFruit {

    private static final Set<String> LEGENDARY_IDS = Set.of(
            "gura_gura", "ope_ope", "yami_yami", "pika_pika", "magu_magu", "gomu_gomu"
    );

    private static final Set<String> RARE_PARAMECIA_IDS = Set.of(
            "zushi_zushi", "mochi_mochi", "ito_ito", "nikyu_nikyu", "yomi_yomi"
    );

    private final String id;
    private final String japaneseName;
    private final String vietnameseName;
    private final String canonOwner;
    private final FruitType type;
    private final Material iconMaterial;
    private final String passiveSummary;
    private final List<Skill> skills;

    protected DevilFruit(String id, String japaneseName, String vietnameseName, String canonOwner,
                         FruitType type, Material iconMaterial, String passiveSummary, List<Skill> skills) {
        this.id = id;
        this.japaneseName = japaneseName;
        this.vietnameseName = vietnameseName;
        this.canonOwner = canonOwner;
        this.type = type;
        this.iconMaterial = iconMaterial;
        this.passiveSummary = passiveSummary;
        // Sắp xếp tự động từ chiêu nhẹ/cơ bản -> chiêu đặc biệt/tuyệt kỹ để 2 chiêu mở sẵn luôn là chiêu cơ bản hồi nhanh
        List<Skill> ordered = new ArrayList<>(skills);
        ordered.sort(Comparator.comparingDouble(Skill::getCooldownSeconds)
                .thenComparingDouble(Skill::getStaminaCost));
        this.skills = Collections.unmodifiableList(ordered);
    }

    /**
     * Chiêu cơ bản (Chiêu 1 & 2 mở sẵn Lv.0) có thời gian hồi ngắn (2.0s - 5.0s).
     * Chiêu đặc biệt mở khóa sau (Chiêu 3, 4, 5) giữ hồi chiêu tiêu chuẩn tương ứng sức mạnh.
     */
    public static double getTierAdjustedBaseCooldown(Skill skill, int skillIndex) {
        double raw = skill.getCooldownSeconds();
        if (skillIndex == 0) {
            return Math.min(3.5, Math.max(2.0, Math.round(raw * 0.45 * 2.0) / 2.0));
        }
        if (skillIndex == 1) {
            return Math.min(5.0, Math.max(3.5, Math.round(raw * 0.55 * 2.0) / 2.0));
        }
        return raw;
    }

    public static double getTierAdjustedStamina(Skill skill, int skillIndex) {
        double raw = skill.getStaminaCost();
        if (skillIndex == 0) {
            return Math.min(16.0, raw);
        }
        if (skillIndex == 1) {
            return Math.min(20.0, raw);
        }
        return raw;
    }

    public String getId() {
        return id;
    }

    public String getJapaneseName() {
        return japaneseName;
    }

    public String getVietnameseName() {
        return vietnameseName;
    }

    public String getCanonOwner() {
        return canonOwner;
    }

    public FruitType getType() {
        return type;
    }

    public FruitRarity getRarity() {
        if (type == FruitType.ZOAN_MYTHICAL || LEGENDARY_IDS.contains(id)) {
            return FruitRarity.LEGENDARY;
        }
        if (type == FruitType.LOGIA || type == FruitType.ZOAN_ANCIENT || RARE_PARAMECIA_IDS.contains(id)) {
            return FruitRarity.RARE;
        }
        return FruitRarity.COMMON;
    }

    public Material getIconMaterial() {
        return iconMaterial;
    }

    public String getPassiveSummary() {
        return passiveSummary;
    }

    public List<Skill> getSkills() {
        return skills;
    }

    public Skill getSkillById(String skillId) {
        for (Skill skill : skills) {
            if (skill.getId().equalsIgnoreCase(skillId)) {
                return skill;
            }
        }
        return null;
    }

    public int getSkillIndex(String skillId) {
        for (int i = 0; i < skills.size(); i++) {
            if (skills.get(i).getId().equalsIgnoreCase(skillId)) {
                return i;
            }
        }
        return -1;
    }

    /**
     * Hệ Logia miễn nhiễm sát thương vật lý nếu kẻ địch không bật Haki Vũ Trang (trừ Yami Yami dị biệt).
     */
    public boolean isLogiaIntangible() {
        return type == FruitType.LOGIA && !"yami_yami".equals(id);
    }

    public Particle getLogiaParticle() {
        return Particle.CLOUD;
    }

    public boolean takesExtraDamageAsYami() {
        return "yami_yami".equals(id);
    }

    public boolean isImmuneToPoison() {
        return "doku_doku".equals(id) || "gasu_gasu".equals(id);
    }

    public boolean isImmuneToExplosion() {
        return "bomu_bomu".equals(id);
    }

    public boolean isImmuneToLightning() {
        return "gomu_gomu".equals(id) || "goro_goro".equals(id);
    }

    public boolean isImmuneToFire() {
        return "mera_mera".equals(id) || "magu_magu".equals(id) || "tori_phoenix".equals(id);
    }

    /**
     * Gọi định kỳ mỗi 10 tick khi người dùng Zoan đang bật Dạng Bán Thú / Thú.
     */
    public void onZoanHybridTick(Player player, PlayerProfile profile) {
        // Override ở lớp con Zoan
    }
}
