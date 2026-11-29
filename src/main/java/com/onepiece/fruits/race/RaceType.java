package com.onepiece.fruits.race;

import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Material;

import java.util.List;

public enum RaceType {
    HUMAN(
            "human", "Human", "Nhân Tộc",
            "Common", NamedTextColor.WHITE, "Đa dụng / Cân bằng",
            "Human Potential", "Giảm 5% hồi chiêu kỹ năng chủng tộc, không điểm yếu đặc biệt, kết hợp tốt mọi Haki.",
            "Adaptation", "Tăng 10% hiệu quả kỹ năng trong 6 giây.", 45.0,
            "Combat Instinct", "Tăng 5% tốc độ di chuyển trong 5 giây.", 35.0,
            "Limit Break", "Tăng 10% sát thương trong 6 giây (chỉ kích hoạt khi HP dưới 30%).", 90.0,
            "Human Overdrive", "Kích hoạt tiềm năng tối đa: +12% sát thương, +8% tốc độ & hào quang chiến binh 12 giây.", 120.0,
            "Human Warrior", "Võ Sư Hắc Ám (Human Boss)", "warrior_crest", "Huy Hiệu Chiến Binh",
            1.0, Material.IRON_CHESTPLATE,
            List.of("Linh hoạt mọi tình huống", "Kết hợp tốt mọi loại Haki", "Không bị hạn chế môi trường"),
            List.of("Không có khả năng đặc biệt nổi trội", "Phụ thuộc nhiều vào kỹ năng cá nhân"),
            List.of("Tiêu diệt 30 quái vật", "Thu thập 20 Huy Hiệu Chiến Binh", "Thắng 3 trận PvP", "Đánh bại 1 Boss", "Hoàn thành thử thách sinh tồn")
    ),
    FISHMAN(
            "fishman", "Fish-Man", "Người Cá",
            "Rare", NamedTextColor.AQUA, "Cận chiến / Dưới nước / Sức mạnh thể chất",
            "Fish-Man Physiology", "+40% tốc độ bơi (khi không ăn Trái), thở dưới nước, +10% sát thương cận chiến dưới nước. (Ăn Trái Ác Quỷ vẫn chịu lời nguyền biển!)",
            "Fish-Man Karate", "Tung sóng xung kích nước đẩy lùi & gây sát thương (mạnh hơn khi ở dưới nước).", 20.0,
            "Water Dash", "Lướt nhanh về phía trước gây sát thương va chạm.", 25.0,
            "Ocean Pressure", "Tạo vùng áp lực nước xung quanh gây sát thương & làm chậm đối thủ.", 45.0,
            "Abyssal Sovereign", "Thức tỉnh Thủy Thần 15s: nâng cấp Fish-Man Karate, +15% sát thương nước & sóng áp lực.", 120.0,
            "Ocean Warrior", "Sea Guardian", "ocean_crystal", "Ocean Crystal",
            1.04, Material.HEART_OF_THE_SEA,
            List.of("Bơi nhanh & thở dưới nước", "Chiến đấu dưới nước cực mạnh", "Cận chiến ổn định"),
            List.of("Không chống chịu vượt trội trên cạn", "Chiêu nước yếu hơn ở môi trường khô", "Ăn Trái Ác Quỷ vẫn chịu lời nguyền biển"),
            List.of("Bơi tổng cộng 500 block", "Tiêu diệt 15 sinh vật dưới nước", "Thu thập 20 Ocean Crystal", "Đánh bại Sea Guardian", "Hoàn thành thử thách dưới biển")
    ),
    MINK(
            "mink", "Mink", "Tộc Thú",
            "Epic", NamedTextColor.LIGHT_PURPLE, "Tốc độ / Điện / Cơ động",
            "Electro Body", "+7% tốc độ di chuyển, +5% tốc độ tấn công, có xác suất giật điện Electro khi đánh trúng.",
            "Electro", "Phóng điện vào mục tiêu phía trước gây sát thương điện & làm chậm ngắn.", 20.0,
            "Beast Step", "Tăng 20% tốc độ di chuyển trong 5 giây.", 30.0,
            "Claw Strike", "Tung chuỗi đòn móng vuốt tốc độ cao gây sát thương liên hoàn.", 35.0,
            "Sulong", "Biến đổi Sulong 15s: tăng tốc độ, tăng mạnh sát thương Electro, tăng né tránh & hào quang trăng bạc!", 120.0,
            "Moon Warrior", "Moon Guardian", "electro_crystal", "Electro Crystal",
            1.0, Material.LIGHTNING_ROD,
            List.of("Tốc độ & truy đuổi vượt trội", "Sát thương điện liên tục", "Sulong bùng nổ mạnh mẽ"),
            List.of("Chống chịu thấp", "Dễ bị hạ nếu bị khống chế", "Sulong hồi chiêu dài (120s)"),
            List.of("Thu thập 20 Electro Crystal", "Tiêu diệt 25 quái vật", "Di chuyển tổng cộng 1.000 block", "Đánh bại Moon Guardian", "Hoàn thành thử thách dưới ánh trăng")
    ),
    LUNARIAN(
            "lunarian", "Lunarian", "Nguyệt Nhân",
            "Legendary", NamedTextColor.RED, "Phòng thủ / Lửa / Sinh tồn",
            "Ancient Flame", "Ngọn lửa đặc trưng sau lưng, kháng lửa, chuyển Defense Mode (+20% thủ/-10% tốc) ↔ Speed Mode (+15% tốc/tắt giảm thủ).",
            "Flame Guard", "Tạo lớp bảo vệ lửa giảm 25% sát thương nhận vào trong 4 giây.", 45.0,
            "Flame Burst", "Tạo vụ nổ lửa xung quanh gây sát thương & đẩy lùi đối thủ.", 30.0,
            "Flame Flight", "Bật đôi cánh hỏa diệm bay trong 5 giây (không bay vô hạn).", 60.0,
            "Ancient Flame Awakening", "Thức tỉnh Hỏa Đế 15s: cường hóa lửa sau lưng, nâng cấp Flame Burst & kiểm soát Flame Mode tối ưu.", 120.0,
            "Flame Emperor", "Ancient Guardian", "flame_core", "Flame Core",
            1.05, Material.BLAZE_POWDER,
            List.of("Chống chịu cực cao & kháng lửa", "Có kỹ năng bay 5 giây", "Chuyển đổi linh hoạt Phòng Thủ / Tốc Độ"),
            List.of("Chậm trong Defense Mode", "Không thể giữ phòng thủ tối đa liên tục", "Phụ thuộc quản lý trạng thái lửa"),
            List.of("Thu thập 3 Flame Core", "Tiêu diệt 30 quái vật", "Hoàn thành Flame Trial", "Đánh bại Ancient Guardian", "Khám phá Flame Temple")
    ),
    SKYPIEAN(
            "skypiean", "Skypiean", "Người Trời",
            "Rare", NamedTextColor.YELLOW, "Không chiến / Cơ động / Hỗ trợ",
            "Sky Born", "Giảm 45% sát thương rơi, tăng nhảy cao, giữ Shift trên không để lướt + đôi cánh trắng sau lưng.",
            "Sky Jump", "Bật nhảy vọt cực cao lên không trung.", 20.0,
            "Cloud Step", "Tạo đệm mây nâng bước & lướt né tránh nhanh trên không.", 30.0,
            "Sky Vision", "Phát hiện & đánh dấu mục tiêu xung quanh trong 8 giây.", 50.0,
            "Vearth Ascendant", "Thức tỉnh Thần Không 15s: tăng tốc độ lướt không trung, giảm hồi Sky Jump & mở rộng Sky Vision.", 120.0,
            "Sky Warrior", "Sky Guardian", "cloud_fragment", "Cloud Fragment",
            1.0, Material.FEATHER,
            List.of("Cơ động địa hình cao & né tốt", "Giảm mạnh sát thương rơi", "Ưu thế tuyệt đối trên không"),
            List.of("Sát thương cơ bản thấp", "Bị hạn chế trong không gian hẹp", "Chống chịu trung bình"),
            List.of("Khám phá 5 địa điểm trên cao", "Thu thập 15 Cloud Fragment", "Di chuyển 500 block trên không", "Đánh bại Sky Guardian", "Hoàn thành Sky Trial")
    ),
    THREE_EYE(
            "three_eye", "Three-Eye Tribe", "Tộc Ba Mắt",
            "Epic", NamedTextColor.DARK_PURPLE, "Cảm nhận / Phát hiện / Hỗ trợ",
            "Third Eye", "Tăng phạm vi phát hiện mục tiêu, phát hiện kẻ tàng hình trong 12m, Con Mắt Thứ Ba phát sáng trên trán.",
            "Third Eye Vision", "Phát hiện & định vị mục tiêu xung quanh trong 6 giây.", 40.0,
            "Mind Focus", "Tăng cảm nhận chuyển động đối thủ & tăng tỷ lệ né đòn trong 6 giây.", 35.0,
            "Ancient Perception", "Mở rộng phạm vi cảm nhận 48m, nhận biết đồng loạt nhiều mục tiêu & Boss.", 60.0,
            "Voice of All Things", "Thức tỉnh Tiếng Nói Vạn Vật 15s: phát hiện thực thể đặc biệt, Boss & rương kho báu trong 64m.", 120.0,
            "Ancient Seer", "Ancient Seer", "ancient_artifact", "Ancient Artifact",
            1.0, Material.ENDER_EYE,
            List.of("Phát hiện mục tiêu & săn Boss cực tốt", "Hỗ trợ đồng đội hiệu quả", "Phát hiện kẻ ẩn nấp/tàng hình"),
            List.of("Phòng thủ thấp", "Sát thương trực tiếp không cao", "Không hợp cận chiến kéo dài"),
            List.of("Tìm 10 Ancient Artifact", "Khám phá 3 tàn tích/công trình", "Phát hiện 20 mục tiêu", "Đánh bại Ancient Seer", "Hoàn thành Mind Trial")
    ),
    GIANT(
            "giant", "Giant", "Người Khổng Lồ",
            "Legendary", NamedTextColor.GOLD, "Tank / Sát thương diện rộng",
            "Giant Physiology", "+15% máu tối đa, +8% sát thương cận chiến, -5% tốc độ di chuyển, thân hình khổng lồ 1.35x.",
            "Giant Smash", "Đập mạnh xuống mặt đất tạo sóng chấn động diện rộng.", 25.0,
            "Iron Body", "Giảm 20% sát thương nhận vào trong 5 giây.", 50.0,
            "Titan Roar", "Phát tiếng gầm làm chậm & yếu toàn bộ đối thủ xung quanh.", 60.0,
            "Titan Form", "Thức tỉnh Hình Thái Khổng Lồ 15s: phóng to 1.60x, nâng cấp Giant Smash & tăng mạnh chống chịu.", 120.0,
            "Titan Warrior", "Ancient Titan", "giant_stone", "Giant Stone",
            1.35, Material.ANVIL,
            List.of("Máu rất cao & chống chịu mạnh", "Sát thương diện rộng cực tốt", "Kiểm soát giao tranh áp đảo"),
            List.of("Di chuyển chậm (-5%)", "Khó truy đuổi mục tiêu cơ động", "Dễ bị né tránh"),
            List.of("Tiêu diệt 50 quái vật", "Thu thập 30 Giant Stone", "Đánh bại 3 Boss", "Hoàn thành Giant Strength Trial", "Đánh bại Ancient Titan")
    ),
    BUCCANEER(
            "buccaneer", "Buccaneer", "Tộc Buccaneer",
            "Legendary", NamedTextColor.DARK_AQUA, "Sức mạnh / Chống chịu / Đấu sĩ",
            "Buccaneer Blood", "+10% sát thương cận chiến, +8% máu tối đa, giảm 8% sát thương vật lý nhận vào, thân hình cao lớn 1.18x.",
            "Heavy Punch", "Tung cú đấm uy lực gây sát thương lớn lên một mục tiêu.", 20.0,
            "Iron Will", "Giảm 20% sát thương nhận vào trong 5 giây.", 50.0,
            "Shockwave", "Tạo sóng xung kích phía trước gây sát thương & đẩy lùi đối thủ.", 35.0,
            "Ancient Blood", "Thức tỉnh Huyết Thống Cổ Đại 15s: cường hóa cận chiến, tăng chống chịu & nâng cấp Shockwave.", 120.0,
            "Ancient Warrior", "Colossal Guardian", "ancient_core", "Ancient Core",
            1.18, Material.NETHERITE_CHESTPLATE,
            List.of("Sức mạnh vật lý rất cao", "Chống chịu bền bỉ", "Giao tranh trực diện cực mạnh"),
            List.of("Tốc độ di chuyển thấp", "Ít kỹ năng cơ động", "Dễ bị cấu rỉa từ xa"),
            List.of("Tiêu diệt 40 quái vật", "Gây tổng cộng 10.000 sát thương", "Thu thập 20 Ancient Core", "Đánh bại Colossal Guardian", "Hoàn thành Buccaneer Trial")
    ),
    ONI(
            "oni", "Oni", "Tộc Quỷ",
            "Legendary", NamedTextColor.DARK_RED, "Berserker / Đấu sĩ / Sát thương",
            "Demon Blood", "+8% sát thương cận chiến, +5% máu tối đa, khi HP < 30% tăng +5% tốc độ + cặp sừng quỷ trên đầu.",
            "Oni Rage", "Cuồng nộ 8 giây: +15% sát thương nhưng giảm 10% phòng thủ.", 60.0,
            "Demon Smash", "Tung đòn đập mạnh gây sát thương & làm choáng ngắn (có chống stunlock).", 35.0,
            "Demon Spirit", "Tăng mạnh chống chịu trong 5 giây (mạnh hơn khi HP thấp).", 90.0,
            "Awakened Demon", "Thức tỉnh Quỷ Vương 15s: nâng cấp Oni Rage & Demon Smash, hào quang Quỷ Vương đỏ-đen rực rỡ!", 120.0,
            "Demon King", "Oni Guardian", "demon_horn", "Demon Horn",
            1.12, Material.NETHERITE_AXE,
            List.of("Sát thương cận chiến cực cao", "Lật ngược tình thế khi HP thấp", "Rất mạnh giao tranh trực diện"),
            List.of("Giảm phòng thủ khi bật Oni Rage", "Dễ bị cấu rỉa từ xa", "Phụ thuộc thời điểm kích chiêu"),
            List.of("Thắng 10 trận PvP", "Gây 15.000 sát thương", "Thu thập 5 Demon Horn", "Đánh bại Oni Guardian", "Hoàn thành Demon Trial")
    ),
    LONG_TRIBE(
            "long_tribe", "Long Tribe", "Tộc Hình Thể Đặc Biệt",
            "Epic", NamedTextColor.GREEN, "Tầm đánh / Khống chế / Chiến thuật",
            "Unique Physiology", "Longarm / Longleg / Snakeneck: +10% tầm đánh cận chiến, kiểm soát khoảng cách & +6% né tránh.",
            "Long Reach", "Tăng mạnh tầm đánh cận chiến trong 6 giây.", 35.0,
            "Extended Strike", "Tung đòn đánh vật lý tầm xa 10 block đẩy lùi mục tiêu.", 25.0,
            "Body Control", "Tăng né tránh & giảm 15% sát thương nhận vào trong 4 giây.", 50.0,
            "Limb Mastery", "Thức tỉnh Hình Thể 15s: mở rộng tầm đánh cực đại, cường hóa Extended Strike & phản xạ né tránh.", 120.0,
            "Long Warrior", "Long Tribe Guardian", "ancient_bone", "Ancient Bone",
            1.03, Material.BONE,
            List.of("Tầm đánh xa nhất trong cận chiến", "Kiểm soát khoảng cách tốt", "Cấu rỉa khó chịu"),
            List.of("Sát thương bộc phát không cao", "Chống chịu trung bình", "Gặp khó khi bị áp sát dồn lực"),
            List.of("Đánh trúng 50 mục tiêu", "Thu thập 20 Ancient Bone", "Thắng 5 trận PvP", "Đánh bại Long Tribe Guardian", "Hoàn thành Body Control Trial")
    );

