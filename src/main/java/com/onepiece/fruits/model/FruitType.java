package com.onepiece.fruits.model;

import net.kyori.adventure.text.format.NamedTextColor;

public enum FruitType {
    LOGIA("Hệ Tự Nhiên (Logia)", NamedTextColor.RED),
    ZOAN_NORMAL("Zoan Thường", NamedTextColor.GREEN),
    ZOAN_ANCIENT("Zoan Cổ Đại", NamedTextColor.DARK_AQUA),
    ZOAN_MYTHICAL("Zoan Thần Thoại", NamedTextColor.GOLD),
    PARAMECIA("Hệ Siêu Nhân (Paramecia)", NamedTextColor.AQUA),
    ARTIFICIAL("Trái Nhân Tạo", NamedTextColor.GRAY),
    MOVIE("Ngoại Truyện (Movie)", NamedTextColor.LIGHT_PURPLE);

    private final String displayName;
    private final NamedTextColor color;

    FruitType(String displayName, NamedTextColor color) {
        this.displayName = displayName;
        this.color = color;
    }

    public String getDisplayName() {
        return displayName;
    }

    public NamedTextColor getColor() {
        return color;
    }

    public boolean isZoan() {
        return this == ZOAN_NORMAL || this == ZOAN_ANCIENT || this == ZOAN_MYTHICAL;
    }
}
