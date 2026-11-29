package com.onepiece.fruits.book;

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
