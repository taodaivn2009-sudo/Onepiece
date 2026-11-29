package com.onepiece.fruits.model;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class PlayerProfile {

    private final UUID uuid;
    private String playerName;

    // ====== NHÓM B: TRÁI ÁC QUỶ (Xóa sạch khi tẩy trái bằng Tinh Chất Đá Biển) ======
    private String fruitId;
    private int fruitMastery;
    private double fruitMasteryXp;

    // ====== NHÓM A: THỂ LỰC & HAKI & BOUNTY (Giữ nguyên vĩnh viễn khi tẩy trái) ======
    private int characterLevel;
    private double characterXp;
    private int statPoints;
    private int vitality;
    private int staminaStat;
    private int meleeStat;
    private long bounty;

    private int armamentLevel;
    private int observationLevel;
    private int conquerorLevel;
    private boolean armamentUnlocked;
    private boolean observationUnlocked;
    private boolean conquerorUnlocked;
    private double meleeDamageDealt;
    private int mobsKilled;
    private double damageTaken;

    private double stamina;
    private double maxStamina;

    // ====== NHÓM C: HỆ THỐNG CHỦNG TỘC (Lưu vĩnh viễn + Giữ nguyên khi tẩy trái) ======
    private String raceId = "none";
    private boolean raceChosen = false;
    private String raceSubVariant = "";
    private String activeTitle = "";

    // Trạng thái phiên chiến đấu (không cần ghi xuống DB)
    private volatile boolean armamentActive;
    private volatile boolean observationActive;
    private volatile boolean zoanHybridActive;
    private volatile boolean submergedInDeepWater;
    private volatile int observationDodges;
    private volatile long lastDodgeRechargeMs;
    private volatile long fruitNullifiedUntilMs;
    private volatile long yomiReviveCooldownUntilMs;
    private volatile double activeSkillDamageBonus = 1.0;

    // Trạng thái kỹ năng Chủng Tộc & Hào quang 3D tạm thời
    private volatile boolean lunarianSpeedMode;
    private volatile boolean flameFlightGranted;
    private volatile long adaptationUntilMs;
    private volatile long combatInstinctUntilMs;
    private volatile long limitBreakUntilMs;
    private volatile long beastStepUntilMs;
    private volatile long sulongUntilMs;
    private volatile long flameGuardUntilMs;
    private volatile long flameFlightUntilMs;
    private volatile long flameAwakeningUntilMs;
    private volatile long skyVisionUntilMs;
    private volatile long thirdEyeVisionUntilMs;
    private volatile long mindFocusUntilMs;
    private volatile long voiceOfAllThingsUntilMs;
    private volatile long ironBodyUntilMs;
    private volatile long titanFormUntilMs;
    private volatile long ironWillUntilMs;
    private volatile long ancientBloodUntilMs;
    private volatile long oniRageUntilMs;
    private volatile long demonSpiritUntilMs;
    private volatile long awakenedDemonUntilMs;
    private volatile long longReachUntilMs;
    private volatile long bodyControlUntilMs;
    private volatile long limbMasteryUntilMs;
    private volatile long conquerorAuraUntilMs;
    private volatile long stunImmunityUntilMs;

    // Trạng thái Gear (Gomu 1/2/3/4/5) & Hình Thái / Bay / Nội tại đặc thù của 32 Trái Ác Quỷ
    private volatile int gomuGear = 1;
    private volatile long gomuGearUntilMs;
    private volatile boolean gomuSnakeman;
    private volatile String activeFruitForm = "";
    private volatile long activeFruitFormUntilMs;
    private volatile long fruitFlightUntilMs;
    private volatile boolean fruitFlightGranted;
    private volatile long goroReviveCooldownUntilMs;
    private volatile long phoenixAutoHealCooldownUntilMs;
    private volatile long opeRoomUntilMs;

    private final Map<String, Long> skillCooldowns = new ConcurrentHashMap<>();

    public PlayerProfile(UUID uuid, String playerName, String fruitId,
                         int armamentLevel, int observationLevel, int conquerorLevel,
                         double stamina, double maxStamina, int initialDodges,
                         int characterLevel, double characterXp, int statPoints,
                         int vitality, int staminaStat, int meleeStat,
                         int fruitMastery, double fruitMasteryXp, long bounty,
                         boolean armamentUnlocked, boolean observationUnlocked, boolean conquerorUnlocked,
                         double meleeDamageDealt, int mobsKilled, double damageTaken,
                         String raceId, boolean raceChosen, String raceSubVariant, String activeTitle) {
        this.uuid = uuid;
        this.playerName = playerName != null ? playerName : uuid.toString().substring(0, 8);
        this.fruitId = fruitId;
        this.armamentLevel = Math.max(1, armamentLevel);
        this.observationLevel = Math.max(1, observationLevel);
        this.conquerorLevel = Math.max(1, conquerorLevel);
        this.characterLevel = Math.max(1, characterLevel);
        this.characterXp = Math.max(0.0, characterXp);
        this.statPoints = Math.max(0, statPoints);
        this.vitality = Math.max(0, vitality);
        this.staminaStat = Math.max(0, staminaStat);
        this.meleeStat = Math.max(0, meleeStat);
        this.fruitMastery = Math.max(0, fruitMastery);
        this.fruitMasteryXp = Math.max(0.0, fruitMasteryXp);
        this.bounty = Math.max(0L, bounty);
        this.armamentUnlocked = armamentUnlocked;
        this.observationUnlocked = observationUnlocked;
        this.conquerorUnlocked = conquerorUnlocked;
        this.meleeDamageDealt = Math.max(0.0, meleeDamageDealt);
        this.mobsKilled = Math.max(0, mobsKilled);
        this.damageTaken = Math.max(0.0, damageTaken);
        this.maxStamina = Math.max(20.0, maxStamina);
        this.stamina = Math.max(0.0, Math.min(stamina, this.maxStamina));
        this.observationDodges = initialDodges;
        this.lastDodgeRechargeMs = System.currentTimeMillis();
        this.raceId = (raceId != null && !raceId.isBlank()) ? raceId : "none";
        this.raceChosen = raceChosen;
        this.raceSubVariant = raceSubVariant != null ? raceSubVariant : "";
        this.activeTitle = activeTitle != null ? activeTitle : "";
    }

    public static PlayerProfile createNewStarter(UUID uuid, String playerName, String starterFruitId,
                                                 double baseMaxStamina, int initialDodges) {
        return new PlayerProfile(
                uuid, playerName, starterFruitId,
                1, 1, 1,
                baseMaxStamina, baseMaxStamina, initialDodges,
                1, 0.0, 0,
                0, 0, 0,
                0, 0.0, 0L,
                false, false, false,
                0.0, 0, 0.0,
                "none", false, "", ""
        );
    }

    public UUID getUuid() {
        return uuid;
    }

    public String getPlayerName() {
        return playerName;
    }

    public void setPlayerName(String playerName) {
        if (playerName != null && !playerName.isBlank()) {
            this.playerName = playerName;
        }
    }

    public String getFruitId() {
        return fruitId;
    }

    public void setFruitId(String fruitId) {
        this.fruitId = fruitId;
        this.zoanHybridActive = false;
        clearFruitFormStates();
        this.skillCooldowns.clear();
    }

    /**
     * Xóa sạch Trái Ác Quỷ & Thông Thạo Trái (khi tẩy trái bằng Tinh Chất Đá Biển),
     * giữ nguyên hoàn toàn Cấp Nhân Vật, Điểm Tiềm Năng, Thể Chất, Thể Lực, Cận Chiến, Bounty và Haki!
     */
    public void resetFruitProgressionOnly() {
        this.fruitId = "none";
        this.fruitMastery = 0;
        this.fruitMasteryXp = 0.0;
        this.zoanHybridActive = false;
        this.submergedInDeepWater = false;
        clearFruitFormStates();
        this.skillCooldowns.clear();
    }

    public int getFruitMastery() {
        return fruitMastery;
    }

    public void setFruitMastery(int fruitMastery) {
        this.fruitMastery = Math.max(0, Math.min(200, fruitMastery));
    }

    public double getFruitMasteryXp() {
        return fruitMasteryXp;
    }

    public void setFruitMasteryXp(double fruitMasteryXp) {
        this.fruitMasteryXp = Math.max(0.0, fruitMasteryXp);
    }

    public double getXpForNextMasteryLevel() {
        return 40.0 + (fruitMastery * 14.0);
    }

    public static int getRequiredMasteryForSkill(int skillIndex) {
        if (skillIndex <= 1) {
            return 0;
        }
        // Cứ lên 1 cấp Thông Thạo mở 1 kỹ năng mới: Lv.1 -> Chiêu 3, Lv.2 -> Chiêu 4, Lv.3 -> Chiêu 5
        return skillIndex - 1;
    }

    public static String getSkillTierLabel(int skillIndex) {
        return switch (skillIndex) {
            case 0 -> "Cơ Bản I (Hồi Nhanh)";
            case 1 -> "Cơ Bản II (Hồi Nhanh)";
            case 2 -> "★ Chiêu Đặc Biệt I";
            case 3 -> "★★ Siêu Kỹ Năng";
            case 4 -> "★★★ Tuyệt Kỹ I";
            case 5 -> "★★★★ Tuyệt Kỹ II";
            case 6 -> "★★★★★ Thức Tỉnh";
            default -> "✦ Thần Thức Tối Thượng";
        };
    }

    public static String getSpecialAbilitySummary(FruitType type, int skillIndex) {
        if (skillIndex <= 1) {
            return null;
        }
        if (skillIndex == 2) {
            if (type == FruitType.LOGIA) {
                return "Kỹ năng đặc biệt: Bùng Nổ Nguyên Tố 5.5 block + hiệu ứng hệ";
            }
            if (type != null && type.isZoan()) {
                return "Kỹ năng đặc biệt: Cuồng Nộ Thú Vương (Giáp Hấp Thụ + Tốc Độ + Sóng Gầm)";
            }
            return "Kỹ năng đặc biệt: Trường Lực Dị Năng làm yếu địch & hồi +12 Stamina";
        }
        if (skillIndex == 3) {
            return "Kỹ năng đặc biệt: Siêu Xuyên Giáp (+25% sát thương, làm chậm & hút máu)";
        }
        return "Kỹ năng Thức Tỉnh: Chấn Động 8 block (+45% sát thương & Giáp Thức Tỉnh 4s)";
    }

    public boolean isSkillUnlocked(int skillIndex) {
        return fruitMastery >= getRequiredMasteryForSkill(skillIndex);
    }

    public double getActiveSkillDamageBonus() {
        return activeSkillDamageBonus;
    }

    public void setActiveSkillDamageBonus(double activeSkillDamageBonus) {
        this.activeSkillDamageBonus = Math.max(0.5, activeSkillDamageBonus);
    }

    public double getMasteryDamageMultiplier() {
        // Mỗi cấp tăng +8% sát thương kỹ năng (tối đa +160% ở Lv.20+)
        return 1.0 + Math.min(1.60, fruitMastery * 0.08);
    }

    public double getMasteryCooldownMultiplier() {
        // Mỗi cấp giảm 5% thời gian hồi chiêu (tối đa giảm 50% ở Lv.10+)
        return Math.max(0.50, 1.0 - (fruitMastery * 0.05));
    }

    public int getCharacterLevel() {
        return characterLevel;
    }

    public void setCharacterLevel(int characterLevel) {
        this.characterLevel = Math.max(1, characterLevel);
    }

    public double getCharacterXp() {
        return characterXp;
    }

    public void setCharacterXp(double characterXp) {
        this.characterXp = Math.max(0.0, characterXp);
    }

    public double getXpForNextCharacterLevel() {
        return 100.0 + ((characterLevel - 1) * 55.0);
    }

    public int getStatPoints() {
        return statPoints;
    }

    public void setStatPoints(int statPoints) {
        this.statPoints = Math.max(0, statPoints);
    }

    public void addStatPoints(int delta) {
        this.statPoints = Math.max(0, this.statPoints + delta);
    }

    public int getVitality() {
        return vitality;
    }

    public void setVitality(int vitality) {
        this.vitality = Math.max(0, vitality);
    }

    public int getStaminaStat() {
        return staminaStat;
    }

    public void setStaminaStat(int staminaStat) {
        this.staminaStat = Math.max(0, staminaStat);
    }

    public int getMeleeStat() {
        return meleeStat;
    }

    public void setMeleeStat(int meleeStat) {
        this.meleeStat = Math.max(0, meleeStat);
    }

    public long getBounty() {
        return bounty;
    }

    public void setBounty(long bounty) {
        this.bounty = Math.max(0L, bounty);
    }

    public void addBounty(long amount) {
        if (amount > 0) {
            this.bounty = Math.max(0L, this.bounty + amount);
        }
    }

    public boolean isArmamentUnlocked() {
        return armamentUnlocked;
    }

    public void setArmamentUnlocked(boolean armamentUnlocked) {
        this.armamentUnlocked = armamentUnlocked;
    }

    public boolean isObservationUnlocked() {
        return observationUnlocked;
    }

    public void setObservationUnlocked(boolean observationUnlocked) {
        this.observationUnlocked = observationUnlocked;
    }

    public boolean isConquerorUnlocked() {
        return conquerorUnlocked;
    }

    public void setConquerorUnlocked(boolean conquerorUnlocked) {
        this.conquerorUnlocked = conquerorUnlocked;
    }

    public boolean isHakiUnlocked(HakiType type) {
        return switch (type) {
            case ARMAMENT -> armamentUnlocked;
            case OBSERVATION -> observationUnlocked;
            case CONQUEROR -> conquerorUnlocked;
        };
    }

    public double getMeleeDamageDealt() {
        return meleeDamageDealt;
    }

    public void addMeleeDamageDealt(double amount) {
        if (amount > 0) this.meleeDamageDealt += amount;
    }

    public int getMobsKilled() {
        return mobsKilled;
    }

    public void incrementMobsKilled() {
        this.mobsKilled++;
    }

    public double getDamageTaken() {
        return damageTaken;
    }

    public void addDamageTaken(double amount) {
        if (amount > 0) this.damageTaken += amount;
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
        return armamentActive && armamentUnlocked;
    }

    public void setArmamentActive(boolean armamentActive) {
        this.armamentActive = armamentActive && armamentUnlocked;
    }

    public boolean isObservationActive() {
        return observationActive && observationUnlocked;
    }

    public void setObservationActive(boolean observationActive) {
        this.observationActive = observationActive && observationUnlocked;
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
        clearFruitFormStates();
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

    public int getActiveGomuGear() {
        if (gomuGear <= 1 || System.currentTimeMillis() >= gomuGearUntilMs) {
            gomuGear = 1;
            return 1;
        }
        return gomuGear;
    }

    public void activateGomuGear(int gear, long durationMs) {
        this.gomuGear = Math.max(1, Math.min(5, gear));
        this.gomuGearUntilMs = (gear <= 1) ? 0L : (System.currentTimeMillis() + Math.max(1000L, durationMs));
    }

    public boolean isGomuSnakeman() {
        return gomuSnakeman;
    }

    public boolean toggleGomuSnakeman() {
        this.gomuSnakeman = !this.gomuSnakeman;
        return this.gomuSnakeman;
    }

    public String getActiveFruitForm() {
        if (activeFruitForm == null || activeFruitForm.isEmpty() || System.currentTimeMillis() >= activeFruitFormUntilMs) {
            activeFruitForm = "";
            return "";
        }
        return activeFruitForm;
    }

    public void activateFruitForm(String formId, long durationMs) {
        this.activeFruitForm = formId != null ? formId : "";
        this.activeFruitFormUntilMs = this.activeFruitForm.isEmpty() ? 0L : (System.currentTimeMillis() + Math.max(1000L, durationMs));
    }

    public void grantFruitFlight(long durationMs) {
        this.fruitFlightUntilMs = System.currentTimeMillis() + Math.max(1000L, durationMs);
        this.fruitFlightGranted = true;
    }

    public boolean isFruitFlightActive() {
        return System.currentTimeMillis() < fruitFlightUntilMs;
    }

    public boolean isFruitFlightGranted() {
        return fruitFlightGranted;
    }

    public void setFruitFlightGranted(boolean fruitFlightGranted) {
        this.fruitFlightGranted = fruitFlightGranted;
        if (!fruitFlightGranted) {
            this.fruitFlightUntilMs = 0L;
        }
    }

    public boolean canUseGoroRevive() {
        return System.currentTimeMillis() >= goroReviveCooldownUntilMs;
    }

    public void markGoroReviveUsed(int cooldownSeconds) {
        this.goroReviveCooldownUntilMs = System.currentTimeMillis() + (cooldownSeconds * 1000L);
    }

    public boolean canUsePhoenixAutoHeal() {
        return System.currentTimeMillis() >= phoenixAutoHealCooldownUntilMs;
    }

    public void markPhoenixAutoHealUsed(int cooldownSeconds) {
        this.phoenixAutoHealCooldownUntilMs = System.currentTimeMillis() + (cooldownSeconds * 1000L);
    }

    public boolean isOpeRoomActive() {
        return System.currentTimeMillis() < opeRoomUntilMs;
    }

    public void activateOpeRoom(long durationMs) {
        this.opeRoomUntilMs = System.currentTimeMillis() + Math.max(1000L, durationMs);
    }

    public void clearFruitFormStates() {
        this.gomuGear = 1;
        this.gomuGearUntilMs = 0L;
        this.activeFruitForm = "";
        this.activeFruitFormUntilMs = 0L;
        this.fruitFlightUntilMs = 0L;
        this.opeRoomUntilMs = 0L;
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
        this.goroReviveCooldownUntilMs = 0L;
        this.phoenixAutoHealCooldownUntilMs = 0L;
        this.fruitNullifiedUntilMs = 0L;
    }

    // =========================================================================
    // HỆ THỐNG CHỦNG TỘC (RACE SYSTEM) GETTERS / SETTERS & TRẠNG THÁI BUFF
    // =========================================================================

    public String getRaceId() { return raceId; }
    public void setRaceId(String raceId) { this.raceId = (raceId != null && !raceId.isBlank()) ? raceId : "none"; }
    public boolean hasRace() { return raceId != null && !raceId.isBlank() && !"none".equalsIgnoreCase(raceId); }

    public boolean hasChosenRace() { return raceChosen; }
    public void setRaceChosen(boolean raceChosen) { this.raceChosen = raceChosen; }

    public String getRaceSubVariant() { return raceSubVariant; }
    public void setRaceSubVariant(String raceSubVariant) { this.raceSubVariant = raceSubVariant != null ? raceSubVariant : ""; }

    public String getActiveTitle() { return activeTitle; }
    public void setActiveTitle(String activeTitle) { this.activeTitle = activeTitle != null ? activeTitle : ""; }

    public boolean isLunarianSpeedMode() { return lunarianSpeedMode; }
    public void setLunarianSpeedMode(boolean lunarianSpeedMode) { this.lunarianSpeedMode = lunarianSpeedMode; }

    public boolean wasFlameFlightGranted() { return flameFlightGranted; }
    public void setFlameFlightGranted(boolean flameFlightGranted) { this.flameFlightGranted = flameFlightGranted; }

    public boolean isAdaptationActive() { return System.currentTimeMillis() < adaptationUntilMs; }
    public void setAdaptationUntilMs(long untilMs) { this.adaptationUntilMs = untilMs; }

    public boolean isCombatInstinctActive() { return System.currentTimeMillis() < combatInstinctUntilMs; }
    public void setCombatInstinctUntilMs(long untilMs) { this.combatInstinctUntilMs = untilMs; }

    public boolean isLimitBreakActive() { return System.currentTimeMillis() < limitBreakUntilMs; }
    public void setLimitBreakUntilMs(long untilMs) { this.limitBreakUntilMs = untilMs; }

    public boolean isBeastStepActive() { return System.currentTimeMillis() < beastStepUntilMs; }
    public void setBeastStepUntilMs(long untilMs) { this.beastStepUntilMs = untilMs; }

    public boolean isSulongActive() { return System.currentTimeMillis() < sulongUntilMs; }
    public void setSulongUntilMs(long untilMs) { this.sulongUntilMs = untilMs; }

    public boolean isFlameGuardActive() { return System.currentTimeMillis() < flameGuardUntilMs; }
    public void setFlameGuardUntilMs(long untilMs) { this.flameGuardUntilMs = untilMs; }

    public boolean isFlameFlightActive() { return System.currentTimeMillis() < flameFlightUntilMs; }
    public void setFlameFlightUntilMs(long untilMs) { this.flameFlightUntilMs = untilMs; }

    public boolean isFlameAwakeningActive() { return System.currentTimeMillis() < flameAwakeningUntilMs; }
    public void setFlameAwakeningUntilMs(long untilMs) { this.flameAwakeningUntilMs = untilMs; }

    public boolean isSkyVisionActive() { return System.currentTimeMillis() < skyVisionUntilMs; }
    public void setSkyVisionUntilMs(long untilMs) { this.skyVisionUntilMs = untilMs; }

    public boolean isThirdEyeVisionActive() { return System.currentTimeMillis() < thirdEyeVisionUntilMs; }
    public void setThirdEyeVisionUntilMs(long untilMs) { this.thirdEyeVisionUntilMs = untilMs; }

    public boolean isMindFocusActive() { return System.currentTimeMillis() < mindFocusUntilMs; }
    public void setMindFocusUntilMs(long untilMs) { this.mindFocusUntilMs = untilMs; }

    public boolean isVoiceOfAllThingsActive() { return System.currentTimeMillis() < voiceOfAllThingsUntilMs; }
    public void setVoiceOfAllThingsUntilMs(long untilMs) { this.voiceOfAllThingsUntilMs = untilMs; }

    public boolean isIronBodyActive() { return System.currentTimeMillis() < ironBodyUntilMs; }
    public void setIronBodyUntilMs(long untilMs) { this.ironBodyUntilMs = untilMs; }

    public boolean isTitanFormActive() { return System.currentTimeMillis() < titanFormUntilMs; }
    public void setTitanFormUntilMs(long untilMs) { this.titanFormUntilMs = untilMs; }

    public boolean isIronWillActive() { return System.currentTimeMillis() < ironWillUntilMs; }
    public void setIronWillUntilMs(long untilMs) { this.ironWillUntilMs = untilMs; }

    public boolean isAncientBloodActive() { return System.currentTimeMillis() < ancientBloodUntilMs; }
    public void setAncientBloodUntilMs(long untilMs) { this.ancientBloodUntilMs = untilMs; }

    public boolean isOniRageActive() { return System.currentTimeMillis() < oniRageUntilMs; }
    public void setOniRageUntilMs(long untilMs) { this.oniRageUntilMs = untilMs; }

    public boolean isDemonSpiritActive() { return System.currentTimeMillis() < demonSpiritUntilMs; }
    public void setDemonSpiritUntilMs(long untilMs) { this.demonSpiritUntilMs = untilMs; }

    public boolean isAwakenedDemonActive() { return System.currentTimeMillis() < awakenedDemonUntilMs; }
    public void setAwakenedDemonUntilMs(long untilMs) { this.awakenedDemonUntilMs = untilMs; }

    public boolean isLongReachActive() { return System.currentTimeMillis() < longReachUntilMs; }
    public void setLongReachUntilMs(long untilMs) { this.longReachUntilMs = untilMs; }

    public boolean isBodyControlActive() { return System.currentTimeMillis() < bodyControlUntilMs; }
    public void setBodyControlUntilMs(long untilMs) { this.bodyControlUntilMs = untilMs; }

    public boolean isLimbMasteryActive() { return System.currentTimeMillis() < limbMasteryUntilMs; }
    public void setLimbMasteryUntilMs(long untilMs) { this.limbMasteryUntilMs = untilMs; }

    public boolean isConquerorAuraActive() { return System.currentTimeMillis() < conquerorAuraUntilMs; }
    public void setConquerorAuraUntilMs(long untilMs) { this.conquerorAuraUntilMs = untilMs; }

    public boolean isStunImmune() { return System.currentTimeMillis() < stunImmunityUntilMs; }
    public void setStunImmunityUntilMs(long untilMs) { this.stunImmunityUntilMs = untilMs; }

    public void clearAllRaceBuffs() {
        this.lunarianSpeedMode = false;
        this.flameFlightGranted = false;
        this.adaptationUntilMs = 0L;
        this.combatInstinctUntilMs = 0L;
        this.limitBreakUntilMs = 0L;
        this.beastStepUntilMs = 0L;
        this.sulongUntilMs = 0L;
        this.flameGuardUntilMs = 0L;
        this.flameFlightUntilMs = 0L;
        this.flameAwakeningUntilMs = 0L;
        this.skyVisionUntilMs = 0L;
        this.thirdEyeVisionUntilMs = 0L;
        this.mindFocusUntilMs = 0L;
        this.voiceOfAllThingsUntilMs = 0L;
        this.ironBodyUntilMs = 0L;
        this.titanFormUntilMs = 0L;
        this.ironWillUntilMs = 0L;
        this.ancientBloodUntilMs = 0L;
        this.oniRageUntilMs = 0L;
        this.demonSpiritUntilMs = 0L;
        this.awakenedDemonUntilMs = 0L;
        this.longReachUntilMs = 0L;
        this.bodyControlUntilMs = 0L;
        this.limbMasteryUntilMs = 0L;
    }
}
