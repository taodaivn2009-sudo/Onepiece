package com.onepiece.fruits.fruit;

import com.onepiece.fruits.model.FruitType;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Material;
import org.bukkit.Particle;
import org.bukkit.entity.Player;

import java.util.Collections;
import java.util.List;

public abstract class DevilFruit {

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
        this.skills = Collections.unmodifiableList(skills);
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