    private final String id;
    private final String englishName;
    private final String vietnameseName;
    private final String rarityLabel;
    private final NamedTextColor color;
    private final String playstyle;
    private final String passiveName;
    private final String passiveSummary;
    private final String skill1Name;
    private final String skill1Desc;
    private final double skill1Cd;
    private final String skill2Name;
    private final String skill2Desc;
    private final double skill2Cd;
    private final String skill3Name;
    private final String skill3Desc;
    private final double skill3Cd;
    private final String awakeningName;
    private final String awakeningDesc;
    private final double awakeningCd;
    private final String titleName;
    private final String bossName;
    private final String materialId;
    private final String materialName;
    private final double baseScale;
    private final Material iconMaterial;
    private final List<String> advantages;
    private final List<String> disadvantages;
    private final List<String> questDescriptions;

    RaceType(String id, String englishName, String vietnameseName, String rarityLabel, NamedTextColor color,
             String playstyle, String passiveName, String passiveSummary,
             String skill1Name, String skill1Desc, double skill1Cd,
             String skill2Name, String skill2Desc, double skill2Cd,
             String skill3Name, String skill3Desc, double skill3Cd,
             String awakeningName, String awakeningDesc, double awakeningCd,
             String titleName, String bossName, String materialId, String materialName,
             double baseScale, Material iconMaterial,
             List<String> advantages, List<String> disadvantages, List<String> questDescriptions) {
        this.id = id;
        this.englishName = englishName;
        this.vietnameseName = vietnameseName;
        this.rarityLabel = rarityLabel;
        this.color = color;
        this.playstyle = playstyle;
        this.passiveName = passiveName;
        this.passiveSummary = passiveSummary;
        this.skill1Name = skill1Name;
        this.skill1Desc = skill1Desc;
        this.skill1Cd = skill1Cd;
        this.skill2Name = skill2Name;
        this.skill2Desc = skill2Desc;
        this.skill2Cd = skill2Cd;
        this.skill3Name = skill3Name;
        this.skill3Desc = skill3Desc;
        this.skill3Cd = skill3Cd;
        this.awakeningName = awakeningName;
        this.awakeningDesc = awakeningDesc;
        this.awakeningCd = awakeningCd;
        this.titleName = titleName;
        this.bossName = bossName;
        this.materialId = materialId;
        this.materialName = materialName;
        this.baseScale = baseScale;
        this.iconMaterial = iconMaterial;
        this.advantages = advantages;
        this.disadvantages = disadvantages;
        this.questDescriptions = questDescriptions;
    }

