import { ProjectFile } from './javaCoreFiles';

export function generateRaceFiles(): ProjectFile[] {
  return [
    {
      path: 'src/main/java/com/onepiece/fruits/race/RaceType.java',
      language: 'java',
      category: 'java',
      description: 'Định nghĩa đầy đủ 10 Chủng Tộc GrandLine One Piece (Độ hiếm, Nội tại, 3 Kỹ năng, Thức tỉnh, 5 Nhiệm vụ, Nguyên liệu, Boss, Danh hiệu & Tỉ lệ cơ thể).',
      content: `package com.onepiece.fruits.race;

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
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/race/RaceProgress.java',
      language: 'java',
      category: 'java',
      description: 'Tiến trình lưu riêng cho từng Chủng Tộc (Tiến hóa Cấp I-IV, Mastery Lv.1-6, 5 Nhiệm vụ cốt lõi, Nhiệm vụ ngày, Boss & Bí mật) — không mất khi đổi chủng tộc.',
      content: `package com.onepiece.fruits.race;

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

    public int getMasteryLevel() { return masteryLevel; }
    public void setMasteryLevel(int lvl) { this.masteryLevel = Math.max(1, Math.min(6, lvl)); }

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
    public String getEvolutionName() { return RaceType.getEvolutionLabel(evolutionTier); }
    public String getMasteryTitle() { return RaceType.getMasteryRankName(masteryLevel); }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/manager/VisualAuraManager.java',
      language: 'java',
      category: 'java',
      description: 'Động cơ hiển thị ngoại hình 3D thật cho 10 Trái Zoan Biến Hình (kèm Attribute.SCALE), 3 loại Haki (Vũ Trang bọc tay đen-đỏ, Quan Sát vòng mắt lam, Bá Vương tia sét đỏ-đen), Logia & 10 Chủng Tộc.',
      content: `package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.DevilFruit;
import com.onepiece.fruits.model.FruitType;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import org.bukkit.Bukkit;
import org.bukkit.Color;
import org.bukkit.Location;
import org.bukkit.Particle;
import org.bukkit.World;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.entity.Player;
import org.bukkit.scheduler.BukkitRunnable;
import org.bukkit.scheduler.BukkitTask;
import org.bukkit.util.Vector;

public final class VisualAuraManager {

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private BukkitTask auraTask;
    private int frame = 0;

    public VisualAuraManager(OnePiecePlugin plugin, FruitManager fruitManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
    }

    public void start() {
        stop();
        if (!plugin.getConfig().getBoolean("races.visual-aura-enabled", true)) {
            return;
        }
        // Chạy mỗi 4 tick (5 khung hình/giây) với force=true để hiển thị mượt trên cả PC & PE/Bedrock
        this.auraTask = new BukkitRunnable() {
            @Override
            public void run() {
                frame++;
                for (Player player : Bukkit.getOnlinePlayers()) {
                    if (player.isDead() || !player.isValid()) continue;
                    PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
                    if (profile == null) continue;
                    renderAllVisuals(player, profile);
                }
            }
        }.runTaskTimer(plugin, 10L, 4L);
    }

    public void stop() {
        if (auraTask != null) {
            auraTask.cancel();
            auraTask = null;
        }
    }

    /**
     * Đồng bộ kích thước cơ thể thật (Attribute.SCALE — Paper 1.21+/26.3, hiển thị tốt cả PC & PE/Geyser)
     * kết hợp giữa Chủng Tộc (Giant 1.35x / Titan 1.60x, Buccaneer 1.18x, Oni 1.12x) và Biến Hình Zoan (lên tới 1.75x Đại Phật!).
     */
    public void updatePlayerScale(Player player, PlayerProfile profile) {
        if (player == null || profile == null) return;
        AttributeInstance scaleAttr = player.getAttribute(Attribute.SCALE);
        if (scaleAttr == null) return;

        double targetScale = 1.0;
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race != null) {
            targetScale = race.getBaseScale();
            if (race == RaceType.GIANT && profile.isTitanFormActive()) {
                targetScale = 1.60;
            }
        }

        if (profile.isZoanHybridActive() && !profile.isSubmergedInDeepWater() && !profile.isFruitNullified()) {
            double zoanScale = getZoanScale(profile.getFruitId());
            targetScale = Math.max(targetScale, zoanScale);
        }

        if (!profile.isSubmergedInDeepWater() && !profile.isFruitNullified()) {
            if ("gomu_gomu".equalsIgnoreCase(profile.getFruitId())) {
                int gear = profile.getActiveGomuGear();
                double gearScale = switch (gear) {
                    case 3 -> 1.28;
                    case 4 -> profile.isGomuSnakeman() ? 1.22 : 1.38;
                    case 5 -> 1.24;
                    default -> 1.0;
                };
                targetScale = Math.max(targetScale, gearScale);
            }
            String form = profile.getActiveFruitForm();
            if (!form.isEmpty()) {
                double formScale = switch (form) {
                    case "goro_amaru" -> 1.45;
                    case "doku_demon" -> 1.42;
                    case "yuki_monster" -> 1.32;
                    case "gasu_shinokuni" -> 1.25;
                    case "neko_awakened" -> 1.30;
                    case "giraffe_awakened" -> 1.42;
                    case "seiryu_flame_dragon" -> 1.72;
                    default -> 1.0;
                };
                targetScale = Math.max(targetScale, formScale);
            }
        }

        targetScale = Math.max(0.85, Math.min(1.85, targetScale));
        if (Math.abs(scaleAttr.getBaseValue() - targetScale) > 0.01) {
            scaleAttr.setBaseValue(targetScale);
        }
    }

    private double getZoanScale(String fruitId) {
        if (fruitId == null) return 1.0;
        return switch (fruitId.toLowerCase()) {
            case "neko_leopard" -> 1.18;
            case "tori_falcon" -> 1.08;
            case "inu_wolf" -> 1.18;
            case "ushi_giraffe" -> 1.32;
            case "ryu_pteranodon" -> 1.28;
            case "zou_mammoth" -> 1.52;
            case "tori_phoenix" -> 1.16;
            case "uo_seiryu" -> 1.48;
            case "hito_daibutsu" -> 1.75;
            case "inu_okuchi" -> 1.28;
            default -> 1.12;
        };
    }

    private void renderAllVisuals(Player player, PlayerProfile profile) {
        // Cập nhật scale mỗi 3 khung (0.6s) phòng trường hợp hết thời gian Titan/Zoan
        if (frame % 3 == 0) {
            updatePlayerScale(player, profile);
        }

        World world = player.getWorld();
        Location base = player.getLocation();
        double yawRad = Math.toRadians(base.getYaw());
        Vector forward = new Vector(-Math.sin(yawRad), 0, Math.cos(yawRad)).normalize();
        Vector right = new Vector(-Math.cos(yawRad), 0, -Math.sin(yawRad)).normalize();

        // 1. HIỂN THỊ HAKI (Vũ Trang / Quan Sát / Bá Vương)
        if (profile.isArmamentActive()) {
            renderArmamentHaki(world, base, forward, right, profile.getArmamentLevel());
        }
        if (profile.isObservationActive() && !profile.isSubmergedInDeepWater()) {
            renderObservationHaki(world, base, forward, right);
        }
        if (profile.isConquerorAuraActive()) {
            renderConquerorHakiAura(world, base);
        }

        // 2. HIỂN THỊ TRÁI BIẾN HÌNH ZOAN, GOMU GEARS 2-5, HÌNH THÁI ĐẶC BIỆT & HÀO QUANG LOGIA
        DevilFruit fruit = fruitManager.getFruit(profile.getFruitId());
        if (fruit != null && !profile.isSubmergedInDeepWater() && !profile.isFruitNullified()) {
            if (profile.isZoanHybridActive() && fruit.getType().isZoan()) {
                renderZoanTransformation(world, base, forward, right, fruit.getId());
            } else if (fruit.getType() == FruitType.LOGIA && frame % 2 == 0) {
                renderLogiaBodyShimmer(world, base, fruit);
            }
            renderFruitFormVisuals(world, base, forward, right, profile, fruit);
        }

        // 3. HIỂN THỊ NGOẠI HÌNH ĐẶC TRƯNG 10 CHỦNG TỘC
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race != null) {
            RaceProgress rp = plugin.getRaceManager() != null
                    ? plugin.getRaceManager().getRaceProgress(player.getUniqueId(), race.getId())
                    : null;
            int evo = rp != null ? rp.getEvolutionTier() : 1;
            int mastery = rp != null ? rp.getMasteryLevel() : 1;
            renderRaceVisuals(world, base, forward, right, player, profile, race, evo, mastery);
        }
    }

    // =========================================================================
    // 1. HAKI VISUALS (KHÁC BIỆT RÕ RỆT VỚI NGƯỜI THƯỜNG)
    // =========================================================================
    private void renderArmamentHaki(World world, Location base, Vector forward, Vector right, int level) {
        Particle.DustOptions pitchBlack = new Particle.DustOptions(Color.fromRGB(16, 12, 22), 1.35f);
        Particle.DustOptions crimson = new Particle.DustOptions(Color.fromRGB(175, 16, 38), 1.15f);

        // Bọc Haki đen bóng dọc 2 cánh tay & nắm đấm
        for (int side : new int[]{-1, 1}) {
            for (double y = 0.72; y <= 1.32; y += 0.22) {
                Location armPt = base.clone()
                        .add(right.clone().multiply(side * 0.44))
                        .add(forward.clone().multiply(0.14))
                        .add(0, y, 0);
                dust(world, armPt, pitchBlack, 2, 0.05);
                if (y <= 0.95) {
                    dust(world, armPt, crimson, 1, 0.06);
                }
            }
        }

        // Vòng khí Haki Vũ Trang cuộn xoắn quanh thân người
        double angle = frame * 0.55;
        for (int i = 0; i < 3; i++) {
            double a = angle + (i * Math.PI * 2.0 / 3.0);
            double h = 0.25 + ((frame * 0.14 + i * 0.55) % 1.45);
            Location pt = base.clone().add(Math.cos(a) * 0.58, h, Math.sin(a) * 0.58);
            dust(world, pt, i == 0 ? crimson : pitchBlack, 1, 0.03);
        }

        // Ở Haki Vũ Trang Lv.5+, xuất hiện tia sét Ryou đen-đỏ quanh tay
        if (level >= 5 && frame % 2 == 0) {
            Location fist = base.clone().add(right.clone().multiply(0.45)).add(forward.clone().multiply(0.35)).add(0, 1.0, 0);
            world.spawnParticle(Particle.SQUID_INK, fist, 1, 0.08, 0.08, 0.08, 0.01, null, true);
            dust(world, fist, new Particle.DustOptions(Color.fromRGB(230, 28, 52), 1.25f), 2, 0.08);
        }
    }

    private void renderObservationHaki(World world, Location base, Vector forward, Vector right) {
        Particle.DustOptions cyan = new Particle.DustOptions(Color.fromRGB(45, 225, 255), 0.95f);
        // Hai điểm sáng xanh lam trước mắt + vòng tròn tâm nhãn xoay quanh đầu
        Location brow = base.clone().add(0, 1.62, 0).add(forward.clone().multiply(0.32));
        dust(world, brow.clone().add(right.clone().multiply(0.11)), cyan, 1, 0.01);
        dust(world, brow.clone().add(right.clone().multiply(-0.11)), cyan, 1, 0.01);

        double a = frame * 0.45;
        Location halo1 = base.clone().add(Math.cos(a) * 0.65, 1.75, Math.sin(a) * 0.65);
        Location halo2 = base.clone().add(-Math.cos(a) * 0.65, 1.75, -Math.sin(a) * 0.65);
        dust(world, halo1, cyan, 1, 0.02);
        dust(world, halo2, cyan, 1, 0.02);

        // Nhịp sóng radar mảnh lan dưới chân mỗi 1 giây
        if (frame % 5 == 0) {
            for (int i = 0; i < 12; i++) {
                double ra = (2.0 * Math.PI * i) / 12.0;
                dust(world, base.clone().add(Math.cos(ra) * 1.4, 0.12, Math.sin(ra) * 1.4), cyan, 1, 0.02);
            }
        }
    }

    private void renderConquerorHakiAura(World world, Location base) {
        Particle.DustOptions darkRed = new Particle.DustOptions(Color.fromRGB(190, 12, 32), 1.65f);
        Particle.DustOptions blackBolt = new Particle.DustOptions(Color.fromRGB(14, 6, 16), 1.55f);
        // 4 tia sét Đỏ-Đen giằng xé cao 2.8 block quanh người
        for (int b = 0; b < 4; b++) {
            double ang = (frame * 0.4) + (b * Math.PI / 2.0);
            double r = 1.15 + (b % 2) * 0.55;
            for (double y = 0.2; y <= 2.6; y += 0.45) {
                double zig = Math.sin(y * 3.5 + frame + b) * 0.28;
                Location pt = base.clone().add(Math.cos(ang) * r + zig, y, Math.sin(ang) * r - zig);
                dust(world, pt, (b % 2 == 0) ? darkRed : blackBolt, 1, 0.04);
            }
        }
        world.spawnParticle(Particle.SQUID_INK, base.clone().add(0, 1.1, 0), 3, 0.6, 0.7, 0.6, 0.03, null, true);
    }

    // =========================================================================
    // 2. TRÁI BIẾN HÌNH ZOAN & HÀO QUANG LOGIA
    // =========================================================================
    private void renderZoanTransformation(World world, Location base, Vector forward, Vector right, String fruitId) {
        double flap = Math.sin(frame * 0.55) * 0.45;
        switch (fruitId.toLowerCase()) {
            case "tori_phoenix" -> {
                // Đôi cánh Phượng Hoàng Lửa Xanh sải rộng 3.0 block + đuôi phượng
                Particle.DustOptions aquaFlame = new Particle.DustOptions(Color.fromRGB(35, 220, 255), 1.45f);
                Particle.DustOptions goldCore = new Particle.DustOptions(Color.fromRGB(255, 215, 70), 1.15f);
                drawWings(world, base, forward, right, 1.35, 2.2, flap, aquaFlame, Particle.SOUL_FIRE_FLAME);
                drawTail(world, base, forward, 1.7, 0.55, aquaFlame, goldCore);
            }
            case "ryu_pteranodon" -> {
                // Đôi cánh Thằn Lằn Bay Cổ Đại đen-đỏ + lửa sau vai
                Particle.DustOptions wingDark = new Particle.DustOptions(Color.fromRGB(48, 22, 32), 1.55f);
                drawWings(world, base, forward, right, 1.45, 2.35, flap, wingDark, Particle.FLAME);
                world.spawnParticle(Particle.FLAME, base.clone().add(forward.clone().multiply(-0.45)).add(0, 1.65, 0), 4, 0.22, 0.25, 0.22, 0.02, null, true);
            }
            case "tori_falcon" -> {
                // Đôi cánh Chim Ưng nâu-trắng vỗ nhịp
                Particle.DustOptions brown = new Particle.DustOptions(Color.fromRGB(168, 120, 72), 1.3f);
                drawWings(world, base, forward, right, 1.25, 1.9, flap, brown, Particle.CLOUD);
            }
            case "uo_seiryu" -> {
                // Thanh Long Kaido: Cặp sừng rồng trắng + bờm vảy xanh ngọc + mây lửa đỏ xoắn quanh thân
                Particle.DustOptions dragonScale = new Particle.DustOptions(Color.fromRGB(30, 195, 190), 1.55f);
                Particle.DustOptions flameCloud = new Particle.DustOptions(Color.fromRGB(255, 95, 35), 1.45f);
                drawHorns(world, base, forward, right, 2.55, 0.55, new Particle.DustOptions(Color.fromRGB(235, 240, 250), 1.3f));
                double a = frame * 0.45;
                for (int i = 0; i < 6; i++) {
                    double t = a + i * 1.05;
                    double y = 0.4 + (i * 0.38);
                    Location pt = base.clone().add(Math.cos(t) * 1.05, y, Math.sin(t) * 1.05);
                    dust(world, pt, (i % 2 == 0) ? dragonScale : flameCloud, 2, 0.08);
                }
                world.spawnParticle(Particle.FLAME, base.clone().add(0, 1.5, 0), 4, 0.55, 0.5, 0.55, 0.02, null, true);
            }
            case "hito_daibutsu" -> {
                // Đại Phật Vàng Sengoku: Toàn thân Kim Thân rực rỡ + Vòng Phật Quang tròn sau gáy
                Particle.DustOptions gold = new Particle.DustOptions(Color.fromRGB(255, 212, 42), 1.85f);
                Particle.DustOptions brightGold = new Particle.DustOptions(Color.fromRGB(255, 244, 150), 1.35f);
                Location haloCenter = base.clone().add(forward.clone().multiply(-0.55)).add(0, 2.45, 0);
                for (int i = 0; i < 12; i++) {
                    double a = (2.0 * Math.PI * i) / 12.0 + (frame * 0.12);
                    Location pt = haloCenter.clone()
                            .add(right.clone().multiply(Math.cos(a) * 1.25))
                            .add(0, Math.sin(a) * 1.25, 0);
                    dust(world, pt, (i % 2 == 0) ? gold : brightGold, 1, 0.03);
                }
                dust(world, base.clone().add(0, 1.5, 0), gold, 8, 0.65);
                world.spawnParticle(Particle.END_ROD, base.clone().add(0, 1.7, 0), 2, 0.55, 0.8, 0.55, 0.01, null, true);
            }
            case "zou_mammoth" -> {
                // Voi Ma Mút Cổ Đại: Cặp ngà voi trắng cong phía trước + bụi địa chấn nặng dưới chân
                Particle.DustOptions ivory = new Particle.DustOptions(Color.fromRGB(244, 238, 222), 1.65f);
                Particle.DustOptions fur = new Particle.DustOptions(Color.fromRGB(115, 76, 48), 1.55f);
                for (int side : new int[]{-1, 1}) {
                    for (int s = 1; s <= 4; s++) {
                        Location tusk = base.clone()
                                .add(forward.clone().multiply(0.55 + s * 0.30))
                                .add(right.clone().multiply(side * (0.42 + s * 0.08)))
                                .add(0, 1.45 - (s * 0.06) + (s * s * 0.05), 0);
                        dust(world, tusk, ivory, 1, 0.03);
                    }
                }
                dust(world, base.clone().add(0, 1.4, 0), fur, 5, 0.6);
                world.spawnParticle(Particle.CLOUD, base.clone().add(0, 0.18, 0), 3, 0.55, 0.08, 0.55, 0.01, null, true);
            }
            case "inu_okuchi" -> {
                // Thần Sói Okuchi no Makami: Dải lụa mây trắng (Hagoromo) uốn quanh vai + tai sói + tuyết
                Particle.DustOptions frostBlue = new Particle.DustOptions(Color.fromRGB(145, 230, 255), 1.35f);
                Particle.DustOptions whiteRibbon = new Particle.DustOptions(Color.fromRGB(245, 252, 255), 1.45f);
                drawEars(world, base, forward, right, 2.25, whiteRibbon);
                for (int i = 0; i < 10; i++) {
                    double t = -1.2 + (i * 0.26);
                    double arcY = 1.45 + Math.cos(t * 1.3) * 0.65;
                    Location pt = base.clone()
                            .add(right.clone().multiply(t * 0.95))
                            .add(forward.clone().multiply(-0.35 + Math.abs(t) * 0.25))
                            .add(0, arcY, 0);
                    dust(world, pt, (i % 2 == 0) ? whiteRibbon : frostBlue, 1, 0.04);
                }
                world.spawnParticle(Particle.SNOWFLAKE, base.clone().add(0, 1.2, 0), 4, 0.5, 0.6, 0.5, 0.02, null, true);
            }
            case "neko_leopard" -> {
                // Báo Đốm: Đuôi báo vàng-đen + đôi tai + vệt móng vuốt quanh tay
                Particle.DustOptions leoGold = new Particle.DustOptions(Color.fromRGB(238, 178, 52), 1.3f);
                Particle.DustOptions leoSpot = new Particle.DustOptions(Color.fromRGB(40, 28, 18), 1.15f);
                drawEars(world, base, forward, right, 2.1, leoGold);
                drawTail(world, base, forward, 1.4, 0.45, leoGold, leoSpot);
                dust(world, base.clone().add(right.clone().multiply(0.45)).add(0, 1.0, 0), leoGold, 2, 0.08);
            }
            case "inu_wolf" -> {
                // Bán Sói: Tai sói xám + đuôi sói + bờm lông bạc
                Particle.DustOptions wolfGray = new Particle.DustOptions(Color.fromRGB(130, 138, 150), 1.35f);
                Particle.DustOptions wolfDark = new Particle.DustOptions(Color.fromRGB(58, 62, 72), 1.25f);
                drawEars(world, base, forward, right, 2.1, wolfGray);
                drawTail(world, base, forward, 1.35, 0.4, wolfGray, wolfDark);
            }
            case "ushi_giraffe" -> {
                // Hươu Cao Cổ: Sừng nhỏ vàng-nâu trên đỉnh đầu + đốm cổ cao
                Particle.DustOptions girGold = new Particle.DustOptions(Color.fromRGB(234, 188, 66), 1.35f);
                Particle.DustOptions girBrown = new Particle.DustOptions(Color.fromRGB(132, 74, 34), 1.25f);
                drawHorns(world, base, forward, right, 2.4, 0.25, girBrown);
                dust(world, base.clone().add(0, 1.7, 0), girGold, 4, 0.35);
            }
            default -> {
                dust(world, base.clone().add(0, 1.1, 0), new Particle.DustOptions(Color.fromRGB(220, 170, 60), 1.3f), 4, 0.45);
            }
        }
    }

    private void renderLogiaBodyShimmer(World world, Location base, DevilFruit fruit) {
        Particle p = fruit.getLogiaParticle();
        Location center = base.clone().add(0, 1.05, 0);
        if (p == Particle.DUST) {
            Color c = switch (fruit.getId()) {
                case "suna_suna" -> Color.fromRGB(218, 188, 118);
                case "yami_yami" -> Color.fromRGB(36, 12, 54);
                case "moku_moku" -> Color.fromRGB(205, 212, 220);
                default -> Color.fromRGB(225, 235, 255);
            };
            dust(world, center, new Particle.DustOptions(c, 1.15f), 3, 0.42);
        } else {
            world.spawnParticle(p, center, 3, 0.38, 0.55, 0.38, 0.015, null, true);
        }
    }

    private void renderFruitFormVisuals(World world, Location base, Vector forward, Vector right,
                                        PlayerProfile profile, DevilFruit fruit) {
        // 2A. GOMU GOMU NO MI — FULL GEAR 2 / 3 / 4 (BOUNDMAN & SNAKEMAN) / 5 (NIKA)
        if ("gomu_gomu".equalsIgnoreCase(fruit.getId())) {
            int gear = profile.getActiveGomuGear();
            if (gear == 2) {
                // Gear 2: Hơi nước trắng-hồng bốc nghi ngút toàn thân
                Particle.DustOptions pinkSteam = new Particle.DustOptions(Color.fromRGB(255, 130, 150), 1.25f);
                world.spawnParticle(Particle.CLOUD, base.clone().add(0, 1.0, 0), 5, 0.42, 0.55, 0.42, 0.03, null, true);
                dust(world, base.clone().add(0, 1.15, 0), pinkSteam, 4, 0.45);
            } else if (gear == 3) {
                // Gear 3: Bàn tay khổng lồ bọc Haki đen-đỏ cuộn xoắn quanh cánh tay phải
                Particle.DustOptions hakiDark = new Particle.DustOptions(Color.fromRGB(22, 16, 26), 1.75f);
                Particle.DustOptions hakiGold = new Particle.DustOptions(Color.fromRGB(220, 48, 56), 1.45f);
                Location giantFist = base.clone().add(right.clone().multiply(0.68)).add(forward.clone().multiply(0.32)).add(0, 1.15, 0);
                dust(world, giantFist, hakiDark, 7, 0.32);
                dust(world, giantFist, hakiGold, 3, 0.25);
                if (frame % 2 == 0) {
                    world.spawnParticle(Particle.CLOUD, base.clone().add(0, 0.2, 0), 3, 0.5, 0.1, 0.5, 0.02, null, true);
                }
            } else if (gear == 4) {
                boolean snake = profile.isGomuSnakeman();
                Particle.DustOptions hakiBlack = new Particle.DustOptions(Color.fromRGB(18, 10, 22), 1.55f);
                Particle.DustOptions hakiCrimson = new Particle.DustOptions(snake ? Color.fromRGB(165, 36, 195) : Color.fromRGB(215, 24, 48), 1.45f);
                Particle.DustOptions whiteSteam = new Particle.DustOptions(Color.fromRGB(245, 248, 255), 1.35f);
                // Khăn hơi nước Gear 4 uốn qua vai + hoa văn Haki đỏ-đen trên ngực & tay
                for (int i = 0; i < 8; i++) {
                    double t = -1.0 + (i * 0.28);
                    double arcY = 1.55 + Math.cos(t * 1.4) * 0.52;
                    Location pt = base.clone().add(right.clone().multiply(t * 0.92)).add(forward.clone().multiply(-0.32)).add(0, arcY, 0);
                    dust(world, pt, whiteSteam, 1, 0.04);
                }
                double ang = frame * (snake ? 0.85 : 0.45);
                for (int i = 0; i < 4; i++) {
                    double a = ang + (i * Math.PI / 2.0);
                    Location pt = base.clone().add(Math.cos(a) * 0.72, 0.55 + (i * 0.35), Math.sin(a) * 0.72);
                    dust(world, pt, (i % 2 == 0) ? hakiBlack : hakiCrimson, 2, 0.06);
                }
                world.spawnParticle(Particle.CLOUD, base.clone().add(0, 0.25, 0), 4, 0.48, 0.15, 0.48, 0.03, null, true);
            } else if (gear == 5) {
                // Gear 5 (Sun God Nika): Dải mây trắng Hagoromo + tóc trắng bồng bềnh + sét trắng-vàng + Nhịp Trống Giải Phóng!
                Particle.DustOptions nikaWhite = new Particle.DustOptions(Color.fromRGB(252, 252, 255), 1.65f);
                Particle.DustOptions nikaGold = new Particle.DustOptions(Color.fromRGB(255, 232, 130), 1.35f);
                // Dải lụa mây trắng Hagoromo vòng cao sau vai
                for (int i = 0; i < 12; i++) {
                    double t = -1.25 + (i * 0.23);
                    double arcY = 1.62 + Math.cos(t * 1.25) * 0.72;
                    Location pt = base.clone()
                            .add(right.clone().multiply(t * 0.98))
                            .add(forward.clone().multiply(-0.35 + Math.abs(t) * 0.22))
                            .add(0, arcY, 0);
                    dust(world, pt, (i % 3 == 0) ? nikaGold : nikaWhite, 1, 0.04);
                }
                // Tóc trắng rực sáng trên đỉnh đầu
                dust(world, base.clone().add(0, 2.25, 0), nikaWhite, 5, 0.28);
                world.spawnParticle(Particle.ELECTRIC_SPARK, base.clone().add(0, 1.35, 0), 4, 0.55, 0.6, 0.55, 0.06, null, true);
                if (frame % 3 == 0) {
                    drawGroundRing(world, base.clone().add(0, 0.2, 0), 1.65, 14, nikaWhite);
                    world.spawnParticle(Particle.END_ROD, base.clone().add(0, 1.2, 0), 2, 0.5, 0.6, 0.5, 0.02, null, true);
                }
            }
        }

        // 2B. CÁC HÌNH THÁI ĐẶC BIỆT CỦA CÁC TRÁI KHÁC
        String form = profile.getActiveFruitForm();
        if (!form.isEmpty()) {
            switch (form) {
                case "goro_amaru" -> {
                    // Lôi Thần Amaru: Vòng trống Tomoe sau lưng + thân sấm xanh khổng lồ
                    Particle.DustOptions thunderBlue = new Particle.DustOptions(Color.fromRGB(65, 215, 255), 1.75f);
                    Particle.DustOptions thunderGold = new Particle.DustOptions(Color.fromRGB(255, 230, 80), 1.35f);
                    Location backRing = base.clone().add(forward.clone().multiply(-0.55)).add(0, 1.85, 0);
                    for (int i = 0; i < 8; i++) {
                        double a = (2.0 * Math.PI * i) / 8.0 + (frame * 0.15);
                        Location pt = backRing.clone().add(right.clone().multiply(Math.cos(a) * 1.15)).add(0, Math.sin(a) * 1.15, 0);
                        dust(world, pt, (i % 2 == 0) ? thunderGold : thunderBlue, 1, 0.04);
                    }
                    world.spawnParticle(Particle.ELECTRIC_SPARK, base.clone().add(0, 1.4, 0), 8, 0.65, 0.85, 0.65, 0.08, null, true);
                }
                case "pika_lightform" -> {
                    Particle.DustOptions lightGold = new Particle.DustOptions(Color.fromRGB(255, 240, 110), 1.45f);
                    dust(world, base.clone().add(0, 1.1, 0), lightGold, 6, 0.48);
                    world.spawnParticle(Particle.END_ROD, base.clone().add(0, 1.0, 0), 5, 0.45, 0.6, 0.45, 0.04, null, true);
                }
                case "doku_demon" -> {
                    // Quỷ Độc Venom Demon đỏ-tím ăn mòn toàn thân
                    Particle.DustOptions demonCrimson = new Particle.DustOptions(Color.fromRGB(185, 16, 72), 1.75f);
                    Particle.DustOptions demonPurple = new Particle.DustOptions(Color.fromRGB(125, 20, 185), 1.55f);
                    dust(world, base.clone().add(0, 1.4, 0), demonCrimson, 7, 0.6);
                    world.spawnParticle(Particle.WITCH, base.clone().add(0, 1.2, 0), 6, 0.55, 0.7, 0.55, 0.04, null, true);
                    if (frame % 2 == 0) drawGroundRing(world, base.clone().add(0, 0.2, 0), 1.7, 14, demonPurple);
                }
                case "yuki_monster" -> {
                    Particle.DustOptions frost = new Particle.DustOptions(Color.fromRGB(190, 242, 255), 1.65f);
                    dust(world, base.clone().add(0, 1.35, 0), frost, 7, 0.58);
                    world.spawnParticle(Particle.SNOWFLAKE, base.clone().add(0, 1.2, 0), 8, 0.6, 0.7, 0.6, 0.03, null, true);
                }
                case "gasu_shinokuni" -> {
                    Particle.DustOptions gasPurple = new Particle.DustOptions(Color.fromRGB(175, 85, 240), 1.55f);
                    dust(world, base.clone().add(0, 1.25, 0), gasPurple, 6, 0.55);
                    world.spawnParticle(Particle.DRAGON_BREATH, base.clone().add(0, 0.9, 0), 5, 0.5, 0.5, 0.5, 0.02, null, true);
                }
                case "neko_awakened", "giraffe_awakened" -> {
                    // Dải mây lửa đen Thức Tỉnh Zoan (Awakened Black Hagoromo)
                    Particle.DustOptions blackCloud = new Particle.DustOptions(Color.fromRGB(22, 16, 28), 1.6f);
                    Particle.DustOptions emberRim = new Particle.DustOptions(Color.fromRGB(165, 32, 58), 1.25f);
                    for (int i = 0; i < 10; i++) {
                        double t = -1.15 + (i * 0.25);
                        double arcY = 1.65 + Math.cos(t * 1.3) * 0.68;
                        Location pt = base.clone().add(right.clone().multiply(t * 0.95)).add(forward.clone().multiply(-0.35)).add(0, arcY, 0);
                        dust(world, pt, (i % 3 == 0) ? emberRim : blackCloud, 1, 0.04);
                    }
                }
                case "seiryu_flame_dragon" -> {
                    // Hỏa Long Đại Cự (Flaming Drum Dragon): Biển lửa dung nham bao trùm khổng lồ!
                    Particle.DustOptions magma = new Particle.DustOptions(Color.fromRGB(255, 82, 18), 1.95f);
                    dust(world, base.clone().add(0, 1.75, 0), magma, 10, 0.85);
                    world.spawnParticle(Particle.FLAME, base.clone().add(0, 1.6, 0), 10, 0.75, 0.9, 0.75, 0.05, null, true);
                    world.spawnParticle(Particle.LAVA, base.clone().add(0, 1.4, 0), 4, 0.6, 0.6, 0.6, 0.02, null, true);
                }
                default -> {
                }
            }
        }

        // 2C. Hiệu ứng cột nâng đỡ khi đang bay bằng năng lực Trái Ác Quỷ
        if (profile.isFruitFlightActive()) {
            Particle fPart = switch (fruit.getId()) {
                case "moku_moku" -> Particle.LARGE_SMOKE;
                case "gasu_gasu" -> Particle.DRAGON_BREATH;
                case "zushi_zushi" -> Particle.PORTAL;
                case "tori_phoenix" -> Particle.SOUL_FIRE_FLAME;
                case "ryu_pteranodon", "uo_seiryu" -> Particle.FLAME;
                case "pika_pika" -> Particle.END_ROD;
                default -> Particle.CLOUD;
            };
            world.spawnParticle(fPart, base.clone().add(0, 0.2, 0), 5, 0.4, 0.15, 0.4, 0.03, null, true);
        }
    }

    // =========================================================================
    // 3. NGOẠI HÌNH ĐẶC TRƯNG 10 CHỦNG TỘC
    // =========================================================================
    private void renderRaceVisuals(World world, Location base, Vector forward, Vector right,
                                   Player player, PlayerProfile profile, RaceType race, int evo, int mastery) {
        double flap = Math.sin(frame * 0.45) * 0.3;
        switch (race) {
            case LUNARIAN -> {
                // Đôi cánh đen sau lưng + Ngọn lửa đặc trưng sau lưng (TO ở Defense Mode, NHỎ ở Speed Mode)
                Location backFlame = base.clone().add(forward.clone().multiply(-0.42)).add(0, 1.32, 0);
                Particle.DustOptions darkWing = new Particle.DustOptions(Color.fromRGB(26, 22, 30), 1.25f);
                if (frame % 2 == 0 || profile.isFlameFlightActive() || profile.isFlameAwakeningActive()) {
                    drawWings(world, base, forward, right, 1.25, profile.isFlameFlightActive() ? 2.1 : 1.55, flap, darkWing, null);
                }
                if (profile.isLunarianSpeedMode()) {
                    // Speed Mode: ngọn lửa thu nhỏ thành tàn lửa + vệt đỏ tốc độ
                    world.spawnParticle(Particle.SMOKE, backFlame, 1, 0.08, 0.1, 0.08, 0.01, null, true);
                    dust(world, backFlame, new Particle.DustOptions(Color.fromRGB(255, 110, 35), 0.85f), 1, 0.06);
                } else {
                    // Defense Mode: ngọn lửa rực cháy rõ ràng sau lưng!
                    world.spawnParticle(Particle.FLAME, backFlame, 4, 0.14, 0.24, 0.14, 0.02, null, true);
                    world.spawnParticle(Particle.FLAME, backFlame.clone().add(0, 0.35, 0), 2, 0.1, 0.16, 0.1, 0.02, null, true);
                }
                if (profile.isFlameGuardActive()) {
                    drawGroundRing(world, base.clone().add(0, 0.9, 0), 1.15, 10, new Particle.DustOptions(Color.fromRGB(255, 90, 20), 1.35f));
                }
                if (profile.isFlameAwakeningActive()) {
                    world.spawnParticle(Particle.FLAME, base.clone().add(0, 1.2, 0), 6, 0.55, 0.65, 0.55, 0.04, null, true);
                    drawGroundRing(world, base.clone().add(0, 0.15, 0), 1.6, 14, new Particle.DustOptions(Color.fromRGB(255, 185, 35), 1.5f));
                }
            }
            case SKYPIEAN -> {
                // Đôi cánh thiên thần trắng sau lưng
                if (frame % 2 == 0) {
                    Particle.DustOptions whiteWing = new Particle.DustOptions(Color.fromRGB(246, 250, 255), 1.15f);
                    drawWings(world, base, forward, right, 1.22, 1.35, flap, whiteWing, null);
                }
                if (!player.isOnGround() && player.isSneaking()) {
                    world.spawnParticle(Particle.CLOUD, base.clone().add(0, 0.2, 0), 2, 0.3, 0.05, 0.3, 0.01, null, true);
                }
            }
            case MINK -> {
                if (profile.isSulongActive()) {
                    // Trạng thái Sulong: Bờm trăng bạc + tia sét trắng-lam rực rỡ quanh cơ thể!
                    Particle.DustOptions moonSilver = new Particle.DustOptions(Color.fromRGB(235, 248, 255), 1.55f);
                    Particle.DustOptions elecCyan = new Particle.DustOptions(Color.fromRGB(115, 215, 255), 1.35f);
                    world.spawnParticle(Particle.ELECTRIC_SPARK, base.clone().add(0, 1.1, 0), 7, 0.5, 0.65, 0.5, 0.08, null, true);
                    dust(world, base.clone().add(0, 1.65, 0), moonSilver, 5, 0.42);
                    drawGroundRing(world, base.clone().add(0, 0.15, 0), 1.35, 12, elecCyan);
                } else if (frame % 2 == 0) {
                    // Tia điện Electro nhẹ quanh người + đuôi thú
                    world.spawnParticle(Particle.ELECTRIC_SPARK, base.clone().add(0, 1.0, 0), 2, 0.35, 0.45, 0.35, 0.04, null, true);
                    if (evo >= 2 || mastery >= 5) {
                        drawTail(world, base, forward, 0.95, 0.35,
                                new Particle.DustOptions(Color.fromRGB(215, 200, 175), 1.05f),
                                new Particle.DustOptions(Color.fromRGB(120, 210, 255), 1.0f));
                    }
                }
            }
            case FISHMAN -> {
                if (frame % 2 == 0) {
                    Particle.DustOptions seaBlue = new Particle.DustOptions(Color.fromRGB(35, 178, 230), 1.1f);
                    Location backFin = base.clone().add(forward.clone().multiply(-0.38)).add(0, 1.15, 0);
                    dust(world, backFin, seaBlue, 2, 0.12);
                    if (player.isInWater()) {
                        world.spawnParticle(Particle.BUBBLE_POP, base.clone().add(0, 0.9, 0), 3, 0.4, 0.4, 0.4, 0.02, null, true);
                    }
                }
            }
            case THREE_EYE -> {
                // Con Mắt Thứ Ba đỏ-tím phát sáng ngay trên trán
                Location thirdEye = base.clone().add(0, 1.72, 0).add(forward.clone().multiply(0.30));
                Particle.DustOptions eyeCrimson = new Particle.DustOptions(Color.fromRGB(220, 38, 128), 1.05f);
                dust(world, thirdEye, eyeCrimson, 1, 0.01);
                if (profile.isThirdEyeVisionActive() || profile.isVoiceOfAllThingsActive()) {
                    Particle.DustOptions mystic = new Particle.DustOptions(Color.fromRGB(175, 70, 255), 1.35f);
                    drawGroundRing(world, base.clone().add(0, 1.85, 0), 0.95, 10, mystic);
                }
            }
            case ONI -> {
                // Cặp sừng quỷ cong trên đầu
                Particle.DustOptions hornRed = new Particle.DustOptions(Color.fromRGB(190, 28, 36), 1.25f);
                drawHorns(world, base, forward, right, 2.02, 0.34, hornRed);
                if (profile.isOniRageActive() || profile.isAwakenedDemonActive()) {
                    Particle.DustOptions rageDark = new Particle.DustOptions(Color.fromRGB(125, 10, 22), 1.55f);
                    dust(world, base.clone().add(0, 1.1, 0), rageDark, 6, 0.55);
                    if (profile.isAwakenedDemonActive()) {
                        drawGroundRing(world, base.clone().add(0, 0.15, 0), 1.55, 14, hornRed);
                    }
                }
            }
            case GIANT -> {
                if (profile.isTitanFormActive()) {
                    drawGroundRing(world, base.clone().add(0, 0.18, 0), 1.85, 16, new Particle.DustOptions(Color.fromRGB(235, 175, 45), 1.65f));
                } else if (profile.isIronBodyActive()) {
                    drawGroundRing(world, base.clone().add(0, 1.1, 0), 1.25, 10, new Particle.DustOptions(Color.fromRGB(185, 195, 210), 1.4f));
                }
            }
            case BUCCANEER -> {
                if (profile.isAncientBloodActive() || profile.isIronWillActive()) {
                    drawGroundRing(world, base.clone().add(0, 0.95, 0), 1.25, 12, new Particle.DustOptions(Color.fromRGB(215, 125, 45), 1.45f));
                }
            }
            case LONG_TRIBE -> {
                if (profile.isLongReachActive() || profile.isBodyControlActive()) {
                    Particle.DustOptions windGreen = new Particle.DustOptions(Color.fromRGB(85, 230, 145), 1.2f);
                    dust(world, base.clone().add(right.clone().multiply(0.55)).add(0, 1.0, 0), windGreen, 2, 0.08);
                    dust(world, base.clone().add(right.clone().multiply(-0.55)).add(0, 1.0, 0), windGreen, 2, 0.08);
                }
            }
            case HUMAN -> {
                if (profile.isLimitBreakActive() || profile.isAdaptationActive()) {
                    drawGroundRing(world, base.clone().add(0, 0.2, 0), 1.15, 10, new Particle.DustOptions(Color.fromRGB(255, 224, 90), 1.3f));
                }
            }
        }

        // Hào quang danh dự cho Chủng Tộc đã đạt Tiến Hóa Cấp IV (Awakened) hoặc Mastery Lv.6
        if ((evo >= 4 || mastery >= 6) && frame % 3 == 0) {
            double ang = frame * 0.35;
            Location orbit = base.clone().add(Math.cos(ang) * 0.95, 0.35, Math.sin(ang) * 0.95);
            world.spawnParticle(Particle.END_ROD, orbit, 1, 0.02, 0.02, 0.02, 0.01, null, true);
        }
    }

    // =========================================================================
    // HELPER GEOMETRY FOR 3D WINGS / HORNS / EARS / TAIL / RINGS
    // =========================================================================
    private void drawWings(World world, Location base, Vector forward, Vector right,
                           double shoulderY, double span, double flap,
                           Particle.DustOptions dustOpt, Particle extraParticle) {
        Location back = base.clone().add(forward.clone().multiply(-0.35)).add(0, shoulderY, 0);
        for (int side : new int[]{-1, 1}) {
            for (int step = 1; step <= 5; step++) {
                double t = step / 5.0;
                double out = 0.25 + t * span;
                double lift = Math.sin(t * Math.PI * 0.85) * 0.55 + (flap * t);
                double sweepBack = -0.15 - (t * 0.45);
                Location pt = back.clone()
                        .add(right.clone().multiply(side * out))
                        .add(forward.clone().multiply(sweepBack))
                        .add(0, lift, 0);
                dust(world, pt, dustOpt, 1, 0.04);
                if (extraParticle != null && step >= 3) {
                    world.spawnParticle(extraParticle, pt, 1, 0.04, 0.04, 0.04, 0.01, null, true);
                }
            }
        }
    }

    private void drawHorns(World world, Location base, Vector forward, Vector right,
                           double startY, double height, Particle.DustOptions dustOpt) {
        Location head = base.clone().add(0, startY, 0).add(forward.clone().multiply(0.08));
        for (int side : new int[]{-1, 1}) {
            for (int s = 1; s <= 3; s++) {
                double t = s / 3.0;
                Location pt = head.clone()
                        .add(right.clone().multiply(side * (0.20 + t * 0.26)))
                        .add(forward.clone().multiply(t * 0.14))
                        .add(0, t * height, 0);
                dust(world, pt, dustOpt, 1, 0.02);
            }
        }
    }

    private void drawEars(World world, Location base, Vector forward, Vector right,
                          double earY, Particle.DustOptions dustOpt) {
        Location head = base.clone().add(0, earY, 0);
        for (int side : new int[]{-1, 1}) {
            Location pt = head.clone().add(right.clone().multiply(side * 0.24));
            dust(world, pt, dustOpt, 1, 0.03);
            dust(world, pt.clone().add(0, 0.18, 0), dustOpt, 1, 0.02);
        }
    }

    private void drawTail(World world, Location base, Vector forward, double length, double swayAmp,
                          Particle.DustOptions primary, Particle.DustOptions secondary) {
        Vector right = new Vector(-forward.getZ(), 0, forward.getX());
        for (int s = 1; s <= 5; s++) {
            double t = s / 5.0;
            double sway = Math.sin(frame * 0.4 + s * 0.7) * swayAmp * t;
            Location pt = base.clone()
                    .add(forward.clone().multiply(-0.30 - t * length))
                    .add(right.clone().multiply(sway))
                    .add(0, 0.55 + Math.sin(t * Math.PI) * 0.28, 0);
            dust(world, pt, (s % 2 == 0) ? secondary : primary, 1, 0.03);
        }
    }

    private void drawGroundRing(World world, Location center, double radius, int pts, Particle.DustOptions dustOpt) {
        for (int i = 0; i < pts; i++) {
            double a = (2.0 * Math.PI * i) / pts + (frame * 0.15);
            dust(world, center.clone().add(Math.cos(a) * radius, 0, Math.sin(a) * radius), dustOpt, 1, 0.02);
        }
    }

    private void dust(World world, Location loc, Particle.DustOptions opt, int count, double spread) {
        world.spawnParticle(Particle.DUST, loc, count, spread, spread, spread, 0, opt, true);
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/manager/RaceManager.java',
      language: 'java',
      category: 'java',
      description: 'Quản lý toàn diện Hệ thống Chủng Tộc: Chọn 1 lần duy nhất, Race Reroll bảo toàn Mastery/Nhiệm vụ, 30 kỹ năng + 10 Thức tỉnh, Lunarian Flame Mode, Tiến hóa 4 cấp, Mastery 1-6 & Boss Chủng Tộc.',
      content: `package com.onepiece.fruits.manager;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.fruit.SkillEffects;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import com.onepiece.fruits.storage.SQLiteStorage;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextDecoration;
import net.kyori.adventure.title.Title;
import org.bukkit.Bukkit;
import org.bukkit.Color;
import org.bukkit.GameMode;
import org.bukkit.Location;
import org.bukkit.Material;
import org.bukkit.NamespacedKey;
import org.bukkit.Particle;
import org.bukkit.Sound;
import org.bukkit.World;
import org.bukkit.attribute.Attribute;
import org.bukkit.attribute.AttributeInstance;
import org.bukkit.entity.Entity;
import org.bukkit.entity.EntityType;
import org.bukkit.entity.LivingEntity;
import org.bukkit.entity.Player;
import org.bukkit.entity.Zombie;
import org.bukkit.inventory.EntityEquipment;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.meta.LeatherArmorMeta;
import org.bukkit.persistence.PersistentDataType;
import org.bukkit.potion.PotionEffect;
import org.bukkit.potion.PotionEffectType;
import org.bukkit.util.Vector;

import java.time.Duration;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public final class RaceManager {

    private static final String[] LONG_VARIANTS = {"Longarm", "Longleg", "Snakeneck"};

    private final OnePiecePlugin plugin;
    private final SQLiteStorage storage;
    private final FruitManager fruitManager;
    private final ItemFactory itemFactory;
    private final NamespacedKey keyRaceBoss;
    private final NamespacedKey keyRaceBossAwakening;

    // Lưu tiến trình RIÊNG cho từng chủng tộc của từng người chơi -> Đổi tộc KHÔNG MẤT Mastery & Nhiệm vụ cũ!
    private final Map<UUID, Map<String, RaceProgress>> progressCache = new ConcurrentHashMap<>();
    private final Map<UUID, Location> lastTrackLoc = new ConcurrentHashMap<>();

    public RaceManager(OnePiecePlugin plugin, SQLiteStorage storage, FruitManager fruitManager, ItemFactory itemFactory) {
        this.plugin = plugin;
        this.storage = storage;
        this.fruitManager = fruitManager;
        this.itemFactory = itemFactory;
        this.keyRaceBoss = new NamespacedKey(plugin, "op_race_boss");
        this.keyRaceBossAwakening = new NamespacedKey(plugin, "op_race_boss_awakening");
    }

    public void loadAllProgressForPlayer(UUID uuid, String activeRaceId) {
        storage.loadAllRaceProgressAsync(uuid).thenAccept(map -> {
            Map<String, RaceProgress> concurrent = new ConcurrentHashMap<>(map);
            if (activeRaceId != null && !activeRaceId.equalsIgnoreCase("none") && !concurrent.containsKey(activeRaceId)) {
                RaceProgress init = RaceProgress.createInitial(activeRaceId);
                concurrent.put(activeRaceId, init);
                storage.saveRaceProgressAsync(uuid, init);
            }
            progressCache.put(uuid, concurrent);
            Bukkit.getScheduler().runTask(plugin, () -> {
                Player p = Bukkit.getPlayer(uuid);
                PlayerProfile prof = fruitManager.getCachedProfile(uuid);
                if (p != null && p.isOnline() && prof != null) {
                    applyRaceAttributes(p, prof);
                    fruitManager.syncPlayerPluginItems(p, prof);
                }
            });
        });
    }

    public void unloadPlayer(UUID uuid) {
        Map<String, RaceProgress> map = progressCache.remove(uuid);
        lastTrackLoc.remove(uuid);
        if (map != null) {
            for (RaceProgress rp : map.values()) {
                storage.saveRaceProgressAsync(uuid, rp);
            }
        }
    }

    public void saveAllOnlineProgressBlocking() {
        for (Map.Entry<UUID, Map<String, RaceProgress>> e : progressCache.entrySet()) {
            for (RaceProgress rp : e.getValue().values()) {
                storage.saveRaceProgressSync(e.getKey(), rp);
            }
        }
    }

    public RaceProgress getRaceProgress(UUID uuid, String raceId) {
        if (uuid == null || raceId == null || raceId.equalsIgnoreCase("none")) return null;
        Map<String, RaceProgress> map = progressCache.computeIfAbsent(uuid, k -> new ConcurrentHashMap<>());
        return map.computeIfAbsent(raceId.toLowerCase(), id -> {
            RaceProgress created = RaceProgress.createInitial(id);
            storage.saveRaceProgressAsync(uuid, created);
            return created;
        });
    }

    public RaceProgress getActiveProgress(PlayerProfile profile) {
        if (profile == null || !profile.hasRace()) return null;
        return getRaceProgress(profile.getUuid(), profile.getRaceId());
    }

    /**
     * Người chơi chọn chủng tộc MIỄN PHÍ 1 LẦN DUY NHẤT!
     */
    public boolean selectInitialRace(Player player, RaceType race) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || race == null) return false;
        if (profile.hasChosenRace()) {
            player.playSound(player.getLocation(), Sound.ENTITY_VILLAGER_NO, 0.9f, 1.0f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Bạn đã sử dụng quyền chọn Chủng Tộc 1 lần duy nhất rồi! Dùng Vé Đổi Chủng Tộc (/shop hoặc /race reroll) hoặc nhờ Admin đổi.", NamedTextColor.RED)
            ));
            return false;
        }
        applyRaceSwitch(player, profile, race, true);
        return true;
    }

    /**
     * Đổi chủng tộc (bởi Admin hoặc bằng Vé Đổi Chủng Tộc / Beli).
     * Tiến trình Mastery & Nhiệm vụ của chủng tộc cũ được bảo toàn 100%, kỹ năng cũ bị vô hiệu hóa ngay!
     */
    public void changeRace(Player player, RaceType newRace, boolean byAdmin) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || newRace == null) return;
        applyRaceSwitch(player, profile, newRace, !byAdmin);
    }

    private void applyRaceSwitch(Player player, PlayerProfile profile, RaceType race, boolean markChosen) {
        // Lưu tiến trình tộc cũ trước khi chuyển
        if (profile.hasRace()) {
            RaceProgress oldRp = getActiveProgress(profile);
            if (oldRp != null) {
                storage.saveRaceProgressAsync(player.getUniqueId(), oldRp);
            }
        }
        // Tắt mọi buff / trạng thái của tộc cũ (không thể dùng 2 chủng tộc cùng lúc)
        disableTemporaryFlightSafe(player, profile);
        profile.clearAllRaceBuffs();

        profile.setRaceId(race.getId());
        if (markChosen) {
            profile.setRaceChosen(true);
        }
        if (race == RaceType.LONG_TRIBE && (profile.getRaceSubVariant() == null || profile.getRaceSubVariant().isBlank())) {
            profile.setRaceSubVariant(LONG_VARIANTS[0]);
        }

        RaceProgress rp = getRaceProgress(player.getUniqueId(), race.getId());
        if (rp != null && (profile.getActiveTitle() == null || profile.getActiveTitle().isBlank())) {
            profile.setActiveTitle(buildTitleForProgress(race, rp));
        }

        fruitManager.applyPhysicalStats(player, profile);
        applyRaceAttributes(player, profile);
        fruitManager.saveProfileAsync(profile);
        if (rp != null) {
            storage.saveRaceProgressAsync(player.getUniqueId(), rp);
        }
        fruitManager.syncPlayerPluginItems(player, profile);

        player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.15f);
        player.getWorld().spawnParticle(Particle.TOTEM_OF_UNDYING, player.getLocation().add(0, 1.0, 0), 35, 0.6, 0.9, 0.6, 0.12, null, true);
        player.showTitle(Title.title(
                Component.text(race.getVietnameseName().toUpperCase(), race.getColor(), TextDecoration.BOLD),
                Component.text(race.getEnglishName() + " [" + race.getRarityLabel() + "] • " + race.getPassiveName(), NamedTextColor.YELLOW),
                Title.Times.times(Duration.ofMillis(350), Duration.ofSeconds(3), Duration.ofMillis(600))
        ));
        player.sendMessage(plugin.prefix().append(
                Component.text("Chủng tộc hiện tại của bạn: ", NamedTextColor.WHITE)
                        .append(Component.text(race.getVietnameseName() + " (" + race.getEnglishName() + ")", race.getColor(), TextDecoration.BOLD))
                        .append(Component.text(" | Nội tại: " + race.getPassiveName() + ". Gõ /race để xem kỹ năng & nhiệm vụ!", NamedTextColor.GRAY))
        ));
    }

    public boolean resetRaceChoiceForPlayer(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return false;
        disableTemporaryFlightSafe(player, profile);
        profile.clearAllRaceBuffs();
        profile.setRaceId("none");
        profile.setRaceChosen(false);
        profile.setActiveTitle("");
        fruitManager.applyPhysicalStats(player, profile);
        applyRaceAttributes(player, profile);
        fruitManager.saveProfileAsync(profile);
        fruitManager.syncPlayerPluginItems(player, profile);
        return true;
    }

    /**
     * Đồng bộ thuộc tính thực của Chủng Tộc: tốc độ di chuyển, tốc độ đánh, tầm đánh (Long Tribe), tỉ lệ cơ thể.
     */
    public void applyRaceAttributes(Player player, PlayerProfile profile) {
        if (player == null || profile == null) return;
        RaceType race = RaceType.fromId(profile.getRaceId());

        // 1. Tốc độ di chuyển gốc = 0.10
        double speedMult = 1.0;
        if (race == RaceType.MINK) {
            speedMult += 0.07;
            if (profile.isBeastStepActive()) speedMult += 0.20;
            if (profile.isSulongActive()) speedMult += 0.18;
        } else if (race == RaceType.LUNARIAN) {
            speedMult += profile.isLunarianSpeedMode() ? 0.15 : -0.10;
            if (profile.isFlameAwakeningActive()) speedMult += 0.08;
        } else if (race == RaceType.GIANT) {
            speedMult -= 0.05;
        } else if (race == RaceType.ONI) {
            AttributeInstance maxHpAttr = player.getAttribute(Attribute.MAX_HEALTH);
            double maxHp = maxHpAttr != null ? maxHpAttr.getValue() : 20.0;
            if (player.getHealth() <= maxHp * 0.30) {
                speedMult += 0.05;
            }
        }
        if (profile.isCombatInstinctActive()) {
            speedMult += 0.05;
        }
        speedMult = Math.max(0.75, Math.min(1.55, speedMult));
        AttributeInstance moveAttr = player.getAttribute(Attribute.MOVEMENT_SPEED);
        if (moveAttr != null) {
            double targetMove = 0.10 * speedMult;
            if (Math.abs(moveAttr.getBaseValue() - targetMove) > 0.0005) {
                moveAttr.setBaseValue(targetMove);
            }
        }

        // 2. Tốc độ tấn công (Mink +5%, Sulong +10%)
        AttributeInstance atkSpd = player.getAttribute(Attribute.ATTACK_SPEED);
        if (atkSpd != null) {
            double targetAtk = 4.0;
            if (race == RaceType.MINK) {
                targetAtk *= (profile.isSulongActive() ? 1.15 : 1.05);
            }
            if (Math.abs(atkSpd.getBaseValue() - targetAtk) > 0.01) {
                atkSpd.setBaseValue(targetAtk);
            }
        }

        // 3. Tầm đánh cận chiến (Long Tribe +10%, Long Reach +35%)
        AttributeInstance reachAttr = player.getAttribute(Attribute.ENTITY_INTERACTION_RANGE);
        if (reachAttr != null) {
            double targetReach = 3.0;
            if (race == RaceType.LONG_TRIBE) {
                targetReach = profile.isLongReachActive() ? 4.35 : 3.35;
                if (profile.isLimbMasteryActive()) targetReach = Math.max(targetReach, 4.65);
            }
            if (Math.abs(reachAttr.getBaseValue() - targetReach) > 0.01) {
                reachAttr.setBaseValue(targetReach);
            }
        }

        // 4. Kích thước cơ thể (Attribute.SCALE)
        if (plugin.getVisualAuraManager() != null) {
            plugin.getVisualAuraManager().updatePlayerScale(player, profile);
        }
    }

    /**
     * Hệ số cộng máu tối đa theo Chủng Tộc (Giant +15%, Buccaneer +8%, Oni +5%).
     */
    public double getRaceMaxHealthMultiplier(PlayerProfile profile) {
        if (profile == null) return 1.0;
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race == null) return 1.0;
        return switch (race) {
            case GIANT -> profile.isTitanFormActive() ? 1.25 : 1.15;
            case BUCCANEER -> 1.08;
            case ONI -> 1.05;
            default -> 1.0;
        };
    }

    /**
     * Tác vụ nội tại định kỳ mỗi 0.5s (gọi từ PassiveTickTask):
     * - Fish-Man: luôn thở dưới nước; nếu KHÔNG ăn Trái Ác Quỷ thì bơi nhanh +40%; nếu CÓ ăn Trái Ác Quỷ vẫn chịu lời nguyền biển!
     * - Skypiean: Jump Boost + lướt khi giữ Shift trên không.
     * - Lunarian: Kháng lửa + quản lý hết giờ Flame Flight (tuyệt đối không bay vô hạn!).
     * - Three-Eye: Phát hiện kẻ tàng hình trong 12m + Radar Voice of All Things.
     * - Theo dõi quãng đường bơi / di chuyển / trên không cho Nhiệm Vụ Chủng Tộc.
     */
    public void tickRacePassives(Player player, PlayerProfile profile, boolean hasDevilFruit) {
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race == null) return;

        applyRaceAttributes(player, profile);

        // Hết giờ Flame Flight -> tắt bay nếu không còn kỹ năng bay Trái Ác Quỷ
        if (profile.wasFlameFlightGranted() && !profile.isFlameFlightActive()) {
            profile.setFlameFlightGranted(false);
            if (!profile.isFruitFlightActive()
                    && player.getGameMode() != GameMode.CREATIVE
                    && player.getGameMode() != GameMode.SPECTATOR) {
                player.setFlying(false);
                player.setAllowFlight(false);
            }
        }

        switch (race) {
            case FISHMAN -> {
                // Người cá LUÔN giữ khả năng thở dưới nước kể cả khi ăn Trái Ác Quỷ
                player.addPotionEffect(new PotionEffect(PotionEffectType.WATER_BREATHING, 40, 0, true, false));
                // Chỉ được bơi nhanh +40% khi KHÔNG ăn Trái Ác Quỷ (tránh xóa bỏ lời nguyền biển của Trái Ác Quỷ!)
                if (!hasDevilFruit && player.isInWater()) {
                    player.addPotionEffect(new PotionEffect(PotionEffectType.DOLPHINS_GRACE, 30, 0, true, false));
                }
            }
            case LUNARIAN -> {
                player.addPotionEffect(new PotionEffect(PotionEffectType.FIRE_RESISTANCE, 40, 0, true, false));
                if (profile.isFlameFlightActive()) {
                    if (profile.isSubmergedInDeepWater()) {
                        disableTemporaryFlightSafe(player, profile);
                    } else if (!player.getAllowFlight()) {
                        player.setAllowFlight(true);
                        player.setFlying(true);
                    }
                }
            }
            case SKYPIEAN -> {
                player.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 30, 0, true, false));
                if (!player.isOnGround() && player.isSneaking() && player.getVelocity().getY() < -0.05) {
                    player.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 20, 0, true, false));
                }
            }
            case THREE_EYE -> {
                // Phát hiện đối thủ tàng hình ở phạm vi gần (12m)
                for (Entity e : player.getWorld().getNearbyEntities(player.getLocation(), 12.0, 8.0, 12.0)) {
                    if (e instanceof LivingEntity target && !target.equals(player) && target.hasPotionEffect(PotionEffectType.INVISIBILITY)) {
                        Location tLoc = target.getLocation().add(0, 1.2, 0);
                        player.spawnParticle(Particle.DUST, tLoc, 6, 0.25, 0.45, 0.25, 0,
                                new Particle.DustOptions(Color.fromRGB(220, 40, 160), 1.4f));
                        player.sendActionBar(Component.text(
                                String.format("Third Eye phát hiện mục tiêu tàng hình: %.1fm!", tLoc.distance(player.getLocation())),
                                NamedTextColor.LIGHT_PURPLE
                        ));
                    }
                }
                if (profile.isThirdEyeVisionActive() || profile.isVoiceOfAllThingsActive()) {
                    double range = profile.isVoiceOfAllThingsActive() ? 64.0 : 28.0;
                    int count = pingNearbyTargets(player, range, profile.isVoiceOfAllThingsActive());
                    if (count > 0) {
                        recordDetectionProgress(player, profile, 1);
                    }
                }
            }
            default -> {
            }
        }

        if (profile.isSkyVisionActive()) {
            pingNearbyTargets(player, 32.0, false);
        }

        // Theo dõi quãng đường di chuyển cho Nhiệm vụ (Fish-Man bơi 500b, Mink chạy 1000b, Skypiean trên không 500b)
        Location cur = player.getLocation();
        Location prev = lastTrackLoc.put(player.getUniqueId(), cur.clone());
        if (prev != null && prev.getWorld() != null && prev.getWorld().equals(cur.getWorld())) {
            double dist = prev.distance(cur);
            if (dist > 0.1 && dist < 22.0) {
                RaceProgress rp = getActiveProgress(profile);
                if (rp != null) {
                    if (race == RaceType.FISHMAN && player.isInWater()) {
                        addQuestProgress(player, profile, rp, 0, dist, 500.0);
                    } else if (race == RaceType.MINK) {
                        addQuestProgress(player, profile, rp, 2, dist, 1000.0);
                    } else if (race == RaceType.SKYPIEAN) {
                        if (!player.isOnGround() || cur.getY() >= 115.0) {
                            addQuestProgress(player, profile, rp, 2, dist, 500.0);
                        }
                        if (cur.getY() >= 135.0) {
                            addQuestProgress(player, profile, rp, 0, 0.25, 5.0);
                        }
                    }
                }
            }
        }
    }

    public void disableTemporaryFlightSafe(Player player, PlayerProfile profile) {
        if (profile != null) {
            profile.setFlameFlightUntilMs(0L);
            profile.setFlameFlightGranted(false);
            profile.setFruitFlightGranted(false);
        }
        if (player != null && player.isOnline()
                && player.getGameMode() != GameMode.CREATIVE
                && player.getGameMode() != GameMode.SPECTATOR) {
            player.setFlying(false);
            player.setAllowFlight(false);
        }
    }

    public void toggleRaceMode(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return;
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race == RaceType.LUNARIAN) {
            boolean speed = !profile.isLunarianSpeedMode();
            profile.setLunarianSpeedMode(speed);
            applyRaceAttributes(player, profile);
            player.getWorld().playSound(player.getLocation(), speed ? Sound.ENTITY_BLAZE_SHOOT : Sound.ITEM_FIRECHARGE_USE, 0.9f, speed ? 1.4f : 0.8f);
            player.sendMessage(plugin.prefix().append(
                    Component.text(speed
                            ? "Flame Mode -> SPEED MODE (+15% tốc độ, thu nhỏ lửa sau lưng, tắt giảm sát thương nội tại)."
                            : "Flame Mode -> DEFENSE MODE (+20% phòng thủ, -10% tốc độ, bùng cháy lửa sau lưng!).",
                            speed ? NamedTextColor.YELLOW : NamedTextColor.RED)
            ));
            return;
        }
        if (race == RaceType.LONG_TRIBE) {
            String cur = profile.getRaceSubVariant();
            int idx = 0;
            for (int i = 0; i < LONG_VARIANTS.length; i++) {
                if (LONG_VARIANTS[i].equalsIgnoreCase(cur)) {
                    idx = (i + 1) % LONG_VARIANTS.length;
                    break;
                }
            }
            profile.setRaceSubVariant(LONG_VARIANTS[idx]);
            fruitManager.saveProfileAsync(profile);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Đã chuyển nhánh Tộc Hình Thể Đặc Biệt sang: " + LONG_VARIANTS[idx] + " Tribe!", NamedTextColor.GREEN)
            ));
            return;
        }
        player.sendMessage(plugin.prefix().append(
                Component.text("Chỉ tộc Lunarian (Flame Mode) hoặc Long Tribe (Longarm/Longleg/Snakeneck) mới có chế độ chuyển đổi!", NamedTextColor.GRAY)
        ));
    }

    // =========================================================================
    // KÍCH HOẠT 30 KỸ NĂNG CHỦNG TỘC + 10 THỨC TỈNH
    // =========================================================================
    public boolean executeRaceSkill(Player player, int slot) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || !profile.hasRace()) {
            player.sendActionBar(Component.text("Bạn chưa chọn Chủng Tộc! Gõ /race để chọn.", NamedTextColor.YELLOW));
            return false;
        }
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = getActiveProgress(profile);
        if (race == null || rp == null) return false;

        if (!rp.isSkillSlotUnlocked(slot)) {
            player.sendActionBar(Component.text(
                    "Kỹ năng này yêu cầu Chủng Tộc đạt Tiến Hóa Cấp " + RaceType.getEvolutionRoman(slot) + " (" + RaceType.getEvolutionLabel(slot) + ")!",
                    NamedTextColor.RED
            ));
            return false;
        }

        String cdKey = "race_s" + slot;
        double rem = profile.getRemainingCooldownSeconds(cdKey);
        if (rem > 0.05) {
            player.sendActionBar(Component.text(
                    String.format("%s đang hồi chiêu: %.1fs", race.getSkillName(slot), rem),
                    NamedTextColor.RED
            ));
            return false;
        }

        double eff = rp.getSkillEfficiencyMultiplier();
        boolean ok = switch (race) {
            case HUMAN -> castHumanSkill(player, profile, slot, eff);
            case FISHMAN -> castFishmanSkill(player, profile, slot, eff);
            case MINK -> castMinkSkill(player, profile, slot, eff);
            case LUNARIAN -> castLunarianSkill(player, profile, slot, eff);
            case SKYPIEAN -> castSkypieanSkill(player, profile, slot, eff);
            case THREE_EYE -> castThreeEyeSkill(player, profile, slot, eff);
            case GIANT -> castGiantSkill(player, profile, slot, eff);
            case BUCCANEER -> castBuccaneerSkill(player, profile, slot, eff);
            case ONI -> castOniSkill(player, profile, slot, eff);
            case LONG_TRIBE -> castLongTribeSkill(player, profile, slot, eff);
        };

        if (ok) {
            double cd = Math.max(4.0, race.getSkillBaseCooldown(slot) * rp.getCooldownMultiplier(race));
            profile.setCooldownSeconds(cdKey, cd);
            addRaceMasteryXp(player, profile, rp, slot == 4 ? 22.0 : 10.0);
            applyRaceAttributes(player, profile);
            if (plugin.getScoreboardManager() != null) {
                plugin.getScoreboardManager().updatePlayer(player, profile);
            }
        }
        return ok;
    }

    private boolean castHumanSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        return switch (slot) {
            case 1 -> {
                prof.setAdaptationUntilMs(now + 6_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_BEACON_ACTIVATE, 0.85f, 1.3f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.0, 20, Particle.END_ROD, null);
                p.sendActionBar(Component.text("Adaptation: +10% hiệu quả kỹ năng trong 6 giây!", NamedTextColor.GOLD));
                yield true;
            }
            case 2 -> {
                prof.setCombatInstinctUntilMs(now + 5_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0.9f, 1.35f);
                p.sendActionBar(Component.text("Combat Instinct: +5% tốc độ di chuyển trong 5 giây!", NamedTextColor.YELLOW));
                yield true;
            }
            case 3 -> {
                AttributeInstance maxAttr = p.getAttribute(Attribute.MAX_HEALTH);
                double maxHp = maxAttr != null ? maxAttr.getValue() : 20.0;
                if (p.getHealth() > maxHp * 0.30) {
                    p.sendActionBar(Component.text("Limit Break chỉ kích hoạt được khi HP dưới 30%!", NamedTextColor.RED));
                    yield false;
                }
                prof.setLimitBreakUntilMs(now + 6_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_ENDER_DRAGON_GROWL, 0.8f, 1.4f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.6, 24, Particle.FLAME, null);
                p.sendActionBar(Component.text("LIMIT BREAK! +10% sát thương trong 6 giây!", NamedTextColor.GOLD));
                yield true;
            }
            default -> {
                prof.setAdaptationUntilMs(now + 12_000L);
                prof.setCombatInstinctUntilMs(now + 12_000L);
                prof.setLimitBreakUntilMs(now + 12_000L);
                p.getWorld().playSound(p.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.2f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 3.2, 28, Particle.TOTEM_OF_UNDYING, null);
                p.sendActionBar(Component.text("THỨC TỈNH: Human Overdrive (12 giây)!", NamedTextColor.GOLD));
                yield true;
            }
        };
    }

    private boolean castFishmanSkill(Player p, PlayerProfile prof, int slot, double eff) {
        double waterBonus = p.isInWater() ? 1.20 : 1.0;
        return switch (slot) {
            case 1 -> SkillEffects.fireBeam(plugin, p, prof, 15.0, 1.8, 7.5 * eff * waterBonus, 1.25,
                    Particle.SPLASH, null, Sound.ENTITY_PLAYER_SPLASH_HIGH_SPEED, 0, false);
            case 2 -> SkillEffects.dashOrBlink(plugin, p, prof, 9.5, false, 6.0 * eff * waterBonus,
                    Particle.SPLASH, Sound.ENTITY_DOLPHIN_SPLASH);
            case 3 -> SkillEffects.areaWave(plugin, p, prof, 6.5, 8.5 * eff * waterBonus, 0.85,
                    Particle.BUBBLE_POP, null, Sound.ENTITY_ELDER_GUARDIAN_CURSE, 0, false,
                    new PotionEffect(PotionEffectType.SLOWNESS, 70, 2));
            default -> {
                p.addPotionEffect(new PotionEffect(PotionEffectType.STRENGTH, 240, 0, true, false));
                yield SkillEffects.areaWave(plugin, p, prof, 8.5, 11.5 * eff * waterBonus, 1.35,
                        Particle.SPLASH, null, Sound.ENTITY_ELDER_GUARDIAN_AMBIENT, 0, true,
                        new PotionEffect(PotionEffectType.SLOWNESS, 90, 2),
                        new PotionEffect(PotionEffectType.WEAKNESS, 80, 1));
            }
        };
    }

    private boolean castMinkSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        double sulongMult = prof.isSulongActive() ? 1.25 : 1.0;
        return switch (slot) {
            case 1 -> SkillEffects.fireBeam(plugin, p, prof, 14.0, 1.6, 7.5 * eff * sulongMult, 0.55,
                    Particle.ELECTRIC_SPARK, null, Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0, false,
                    new PotionEffect(PotionEffectType.SLOWNESS, 45, 2));
            case 2 -> {
                prof.setBeastStepUntilMs(now + 5_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_LIGHTNING_BOLT_IMPACT, 0.7f, 1.7f);
                p.getWorld().spawnParticle(Particle.ELECTRIC_SPARK, p.getLocation().add(0, 1, 0), 22, 0.5, 0.6, 0.5, 0.08, null, true);
                p.sendActionBar(Component.text("Beast Step: +20% tốc độ di chuyển trong 5 giây!", NamedTextColor.AQUA));
                yield true;
            }
            case 3 -> SkillEffects.fireBarrage(plugin, p, prof, 4, 3, 9.0, 3.0 * eff * sulongMult,
                    Particle.ELECTRIC_SPARK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP);
            default -> {
                prof.setSulongUntilMs(now + 15_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_WOLF_HOWL, 1.1f, 1.3f);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_LIGHTNING_BOLT_THUNDER, 0.9f, 1.4f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 3.2, 28, Particle.ELECTRIC_SPARK, null);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH SULONG! (+Tốc độ, +Sát thương Electro, +Né tránh trong 15 giây!)", NamedTextColor.AQUA)));
                yield true;
            }
        };
    }

    private boolean castLunarianSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        double awakeMult = prof.isFlameAwakeningActive() ? 1.22 : 1.0;
        return switch (slot) {
            case 1 -> {
                prof.setFlameGuardUntilMs(now + 4_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ITEM_FIRECHARGE_USE, 1.0f, 0.9f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.2, 22, Particle.FLAME, null);
                p.sendActionBar(Component.text("Flame Guard: Giảm 25% sát thương nhận vào trong 4 giây!", NamedTextColor.RED));
                yield true;
            }
            case 2 -> SkillEffects.areaWave(plugin, p, prof, 6.0 * awakeMult, 9.0 * eff * awakeMult, 1.15,
                    Particle.FLAME, null, Sound.ENTITY_GENERIC_EXPLODE, 80, true);
            case 3 -> {
                if (prof.isSubmergedInDeepWater()) {
                    p.sendActionBar(Component.text("Không thể dùng Flame Flight khi đang chìm dưới nước sâu!", NamedTextColor.BLUE));
                    yield false;
                }
                prof.setFlameFlightUntilMs(now + 5_000L);
                prof.setFlameFlightGranted(true);
                p.setAllowFlight(true);
                p.setFlying(true);
                p.setVelocity(p.getVelocity().setY(0.55));
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_BLAZE_SHOOT, 1.0f, 1.2f);
                p.sendActionBar(Component.text("Flame Flight: Đã kích hoạt bay trong 5 giây!", NamedTextColor.GOLD));
                yield true;
            }
            default -> {
                prof.setFlameAwakeningUntilMs(now + 15_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_ENDER_DRAGON_GROWL, 0.95f, 1.1f);
                SkillEffects.areaWave(plugin, p, prof, 7.0, 9.5 * eff, 1.0, Particle.FLAME, null, Sound.ENTITY_BLAZE_SHOOT, 100, true);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: Ancient Flame Awakening (15 giây)!", NamedTextColor.RED)));
                yield true;
            }
        };
    }

    private boolean castSkypieanSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        return switch (slot) {
            case 1 -> {
                Vector v = p.getLocation().getDirection().multiply(0.55).setY(1.18);
                p.setVelocity(v);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_PHANTOM_FLAP, 1.0f, 1.3f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.2, 20, Particle.CLOUD, null);
                p.sendActionBar(Component.text("Sky Jump!", NamedTextColor.YELLOW));
                yield true;
            }
            case 2 -> {
                Vector dash = p.getLocation().getDirection().normalize().multiply(1.35).setY(0.48);
                p.setVelocity(dash);
                p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 70, 0, true, false));
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_ENDER_DRAGON_FLAP, 0.85f, 1.5f);
                p.getWorld().spawnParticle(Particle.CLOUD, p.getLocation(), 26, 0.8, 0.25, 0.8, 0.04, null, true);
                p.sendActionBar(Component.text("Cloud Step: Đệm mây né tránh!", NamedTextColor.WHITE));
                yield true;
            }
            case 3 -> {
                prof.setSkyVisionUntilMs(now + 8_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 1.0f, 1.5f);
                int found = pingNearbyTargets(p, 32.0, false);
                p.sendMessage(plugin.prefix().append(Component.text("Sky Vision: Phát hiện " + found + " mục tiêu trong 32m (8 giây)!", NamedTextColor.YELLOW)));
                yield true;
            }
            default -> {
                prof.setSkyVisionUntilMs(now + 15_000L);
                p.addPotionEffect(new PotionEffect(PotionEffectType.SLOW_FALLING, 300, 0, true, false));
                p.addPotionEffect(new PotionEffect(PotionEffectType.JUMP_BOOST, 300, 2, true, false));
                p.setVelocity(p.getLocation().getDirection().multiply(0.8).setY(1.35));
                p.getWorld().playSound(p.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 0.95f, 1.35f);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: Vearth Ascendant (15 giây)!", NamedTextColor.YELLOW)));
                yield true;
            }
        };
    }

    private boolean castThreeEyeSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        return switch (slot) {
            case 1 -> {
                prof.setThirdEyeVisionUntilMs(now + 6_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_BEACON_ACTIVATE, 0.9f, 1.55f);
                int found = pingNearbyTargets(p, 28.0, false);
                recordDetectionProgress(p, prof, Math.max(1, found));
                p.sendMessage(plugin.prefix().append(Component.text("Third Eye Vision: Định vị " + found + " mục tiêu trong 6 giây!", NamedTextColor.LIGHT_PURPLE)));
                yield true;
            }
            case 2 -> {
                prof.setMindFocusUntilMs(now + 6_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 1.0f, 1.25f);
                p.sendActionBar(Component.text("Mind Focus: Tăng cảm nhận & tỷ lệ né đòn trong 6 giây!", NamedTextColor.AQUA));
                yield true;
            }
            case 3 -> {
                prof.setThirdEyeVisionUntilMs(now + 10_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_ENCHANTMENT_TABLE_USE, 1.0f, 1.3f);
                int found = pingNearbyTargets(p, 48.0, true);
                recordDetectionProgress(p, prof, Math.max(1, found));
                p.sendMessage(plugin.prefix().append(Component.text("Ancient Perception (48m): Phát hiện " + found + " mục tiêu!", NamedTextColor.DARK_PURPLE)));
                yield true;
            }
            default -> {
                prof.setVoiceOfAllThingsUntilMs(now + 15_000L);
                prof.setMindFocusUntilMs(now + 15_000L);
                p.getWorld().playSound(p.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.15f);
                int found = pingNearbyTargets(p, 64.0, true);
                recordDetectionProgress(p, prof, Math.max(2, found));
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: Voice of All Things! Cảm nhận mọi thực thể & Boss trong 64m (15 giây)!", NamedTextColor.LIGHT_PURPLE)));
                yield true;
            }
        };
    }

    private boolean castGiantSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        double titanMult = prof.isTitanFormActive() ? 1.25 : 1.0;
        return switch (slot) {
            case 1 -> SkillEffects.areaWave(plugin, p, prof, 6.5 * titanMult, 10.0 * eff * titanMult, 1.15,
                    Particle.EXPLOSION, null, Sound.ENTITY_GENERIC_EXPLODE, 0, true);
            case 2 -> {
                prof.setIronBodyUntilMs(now + 5_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ITEM_SHIELD_BLOCK, 1.0f, 0.65f);
                p.sendActionBar(Component.text("Iron Body: Giảm 20% sát thương nhận vào trong 5 giây!", NamedTextColor.GOLD));
                yield true;
            }
            case 3 -> SkillEffects.areaWave(plugin, p, prof, 8.0, 6.0 * eff, 0.9,
                    Particle.SONIC_BOOM, null, Sound.ENTITY_RAVAGER_ROAR, 0, false,
                    new PotionEffect(PotionEffectType.SLOWNESS, 90, 2),
                    new PotionEffect(PotionEffectType.WEAKNESS, 80, 1));
            default -> {
                prof.setTitanFormUntilMs(now + 15_000L);
                prof.setIronBodyUntilMs(now + 8_000L);
                fruitManager.applyPhysicalStats(p, prof);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_WARDEN_ROAR, 1.1f, 0.7f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 4.0, 32, Particle.EXPLOSION, null);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: TITAN FORM! Phóng đại thân hình Khổng Lồ trong 15 giây!", NamedTextColor.GOLD)));
                yield true;
            }
        };
    }

    private boolean castBuccaneerSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        double awakeMult = prof.isAncientBloodActive() ? 1.22 : 1.0;
        return switch (slot) {
            case 1 -> SkillEffects.fireBeam(plugin, p, prof, 6.5, 1.8, 11.5 * eff * awakeMult, 1.3,
                    Particle.CRIT, null, Sound.ENTITY_IRON_GOLEM_ATTACK, 0, false);
            case 2 -> {
                prof.setIronWillUntilMs(now + 5_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ITEM_SHIELD_BLOCK, 1.0f, 0.75f);
                p.sendActionBar(Component.text("Iron Will: Giảm 20% sát thương nhận vào trong 5 giây!", NamedTextColor.DARK_AQUA));
                yield true;
            }
            case 3 -> SkillEffects.fireBeam(plugin, p, prof, 14.0, 2.2, 9.0 * eff * awakeMult, 1.45,
                    Particle.SONIC_BOOM, null, Sound.ENTITY_WARDEN_SONIC_BOOM, 0, false);
            default -> {
                prof.setAncientBloodUntilMs(now + 15_000L);
                prof.setIronWillUntilMs(now + 8_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_IRON_GOLEM_REPAIR, 1.0f, 0.75f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 3.2, 26, Particle.CRIT, null);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: Ancient Blood (15 giây)!", NamedTextColor.DARK_AQUA)));
                yield true;
            }
        };
    }

    private boolean castOniSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        double awakeMult = prof.isAwakenedDemonActive() ? 1.22 : 1.0;
        return switch (slot) {
            case 1 -> {
                prof.setOniRageUntilMs(now + 8_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_RAVAGER_ROAR, 1.0f, 0.85f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 2.5, 22, Particle.DUST,
                        new Particle.DustOptions(Color.fromRGB(200, 20, 35), 1.5f));
                p.sendActionBar(Component.text("ONI RAGE (8s): +15% Sát thương | -10% Phòng thủ!", NamedTextColor.RED));
                yield true;
            }
            case 2 -> {
                // Demon Smash: sát thương mạnh + làm choáng ngắn 1.5s (tôn trọng chống choáng liên tục!)
                Location origin = p.getLocation();
                World w = p.getWorld();
                w.playSound(origin, Sound.ENTITY_GENERIC_EXPLODE, 1.0f, 0.8f);
                SkillEffects.spawnRing(w, origin, 4.5, 26, Particle.DUST, new Particle.DustOptions(Color.fromRGB(175, 18, 34), 1.5f));
                for (Entity e : w.getNearbyEntities(origin, 5.2, 3.5, 5.2)) {
                    if (e instanceof LivingEntity target && !target.equals(p)) {
                        boolean applyStun = true;
                        if (target instanceof Player tp) {
                            PlayerProfile tpProf = fruitManager.getCachedProfile(tp.getUniqueId());
                            if (tpProf != null) {
                                if (tpProf.isStunImmune()) {
                                    applyStun = false;
                                } else {
                                    tpProf.setStunImmunityUntilMs(now + 5_500L);
                                }
                            }
                        }
                        if (applyStun) {
                            SkillEffects.dealSkillDamage(plugin, p, prof, target, 10.5 * eff * awakeMult, 0.9,
                                    new PotionEffect(PotionEffectType.SLOWNESS, 30, 5),
                                    new PotionEffect(PotionEffectType.WEAKNESS, 40, 1));
                        } else {
                            SkillEffects.dealSkillDamage(plugin, p, prof, target, 10.5 * eff * awakeMult, 0.9);
                        }
                    }
                }
                yield true;
            }
            case 3 -> {
                prof.setDemonSpiritUntilMs(now + 5_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_WITHER_AMBIENT, 0.85f, 0.85f);
                p.sendActionBar(Component.text("Demon Spirit: Tăng chống chịu mạnh trong 5 giây!", NamedTextColor.DARK_RED));
                yield true;
            }
            default -> {
                prof.setAwakenedDemonUntilMs(now + 15_000L);
                prof.setOniRageUntilMs(now + 10_000L);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_WITHER_SPAWN, 0.9f, 0.85f);
                SkillEffects.spawnRing(p.getWorld(), p.getLocation(), 3.6, 30, Particle.DUST,
                        new Particle.DustOptions(Color.fromRGB(210, 14, 30), 1.75f));
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: AWAKENED DEMON! Hào quang Quỷ Vương (15 giây)!", NamedTextColor.DARK_RED)));
                yield true;
            }
        };
    }

    private boolean castLongTribeSkill(Player p, PlayerProfile prof, int slot, double eff) {
        long now = System.currentTimeMillis();
        return switch (slot) {
            case 1 -> {
                prof.setLongReachUntilMs(now + 6_000L);
                applyRaceAttributes(p, prof);
                p.getWorld().playSound(p.getLocation(), Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0.95f, 1.3f);
                p.sendActionBar(Component.text("Long Reach: Mở rộng mạnh tầm đánh cận chiến trong 6 giây!", NamedTextColor.GREEN));
                yield true;
            }
            case 2 -> SkillEffects.fireBeam(plugin, p, prof, 10.5, 1.5, 8.5 * eff, 1.1,
                    Particle.SWEEP_ATTACK, null, Sound.ENTITY_PLAYER_ATTACK_SWEEP, 0, false);
            case 3 -> {
                prof.setBodyControlUntilMs(now + 4_000L);
                p.getWorld().playSound(p.getLocation(), Sound.BLOCK_AMETHYST_BLOCK_CHIME, 0.9f, 1.4f);
                p.sendActionBar(Component.text("Body Control: Tăng né tránh & giảm 15% sát thương trong 4 giây!", NamedTextColor.AQUA));
                yield true;
            }
            default -> {
                prof.setLimbMasteryUntilMs(now + 15_000L);
                prof.setLongReachUntilMs(now + 15_000L);
                prof.setBodyControlUntilMs(now + 8_000L);
                applyRaceAttributes(p, prof);
                p.getWorld().playSound(p.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 0.95f, 1.25f);
                p.sendMessage(plugin.prefix().append(Component.text("THỨC TỈNH: Limb Mastery (15 giây)!", NamedTextColor.GREEN)));
                yield true;
            }
        };
    }

    private int pingNearbyTargets(Player observer, double range, boolean highlightSpecials) {
        Location loc = observer.getLocation();
        int count = 0;
        LivingEntity nearest = null;
        double bestDistSq = range * range;
        Particle.DustOptions beacon = new Particle.DustOptions(
                highlightSpecials ? Color.fromRGB(255, 195, 50) : Color.fromRGB(95, 225, 255), 1.45f);

        for (Entity e : observer.getWorld().getNearbyEntities(loc, range, range, range)) {
            if (e instanceof LivingEntity target && !target.equals(observer) && !target.isDead()) {
                count++;
                double dSq = target.getLocation().distanceSquared(loc);
                if (dSq < bestDistSq) {
                    bestDistSq = dSq;
                    nearest = target;
                }
                if (count <= 12) {
                    Location tLoc = target.getLocation().add(0, 1.4, 0);
                    observer.spawnParticle(Particle.DUST, tLoc, 4, 0.25, 0.55, 0.25, 0, beacon);
                }
            }
        }
        if (nearest != null) {
            String name = nearest instanceof Player pl ? pl.getName() : nearest.getType().name();
            observer.sendActionBar(Component.text(
                    String.format("Cảm nhận [%d mục tiêu] | Gần nhất: %s (%.1fm)", count, name, Math.sqrt(bestDistSq)),
                    highlightSpecials ? NamedTextColor.GOLD : NamedTextColor.AQUA
            ));
        }
        return count;
    }

    // =========================================================================
    // TIẾN HÓA 4 CẤP (BASIC -> ADVANCED -> ELITE -> AWAKENED) & MASTERY 1-6
    // =========================================================================
    public boolean tryEvolve(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || !profile.hasRace()) return false;
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = getActiveProgress(profile);
        if (race == null || rp == null) return false;

        int tier = rp.getEvolutionTier();
        if (tier >= 4) {
            player.sendMessage(plugin.prefix().append(Component.text("Chủng tộc của bạn đã đạt cấp tối đa IV - AWAKENED!", NamedTextColor.GOLD)));
            return false;
        }

        int nextTier = tier + 1;
        int reqQuests = nextTier == 2 ? 5 : (nextTier == 3 ? 10 : 10);
        int reqMats = nextTier == 2 ? 5 : (nextTier == 3 ? 10 : 15);
        boolean needBoss = nextTier == 3;
        boolean needAwakeBoss = nextTier == 4;

        int curMats = countRaceMaterial(player, race.getMaterialId());
        if (rp.getQuestsCompleted() < reqQuests) {
            player.sendMessage(plugin.prefix().append(Component.text(
                    "Chưa đủ nhiệm vụ để tiến hóa Cấp " + RaceType.getEvolutionRoman(nextTier) + "! Cần " + reqQuests
                            + " nhiệm vụ (hiện có: " + rp.getQuestsCompleted() + ").", NamedTextColor.RED)));
            return false;
        }
        if (needBoss && !rp.isBossDefeated()) {
            player.sendMessage(plugin.prefix().append(Component.text(
                    "Cần đánh bại Boss Chủng Tộc [" + race.getBossName() + "]! Dùng /race boss để triệu hồi.", NamedTextColor.RED)));
            return false;
        }
        if (needAwakeBoss && !rp.isAwakeningBossDefeated()) {
            player.sendMessage(plugin.prefix().append(Component.text(
                    "Cần đánh bại Boss Thức Tỉnh [" + race.getBossName() + " Thức Tỉnh]! Dùng /race boss để khiêu chiến.", NamedTextColor.RED)));
            return false;
        }
        if (curMats < reqMats) {
            player.sendMessage(plugin.prefix().append(Component.text(
                    "Chưa đủ nguyên liệu tiến hóa! Cần " + reqMats + " " + race.getMaterialName() + " (hiện có: " + curMats + ").", NamedTextColor.RED)));
            return false;
        }

        consumeRaceMaterial(player, race.getMaterialId(), reqMats);
        rp.setEvolutionTier(nextTier);
        profile.setActiveTitle(buildTitleForProgress(race, rp));
        storage.saveRaceProgressAsync(player.getUniqueId(), rp);
        fruitManager.saveProfileAsync(profile);
        fruitManager.syncPlayerPluginItems(player, profile);
        applyRaceAttributes(player, profile);

        player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 1.0f, 1.05f);
        player.getWorld().strikeLightningEffect(player.getLocation());
        player.showTitle(Title.title(
                Component.text("TIẾN HÓA CẤP " + RaceType.getEvolutionLabel(nextTier) + "!", NamedTextColor.GOLD, TextDecoration.BOLD),
                Component.text("Mở khóa: " + race.getSkillName(nextTier) + " • Danh hiệu: " + profile.getActiveTitle(), race.getColor()),
                Title.Times.times(Duration.ofMillis(400), Duration.ofSeconds(4), Duration.ofMillis(600))
        ));
        Bukkit.broadcast(plugin.prefix().append(
                Component.text(player.getName() + " đã tiến hóa tộc " + race.getVietnameseName()
                        + " lên Cấp " + RaceType.getEvolutionLabel(nextTier) + "!", NamedTextColor.GOLD)
        ));
        return true;
    }

    public String buildTitleForProgress(RaceType race, RaceProgress rp) {
        if (race == null || rp == null) return "";
        if (rp.getEvolutionTier() >= 4) return "Awakened " + race.getTitleName();
        if (rp.getEvolutionTier() >= 3) return "Elite " + race.getTitleName();
        if (rp.isHiddenQuestDone()) return "Secret " + race.getTitleName();
        return race.getTitleName();
    }

    public void addRaceMasteryXp(Player player, PlayerProfile profile, RaceProgress rp, double xp) {
        if (rp == null || xp <= 0) return;
        boolean leveled = rp.addMasteryXp(xp);
        storage.saveRaceProgressAsync(player.getUniqueId(), rp);
        if (leveled) {
            player.playSound(player.getLocation(), Sound.ENTITY_PLAYER_LEVELUP, 0.9f, 1.3f);
            player.sendMessage(plugin.prefix().append(
                    Component.text("Race Mastery tăng lên Cấp " + rp.getMasteryLevel()
                            + " [" + RaceType.getMasteryRankName(rp.getMasteryLevel()) + "]!", NamedTextColor.GOLD)
            ));
        }
    }

    // =========================================================================
    // BOSS CHỦNG TỘC & BOSS THỨC TỈNH (/race boss)
    // =========================================================================
    public boolean summonRaceBoss(Player player, RaceType forcedRace, boolean forceAwakening) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        RaceType race = forcedRace;
        boolean awakening = forceAwakening;

        if (race == null) {
            if (profile == null || !profile.hasRace()) {
                player.sendMessage(plugin.prefix().append(Component.text("Bạn chưa chọn Chủng Tộc! Gõ /race trước.", NamedTextColor.RED)));
                return false;
            }
            race = RaceType.fromId(profile.getRaceId());
            RaceProgress rp = getActiveProgress(profile);
            if (race == null || rp == null) return false;
            awakening = rp.getEvolutionTier() >= 3;

            double rem = profile.getRemainingCooldownSeconds("race_boss_summon");
            if (rem > 0.5 && !player.hasPermission("onepiece.admin")) {
                player.sendMessage(plugin.prefix().append(Component.text(
                        String.format("Hãy chờ %.0fs trước khi triệu hồi Boss Chủng Tộc tiếp theo!", rem), NamedTextColor.YELLOW)));
                return false;
            }
            profile.setCooldownSeconds("race_boss_summon", plugin.getConfig().getDouble("races.boss-cooldown-seconds", 180.0));
        }

        Location spawnLoc = player.getLocation().clone().add(player.getLocation().getDirection().setY(0).normalize().multiply(6.0));
        spawnLoc.setY(player.getWorld().getHighestBlockYAt(spawnLoc) + 1.0);
        Zombie boss = (Zombie) player.getWorld().spawnEntity(spawnLoc, EntityType.ZOMBIE);
        boss.setAdult();
        boss.setCanBreakDoors(false);
        boss.setRemoveWhenFarAway(true);

        String display = awakening
                ? "§6★ " + race.getBossName() + " [THỨC TỈNH] ★"
                : "§c⚔ " + race.getBossName() + " [BOSS CHỦNG TỘC]";
        boss.customName(Component.text(display));
        boss.setCustomNameVisible(true);

        double hp = awakening ? 220.0 : 130.0;
        AttributeInstance maxHp = boss.getAttribute(Attribute.MAX_HEALTH);
        if (maxHp != null) {
            maxHp.setBaseValue(hp);
            boss.setHealth(hp);
        }
        AttributeInstance atk = boss.getAttribute(Attribute.ATTACK_DAMAGE);
        if (atk != null) atk.setBaseValue(awakening ? 11.0 : 7.5);
        AttributeInstance scale = boss.getAttribute(Attribute.SCALE);
        if (scale != null) scale.setBaseValue(awakening ? 1.45 : 1.25);

        EntityEquipment eq = boss.getEquipment();
        if (eq != null) {
            Color c = awakening ? Color.fromRGB(220, 165, 35) : Color.fromRGB(140, 28, 42);
            eq.setHelmet(dyedArmor(Material.LEATHER_HELMET, c));
            eq.setChestplate(dyedArmor(Material.LEATHER_CHESTPLATE, c));
            eq.setLeggings(dyedArmor(Material.LEATHER_LEGGINGS, c));
            eq.setBoots(dyedArmor(Material.LEATHER_BOOTS, c));
            eq.setItemInMainHand(new ItemStack(awakening ? Material.NETHERITE_AXE : Material.DIAMOND_SWORD));
            eq.setHelmetDropChance(0f);
            eq.setChestplateDropChance(0f);
            eq.setLeggingsDropChance(0f);
            eq.setBootsDropChance(0f);
            eq.setItemInMainHandDropChance(0f);
        }

        boss.getPersistentDataContainer().set(keyRaceBoss, PersistentDataType.STRING, race.getId());
        boss.getPersistentDataContainer().set(keyRaceBossAwakening, PersistentDataType.BYTE, (byte) (awakening ? 1 : 0));
        // Đánh dấu không cháy nắng
        boss.getPersistentDataContainer().set(new NamespacedKey(plugin, "op_npc_role"), PersistentDataType.STRING, "race_boss");

        player.getWorld().strikeLightningEffect(spawnLoc);
        player.getWorld().playSound(spawnLoc, Sound.ENTITY_WITHER_SPAWN, 1.0f, 0.85f);
        player.sendMessage(plugin.prefix().append(
                Component.text("Đã triệu hồi " + race.getBossName() + (awakening ? " (Thức Tỉnh)" : "") + " phía trước bạn!", NamedTextColor.GOLD)
        ));
        return true;
    }

    private ItemStack dyedArmor(Material mat, Color color) {
        ItemStack stack = new ItemStack(mat);
        if (stack.getItemMeta() instanceof LeatherArmorMeta meta) {
            meta.setColor(color);
            meta.setUnbreakable(true);
            stack.setItemMeta(meta);
        }
        return stack;
    }

    // =========================================================================
    // THEO DÕI TIẾN ĐỘ NHIỆM VỤ CHỦNG TỘC (MOB / PVP / BOSS / DAMAGE / MATERIAL)
    // =========================================================================
    public void recordMobOrBossKill(Player killer, PlayerProfile profile, LivingEntity victim) {
        if (profile == null || !profile.hasRace()) return;
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = getActiveProgress(profile);
        if (race == null || rp == null) return;

        // 1. Daily Quest
        rp.addDailyProgress(1);

        // 2. Boss Chủng Tộc / Boss Thức Tỉnh
        String bossRaceId = victim.getPersistentDataContainer().get(keyRaceBoss, PersistentDataType.STRING);
        if (bossRaceId != null) {
            Byte isAwake = victim.getPersistentDataContainer().get(keyRaceBossAwakening, PersistentDataType.BYTE);
            boolean awakeBoss = isAwake != null && isAwake == 1;
            if (bossRaceId.equalsIgnoreCase(race.getId())) {
                if (awakeBoss) {
                    rp.setAwakeningBossDefeated(true);
                    addQuestProgress(killer, profile, rp, 4, 1.0, 1.0);
                    killer.sendMessage(plugin.prefix().append(Component.text("✔ Đã đánh bại BOSS THỨC TỈNH của tộc " + race.getVietnameseName() + "!", NamedTextColor.GOLD)));
                } else {
                    rp.setBossDefeated(true);
                    addQuestProgress(killer, profile, rp, 3, 1.0, 1.0);
                    killer.sendMessage(plugin.prefix().append(Component.text("✔ Đã đánh bại BOSS CHỦNG TỘC " + race.getBossName() + "!", NamedTextColor.GREEN)));
                }
            }
            addRaceMasteryXp(killer, profile, rp, awakeBoss ? 90.0 : 55.0);
            // Rơi 3-5 nguyên liệu tiến hóa của tộc tương ứng
            RaceType bRace = RaceType.fromId(bossRaceId);
            if (bRace != null) {
                victim.getWorld().dropItemNaturally(victim.getLocation(),
                        itemFactory.createRaceMaterialItem(bRace.getMaterialId(), bRace.getMaterialName(), awakeBoss ? 5 : 3));
            }
            storage.saveRaceProgressAsync(killer.getUniqueId(), rp);
            return;
        }

        // 3. Quái / PvP / Boss Minecraft thông thường
        boolean isPvp = victim instanceof Player;
        boolean isMajorBoss = victim.getType() == EntityType.WITHER
                || victim.getType() == EntityType.WARDEN
                || victim.getType() == EntityType.ELDER_GUARDIAN
                || victim.getType() == EntityType.ENDER_DRAGON;
        boolean isWaterMob = victim.isInWater() || victim.getType() == EntityType.DROWNED
                || victim.getType() == EntityType.GUARDIAN || victim.getType() == EntityType.ELDER_GUARDIAN;

        addRaceMasteryXp(killer, profile, rp, isMajorBoss ? 65.0 : (isPvp ? 28.0 : 8.0));

        switch (race) {
            case HUMAN -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 0, 1, 30);
                if (isPvp) addQuestProgress(killer, profile, rp, 2, 1, 3);
                if (isMajorBoss) addQuestProgress(killer, profile, rp, 3, 1, 1);
                if (!isPvp && killer.getHealth() <= 10.0) addQuestProgress(killer, profile, rp, 4, 1, 5);
            }
            case FISHMAN -> {
                if (isWaterMob) addQuestProgress(killer, profile, rp, 1, 1, 15);
                if (killer.isInWater()) addQuestProgress(killer, profile, rp, 4, 1, 5);
            }
            case MINK -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 1, 1, 25);
                long time = killer.getWorld().getTime();
                if (time >= 13000 && time <= 23000) addQuestProgress(killer, profile, rp, 4, 1, 8);
            }
            case LUNARIAN -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 1, 1, 30);
                if (killer.getWorld().getEnvironment() == World.Environment.NETHER || victim.getFireTicks() > 0) {
                    addQuestProgress(killer, profile, rp, 2, 1, 10);
                }
            }
            case SKYPIEAN -> {
                if (!killer.isOnGround() || killer.getLocation().getY() >= 100) addQuestProgress(killer, profile, rp, 4, 1, 8);
            }
            case GIANT -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 0, 1, 50);
                if (isMajorBoss) addQuestProgress(killer, profile, rp, 2, 1, 3);
                if (!isPvp) addQuestProgress(killer, profile, rp, 3, 1, 15);
            }
            case BUCCANEER -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 0, 1, 40);
                if (!isPvp) addQuestProgress(killer, profile, rp, 4, 1, 15);
            }
            case ONI -> {
                if (isPvp) addQuestProgress(killer, profile, rp, 0, 1, 10);
                if (killer.getHealth() <= 10.0) addQuestProgress(killer, profile, rp, 4, 1, 8);
            }
            case LONG_TRIBE -> {
                if (isPvp) addQuestProgress(killer, profile, rp, 2, 1, 5);
                if (!isPvp) addQuestProgress(killer, profile, rp, 4, 1, 12);
            }
            case THREE_EYE -> {
                if (!isPvp) addQuestProgress(killer, profile, rp, 4, 1, 10);
            }
        }

        // Hidden Race Quest: Hạ Boss lớn trong lúc đang mang tộc
        if (isMajorBoss && !rp.isHiddenQuestDone()) {
            rp.setHiddenQuestDone(true);
            rp.incrementQuestsCompleted();
            profile.setActiveTitle("Secret " + race.getTitleName());
            killer.sendMessage(plugin.prefix().append(
                    Component.text("★ HOÀN THÀNH NHIỆM VỤ BÍ MẬT CHỦNG TỘC! Mở khóa danh hiệu: " + profile.getActiveTitle() + "!", NamedTextColor.LIGHT_PURPLE)
            ));
            fruitManager.saveProfileAsync(profile);
        }

        // Cập nhật tiến độ thu thập nguyên liệu đang có trong túi đồ
        checkMaterialQuest(killer, profile, race, rp);
        storage.saveRaceProgressAsync(killer.getUniqueId(), rp);
    }

    public void recordCombatDamageAndHit(Player attacker, PlayerProfile profile, double damage) {
        if (profile == null || !profile.hasRace() || damage <= 0.0) return;
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = getActiveProgress(profile);
        if (race == null || rp == null) return;
        if (race == RaceType.BUCCANEER) {
            addQuestProgress(attacker, profile, rp, 1, damage, 10000.0);
        } else if (race == RaceType.ONI) {
            addQuestProgress(attacker, profile, rp, 1, damage, 15000.0);
        } else if (race == RaceType.LONG_TRIBE) {
            addQuestProgress(attacker, profile, rp, 0, 1.0, 50.0);
        }
    }

    public void recordDetectionProgress(Player player, PlayerProfile profile, int count) {
        RaceType race = RaceType.fromId(profile.getRaceId());
        if (race != RaceType.THREE_EYE) return;
        RaceProgress rp = getActiveProgress(profile);
        if (rp != null) {
            addQuestProgress(player, profile, rp, 2, count, 20.0);
        }
    }

    public void checkMaterialQuest(Player player, PlayerProfile profile, RaceType race, RaceProgress rp) {
        int count = countRaceMaterial(player, race.getMaterialId());
        int matQuestIdx = switch (race) {
            case HUMAN, SKYPIEAN, GIANT, LONG_TRIBE -> 1;
            case FISHMAN, BUCCANEER, ONI -> 2;
            case MINK, LUNARIAN, THREE_EYE -> 0;
        };
        double target = switch (race) {
            case LUNARIAN -> 3.0;
            case ONI -> 5.0;
            case THREE_EYE -> 10.0;
            case SKYPIEAN -> 15.0;
            case GIANT -> 30.0;
            default -> 20.0;
        };
        if (count > rp.getQuestCounter(matQuestIdx)) {
            rp.setQuestCounter(matQuestIdx, count);
            if (count >= target && rp.markCoreQuestDone(matQuestIdx)) {
                onCoreQuestFinished(player, profile, race, rp, matQuestIdx);
            }
        }
    }

    private void addQuestProgress(Player player, PlayerProfile profile, RaceProgress rp, int idx, double delta, double goal) {
        if (rp.isCoreQuestDone(idx)) return;
        double next = Math.min(goal, rp.getQuestCounter(idx) + delta);
        rp.setQuestCounter(idx, next);
        if (next >= goal && rp.markCoreQuestDone(idx)) {
            RaceType race = RaceType.fromId(profile.getRaceId());
            if (race != null) {
                onCoreQuestFinished(player, profile, race, rp, idx);
            }
        }
    }

    private void onCoreQuestFinished(Player player, PlayerProfile profile, RaceType race, RaceProgress rp, int idx) {
        String desc = idx < race.getQuestDescriptions().size() ? race.getQuestDescriptions().get(idx) : ("Nhiệm vụ #" + (idx + 1));
        addRaceMasteryXp(player, profile, rp, 45.0);
        player.playSound(player.getLocation(), Sound.ENTITY_PLAYER_LEVELUP, 0.9f, 1.25f);
        player.sendMessage(plugin.prefix().append(
                Component.text("✔ Hoàn thành Nhiệm Vụ Chủng Tộc: " + desc + " (" + rp.getQuestsCompleted() + " nhiệm vụ hoàn tất)!", NamedTextColor.GREEN)
        ));
        storage.saveRaceProgressAsync(player.getUniqueId(), rp);
    }

    public boolean claimDailyQuest(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || !profile.hasRace()) return false;
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = getActiveProgress(profile);
        if (race == null || rp == null) return false;

        rp.ensureDailyFresh();
        if (rp.isDailyClaimed()) {
            player.sendMessage(plugin.prefix().append(Component.text("Bạn đã nhận thưởng Nhiệm Vụ Chủng Tộc Hằng Ngày hôm nay rồi!", NamedTextColor.YELLOW)));
            return false;
        }
        if (rp.getDailyProgress() < 15) {
            player.sendMessage(plugin.prefix().append(Component.text("Chưa hoàn thành Nhiệm Vụ Hằng Ngày! (" + rp.getDailyProgress() + "/15 quái)", NamedTextColor.RED)));
            return false;
        }
        rp.setDailyClaimed(true);
        rp.incrementQuestsCompleted();
        addRaceMasteryXp(player, profile, rp, 50.0);
        if (plugin.getProgressionManager() != null) {
            plugin.getProgressionManager().awardBounty(player, profile, 3_000_000L, "Hoàn thành Daily Race Quest");
        }
        player.getInventory().addItem(itemFactory.createRaceMaterialItem(race.getMaterialId(), race.getMaterialName(), 3));
        storage.saveRaceProgressAsync(player.getUniqueId(), rp);
        player.playSound(player.getLocation(), Sound.UI_TOAST_CHALLENGE_COMPLETE, 0.9f, 1.25f);
        player.sendMessage(plugin.prefix().append(
                Component.text("Nhận thưởng Daily Race Quest: +3 " + race.getMaterialName() + ", +50 Race EXP & +3,000,000 Berry!", NamedTextColor.GREEN)
        ));
        return true;
    }

    public int countRaceMaterial(Player player, String materialId) {
        int total = 0;
        for (ItemStack item : player.getInventory().getContents()) {
            if (materialId.equalsIgnoreCase(itemFactory.getRaceMaterialId(item))) {
                total += item.getAmount();
            }
        }
        return total;
    }

    public void consumeRaceMaterial(Player player, String materialId, int amount) {
        int remaining = amount;
        for (int i = 0; i < player.getInventory().getSize() && remaining > 0; i++) {
            ItemStack item = player.getInventory().getItem(i);
            if (materialId.equalsIgnoreCase(itemFactory.getRaceMaterialId(item))) {
                int take = Math.min(remaining, item.getAmount());
                remaining -= take;
                if (item.getAmount() > take) {
                    item.setAmount(item.getAmount() - take);
                } else {
                    player.getInventory().setItem(i, null);
                }
            }
        }
    }

    public boolean consumeOneRerollTicket(Player player) {
        for (int i = 0; i < player.getInventory().getSize(); i++) {
            ItemStack item = player.getInventory().getItem(i);
            if ("RACE_REROLL_TICKET".equals(itemFactory.getLootRole(item))) {
                if (item.getAmount() > 1) {
                    item.setAmount(item.getAmount() - 1);
                } else {
                    player.getInventory().setItem(i, null);
                }
                return true;
            }
        }
        return false;
    }

    public boolean hasRerollTicket(Player player) {
        for (ItemStack item : player.getInventory().getContents()) {
            if ("RACE_REROLL_TICKET".equals(itemFactory.getLootRole(item))) {
                return true;
            }
        }
        return false;
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/gui/RaceGUI.java',
      language: 'java',
      category: 'java',
      description: 'Hệ thống giao diện Chest GUI Chủng Tộc tương thích PC & PE: Chọn 10 Chủng Tộc (1 lần miễn phí + xác nhận 2 bước), Trung tâm Chủng Tộc & Tiến Hóa, Bảng Nhiệm Vụ Chủng Tộc.',
      content: `package com.onepiece.fruits.gui;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.RaceManager;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import net.kyori.adventure.text.format.TextDecoration;
import org.bukkit.Bukkit;
import org.bukkit.Material;
import org.bukkit.Sound;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.event.inventory.InventoryClickEvent;
import org.bukkit.inventory.Inventory;
import org.bukkit.inventory.InventoryHolder;
import org.bukkit.inventory.ItemFlag;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.meta.ItemMeta;

import java.util.ArrayList;
import java.util.List;

public final class RaceGUI implements Listener {

    private static final int[] SELECTION_SLOTS = {10, 11, 12, 14, 15, 16, 28, 30, 32, 34};

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final RaceManager raceManager;

    public RaceGUI(OnePiecePlugin plugin, FruitManager fruitManager, RaceManager raceManager) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.raceManager = raceManager;
    }

    public void openMain(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) {
            player.sendMessage(plugin.prefix().append(Component.text("Đang tải dữ liệu của bạn...", NamedTextColor.YELLOW)));
            return;
        }
        if (!profile.hasRace() || !profile.hasChosenRace()) {
            openSelection(player, false);
        } else {
            openHub(player, profile);
        }
    }

    /**
     * GUI Chọn 10 Chủng Tộc (54 ô): Chế độ chọn lần đầu miễn phí (1 lần duy nhất) hoặc chế độ Race Reroll.
     */
    public void openSelection(Player player, boolean rerollMode) {
        SelectionHolder holder = new SelectionHolder(rerollMode);
        String title = rerollMode
                ? "Race Reroll • Chọn Chủng Tộc Mới"
                : "Chọn Chủng Tộc (1 Lần Duy Nhất!)";
        Inventory inv = Bukkit.createInventory(holder, 54, Component.text(title, NamedTextColor.GOLD, TextDecoration.BOLD));
        holder.setInventory(inv);

        ItemStack bg = makeIcon(Material.BLACK_STAINED_GLASS_PANE, Component.text(" "), List.of());
        for (int i = 0; i < 54; i++) inv.setItem(i, bg);

        RaceType[] races = RaceType.values();
        for (int i = 0; i < races.length && i < SELECTION_SLOTS.length; i++) {
            RaceType r = races[i];
            List<Component> lore = new ArrayList<>();
            lore.add(Component.text("Độ hiếm: " + r.getRarityLabel() + " • " + r.getPlaystyle(), NamedTextColor.YELLOW));
            lore.add(Component.text("Nội tại (" + r.getPassiveName() + "): " + r.getPassiveSummary(), NamedTextColor.WHITE));
            lore.add(Component.text("• Chiêu 1 (I): " + r.getSkill1Name() + " (" + (int) r.getSkill1Cd() + "s)", NamedTextColor.GREEN));
            lore.add(Component.text("• Chiêu 2 (II): " + r.getSkill2Name() + " (" + (int) r.getSkill2Cd() + "s)", NamedTextColor.AQUA));
            lore.add(Component.text("• Chiêu 3 (III): " + r.getSkill3Name() + " (" + (int) r.getSkill3Cd() + "s)", NamedTextColor.LIGHT_PURPLE));
            lore.add(Component.text("★ Thức tỉnh (IV): " + r.getAwakeningName(), NamedTextColor.GOLD));
            lore.add(Component.text("Danh hiệu: " + r.getTitleName(), NamedTextColor.GRAY));
            lore.add(Component.text(rerollMode ? "[Bấm để đổi sang tộc này]" : "[Bấm để chọn — CHỈ ĐƯỢC CHỌN 1 LẦN!]", NamedTextColor.GREEN));
            inv.setItem(SELECTION_SLOTS[i], makeIcon(r.getIconMaterial(),
                    Component.text(r.getVietnameseName() + " (" + r.getEnglishName() + ")", r.getColor(), TextDecoration.BOLD),
                    lore));
        }

        inv.setItem(49, makeIcon(Material.BOOK,
                Component.text(rerollMode ? "Quy Tắc Race Reroll" : "Lưu Ý Chọn Chủng Tộc", NamedTextColor.AQUA),
                rerollMode
                        ? List.of(
                                Component.text("• Đổi chủng tộc tiêu thụ 1 Vé Đổi Chủng Tộc (hoặc Beli).", NamedTextColor.WHITE),
                                Component.text("✔ Toàn bộ Mastery & Nhiệm vụ tộc cũ được GIỮ NGUYÊN!", NamedTextColor.GREEN),
                                Component.text("• Kỹ năng của tộc cũ sẽ tạm khóa đến khi bạn đổi lại.", NamedTextColor.GRAY))
                        : List.of(
                                Component.text("• Mỗi người chơi chỉ được CHỌN MIỄN PHÍ 1 LẦN DUY NHẤT!", NamedTextColor.RED),
                                Component.text("• Về sau muốn đổi cần Vé Đổi Chủng Tộc hoặc Admin đổi.", NamedTextColor.YELLOW),
                                Component.text("• Không có tộc mạnh tuyệt đối — mỗi tộc có điểm mạnh & yếu riêng.", NamedTextColor.GREEN))));

        player.openInventory(inv);
        player.playSound(player.getLocation(), Sound.BLOCK_NOTE_BLOCK_PLING, 0.8f, 1.2f);
    }

    private void openConfirm(Player player, RaceType chosen, boolean rerollMode) {
        ConfirmHolder holder = new ConfirmHolder(chosen, rerollMode);
        Inventory inv = Bukkit.createInventory(holder, 27,
                Component.text("Xác Nhận: " + chosen.getVietnameseName(), chosen.getColor(), TextDecoration.BOLD));
        holder.setInventory(inv);

        ItemStack bg = makeIcon(Material.GRAY_STAINED_GLASS_PANE, Component.text(" "), List.of());
        for (int i = 0; i < 27; i++) inv.setItem(i, bg);

        List<Component> info = new ArrayList<>();
        info.add(Component.text("Chủng tộc: " + chosen.getVietnameseName() + " (" + chosen.getEnglishName() + ")", chosen.getColor()));
        info.add(Component.text("Nội tại: " + chosen.getPassiveName(), NamedTextColor.YELLOW));
        info.add(Component.text("Ưu điểm: " + String.join(", ", chosen.getAdvantages()), NamedTextColor.GREEN));
        info.add(Component.text("Bất lợi: " + String.join(", ", chosen.getDisadvantages()), NamedTextColor.RED));
        if (!rerollMode) {
            info.add(Component.text("⚠ CẢNH BÁO: Bạn chỉ được chọn miễn phí 1 LẦN DUY NHẤT!", NamedTextColor.RED));
        }
        inv.setItem(13, makeIcon(chosen.getIconMaterial(), Component.text(chosen.getVietnameseName(), chosen.getColor()), info));

        inv.setItem(11, makeIcon(Material.LIME_WOOL,
                Component.text("[ĐỒNG Ý CHỌN TỘC NÀY]", NamedTextColor.GREEN, TextDecoration.BOLD),
                List.of(Component.text(rerollMode ? "Xác nhận đổi chủng tộc." : "Khóa vĩnh viễn lựa chọn miễn phí của bạn.", NamedTextColor.YELLOW))));
        inv.setItem(15, makeIcon(Material.RED_WOOL,
                Component.text("[QUAY LẠI]", NamedTextColor.RED),
                List.of(Component.text("Trở về danh sách 10 chủng tộc.", NamedTextColor.GRAY))));

        player.openInventory(inv);
    }

    /**
     * GUI Trung Tâm Chủng Tộc (27 ô): Hồ sơ tộc, Tiến hóa Cấp I->IV, Mastery Lv.1-6, Nhiệm vụ, Triệu hồi Boss & Race Reroll.
     */
    public void openHub(Player player, PlayerProfile profile) {
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = raceManager.getActiveProgress(profile);
        if (race == null || rp == null) {
            openSelection(player, false);
            return;
        }
        raceManager.checkMaterialQuest(player, profile, race, rp);

        HubHolder holder = new HubHolder();
        Inventory inv = Bukkit.createInventory(holder, 27,
                Component.text("Chủng Tộc: " + race.getVietnameseName() + " [" + RaceType.getEvolutionRoman(rp.getEvolutionTier()) + "]", race.getColor(), TextDecoration.BOLD));
        holder.setInventory(inv);

        ItemStack bg = makeIcon(Material.GRAY_STAINED_GLASS_PANE, Component.text(" "), List.of());
        for (int i = 0; i < 27; i++) inv.setItem(i, bg);

        // Slot 10: Thông tin Chủng Tộc & Mastery
        inv.setItem(10, makeIcon(race.getIconMaterial(),
                Component.text(race.getVietnameseName() + " (" + race.getEnglishName() + ")", race.getColor(), TextDecoration.BOLD),
                List.of(
                        Component.text("Độ hiếm: " + race.getRarityLabel() + " • " + race.getPlaystyle(), NamedTextColor.YELLOW),
                        Component.text("Tiến Hóa: Cấp " + RaceType.getEvolutionLabel(rp.getEvolutionTier()), NamedTextColor.GOLD),
                        Component.text("Mastery: Lv." + rp.getMasteryLevel() + "/6 [" + RaceType.getMasteryRankName(rp.getMasteryLevel()) + "]"
                                + (rp.getMasteryLevel() < 6 ? String.format(" (%.0f/%.0f XP)", rp.getMasteryXp(), rp.getXpForNextMastery()) : " [MAX]"), NamedTextColor.AQUA),
                        Component.text("Danh hiệu: " + (profile.getActiveTitle().isEmpty() ? race.getTitleName() : profile.getActiveTitle()), NamedTextColor.LIGHT_PURPLE),
                        Component.text("Nội tại: " + race.getPassiveName(), NamedTextColor.GREEN)
                )));

        // Slot 12: Tiến Hóa Chủng Tộc (I -> II -> III -> IV)
        int tier = rp.getEvolutionTier();
        int curMats = raceManager.countRaceMaterial(player, race.getMaterialId());
        List<Component> evoLore = new ArrayList<>();
        if (tier >= 4) {
            evoLore.add(Component.text("✔ Đã đạt cấp tối thượng IV - AWAKENED!", NamedTextColor.GOLD));
            evoLore.add(Component.text("Đã mở khóa toàn bộ 3 kỹ năng & Trạng thái Thức Tỉnh!", NamedTextColor.GREEN));
        } else {
            int next = tier + 1;
            int reqQ = next == 2 ? 5 : 10;
            int reqM = next == 2 ? 5 : (next == 3 ? 10 : 15);
            evoLore.add(Component.text("Cấp kế tiếp: " + RaceType.getEvolutionLabel(next), NamedTextColor.GOLD));
            evoLore.add(Component.text("Mở khóa: " + race.getSkillName(next), NamedTextColor.AQUA));
            evoLore.add(Component.text("• Nhiệm vụ: " + rp.getQuestsCompleted() + "/" + reqQ,
                    rp.getQuestsCompleted() >= reqQ ? NamedTextColor.GREEN : NamedTextColor.RED));
            evoLore.add(Component.text("• " + race.getMaterialName() + ": " + curMats + "/" + reqM,
                    curMats >= reqM ? NamedTextColor.GREEN : NamedTextColor.RED));
            if (next == 3) {
                evoLore.add(Component.text("• Đánh bại " + race.getBossName() + ": " + (rp.isBossDefeated() ? "✔ Xong" : "✖ Chưa"),
                        rp.isBossDefeated() ? NamedTextColor.GREEN : NamedTextColor.RED));
            } else if (next == 4) {
                evoLore.add(Component.text("• Đánh bại Boss Thức Tỉnh: " + (rp.isAwakeningBossDefeated() ? "✔ Xong" : "✖ Chưa"),
                        rp.isAwakeningBossDefeated() ? NamedTextColor.GREEN : NamedTextColor.RED));
            }
            evoLore.add(Component.text("[Bấm để Tiến Hóa ngay]", NamedTextColor.YELLOW));
        }
        inv.setItem(12, makeIcon(Material.NETHER_STAR, Component.text("Tiến Hóa Chủng Tộc", NamedTextColor.GOLD, TextDecoration.BOLD), evoLore));

        // Slot 13: Bảng Nhiệm Vụ Chủng Tộc
        inv.setItem(13, makeIcon(Material.WRITABLE_BOOK,
                Component.text("Nhiệm Vụ Chủng Tộc (" + rp.getCoreQuestsCompletedCount() + "/5)", NamedTextColor.GREEN, TextDecoration.BOLD),
                List.of(
                        Component.text("Xem 5 Nhiệm vụ cốt lõi, Daily Quest,", NamedTextColor.WHITE),
                        Component.text("Race Challenge, Awakening & Hidden Quest.", NamedTextColor.WHITE),
                        Component.text("Daily hôm nay: " + rp.getDailyProgress() + "/15" + (rp.isDailyClaimed() ? " [Đã nhận]" : ""), NamedTextColor.YELLOW),
                        Component.text("[Bấm để mở Bảng Nhiệm Vụ]", NamedTextColor.GREEN)
                )));

        // Slot 14: Triệu Hồi Boss Chủng Tộc
        boolean awakeBoss = rp.getEvolutionTier() >= 3;
        inv.setItem(14, makeIcon(Material.WITHER_SKELETON_SKULL,
                Component.text(awakeBoss ? "Khiêu Chiến Boss Thức Tỉnh" : "Khiêu Chiến Boss Chủng Tộc", NamedTextColor.RED, TextDecoration.BOLD),
                List.of(
                        Component.text("Boss: " + race.getBossName() + (awakeBoss ? " [THỨC TỈNH]" : ""), NamedTextColor.GOLD),
                        Component.text("Hạ Boss để hoàn tất điều kiện Tiến Hóa & nhận " + race.getMaterialName() + "!", NamedTextColor.WHITE),
                        Component.text("[Bấm để triệu hồi ngay phía trước]", NamedTextColor.RED)
                )));

        // Slot 15: Chế độ đặc biệt (Lunarian Flame Mode / Long Tribe)
        if (race == RaceType.LUNARIAN) {
            boolean speed = profile.isLunarianSpeedMode();
            inv.setItem(15, makeIcon(Material.BLAZE_POWDER,
                    Component.text("Flame Mode: " + (speed ? "SPEED MODE" : "DEFENSE MODE"), speed ? NamedTextColor.YELLOW : NamedTextColor.RED),
                    List.of(
                            Component.text(speed ? "+15% tốc độ, ngọn lửa thu nhỏ." : "+20% phòng thủ, -10% tốc độ, lửa cháy mạnh.", NamedTextColor.WHITE),
                            Component.text("[Bấm để chuyển chế độ lửa]", NamedTextColor.GOLD)
                    )));
        } else if (race == RaceType.LONG_TRIBE) {
            inv.setItem(15, makeIcon(Material.BONE,
                    Component.text("Nhánh Hình Thể: " + profile.getRaceSubVariant(), NamedTextColor.GREEN),
                    List.of(Component.text("[Bấm để đổi Longarm / Longleg / Snakeneck]", NamedTextColor.YELLOW))));
        }

        // Slot 16: Đổi Chủng Tộc (Race Reroll)
        long beliCost = plugin.getConfig().getLong("races.reroll-beli-cost", 25_000_000L);
        boolean allowBeli = plugin.getConfig().getBoolean("races.allow-beli-reroll", true);
        boolean hasTicket = raceManager.hasRerollTicket(player);
        List<Component> rrLore = new ArrayList<>();
        rrLore.add(Component.text("• Vé Đổi Chủng Tộc: " + (hasTicket ? "✔ Có sẵn trong túi!" : "✖ Không có (mua tại /shop)"),
                hasTicket ? NamedTextColor.GREEN : NamedTextColor.GRAY));
        if (allowBeli) {
            rrLore.add(Component.text("• Hoặc đổi bằng: " + ProgressionManager.formatBounty(beliCost), NamedTextColor.GOLD));
        }
        rrLore.add(Component.text("✔ Giữ nguyên 100% Mastery & Nhiệm vụ tộc cũ!", NamedTextColor.AQUA));
        rrLore.add(Component.text("[Bấm để mở Race Reroll]", NamedTextColor.LIGHT_PURPLE));
        inv.setItem(16, makeIcon(Material.NAME_TAG, Component.text("Race Reroll (Đổi Chủng Tộc)", NamedTextColor.LIGHT_PURPLE, TextDecoration.BOLD), rrLore));

        player.openInventory(inv);
    }

    /**
     * GUI Bảng Nhiệm Vụ Chủng Tộc (27 ô).
     */
    public void openQuests(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || !profile.hasRace()) {
            openSelection(player, false);
            return;
        }
        RaceType race = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = raceManager.getActiveProgress(profile);
        if (race == null || rp == null) return;
        raceManager.checkMaterialQuest(player, profile, race, rp);

        QuestHolder holder = new QuestHolder();
        Inventory inv = Bukkit.createInventory(holder, 27,
                Component.text("Nhiệm Vụ Tộc " + race.getVietnameseName(), race.getColor(), TextDecoration.BOLD));
        holder.setInventory(inv);

        ItemStack bg = makeIcon(Material.BLACK_STAINED_GLASS_PANE, Component.text(" "), List.of());
        for (int i = 0; i < 27; i++) inv.setItem(i, bg);

        List<String> descs = race.getQuestDescriptions();
        for (int i = 0; i < 5 && i < descs.size(); i++) {
            boolean done = rp.isCoreQuestDone(i);
            inv.setItem(10 + i, makeIcon(done ? Material.LIME_DYE : Material.PAPER,
                    Component.text("Nhiệm vụ " + (i + 1) + (done ? " [HOÀN THÀNH]" : ""), done ? NamedTextColor.GREEN : NamedTextColor.YELLOW),
                    List.of(
                            Component.text(descs.get(i), NamedTextColor.WHITE),
                            Component.text(done ? "✔ Đã hoàn thành!" : String.format("Tiến độ hiện tại: %.0f", rp.getQuestCounter(i)),
                                    done ? NamedTextColor.GREEN : NamedTextColor.GRAY)
                    )));
        }

        // Slot 20: Daily Race Quest
        boolean dailyReady = rp.getDailyProgress() >= 15 && !rp.isDailyClaimed();
        inv.setItem(20, makeIcon(dailyReady ? Material.GOLD_BLOCK : Material.CLOCK,
                Component.text("Daily Race Quest (" + rp.getDailyProgress() + "/15 quái)", dailyReady ? NamedTextColor.GOLD : NamedTextColor.AQUA),
                List.of(
                        Component.text("Tiêu diệt 15 quái vật trong ngày.", NamedTextColor.WHITE),
                        Component.text("Thưởng: +3 " + race.getMaterialName() + ", +50 Race EXP, +3M Berry", NamedTextColor.YELLOW),
                        Component.text(rp.isDailyClaimed() ? "✔ Đã nhận thưởng hôm nay"
                                : (dailyReady ? "[Bấm để NHẬN THƯỞNG ngay!]" : "Hãy tiếp tục săn quái..."),
                                dailyReady ? NamedTextColor.GREEN : NamedTextColor.GRAY)
                )));

        // Slot 22: Hidden Race Quest
        inv.setItem(22, makeIcon(rp.isHiddenQuestDone() ? Material.END_CRYSTAL : Material.COMPASS,
                Component.text("Hidden Race Quest " + (rp.isHiddenQuestDone() ? "[ĐÃ MỞ]" : "[BÍ ẨN]"), NamedTextColor.LIGHT_PURPLE),
                List.of(
                        Component.text("Chứng minh bản lĩnh bằng cách hạ gục 1 Boss lớn", NamedTextColor.WHITE),
                        Component.text("(Wither, Warden, Elder Guardian hoặc Ender Dragon).", NamedTextColor.GRAY),
                        Component.text("Thưởng: Danh hiệu bí mật Secret " + race.getTitleName(), NamedTextColor.GOLD)
                )));

        // Slot 24: Quay lại Trung tâm Chủng Tộc
        inv.setItem(24, makeIcon(Material.ARROW, Component.text("Quay Lại Trung Tâm Chủng Tộc", NamedTextColor.YELLOW), List.of()));

        player.openInventory(inv);
    }

    @EventHandler
    public void onClick(InventoryClickEvent event) {
        if (!(event.getWhoClicked() instanceof Player player)) return;
        InventoryHolder holder = event.getInventory().getHolder();
        if (holder instanceof SelectionHolder sel) {
            event.setCancelled(true);
            int slot = event.getRawSlot();
            RaceType[] races = RaceType.values();
            for (int i = 0; i < SELECTION_SLOTS.length && i < races.length; i++) {
                if (SELECTION_SLOTS[i] == slot) {
                    openConfirm(player, races[i], sel.rerollMode);
                    return;
                }
            }
            return;
        }
        if (holder instanceof ConfirmHolder conf) {
            event.setCancelled(true);
            int slot = event.getRawSlot();
            if (slot == 15) {
                openSelection(player, conf.rerollMode);
                return;
            }
            if (slot == 11) {
                player.closeInventory();
                if (!conf.rerollMode) {
                    raceManager.selectInitialRace(player, conf.chosen);
                } else {
                    handleRerollConfirm(player, conf.chosen);
                }
            }
            return;
        }
        if (holder instanceof HubHolder) {
            event.setCancelled(true);
            int slot = event.getRawSlot();
            switch (slot) {
                case 12 -> {
                    player.closeInventory();
                    raceManager.tryEvolve(player);
                }
                case 13 -> openQuests(player);
                case 14 -> {
                    player.closeInventory();
                    raceManager.summonRaceBoss(player, null, false);
                }
                case 15 -> {
                    raceManager.toggleRaceMode(player);
                    PlayerProfile prof = fruitManager.getCachedProfile(player.getUniqueId());
                    if (prof != null) openHub(player, prof);
                }
                case 16 -> {
                    PlayerProfile prof = fruitManager.getCachedProfile(player.getUniqueId());
                    if (prof == null) return;
                    long beliCost = plugin.getConfig().getLong("races.reroll-beli-cost", 25_000_000L);
                    boolean allowBeli = plugin.getConfig().getBoolean("races.allow-beli-reroll", true);
                    if (raceManager.hasRerollTicket(player) || (allowBeli && prof.getBounty() >= beliCost)) {
                        openSelection(player, true);
                    } else {
                        player.playSound(player.getLocation(), Sound.ENTITY_VILLAGER_NO, 0.9f, 1.0f);
                        player.sendMessage(plugin.prefix().append(Component.text(
                                "Cần 1 Vé Đổi Chủng Tộc (mua tại /shop) hoặc " + ProgressionManager.formatBounty(beliCost) + " để Race Reroll!",
                                NamedTextColor.RED)));
                    }
                }
                default -> {
                }
            }
            return;
        }
        if (holder instanceof QuestHolder) {
            event.setCancelled(true);
            int slot = event.getRawSlot();
            if (slot == 20) {
                if (raceManager.claimDailyQuest(player)) {
                    openQuests(player);
                }
            } else if (slot == 24) {
                openMain(player);
            }
        }
    }

    private void handleRerollConfirm(Player player, RaceType chosen) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null) return;
        if (chosen.getId().equalsIgnoreCase(profile.getRaceId())) {
            player.sendMessage(plugin.prefix().append(Component.text("Bạn đang thuộc chủng tộc này rồi!", NamedTextColor.YELLOW)));
            return;
        }
        if (raceManager.consumeOneRerollTicket(player)) {
            raceManager.changeRace(player, chosen, false);
            return;
        }
        long beliCost = plugin.getConfig().getLong("races.reroll-beli-cost", 25_000_000L);
        boolean allowBeli = plugin.getConfig().getBoolean("races.allow-beli-reroll", true);
        if (allowBeli && profile.getBounty() >= beliCost) {
            profile.setBounty(profile.getBounty() - beliCost);
            raceManager.changeRace(player, chosen, false);
            return;
        }
        player.sendMessage(plugin.prefix().append(Component.text("Không đủ Vé Đổi Chủng Tộc hoặc Beli để đổi chủng tộc!", NamedTextColor.RED)));
    }

    private ItemStack makeIcon(Material mat, Component name, List<Component> lore) {
        ItemStack stack = new ItemStack(mat);
        ItemMeta meta = stack.getItemMeta();
        if (meta != null) {
            meta.displayName(name.decoration(TextDecoration.ITALIC, false));
            List<Component> clean = new ArrayList<>();
            for (Component c : lore) clean.add(c.decoration(TextDecoration.ITALIC, false));
            meta.lore(clean);
            meta.addItemFlags(ItemFlag.HIDE_ATTRIBUTES, ItemFlag.HIDE_ENCHANTS);
            stack.setItemMeta(meta);
        }
        return stack;
    }

    private static final class SelectionHolder implements InventoryHolder {
        final boolean rerollMode;
        private Inventory inv;
        SelectionHolder(boolean rerollMode) { this.rerollMode = rerollMode; }
        void setInventory(Inventory inv) { this.inv = inv; }
        @Override public Inventory getInventory() { return inv; }
    }

    private static final class ConfirmHolder implements InventoryHolder {
        final RaceType chosen;
        final boolean rerollMode;
        private Inventory inv;
        ConfirmHolder(RaceType chosen, boolean rerollMode) { this.chosen = chosen; this.rerollMode = rerollMode; }
        void setInventory(Inventory inv) { this.inv = inv; }
        @Override public Inventory getInventory() { return inv; }
    }

    private static final class HubHolder implements InventoryHolder {
        private Inventory inv;
        void setInventory(Inventory inv) { this.inv = inv; }
        @Override public Inventory getInventory() { return inv; }
    }

    private static final class QuestHolder implements InventoryHolder {
        private Inventory inv;
        void setInventory(Inventory inv) { this.inv = inv; }
        @Override public Inventory getInventory() { return inv; }
    }
}
`,
    },
    {
      path: 'src/main/java/com/onepiece/fruits/command/RaceCommand.java',
      language: 'java',
      category: 'java',
      description: 'Lệnh /race (/toc, /chungtoc) cho người chơi chọn chủng tộc (1 lần duy nhất), xem hồ sơ, mở bảng nhiệm vụ, tiến hóa, đổi Flame Mode, triệu hồi Boss & Race Reroll.',
      content: `package com.onepiece.fruits.command;

import com.onepiece.fruits.OnePiecePlugin;
import com.onepiece.fruits.gui.RaceGUI;
import com.onepiece.fruits.manager.FruitManager;
import com.onepiece.fruits.manager.ProgressionManager;
import com.onepiece.fruits.manager.RaceManager;
import com.onepiece.fruits.model.PlayerProfile;
import com.onepiece.fruits.race.RaceProgress;
import com.onepiece.fruits.race.RaceType;
import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;

import java.util.List;

public final class RaceCommand implements CommandExecutor, TabCompleter {

    private static final List<String> SUBS = List.of("info", "quest", "evolve", "mode", "boss", "reroll", "list");

    private final OnePiecePlugin plugin;
    private final FruitManager fruitManager;
    private final RaceManager raceManager;
    private final RaceGUI raceGUI;

    public RaceCommand(OnePiecePlugin plugin, FruitManager fruitManager, RaceManager raceManager, RaceGUI raceGUI) {
        this.plugin = plugin;
        this.fruitManager = fruitManager;
        this.raceManager = raceManager;
        this.raceGUI = raceGUI;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (args.length >= 1 && args[0].equalsIgnoreCase("list")) {
            sender.sendMessage(Component.text("====== 10 CHỦNG TỘC GRANDLINE ONE PIECE ======", NamedTextColor.GOLD));
            for (RaceType r : RaceType.values()) {
                sender.sendMessage(Component.text("• " + r.getId() + " — " + r.getVietnameseName()
                        + " [" + r.getRarityLabel() + "] (" + r.getPlaystyle() + ")", r.getColor()));
            }
            return true;
        }
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Chỉ người chơi mới dùng được /race. Admin dùng /opadmin race.");
            return true;
        }
        if (args.length == 0) {
            raceGUI.openMain(player);
            return true;
        }

        switch (args[0].toLowerCase()) {
            case "info" -> showInfo(player);
            case "quest" -> raceGUI.openQuests(player);
            case "evolve" -> raceManager.tryEvolve(player);
            case "mode" -> raceManager.toggleRaceMode(player);
            case "boss" -> raceManager.summonRaceBoss(player, null, false);
            case "reroll" -> {
                PlayerProfile prof = fruitManager.getCachedProfile(player.getUniqueId());
                if (prof == null || !prof.hasChosenRace()) {
                    raceGUI.openSelection(player, false);
                    return true;
                }
                long beliCost = plugin.getConfig().getLong("races.reroll-beli-cost", 25_000_000L);
                boolean allowBeli = plugin.getConfig().getBoolean("races.allow-beli-reroll", true);
                if (raceManager.hasRerollTicket(player) || (allowBeli && prof.getBounty() >= beliCost)) {
                    raceGUI.openSelection(player, true);
                } else {
                    player.sendMessage(plugin.prefix().append(Component.text(
                            "Bạn cần 1 Vé Đổi Chủng Tộc (mua tại /shop) hoặc " + ProgressionManager.formatBounty(beliCost) + " để đổi Chủng Tộc!",
                            NamedTextColor.RED)));
                }
            }
            default -> raceGUI.openMain(player);
        }
        return true;
    }

    private void showInfo(Player player) {
        PlayerProfile profile = fruitManager.getCachedProfile(player.getUniqueId());
        if (profile == null || !profile.hasRace()) {
            player.sendMessage(plugin.prefix().append(Component.text("Bạn chưa chọn Chủng Tộc! Gõ /race để chọn 1 lần duy nhất.", NamedTextColor.YELLOW)));
            return;
        }
        RaceType r = RaceType.fromId(profile.getRaceId());
        RaceProgress rp = raceManager.getActiveProgress(profile);
        if (r == null || rp == null) return;

        player.sendMessage(Component.text("====== HỒ SƠ CHỦNG TỘC ======", NamedTextColor.GOLD));
        player.sendMessage(Component.text("• Chủng tộc: ", NamedTextColor.GRAY)
                .append(Component.text(r.getVietnameseName() + " (" + r.getEnglishName() + ") [" + r.getRarityLabel() + "]", r.getColor())));
        player.sendMessage(Component.text("• Tiến Hóa: ", NamedTextColor.GRAY)
                .append(Component.text("Cấp " + RaceType.getEvolutionLabel(rp.getEvolutionTier()), NamedTextColor.GOLD))
                .append(Component.text(" | Mastery: Lv." + rp.getMasteryLevel() + "/6 [" + RaceType.getMasteryRankName(rp.getMasteryLevel()) + "]", NamedTextColor.AQUA)));
        player.sendMessage(Component.text("• Nội tại (" + r.getPassiveName() + "): ", NamedTextColor.GRAY)
                .append(Component.text(r.getPassiveSummary(), NamedTextColor.WHITE)));
        for (int s = 1; s <= 4; s++) {
            boolean unlocked = rp.isSkillSlotUnlocked(s);
            player.sendMessage(Component.text("  " + (unlocked ? "✔ " : "✖ ") + r.getSkillName(s) + ": ", unlocked ? NamedTextColor.GREEN : NamedTextColor.RED)
                    .append(Component.text(r.getSkillDesc(s), NamedTextColor.GRAY)));
        }
        player.sendMessage(Component.text("Lệnh: /race | /race quest | /race evolve | /race mode | /race boss | /race reroll", NamedTextColor.DARK_GRAY));
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        if (args.length == 1) {
            String p = args[0].toLowerCase();
            return SUBS.stream().filter(s -> s.startsWith(p)).toList();
        }
        return List.of();
    }
}
`,
    },
  ];
}
