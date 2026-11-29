package com.onepiece.fruits.model;

import net.kyori.adventure.text.format.NamedTextColor;

public enum FruitRarity {
    COMMON("Thường", NamedTextColor.GREEN, 70),
    RARE("Hiếm", NamedTextColor.AQUA, 25),
    LEGENDARY("Huyền Thoại", NamedTextColor.GOLD, 5);

    private final String displayName;
    private final NamedTextColor color;
    private final int defaultWeight;

    FruitRarity(String displayName, NamedTextColor color, int defaultWeight) {
        this.displayName = displayName;
        this.color = color;
        this.defaultWeight = defaultWeight;
    }

    public String getDisplayName() {
        return displayName;
    }

    public NamedTextColor getColor() {
        return color;
    }

    public int getDefaultWeight() {
        return defaultWeight;
    }
}