    public String getId() { return id; }
    public String getEnglishName() { return englishName; }
    public String getEnName() { return englishName; }
    public String getVietnameseName() { return vietnameseName; }
    public String getViName() { return vietnameseName; }
    public String getRarityLabel() { return rarityLabel; }
    public NamedTextColor getColor() { return color; }
    public String getPlaystyle() { return playstyle; }
    public String getPassiveName() { return passiveName; }
    public String getPassiveSummary() { return passiveSummary; }
    public String getSkill1Name() { return skill1Name; }
    public String getSkill1Desc() { return skill1Desc; }
    public double getSkill1Cd() { return skill1Cd; }
    public String getSkill2Name() { return skill2Name; }
    public String getSkill2Desc() { return skill2Desc; }
    public double getSkill2Cd() { return skill2Cd; }
    public String getSkill3Name() { return skill3Name; }
    public String getSkill3Desc() { return skill3Desc; }
    public double getSkill3Cd() { return skill3Cd; }
    public String getAwakeningName() { return awakeningName; }
    public String getAwakeningDesc() { return awakeningDesc; }
    public double getAwakeningCd() { return awakeningCd; }
    public String getTitleName() { return titleName; }
    public String getBossName() { return bossName; }
    public String getMaterialId() { return materialId; }
    public String getMaterialName() { return materialName; }
    public double getBaseScale() { return baseScale; }
    public Material getIconMaterial() { return iconMaterial; }
    public List<String> getAdvantages() { return advantages; }
    public List<String> getDisadvantages() { return disadvantages; }
    public List<String> getQuestDescriptions() { return questDescriptions; }

