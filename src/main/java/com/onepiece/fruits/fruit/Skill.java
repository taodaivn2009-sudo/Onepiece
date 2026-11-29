package com.onepiece.fruits.fruit;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.model.PlayerProfile;
import org.bukkit.Material;
import org.bukkit.entity.Player;

public interface Skill {

    String getId();

    String getDisplayName();

    String getDescription();

    double getCooldownSeconds();

    double getStaminaCost();

    Material getIconMaterial();

    /**
     * Thực thi chiêu thức. Trả về true nếu tung chiêu thành công (trừ stamina & kích hoạt cooldown).
     */
    boolean execute(OnePiecePlugin plugin, Player player, PlayerProfile profile);
}
