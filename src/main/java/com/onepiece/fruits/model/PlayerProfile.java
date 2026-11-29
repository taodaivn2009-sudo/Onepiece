package com.onepiece.fruits.model;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class PlayerProfile {

    private final UUID uuid;
    private String fruitId;
    private int armamentLevel;
    private int observationLevel;
    private int conquerorLevel;
    private double stamina;
    private double maxStamina;

    // Trạng thái phiên chiến đấu (không cần ghi xuống DB)
    private volatile boolean armamentActive;
    private volatile boolean observationActive;
    private volatile boolean zoanHybridActive;
    private volatile boolean submergedInDeepWater;
    private volatile int observationDodges;
    private volatile long lastDodgeRechargeMs;
    private volatile long fruitNullifiedUntilMs;
    private volatile long yomiReviveCooldownUntilMs;

    private final Map<String, Long> skillCooldowns = new ConcurrentHashMap<>();

    public PlayerProfile(UUID uuid, String fruitId, int armamentLevel, int observationLevel,
                         int conquerorLevel, double stamina, double maxStamina, int initialDodges) {
        this.uuid = uuid;
        this.fruitId = fruitId;
        this.armamentLevel = armamentLevel;
        this.observationLevel = observationLevel;
        this.conquerorLevel = conquerorLevel;
        this.maxStamina = Math.max(20.0, maxStamina);
        this.stamina = Math.max(0.0, Math.min(stamina, this.maxStamina));
        this.observationDodges = initialDodges;
        this.lastDodgeRechargeMs = System.currentTimeMillis();
    }

    public UUID getUuid() {
        return uuid;
    }

    public String getFruitId() {
        return fruitId;
    }

    public void setFruitId(String fruitId) {
        this.fruitId = fruitId;
        this.zoanHybridActive = false;
        this.skillCooldowns.clear();
    }

    public int getArmamentLevel() {
        return armamentLevel;
    }

    public void setArmamentLevel(int armamentLevel) {
        this.armamentLevel = Math.max(1, Math.min(10, armamentLevel));
    }

    public int getObservationLevel() {
        return observationLevel;
    }

    public void setObservationLevel(int observationLevel) {
        this.observationLevel = Math.max(1, Math.min(10, observationLevel));
    }

    public int getConquerorLevel() {
        return conquerorLevel;
    }

    public void setConquerorLevel(int conquerorLevel) {
        this.conquerorLevel = Math.max(1, Math.min(10, conquerorLevel));
    }

    public double getStamina() {
        return stamina;
    }

    public void setStamina(double stamina) {
        this.stamina = Math.max(0.0, Math.min(this.maxStamina, stamina));
    }

    public double getMaxStamina() {
        return maxStamina;
    }

    public void setMaxStamina(double maxStamina) {
        this.maxStamina = Math.max(20.0, maxStamina);
        this.stamina = Math.min(this.stamina, this.maxStamina);
    }

    public boolean consumeStamina(double amount) {
        if (this.stamina < amount) {
            return false;
        }
        this.stamina = Math.max(0.0, this.stamina - amount);
        return true;
    }

    public void addStamina(double amount) {
        this.stamina = Math.min(this.maxStamina, Math.max(0.0, this.stamina + amount));
    }

    public boolean isArmamentActive() {
        return armamentActive;
    }

    public void setArmamentActive(boolean armamentActive) {
        this.armamentActive = armamentActive;
    }

    public boolean isObservationActive() {
        return observationActive;
    }

    public void setObservationActive(boolean observationActive) {
        this.observationActive = observationActive;
    }

    public boolean isZoanHybridActive() {
        return zoanHybridActive;
    }

    public void setZoanHybridActive(boolean zoanHybridActive) {
        this.zoanHybridActive = zoanHybridActive;
    }

    public boolean isSubmergedInDeepWater() {
        return submergedInDeepWater;
    }

    public void setSubmergedInDeepWater(boolean submergedInDeepWater) {
        this.submergedInDeepWater = submergedInDeepWater;
    }

    public int getObservationDodges() {
        return observationDodges;
    }

    public void setObservationDodges(int observationDodges) {
        this.observationDodges = Math.max(0, observationDodges);
    }

    public long getLastDodgeRechargeMs() {
        return lastDodgeRechargeMs;
    }

    public void setLastDodgeRechargeMs(long lastDodgeRechargeMs) {
        this.lastDodgeRechargeMs = lastDodgeRechargeMs;
    }

    public boolean isFruitNullified() {
        return System.currentTimeMillis() < fruitNullifiedUntilMs;
    }

    public void nullifyFruitForSeconds(int seconds) {
        long target = System.currentTimeMillis() + (seconds * 1000L);
        if (target > this.fruitNullifiedUntilMs) {
            this.fruitNullifiedUntilMs = target;
        }
        this.zoanHybridActive = false;
    }

    public boolean canUseYomiRevive() {
        return System.currentTimeMillis() >= yomiReviveCooldownUntilMs;
    }

    public double getRemainingYomiReviveSeconds() {
        long diff = yomiReviveCooldownUntilMs - System.currentTimeMillis();
        return diff <= 0 ? 0.0 : diff / 1000.0;
    }

    public void markYomiReviveUsed(int cooldownSeconds) {
        this.yomiReviveCooldownUntilMs = System.currentTimeMillis() + (cooldownSeconds * 1000L);
    }

    public double getRemainingCooldownSeconds(String key) {
        Long until = skillCooldowns.get(key);
        if (until == null) return 0.0;
        long diff = until - System.currentTimeMillis();
        return diff <= 0 ? 0.0 : diff / 1000.0;
    }

    public void setCooldownSeconds(String key, double seconds) {
        skillCooldowns.put(key, System.currentTimeMillis() + (long) (seconds * 1000.0));
    }

    public void clearAllCooldowns() {
        this.skillCooldowns.clear();
        this.yomiReviveCooldownUntilMs = 0L;
        this.fruitNullifiedUntilMs = 0L;
    }
}