    public String getSkillName(int slot) {
        return switch (slot) {
            case 1 -> skill1Name;
            case 2 -> skill2Name;
            case 3 -> skill3Name;
            case 4 -> awakeningName;
            default -> skill1Name;
        };
    }

    public String getSkillDesc(int slot) {
        return switch (slot) {
            case 1 -> skill1Desc;
            case 2 -> skill2Desc;
            case 3 -> skill3Desc;
            case 4 -> awakeningDesc;
            default -> skill1Desc;
        };
    }

    public double getSkillBaseCooldown(int slot) {
        return switch (slot) {
            case 1 -> skill1Cd;
            case 2 -> skill2Cd;
            case 3 -> skill3Cd;
            case 4 -> awakeningCd;
            default -> skill1Cd;
        };
    }

    public double getSkillCooldown(int slot) {
        return getSkillBaseCooldown(slot);
    }

    public static String getEvolutionLabel(int tier) {
        return switch (tier) {
            case 1 -> "I - BASIC";
            case 2 -> "II - ADVANCED";
            case 3 -> "III - ELITE";
            default -> "IV - AWAKENED";
        };
    }

    public static String getEvolutionRoman(int tier) {
        return switch (tier) {
            case 1 -> "I";
            case 2 -> "II";
            case 3 -> "III";
            default -> "IV";
        };
    }

    public static String getMasteryRankName(int masteryLevel) {
        return switch (masteryLevel) {
            case 1 -> "Beginner";
            case 2 -> "Fighter";
            case 3 -> "Warrior";
            case 4 -> "Expert";
            case 5 -> "Master";
            default -> "Awakened";
        };
    }

    public static RaceType fromId(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String clean = raw.trim().toLowerCase().replace("-", "_").replace(" ", "_");
        for (RaceType r : values()) {
            if (r.id.equalsIgnoreCase(clean) || r.englishName.equalsIgnoreCase(raw.trim())) {
                return r;
            }
        }
        return switch (clean) {
            case "fish_man", "nguoi_ca" -> FISHMAN;
            case "three_eye_tribe", "ba_mat" -> THREE_EYE;
            case "long", "longarm", "longleg", "snakeneck" -> LONG_TRIBE;
            case "nguoi_troi" -> SKYPIEAN;
            case "nguyet_nhan" -> LUNARIAN;
            case "khong_lo" -> GIANT;
            case "quy" -> ONI;
            default -> null;
        };
    }
}
