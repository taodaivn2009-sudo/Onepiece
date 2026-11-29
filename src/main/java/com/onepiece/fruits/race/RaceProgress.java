package com.onepiece.fruits.race;

import java.time.LocalDate;

public final class RaceProgress {

    private final String raceId;
    private int evolutionTier; // 1=BASIC, 2=ADVANCED, 3=ELITE, 4=AWAKENED
    private int masteryLevel;  // 1=Beginner .. 6=Awakened (capped, never infinite)
    private double masteryXp;
    private int coreQuestMask; // bit 0..4 for 5 race quests
    private int questsCompleted;
    private double q1;
    private double q2;
    private double q3;
    private double q4;
    private double q5;
    private boolean bossDefeated;
    private boolean awakeningBossDefeated;
    private boolean hiddenQuestDone;
    private String dailyDate;
    private int dailyProgress;
    private boolean dailyClaimed;

    public RaceProgress(String raceId, int evolutionTier, int masteryLevel, double masteryXp,
                        int coreQuestMask, int questsCompleted,
                        double q1, double q2, double q3, double q4, double q5,
                        boolean bossDefeated, boolean awakeningBossDefeated, boolean hiddenQuestDone,
                        String dailyDate, int dailyProgress, boolean dailyClaimed) {
        this.raceId = raceId;
        this.evolutionTier = Math.max(1, Math.min(4, evolutionTier));
        this.masteryLevel = Math.max(1, Math.min(6, masteryLevel));
        this.masteryXp = Math.max(0.0, masteryXp);
        this.coreQuestMask = coreQuestMask;
        this.questsCompleted = Math.max(0, questsCompleted);
        this.q1 = Math.max(0.0, q1);
        this.q2 = Math.max(0.0, q2);
        this.q3 = Math.max(0.0, q3);
        this.q4 = Math.max(0.0, q4);
        this.q5 = Math.max(0.0, q5);
        this.bossDefeated = bossDefeated;
        this.awakeningBossDefeated = awakeningBossDefeated;
        this.hiddenQuestDone = hiddenQuestDone;
        this.dailyDate = dailyDate != null ? dailyDate : "";
        this.dailyProgress = Math.max(0, dailyProgress);
        this.dailyClaimed = dailyClaimed;
    }

    public static RaceProgress createInitial(String raceId) {
        return new RaceProgress(raceId, 1, 1, 0.0, 0, 0,
                0, 0, 0, 0, 0,
                false, false, false,
                LocalDate.now().toString(), 0, false);
    }

    public String getRaceId() { return raceId; }
    public int getEvolutionTier() { return evolutionTier; }
    public void setEvolutionTier(int tier) { this.evolutionTier = Math.max(1, Math.min(4, tier)); }
    public String getEvolutionName() { return RaceType.getEvolutionLabel(evolutionTier); }

    public int getMasteryLevel() { return masteryLevel; }
    public void setMasteryLevel(int lvl) { this.masteryLevel = Math.max(1, Math.min(6, lvl)); }
    public String getMasteryTitle() { return RaceType.getMasteryRankName(masteryLevel); }

    public double getMasteryXp() { return masteryXp; }
    public void setMasteryXp(double xp) { this.masteryXp = Math.max(0.0, xp); }

    public double getXpForNextMastery() {
        return 120.0 + ((masteryLevel - 1) * 140.0);
    }

    public boolean addMasteryXp(double amount) {
        if (amount <= 0.0 || masteryLevel >= 6) return false;
        this.masteryXp += amount;
        boolean leveled = false;
        while (masteryLevel < 6 && masteryXp >= getXpForNextMastery()) {
            masteryXp -= getXpForNextMastery();
            masteryLevel++;
            leveled = true;
        }
        if (masteryLevel >= 6) {
            masteryXp = 0.0;
        }
        return leveled;
    }

