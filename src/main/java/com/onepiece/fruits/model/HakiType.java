package com.onepiece.fruits.model;

import net.kyori.adventure.text.format.NamedTextColor;

public enum HakiType {
    ARMAMENT("armament", "Haki Vũ Trang", NamedTextColor.DARK_RED),
    OBSERVATION("observation", "Haki Quan Sát", NamedTextColor.AQUA),
    CONQUEROR("conqueror", "Haki Bá Vương", NamedTextColor.GOLD);

    private final String id;
    private final String displayName;
    private final NamedTextColor color;

    HakiType(String id, String displayName, NamedTextColor color) {
        this.id = id;
        this.displayName = displayName;
        this.color = color;
    }

    public String getId() {
        return id;
    }

    public String getDisplayName() {
        return displayName;
    }

    public NamedTextColor getColor() {
        return color;
    }

    public static HakiType fromId(String input) {
        if (input == null) return null;
        for (HakiType type : values()) {
            if (type.id.equalsIgnoreCase(input)) {
                return type;
            }
        }
        return null;
    }
}