    /**
     * Hiệu quả kỹ năng chủng tộc từ Mastery (Capped tối đa +12%, không tăng vô hạn).
     */
    public double getSkillEfficiencyMultiplier() {
        double bonus = 0.0;
        if (masteryLevel >= 2) bonus += 0.05; // Fighter
        if (masteryLevel >= 4) bonus += 0.05; // Expert
        if (evolutionTier >= 3) bonus += 0.02; // Elite
        return 1.0 + Math.min(0.12, bonus);
    }

    /**
     * Hệ số giảm hồi chiêu chủng tộc (Human Potential -5%, Mastery Warrior -4%, capped tối đa -14%).
     */
    public double getCooldownMultiplier(RaceType race) {
        double red = 0.0;
        if (race == RaceType.HUMAN) {
            red += (evolutionTier >= 2 ? 0.08 : 0.05);
        }
        if (masteryLevel >= 3) {
            red += 0.04; // Warrior rank
        }
        if (evolutionTier >= 4) {
            red += 0.02;
        }
        return Math.max(0.86, 1.0 - red);
    }

    public boolean isSkillSlotUnlocked(int slot) {
        return switch (slot) {
            case 1 -> evolutionTier >= 1;
            case 2 -> evolutionTier >= 2;
            case 3 -> evolutionTier >= 3;
            case 4 -> evolutionTier >= 4;
            default -> false;
        };
    }

    public int getCoreQuestMask() { return coreQuestMask; }
    public boolean isCoreQuestDone(int index) {
        return (coreQuestMask & (1 << index)) != 0;
    }

    public boolean markCoreQuestDone(int index) {
        if (isCoreQuestDone(index)) return false;
        coreQuestMask |= (1 << index);
        questsCompleted++;
        return true;
    }

    public int getCoreQuestsCompletedCount() {
        return Integer.bitCount(coreQuestMask & 0x1F);
    }

    public int getQuestsCompleted() { return questsCompleted; }
    public void setQuestsCompleted(int questsCompleted) { this.questsCompleted = Math.max(0, questsCompleted); }
    public void incrementQuestsCompleted() { this.questsCompleted++; }

    public double getQuestCounter(int idx) {
        return switch (idx) {
            case 0 -> q1;
            case 1 -> q2;
            case 2 -> q3;
            case 3 -> q4;
            case 4 -> q5;
            default -> 0.0;
        };
    }

    public void setQuestCounter(int idx, double val) {
        double safe = Math.max(0.0, val);
        switch (idx) {
            case 0 -> q1 = safe;
            case 1 -> q2 = safe;
            case 2 -> q3 = safe;
            case 3 -> q4 = safe;
            case 4 -> q5 = safe;
            default -> {
            }
        }
    }

    public double getQ1() { return q1; }
    public double getQ2() { return q2; }
    public double getQ3() { return q3; }
    public double getQ4() { return q4; }
    public double getQ5() { return q5; }

    public boolean isBossDefeated() { return bossDefeated; }
    public void setBossDefeated(boolean bossDefeated) { this.bossDefeated = bossDefeated; }

    public boolean isAwakeningBossDefeated() { return awakeningBossDefeated; }
    public void setAwakeningBossDefeated(boolean awakeningBossDefeated) { this.awakeningBossDefeated = awakeningBossDefeated; }

    public boolean isHiddenQuestDone() { return hiddenQuestDone; }
    public void setHiddenQuestDone(boolean hiddenQuestDone) { this.hiddenQuestDone = hiddenQuestDone; }

    public void ensureDailyFresh() {
        String today = LocalDate.now().toString();
        if (!today.equals(this.dailyDate)) {
            this.dailyDate = today;
            this.dailyProgress = 0;
            this.dailyClaimed = false;
        }
    }

    public String getDailyDate() { return dailyDate; }
    public int getDailyProgress() { ensureDailyFresh(); return dailyProgress; }
    public void addDailyProgress(int delta) {
        ensureDailyFresh();
        this.dailyProgress = Math.min(15, this.dailyProgress + Math.max(0, delta));
    }
    public boolean isDailyClaimed() { ensureDailyFresh(); return dailyClaimed; }
    public void setDailyClaimed(boolean dailyClaimed) { ensureDailyFresh(); this.dailyClaimed = dailyClaimed; }
}
