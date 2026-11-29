export type FruitCategory =
  | 'LOGIA'
  | 'ZOAN_NORMAL'
  | 'ZOAN_ANCIENT'
  | 'ZOAN_MYTHICAL'
  | 'PARAMECIA'
  | 'ARTIFICIAL'
  | 'MOVIE';

export interface PlayableSkillSpec {
  id: string;
  name: string;
  description: string;
  damage: number;
  cooldownSec: number;
  staminaCost: number;
  material: string;
  defaultCmd: number;
}

export interface PlayableFruitSpec {
  fruitId: string;
  javaClassFile: string;
  fruitMaterial: string;
  defaultFruitCmd: number;
  passiveSummary: string;
  skills: PlayableSkillSpec[];
}

export interface EncyclopediaFruit {
  index: number;
  category: FruitCategory;
  japaneseName: string;
  vietnameseName: string;
  owner: string;
  description: string;
  playable?: PlayableFruitSpec;
}

export const CATEGORY_META: Record<
  FruitCategory,
  { label: string; shortLabel: string; accentText: string; dotColor: string; javaEnum: string }
> = {
  LOGIA: {
    label: 'Hệ Tự Nhiên (Logia)',
    shortLabel: 'Logia',
    accentText: 'text-red-400',
    dotColor: '#DC2626',
    javaEnum: 'LOGIA',
  },
  ZOAN_NORMAL: {
    label: 'Zoan Thường',
    shortLabel: 'Zoan Thường',
    accentText: 'text-emerald-400',
    dotColor: '#16A34A',
    javaEnum: 'ZOAN_NORMAL',
  },
  ZOAN_ANCIENT: {
    label: 'Zoan Cổ Đại',
    shortLabel: 'Zoan Cổ Đại',
    accentText: 'text-teal-400',
    dotColor: '#0D9488',
    javaEnum: 'ZOAN_ANCIENT',
  },
  ZOAN_MYTHICAL: {
    label: 'Zoan Thần Thoại',
    shortLabel: 'Zoan Thần Thoại',
    accentText: 'text-amber-400',
    dotColor: '#D97706',
    javaEnum: 'ZOAN_MYTHICAL',
  },
  PARAMECIA: {
    label: 'Hệ Siêu Nhân (Paramecia)',
    shortLabel: 'Paramecia',
    accentText: 'text-blue-400',
    dotColor: '#2563EB',
    javaEnum: 'PARAMECIA',
  },
  ARTIFICIAL: {
    label: 'Trái Nhân Tạo',
    shortLabel: 'Nhân Tạo',
    accentText: 'text-slate-300',
    dotColor: '#94A3B8',
    javaEnum: 'ARTIFICIAL',
  },
  MOVIE: {
    label: 'Ngoại Truyện (Movie)',
    shortLabel: 'Movie',
    accentText: 'text-slate-300',
    dotColor: '#94A3B8',
    javaEnum: 'MOVIE',
  },
};

export const PLAYABLE_FRUITS_MAP: Record<string, PlayableFruitSpec> = {
  // === 10 LOGIA (5-6 chiêu mỗi trái + nội tại nguyên tác) ===
  'Mera Mera no Mi': {
    fruitId: 'mera_mera',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
    fruitMaterial: 'BLAZE_POWDER',
    defaultFruitCmd: 1001,
    passiveSummary: 'Miễn nhiễm vật lý Logia + Kháng lửa/dung nham + Đòn đánh thường thiêu đốt mục tiêu & hồi nhanh Stamina gần lửa.',
    skills: [
      { id: 'mera_hiken', name: 'Hỏa Quyền (Hiken)', description: 'Phóng luồng nắm đấm lửa xoắn ốc xuyên thẳng 18 block, gây sát thương và thiêu đốt mục tiêu.', damage: 9.0, cooldownSec: 6, staminaCost: 22, material: 'BLAZE_ROD', defaultCmd: 2001 },
      { id: 'mera_hotarubi', name: 'Đom Đóm Lửa (Hotarubi)', description: 'Xả liên hoàn 6 cầu đom đóm lửa phát sáng bùng nổ nối tiếp tầm xa.', damage: 3.6, cooldownSec: 8, staminaCost: 24, material: 'FIRE_CHARGE', defaultCmd: 2080 },
      { id: 'mera_kagero', name: 'Diệm Ảnh Bộ (Kagero)', description: 'Hóa ngọn lửa lao vút 12 block để lại vệt lửa rực sáng và thiêu rụi kẻ địch trên đường lướt.', damage: 9.5, cooldownSec: 9, staminaCost: 24, material: 'MAGMA_CREAM', defaultCmd: 2081 },
      { id: 'mera_pillar', name: 'Cột Lửa (Fire Pillar)', description: 'Triệu hồi cột lửa xoáy cao quanh bản thân, hất tung và đốt cháy kẻ địch trong 6 block.', damage: 11.0, cooldownSec: 12, staminaCost: 35, material: 'FIRE_CHARGE', defaultCmd: 2002 },
      { id: 'mera_entei', name: 'Hỏa Đế (Entei)', description: 'Triệu hồi quả cầu mặt trời rực cháy rơi từ không trung phát nổ diện rộng.', damage: 14.0, cooldownSec: 20, staminaCost: 50, material: 'MAGMA_CREAM', defaultCmd: 2003 },
    ],
  },
  'Goro Goro no Mi': {
    fruitId: 'goro_goro',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
    fruitMaterial: 'LIGHTNING_ROD',
    defaultFruitCmd: 1002,
    passiveSummary: 'Miễn nhiễm Logia & sét + Đòn đánh thường 25% giật sét + Mantra (+50% tầm Radar Quan Sát) + Tự kích tim hồi sinh 1 lần (35% máu, hồi 210s)!',
    skills: [
      { id: 'goro_vari', name: 'Lôi Long (Vari)', description: 'Bắn tia điện áp 200 triệu vôn xoắn ốc xuyên mục tiêu ở tầm xa 20 block.', damage: 9.5, cooldownSec: 6, staminaCost: 22, material: 'AMETHYST_SHARD', defaultCmd: 2005 },
      { id: 'goro_sango', name: 'Lôi Pháo Trảm (Sango)', description: 'Vung làn sóng hồ quang hình trăng khuyết quét rộng 18 block làm tê liệt mục tiêu.', damage: 10.5, cooldownSec: 8, staminaCost: 26, material: 'PRISMARINE_SHARD', defaultCmd: 2083 },
      { id: 'goro_elthor', name: 'Sét Đánh (El Thor)', description: 'Gọi cột sét thiên lôi giáng thẳng xuống điểm nhìn, gây sát thương và làm tê liệt.', damage: 11.0, cooldownSec: 9, staminaCost: 28, material: 'BLAZE_ROD', defaultCmd: 2004 },
      { id: 'goro_flash', name: 'Dịch Chuyển Sấm Sét', description: 'Hóa tia sét dịch chuyển tức thời 12 block theo hướng nhìn kèm tiếng sấm.', damage: 5.0, cooldownSec: 10, staminaCost: 25, material: 'FEATHER', defaultCmd: 2006 },
      { id: 'goro_raigo', name: 'Lôi Nghênh Thiên Phạt (Raigo)', description: 'Gọi 6 cột thiên lôi giáng liên tiếp từ bầu trời oanh tạc toàn bộ khu vực ngắm.', damage: 8.5, cooldownSec: 18, staminaCost: 46, material: 'LIGHTNING_ROD', defaultCmd: 2082 },
      { id: 'goro_amaru', name: '200 Triệu Vôn: Lôi Thần Amaru', description: 'Biến hình Lôi Thần Khổng Lồ trong 12 giây (phồng 1.45x + vòng trống Taiko sét 3D), tăng mạnh tốc độ, sát thương & giáng sóng sét 8 block!', damage: 13.0, cooldownSec: 22, staminaCost: 48, material: 'BEACON', defaultCmd: 2125 },
    ],
  },
  'Hie Hie no Mi': {
    fruitId: 'hie_hie',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
    fruitMaterial: 'BLUE_ICE',
    defaultFruitCmd: 1003,
    passiveSummary: 'Miễn nhiễm Logia + Kháng lạnh + Nội tại Đi Bộ Trên Biển (tự đóng băng tạm mặt nước dưới chân khi đi sát biển!).',
    skills: [
      { id: 'hie_partisan', name: 'Lao Băng (Partisan)', description: 'Phóng loạt giáo băng sắc nhọn xuyên thẳng, làm chậm mục tiêu cực mạnh.', damage: 8.5, cooldownSec: 5, staminaCost: 20, material: 'PRISMARINE_SHARD', defaultCmd: 2007 },
      { id: 'hie_iceball', name: 'Cầu Băng (Ice Ball)', description: 'Bắn cầu băng phong ấn làm mù và đóng băng mục tiêu tầm xa.', damage: 7.5, cooldownSec: 10, staminaCost: 24, material: 'SNOWBALL', defaultCmd: 2009 },
      { id: 'hie_iceblock', name: 'Kiếm Băng & Giáp Băng (Ice Saber)', description: 'Vung cánh cung kiếm băng 15 block đóng băng cứng mục tiêu đồng thời bọc giáp băng Resistance II trong 6 giây.', damage: 10.5, cooldownSec: 11, staminaCost: 28, material: 'DIAMOND_SWORD', defaultCmd: 2126 },
      { id: 'hie_pheasant', name: 'Băng Trĩ Xung Kích (Pheasant Beak)', description: 'Phóng lốc xoáy chim trĩ băng khổng lồ lao về phía trước đóng băng mọi mục tiêu trên đường.', damage: 12.5, cooldownSec: 13, staminaCost: 34, material: 'PACKED_ICE', defaultCmd: 2084 },
      { id: 'hie_iceage', name: 'Thời Đại Băng Hà (Ice Age)', description: 'Triển khai lãnh địa băng giá 8 block trong 5 giây, trói chân kẻ địch và đóng băng mặt nước.', damage: 10.5, cooldownSec: 15, staminaCost: 40, material: 'PACKED_ICE', defaultCmd: 2008 },
    ],
  },
  'Pika Pika no Mi': {
    fruitId: 'pika_pika',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
    fruitMaterial: 'GLOWSTONE_DUST',
    defaultFruitCmd: 1010,
    passiveSummary: 'Miễn nhiễm Logia + Tốc Độ Ánh Sáng (tự động tăng Speed I thường trực trên cạn).',
    skills: [
      { id: 'pika_sword', name: 'Thiên Tùng Vân Kiếm', description: 'Vung nhát chém quang tử hình cánh cung tầm trung gây sát thương cao và chói mắt.', damage: 11.0, cooldownSec: 7, staminaCost: 22, material: 'GOLDEN_SWORD', defaultCmd: 2012 },
      { id: 'pika_yasakani', name: 'Mưa Laser (Yasakani)', description: 'Xả liên hoàn 6 tia laser ánh sáng nổ liên tiếp về hướng ngắm.', damage: 3.6, cooldownSec: 8, staminaCost: 26, material: 'BLAZE_ROD', defaultCmd: 2010 },
      { id: 'pika_mirror', name: 'Bước Ánh Sáng (Yata Mirror)', description: 'Biến thành chùm ánh sáng lao tức thì 16 block và gây sát thương chói lòa tại điểm đến.', damage: 7.5, cooldownSec: 9, staminaCost: 24, material: 'SPECTRAL_ARROW', defaultCmd: 2011 },
      { id: 'pika_lightform', name: 'Quang Hóa Siêu Tốc (Light Form)', description: 'Kích hoạt Quang Hóa 10 giây: hào quang vàng rực 3D, Speed IV, bay lượn ánh sáng 4 giây & miễn làm chậm!', damage: 8.5, cooldownSec: 16, staminaCost: 34, material: 'GLOWSTONE_DUST', defaultCmd: 2127 },
      { id: 'pika_laser', name: 'Quang Tiễn Hủy Diệt (Light Kick)', description: 'Gọi 5 tia laser trời giáng bùng nổ rực sáng quanh khu vực mục tiêu.', damage: 9.0, cooldownSec: 15, staminaCost: 38, material: 'SPECTRAL_ARROW', defaultCmd: 2085 },
    ],
  },
  'Magu Magu no Mi': {
    fruitId: 'magu_magu',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
    fruitMaterial: 'MAGMA_BLOCK',
    defaultFruitCmd: 1005,
    passiveSummary: 'Miễn nhiễm Logia + Kháng lửa/dung nham + Bơi nhanh trong Dung Nham + Phản bỏng 2 sát thương khi bị đánh cận chiến.',
    skills: [
      { id: 'magu_daifunka', name: 'Đại Phun Trào (Dai Funka)', description: 'Tung nắm đấm dung nham cực nóng tầm 16 block, thiêu đốt cực mạnh và gây nổ.', damage: 11.5, cooldownSec: 7, staminaCost: 26, material: 'MAGMA_CREAM', defaultCmd: 2013 },
      { id: 'magu_meigo', name: 'Minh Cẩu (Meigo)', description: 'Lao vọt cự ly gần chém cánh cung dung nham xuyên giáp và thiêu cháy mục tiêu.', damage: 13.0, cooldownSec: 11, staminaCost: 32, material: 'NETHERITE_SWORD', defaultCmd: 2086 },
      { id: 'magu_inugami', name: 'Khuyển Giảo Hồng Liên', description: 'Phóng lốc xoáy đầu chó dung nham lao tới nghiền nát và đốt cháy hàng loạt kẻ địch.', damage: 12.5, cooldownSec: 14, staminaCost: 36, material: 'MAGMA_BLOCK', defaultCmd: 2087 },
      { id: 'magu_ryusei', name: 'Mưa Thiên Thạch Dung Nham', description: 'Gọi 5 khối thiên thạch dung nham giáng xuống khu vực ngắm.', damage: 12.0, cooldownSec: 16, staminaCost: 42, material: 'FIRE_CHARGE', defaultCmd: 2014 },
      { id: 'magu_volcano', name: 'Núi Lửa Phun Trào (Kazan)', description: 'Triển khai lãnh địa núi lửa dung nham 8.5 block phun trào thiêu rụi mọi kẻ địch trong 5 giây!', damage: 13.5, cooldownSec: 19, staminaCost: 46, material: 'MAGMA_BLOCK', defaultCmd: 2128 },
    ],
  },
  'Moku Moku no Mi': {
    fruitId: 'moku_moku',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
    fruitMaterial: 'GRAY_DYE',
    defaultFruitCmd: 1006,
    passiveSummary: 'Miễn nhiễm Logia + Miễn nhiễm sát thương rơi (cơ thể khói) + Kháng hiệu ứng mù.',
    skills: [
      { id: 'moku_whiteblow', name: 'Đấm Khói (White Blow)', description: 'Phóng luồng khói nén đẩy lùi mạnh và làm mờ tầm nhìn đối thủ.', damage: 8.0, cooldownSec: 5, staminaCost: 18, material: 'FEATHER', defaultCmd: 2015 },
      { id: 'moku_whitelauncher', name: 'Bạch Tiễn Đột Kích (White Launcher)', description: 'Hóa tên lửa khói lao vọt 13 block húc văng và làm mù mục tiêu.', damage: 10.0, cooldownSec: 8, staminaCost: 22, material: 'WIND_CHARGE', defaultCmd: 2088 },
      { id: 'moku_whitevine', name: 'Dây Leo Khói (White Vine)', description: 'Phóng xoáy dây khói đặc 18 block kéo giật và trói cứng đối thủ trong 3.5 giây.', damage: 9.5, cooldownSec: 10, staminaCost: 26, material: 'LEAD', defaultCmd: 2129 },
      { id: 'moku_smokejet', name: 'Phi Hành Khói (Smoke Flight)', description: 'Hóa thân dưới thành cột khói bay lượn tự do 6 giây kèm tốc độ cao & cột khói 3D dưới chân!', damage: 0, cooldownSec: 14, staminaCost: 26, material: 'WHITE_WOOL', defaultCmd: 2130 },
      { id: 'moku_whiteout', name: 'Bão Khói Trói Chân (White Out)', description: 'Triển khai màn khói dày đặc 7 block hút và làm mù, chậm mọi kẻ địch bên trong.', damage: 9.0, cooldownSec: 12, staminaCost: 30, material: 'CAMPFIRE', defaultCmd: 2016 },
    ],
  },
  'Suna Suna no Mi': {
    fruitId: 'suna_suna',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
    fruitMaterial: 'SAND',
    defaultFruitCmd: 1007,
    passiveSummary: 'Miễn nhiễm Logia + Tăng +15% sát thương & Speed I khi chiến đấu trên Cát/Sa mạc + Hút độ ẩm.',
    skills: [
      { id: 'suna_spada', name: 'Kiếm Cát (Desert Spada)', description: 'Chém dải lưỡi cát dài 18 block rạch mặt đất gây sát thương xuyên tuyến.', damage: 9.5, cooldownSec: 6, staminaCost: 22, material: 'SANDSTONE', defaultCmd: 2017 },
      { id: 'suna_barjan', name: 'Trăng Khuyết Bão Cát (Barjan)', description: 'Vung lưỡi đao cát hình trăng khuyết rút cạn độ ẩm, làm chậm và suy yếu kẻ địch.', damage: 10.0, cooldownSec: 8, staminaCost: 24, material: 'SANDSTONE', defaultCmd: 2089 },
      { id: 'suna_sables', name: 'Bão Cát (Sables)', description: 'Phóng lốc xoáy cát khổng lồ di chuyển về trước hất tung và làm suy yếu kẻ địch.', damage: 10.5, cooldownSec: 12, staminaCost: 32, material: 'DEAD_BUSH', defaultCmd: 2018 },
      { id: 'suna_desertlapis', name: 'Sa Mạc Kim Cương (Desert La Spada)', description: 'Xả 5 lưỡi kiếm cát sắc lẹm quạt rộng xé toạc mặt đất trước mặt 20 block!', damage: 4.2, cooldownSec: 13, staminaCost: 32, material: 'RED_SAND', defaultCmd: 2131 },
      { id: 'suna_grounddeath', name: 'Hút Độ Ẩm (Ground Death)', description: 'Rút cạn sinh lực xung quanh gây hiệu ứng Wither và hồi phục cho bản thân.', damage: 9.0, cooldownSec: 16, staminaCost: 36, material: 'RED_SAND', defaultCmd: 2019 },
    ],
  },
  'Yami Yami no Mi': {
    fruitId: 'yami_yami',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
    fruitMaterial: 'OBSIDIAN',
    defaultFruitCmd: 1008,
    passiveSummary: 'Logia dị biệt: chịu 1.35x sát thương, đổi lại mọi đòn đánh & chiêu đều KHÓA Trái Ác Quỷ đối thủ (2.5s-5s) và hút Stamina!',
    skills: [
      { id: 'yami_kurouzu', name: 'Ám Thủy Hút Mạng (Kurouzu)', description: 'Phóng luồng lực hấp dẫn kéo giật kẻ địch lại gần, gây choáng và khóa Trái Ác Quỷ.', damage: 8.5, cooldownSec: 8, staminaCost: 24, material: 'CRYING_OBSIDIAN', defaultCmd: 2090 },
      { id: 'yami_blackhole', name: 'Hố Đen (Black Hole)', description: 'Tạo trường hấp dẫn bóng tối hút mọi kẻ địch trong 9 block vào tâm và khóa chiêu 4 giây.', damage: 10.0, cooldownSec: 12, staminaCost: 34, material: 'CRYING_OBSIDIAN', defaultCmd: 2020 },
      { id: 'yami_liberation', name: 'Giải Phóng (Liberation)', description: 'Bắn bùng nổ khối bóng tối đẩy văng và gây sát thương cực đại kèm mù tối.', damage: 12.5, cooldownSec: 14, staminaCost: 38, material: 'ENDER_EYE', defaultCmd: 2021 },
      { id: 'yami_darkvortex', name: 'Vòng Xoáy Ám Hủy (Dark Vortex)', description: 'Triệu hồi siêu lốc bóng tối 12 block hút gom mọi kẻ địch rồi bùng nổ nghiền nát & khóa trái 5 giây!', damage: 13.5, cooldownSec: 16, staminaCost: 42, material: 'RESPAWN_ANCHOR', defaultCmd: 2132 },
      { id: 'yami_darkmatter', name: 'Lãnh Địa Ám Giới', description: 'Trải rộng mái vòm bóng tối 9 block trong 5 giây rút máu, làm mù và áp chế mọi kẻ địch.', damage: 11.0, cooldownSec: 18, staminaCost: 44, material: 'OBSIDIAN', defaultCmd: 2091 },
    ],
  },
  'Gasu Gasu no Mi': {
    fruitId: 'gasu_gasu',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
    fruitMaterial: 'DRAGON_BREATH',
    defaultFruitCmd: 1009,
    passiveSummary: 'Miễn nhiễm Logia + Miễn nhiễm Độc/Wither + Giảm 50% sát thương rơi nhờ cơ thể khí nhẹ.',
    skills: [
      { id: 'gasu_gastille', name: 'Tia Khí Cháy (Gastille)', description: 'Phóng tia laser khí gas đốt cháy và gây ngộ độc mục tiêu ở tầm xa.', damage: 9.5, cooldownSec: 7, staminaCost: 24, material: 'BLAZE_ROD', defaultCmd: 2022 },
      { id: 'gasu_bluesword', name: 'Lam Hỏa Kiếm (Blue Sword)', description: 'Vung cánh cung kiếm lửa xanh oxy cực nóng 15 block đốt cháy và đầu độc nặng mục tiêu!', damage: 11.0, cooldownSec: 9, staminaCost: 26, material: 'SOUL_TORCH', defaultCmd: 2133 },
      { id: 'gasu_shinokuni', name: 'Khí Độc Tử Thần (Gas Robe)', description: 'Phóng lốc xoáy khí độc tím bao trùm và hạ độc mọi mục tiêu dọc đường.', damage: 10.0, cooldownSec: 11, staminaCost: 30, material: 'LINGERING_POTION', defaultCmd: 2092 },
      { id: 'gasu_gasflight', name: 'Hóa Khí Shinokuni & Phi Hành', description: 'Hóa thân khí độc 10 giây (phồng 1.25x + bay lượn 6 giây + vòng khí độc 3D đầu độc kẻ đến gần)!', damage: 0, cooldownSec: 15, staminaCost: 32, material: 'DRAGON_BREATH', defaultCmd: 2134 },
      { id: 'gasu_karakuni', name: 'Rút Cạn Oxy (Karakuni)', description: 'Triển khai vùng chân không 8 block trong 4.5 giây khiến kẻ địch ngạt thở, suy yếu và chậm.', damage: 10.5, cooldownSec: 15, staminaCost: 38, material: 'GLASS_BOTTLE', defaultCmd: 2023 },
    ],
  },
  'Yuki Yuki no Mi': {
    fruitId: 'yuki_yuki',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/LogiaFruits.java',
    fruitMaterial: 'SNOW_BLOCK',
    defaultFruitCmd: 1004,
    passiveSummary: 'Miễn nhiễm Logia + Kháng lạnh tuyệt đối + Đòn đánh thường làm chậm mục tiêu khi hóa Yêu Quái Tuyết.',
    skills: [
      { id: 'yuki_rabi', name: 'Thỏ Tuyết (Yuki Rabi)', description: 'Bắn liên hoàn 5 đợt cầu tuyết nén gây sát thương lạnh và làm chậm.', damage: 3.4, cooldownSec: 6, staminaCost: 20, material: 'SNOWBALL', defaultCmd: 2024 },
      { id: 'yuki_tabira', name: 'Tuyết Đao Trảm (Tabira Yuki)', description: 'Lao vút 12 block vung đôi cánh đao tuyết chém băng làm chậm nặng & mù mắt đối thủ!', damage: 10.5, cooldownSec: 9, staminaCost: 24, material: 'FEATHER', defaultCmd: 2135 },
      { id: 'yuki_kamakura', name: 'Mái Vòm Tuyết (Kamakura)', description: 'Bọc mái vòm tuyết hộ thể kháng sát thương và phản đẩy kẻ địch tới gần.', damage: 7.5, cooldownSec: 13, staminaCost: 28, material: 'POWDER_SNOW_BUCKET', defaultCmd: 2025 },
      { id: 'yuki_mannen_monster', name: 'Yêu Quái Tuyết (Mannen Form)', description: 'Biến hình Yêu Quái Tuyết 12 giây (phồng 1.32x + hào quang bão tuyết 3D + Speed II + Strength II)!', damage: 9.0, cooldownSec: 16, staminaCost: 34, material: 'BLUE_ICE', defaultCmd: 2136 },
      { id: 'yuki_mannenyuki', name: 'Bão Tuyết Vạn Niên (Fubuki)', description: 'Gọi lãnh địa bão tuyết 8 block trong 5 giây làm mù và đóng băng dần kẻ địch.', damage: 10.5, cooldownSec: 15, staminaCost: 36, material: 'SNOW_BLOCK', defaultCmd: 2093 },
    ],
  },

  // === 10 ZOAN (5-6 chiêu mỗi trái + Biến hình 3D + Thức Tỉnh/Bay Thật) ===
  'Neko Neko no Mi, Model: Leopard': {
    fruitId: 'neko_leopard',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
    fruitMaterial: 'OCELOT_SPAWN_EGG',
    defaultFruitCmd: 1011,
    passiveSummary: 'Hệ Zoan Sát Thủ: Dạng Bán Báo (scale 1.18x) tăng Tốc độ II, Sức mạnh II, Nhảy cao II & Thức Tỉnh dải mây đen Hagoromo!',
    skills: [
      { id: 'neko_hybrid', name: 'Dạng Bán Báo (Hybrid)', description: 'Bật/tắt biến hình Bán Báo giúp tăng mạnh tốc độ, sức mạnh và độ bật nhảy.', damage: 0, cooldownSec: 2, staminaCost: 10, material: 'RABBIT_FOOT', defaultCmd: 2026 },
      { id: 'neko_pounce', name: 'Vồ Cào Sát Thủ', description: 'Lao vọt tới trước 9 block và cào diện rộng gây sát thương chảy máu sắc bén.', damage: 10.0, cooldownSec: 6, staminaCost: 22, material: 'IRON_SWORD', defaultCmd: 2027 },
      { id: 'neko_rankyaku', name: 'Lam Cước Báo Đốm (Rankyaku)', description: 'Vung lưỡi đao gió hình trăng khuyết chém xuyên 18 block tốc độ cao.', damage: 10.5, cooldownSec: 8, staminaCost: 24, material: 'IRON_SWORD', defaultCmd: 2094 },
      { id: 'neko_rokuogan', name: 'Lục Vương Súng (Rokuogan)', description: 'Tung sóng xung kích nội công cực mạnh ở cự ly gần thổi bay kẻ địch.', damage: 13.5, cooldownSec: 15, staminaCost: 40, material: 'NETHER_STAR', defaultCmd: 2028 },
      { id: 'neko_awakening', name: 'Thức Tỉnh Báo Đốm (Awakened)', description: 'Thức Tỉnh Zoan 14 giây: dải mây đen Hagoromo 3D sau vai, phồng 1.30x, Speed IV + Strength III & sóng cào sát thủ!', damage: 12.0, cooldownSec: 20, staminaCost: 44, material: 'NETHERITE_SWORD', defaultCmd: 2137 },
    ],
  },
  'Tori Tori no Mi, Model: Falcon': {
    fruitId: 'tori_falcon',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
    fruitMaterial: 'FEATHER',
    defaultFruitCmd: 1012,
    passiveSummary: 'Hệ Zoan Chim Ưng: Dạng Bán Thú miễn nhiễm sát thương rơi, nhảy cao, lướt gió & bay thật trên bầu trời!',
    skills: [
      { id: 'falcon_hybrid', name: 'Dạng Chim Ưng', description: 'Bật/tắt dạng Chim Ưng tăng tốc độ, nhảy cao và miễn nhiễm rơi.', damage: 0, cooldownSec: 2, staminaCost: 10, material: 'FEATHER', defaultCmd: 2029 },
      { id: 'falcon_dive', name: 'Không Kích Chim Ưng', description: 'Lao vút lên trời hoặc bổ nhào theo hướng nhìn gây sát thương diện rộng khi tiếp đất.', damage: 9.5, cooldownSec: 7, staminaCost: 24, material: 'PHANTOM_MEMBRANE', defaultCmd: 2030 },
      { id: 'falcon_talon', name: 'Ưng Trảo Liên Kích', description: 'Tung 6 đợt trảm gió móng vuốt sắc bén từ trên không xuyên 18 block!', damage: 3.8, cooldownSec: 9, staminaCost: 24, material: 'FLINT', defaultCmd: 2138 },
      { id: 'falcon_gale', name: 'Phong Dực Cuồng Phong', description: 'Vỗ cánh tạo lốc xoáy gió lao tới hất tung kẻ địch lên không trung.', damage: 10.5, cooldownSec: 11, staminaCost: 28, material: 'FEATHER', defaultCmd: 2095 },
      { id: 'falcon_flight', name: 'Đôi Cánh Tự Do (Falcon Flight)', description: 'Giang rộng đôi cánh ưng bay lượn tự do 7 giây trên không trung kèm tốc độ gió!', damage: 0, cooldownSec: 15, staminaCost: 28, material: 'WIND_CHARGE', defaultCmd: 2139 },
    ],
  },
  'Inu Inu no Mi, Model: Wolf': {
    fruitId: 'inu_wolf',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
    fruitMaterial: 'BONE',
    defaultFruitCmd: 1013,
    passiveSummary: 'Hệ Zoan Sói: Dạng Bán Sói tăng Tốc độ II, Sức mạnh II và khả năng hút máu khi xé xác mục tiêu.',
    skills: [
      { id: 'wolf_hybrid', name: 'Dạng Bán Sói', description: 'Bật/tắt dạng Sói tăng tốc độ chạy và sức tấn công cận chiến.', damage: 0, cooldownSec: 2, staminaCost: 10, material: 'BONE', defaultCmd: 2031 },
      { id: 'wolf_claw', name: 'Thập Chỉ Súng (Jusshigan)', description: 'Lao tới tung liên hoàn 5 cú đâm móng vuốt tốc độ cao.', damage: 3.6, cooldownSec: 7, staminaCost: 24, material: 'FLINT', defaultCmd: 2032 },
      { id: 'wolf_fang', name: 'Sói Điên Xé Xác (Garo Fang)', description: 'Lao vọt 11 block cắn xé gây chảy máu (Wither) đồng thời hồi ngay 3 máu cho bản thân!', damage: 11.0, cooldownSec: 10, staminaCost: 26, material: 'IRON_SWORD', defaultCmd: 2140 },
      { id: 'wolf_howl', name: 'Sói Tru Thiết Khối (Tekkai Kenpo)', description: 'Gầm hú làm yếu đối thủ quanh mình đồng thời kích hoạt giáp Thiết Khối hộ thể 4 giây.', damage: 8.5, cooldownSec: 13, staminaCost: 30, material: 'BONE_BLOCK', defaultCmd: 2096 },
      { id: 'wolf_moonrush', name: 'Cuồng Phong Lang Tộc (Lupus Fall)', description: 'Phóng cầu xung kích đầu sói nổ tung diện rộng 7 block đẩy văng toàn bộ kẻ địch!', damage: 13.0, cooldownSec: 16, staminaCost: 36, material: 'NETHER_STAR', defaultCmd: 2141 },
    ],
  },
  'Ushi Ushi no Mi, Model: Giraffe': {
    fruitId: 'ushi_giraffe',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
    fruitMaterial: 'LEATHER',
    defaultFruitCmd: 1014,
    passiveSummary: 'Hệ Zoan Hươu Cao Cổ: Kết hợp Lục Thức, tăng Kháng sát thương, Sức mạnh & Thức Tỉnh dải mây đen!',
    skills: [
      { id: 'giraffe_hybrid', name: 'Dạng Bán Thú Hươu', description: 'Bật/tắt dạng Hươu Cao Cổ tăng độ cứng phòng thủ và lực đá.', damage: 0, cooldownSec: 2, staminaCost: 10, material: 'LEATHER', defaultCmd: 2033 },
      { id: 'giraffe_bigan', name: 'Tỵ Thương Xuyên Phá (Bigan)', description: 'Phóng cú đâm mũi siêu tốc xuyên thủng 18 block gây sát thương chí mạng.', damage: 11.5, cooldownSec: 8, staminaCost: 24, material: 'POINTED_DRIPSTONE', defaultCmd: 2097 },
      { id: 'giraffe_rankyaku_rain', name: 'Mưa Lam Cước (Kirimanjaro)', description: 'Xả liên hoàn 6 lưỡi đao gió Lục Thức chém xuyên 20 block!', damage: 3.9, cooldownSec: 9, staminaCost: 26, material: 'IRON_SWORD', defaultCmd: 2142 },
      { id: 'giraffe_amanedachi', name: 'Lam Cước Chu Vi (Amanedachi)', description: 'Xoay người tung vòng trảm khí 360 độ cắt ngang mọi mục tiêu trong 7 block.', damage: 11.0, cooldownSec: 10, staminaCost: 30, material: 'IRON_AXE', defaultCmd: 2034 },
      { id: 'giraffe_awakening', name: 'Thức Tỉnh Hươu Cao Cổ (Awakened)', description: 'Thức Tỉnh Zoan 12 giây: mây đen Hagoromo 3D, phồng 1.42x, Resistance III + Strength III & sóng trảm 360 độ!', damage: 12.5, cooldownSec: 19, staminaCost: 42, material: 'NETHERITE_AXE', defaultCmd: 2143 },
    ],
  },
  'Ryu Ryu no Mi, Model: Pteranodon': {
    fruitId: 'ryu_pteranodon',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
    fruitMaterial: 'COAL',
    defaultFruitCmd: 1015,
    passiveSummary: 'Zoan Cổ Đại: Da vảy siêu bền (Resistance II), miễn nhiễm rơi & kháng lửa kết hợp không chiến bùng nổ!',
    skills: [
      { id: 'ptera_hybrid', name: 'Dạng Thằn Lằn Bay', description: 'Bật/tắt dạng Cổ Đại tăng phòng thủ, tốc độ và khả năng lướt không trung.', damage: 0, cooldownSec: 2, staminaCost: 12, material: 'PHANTOM_MEMBRANE', defaultCmd: 2035 },
      { id: 'ptera_tempura', name: 'Bắn Mỏ Siêu Tốc (Tempuraudon)', description: 'Kéo giãn và phóng cú đâm siêu thanh xuyên thẳng 20 block.', damage: 11.5, cooldownSec: 8, staminaCost: 26, material: 'ARROW', defaultCmd: 2036 },
      { id: 'ptera_barizodon', name: 'Vũ Tiễn Bão Lửa (Tankyudon)', description: 'Tung 6 đợt trảm khí rực lửa từ trên không oanh tạc mục tiêu phía trước.', damage: 4.0, cooldownSec: 10, staminaCost: 28, material: 'BLAZE_POWDER', defaultCmd: 2098 },
      { id: 'ptera_skyflight', name: 'Không Chiến Hỏa Dực (Sky Flight)', description: 'Bay thật 7 giây bằng đôi cánh Cổ Đại bốc lửa kèm tốc độ không chiến siêu hạng!', damage: 8.0, cooldownSec: 14, staminaCost: 30, material: 'FIRE_CHARGE', defaultCmd: 2144 },
      { id: 'ptera_karyudon', name: 'Hỏa Long Hoàng (Karyudon)', description: 'Tạo con rồng lửa dung nham xoáy lao tới gây nổ lớn và thiêu đốt.', damage: 13.5, cooldownSec: 16, staminaCost: 42, material: 'BLAZE_POWDER', defaultCmd: 2037 },
    ],
  },
  'Zou Zou no Mi, Model: Mammoth': {
    fruitId: 'zou_mammoth',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
    fruitMaterial: 'BONE_BLOCK',
    defaultFruitCmd: 1016,
    passiveSummary: 'Zoan Cổ Đại: Độ bền khủng khiếp (Resistance II + Strength II + scale 1.52x) khi bật dạng Voi Ma Mút.',
    skills: [
      { id: 'mammoth_hybrid', name: 'Dạng Voi Ma Mút', description: 'Bật/tắt dạng Ma Mút tăng mạnh giáp, sức mạnh và kháng đẩy lùi.', damage: 0, cooldownSec: 2, staminaCost: 12, material: 'BONE_BLOCK', defaultCmd: 2038 },
      { id: 'mammoth_stampede', name: 'Địa Chấn Voi Ma Mút', description: 'Lao ủi về phía trước hất tung toàn bộ kẻ địch và giáng chấn động mặt đất.', damage: 12.0, cooldownSec: 9, staminaCost: 28, material: 'ANVIL', defaultCmd: 2039 },
      { id: 'mammoth_trunk', name: 'Vòi Voi Quét Hoang', description: 'Vung cánh cung chấn động cực rộng thổi bay toàn bộ kẻ địch phía trước.', damage: 11.5, cooldownSec: 11, staminaCost: 30, material: 'ANVIL', defaultCmd: 2099 },
      { id: 'mammoth_roar', name: 'Tiếng Rống Cổ Đại (Mammoth Roar)', description: 'Gầm vang 9 block làm choáng & suy yếu địch đồng thời bật Resistance III + Absorption II trong 8 giây!', damage: 9.0, cooldownSec: 15, staminaCost: 34, material: 'BELL', defaultCmd: 2145 },
      { id: 'mammoth_meteor_stomp', name: 'Giẫm Nát Đại Địa (Quake Stomp)', description: 'Bật cao rồi giáng siêu địa chấn 9 block hất tung toàn bộ kẻ địch xung quanh!', damage: 14.5, cooldownSec: 18, staminaCost: 42, material: 'POLISHED_BLACKSTONE', defaultCmd: 2146 },
    ],
  },
  'Tori Tori no Mi, Model: Phoenix': {
    fruitId: 'tori_phoenix',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
    fruitMaterial: 'SOUL_TORCH',
    defaultFruitCmd: 1017,
    passiveSummary: 'Zoan Thần Thoại: Lửa xanh tái tạo (Regen II + Kháng lửa + Miễn rơi) + Tự hồi 6 máu khi HP dưới 25% (hồi 45s) + Bay Phượng Hoàng!',
    skills: [
      { id: 'phoenix_hybrid', name: 'Hóa Phượng Hoàng Lửa Xanh', description: 'Bật/tắt dạng Phượng Hoàng hồi máu liên tục (Regen II), tốc độ cao và giảm tốc rơi.', damage: 0, cooldownSec: 2, staminaCost: 12, material: 'SOUL_LANTERN', defaultCmd: 2040 },
      { id: 'phoenix_bluebird', name: 'Xung Kích (Blue Bird)', description: 'Lao nhanh như chớp kèm sóng lửa xanh đánh văng kẻ địch gây sát thương lớn.', damage: 11.5, cooldownSec: 9, staminaCost: 28, material: 'SOUL_CAMPFIRE', defaultCmd: 2042 },
      { id: 'phoenix_heal', name: 'Ngọn Lửa Tái Tạo', description: 'Bùng phát lửa xanh chữa lành tức thì 8 máu cho bản thân và đồng minh gần đó.', damage: 0, cooldownSec: 12, staminaCost: 30, material: 'GOLDEN_APPLE', defaultCmd: 2041 },
      { id: 'phoenix_brand', name: 'Khiên Lửa Bất Tử (Fuji Azami)', description: 'Tạo vòng xoay lửa xanh hộ thể 4.5 giây giúp chống chịu, hồi máu và đẩy lùi đòn cận chiến.', damage: 6.0, cooldownSec: 15, staminaCost: 34, material: 'SOUL_LANTERN', defaultCmd: 2100 },
      { id: 'phoenix_flight', name: 'Phượng Hoàng Tái Sinh (Phoenix Flight)', description: 'Bay thật 8 giây trên bầu trời với đôi cánh lửa xanh rực sáng, liên tục hồi máu cho bản thân & đồng minh!', damage: 0, cooldownSec: 17, staminaCost: 32, material: 'SOUL_TORCH', defaultCmd: 2147 },
    ],
  },
  'Uo Uo no Mi, Model: Seiryu': {
    fruitId: 'uo_seiryu',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
    fruitMaterial: 'PRISMARINE_CRYSTALS',
    defaultFruitCmd: 1018,
    passiveSummary: 'Zoan Thần Thoại: Vảy Thanh Long siêu cứng (Resistance II + Strength II + scale 1.48x) & Mây Lửa Hỏa Long Đại Cự!',
    skills: [
      { id: 'seiryu_hybrid', name: 'Dạng Bán Long', description: 'Bật/tắt dạng Bán Long tăng vảy giáp, sức mạnh và độ bật nhảy cực đại.', damage: 0, cooldownSec: 2, staminaCost: 14, material: 'HEART_OF_THE_SEA', defaultCmd: 2043 },
      { id: 'seiryu_kaifu', name: 'Lưỡi Gió (Kaifu)', description: 'Bắn liên hoàn 5 lưỡi gió sắc lẹm chém xuyên mục tiêu.', damage: 3.8, cooldownSec: 8, staminaCost: 26, material: 'WIND_CHARGE', defaultCmd: 2045 },
      { id: 'seiryu_bolo', name: 'Hơi Thở Nhiệt (Bolo Breath)', description: 'Phun tia nhiệt hỏa long xoắn ốc tầm xa 24 block phát nổ dữ dội và thiêu rụi mục tiêu.', damage: 14.5, cooldownSec: 14, staminaCost: 42, material: 'FIRE_CHARGE', defaultCmd: 2044 },
      { id: 'seiryu_raimei', name: 'Lôi Minh Bát Quái (Thunder Bagua)', description: 'Lao vút tốc độ sấm sét 13 block giáng đòn chùy lôi điện đen vàng hủy diệt.', damage: 15.0, cooldownSec: 14, staminaCost: 38, material: 'NETHERITE_AXE', defaultCmd: 2102 },
      { id: 'seiryu_tatsumaki', name: 'Long Quyển Phong (Tatsumaki)', description: 'Triệu hồi siêu lốc xoáy Thanh Long cuốn phăng và chém rách kẻ địch lên không trung.', damage: 13.0, cooldownSec: 16, staminaCost: 40, material: 'HEART_OF_THE_SEA', defaultCmd: 2101 },
      { id: 'seiryu_flameclouds', name: 'Hỏa Long Đại Cự (Flaming Drum Dragon)', description: 'Triệu hồi Mây Lửa bay 8 giây & hóa Hỏa Long Đại Cự 12 giây (scale 1.72x + hào quang dung nham thiêu đốt kẻ địch xung quanh)!', damage: 15.5, cooldownSec: 24, staminaCost: 52, material: 'MAGMA_CREAM', defaultCmd: 2148 },
    ],
  },
  'Hito Hito no Mi, Model: Daibutsu': {
    fruitId: 'hito_daibutsu',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
    fruitMaterial: 'GOLD_BLOCK',
    defaultFruitCmd: 1019,
    passiveSummary: 'Zoan Thần Thoại: Hóa tượng Đại Phật vàng (scale 1.75x) tăng giáp tối đa (Resistance III) và sức mạnh.',
    skills: [
      { id: 'daibutsu_hybrid', name: 'Hóa Đại Phật Vàng', description: 'Bật/tắt dạng Đại Phật tăng phòng thủ cực đại và sức đánh cận chiến.', damage: 0, cooldownSec: 2, staminaCost: 14, material: 'GOLD_INGOT', defaultCmd: 2046 },
      { id: 'daibutsu_palm', name: 'Như Lai Thần Chưởng', description: 'Vung cánh cung kim quang chưởng lực quét sạch kẻ địch trong tầm 18 block.', damage: 12.0, cooldownSec: 9, staminaCost: 30, material: 'GOLD_BLOCK', defaultCmd: 2103 },
      { id: 'daibutsu_shockwave', name: 'Sóng Xung Kích Đại Phật', description: 'Đẩy lòng bàn tay phóng sóng xung kích vàng khổng lồ thổi bay mọi kẻ địch phía trước.', damage: 13.5, cooldownSec: 11, staminaCost: 36, material: 'BELL', defaultCmd: 2047 },
      { id: 'daibutsu_sanctuary', name: 'Kim Thân Hộ Thể', description: 'Triển khai pháp giới ánh vàng 8 block trong 5 giây tăng giáp và phát sóng chấn áp liên tục.', damage: 10.0, cooldownSec: 17, staminaCost: 42, material: 'BELL', defaultCmd: 2104 },
      { id: 'daibutsu_buddha_wrath', name: 'Phật Nộ Hàng Ma (Golden Wrath)', description: 'Xả liên hoàn 5 sóng xung kích kim quang oanh tạc & bọc giáp Absorption II hộ thể!', damage: 5.2, cooldownSec: 18, staminaCost: 44, material: 'ENCHANTED_GOLDEN_APPLE', defaultCmd: 2149 },
    ],
  },
  'Inu Inu no Mi, Model: Okuchi no Makami': {
    fruitId: 'inu_okuchi',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ZoanFruits.java',
    fruitMaterial: 'ICE',
    defaultFruitCmd: 1020,
    passiveSummary: 'Zoan Thần Thoại: Thần Sói bảo hộ Wano tăng Tốc độ II, Sức mạnh II, giáp băng & dải lụa Hagoromo 3D.',
    skills: [
      { id: 'okuchi_hybrid', name: 'Dạng Thần Sói', description: 'Bật/tắt dạng Thần Sói tăng tốc độ, sức mạnh và giáp băng bảo hộ.', damage: 0, cooldownSec: 2, staminaCost: 12, material: 'BLUE_ICE', defaultCmd: 2048 },
      { id: 'okuchi_glacier', name: 'Hơi Thở Băng (Glacier Fang)', description: 'Phun tia băng thần sói tầm xa 18 block đóng băng và làm chậm đối thủ.', damage: 11.0, cooldownSec: 8, staminaCost: 26, material: 'PRISMARINE_SHARD', defaultCmd: 2049 },
      { id: 'okuchi_raimei', name: 'Lôi Minh Bát Quái', description: 'Lao vút tốc độ ánh chớp 11 block giáng cú đánh lôi băng cực mạnh.', damage: 13.0, cooldownSec: 13, staminaCost: 36, material: 'IRON_SHOVEL', defaultCmd: 2050 },
      { id: 'okuchi_mirror', name: 'Kính Sơn Hộ Giá (Kagamiyama)', description: 'Bao phủ lớp băng pha lê 4.5 giây giảm sát thương nhận vào và phản đóng băng kẻ tiến gần.', damage: 7.0, cooldownSec: 14, staminaCost: 30, material: 'AMETHYST_CLUSTER', defaultCmd: 2105 },
      { id: 'okuchi_frost_wolf', name: 'Thần Sói Lãnh Địa Băng (Namuji)', description: 'Triển khai lãnh địa băng tuyết Thần Sói 9 block trong 5 giây đóng băng toàn bộ kẻ địch & tăng giáp băng!', damage: 12.0, cooldownSec: 18, staminaCost: 42, material: 'PACKED_ICE', defaultCmd: 2150 },
    ],
  },

  // === 12 PARAMECIA (5-8 chiêu mỗi trái, ĐỦ BỘ GEAR 1-2-3-4-5 CHO GOMU!) ===
  'Hito Hito no Mi, Model: Nika (tên giả: Gomu Gomu no Mi)': {
    fruitId: 'gomu_gomu',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'SLIME_BALL',
    defaultFruitCmd: 1021,
    passiveSummary: 'Đủ bộ Gear 1 → 2 → 3 → 4 (Boundman/Snakeman) → 5 (Thần Mặt Trời Nika): Miễn nhiễm sét đánh, giảm 75% sát thương rơi & tự cường hóa Pistol/Gatling theo Gear đang bật!',
    skills: [
      { id: 'gomu_pistol', name: 'Gear 1: Gomu Gomu no Pistol', description: 'Vươn tay cao su đấm xa 16 block; tự biến hóa theo Gear đang bật (Jet Pistol → Gigant Pistol → Kong Gun → Dawn Pistol)!', damage: 8.5, cooldownSec: 4, staminaCost: 16, material: 'SLIME_BALL', defaultCmd: 2051 },
      { id: 'gomu_gatling', name: 'Gear 1: Gomu Gomu no Gatling', description: 'Tung 7 cú đấm cao su liên hoàn; tự nâng cấp theo Gear (Jet Gatling → Elephant Gatling → Kong Organ/Mamba → Dawn Gatling)!', damage: 3.0, cooldownSec: 8, staminaCost: 26, material: 'MAGMA_CREAM', defaultCmd: 2052 },
      { id: 'gomu_gear2', name: 'Gear 2: Tăng Tốc Hơi Nước', description: 'Kích hoạt Gear 2 trong 15 giây: toàn thân bốc hơi nước hồng 3D, Speed III + Strength II + giảm 20% hồi chiêu Gomu!', damage: 0, cooldownSec: 14, staminaCost: 26, material: 'REDSTONE', defaultCmd: 2053 },
      { id: 'gomu_redhawk', name: 'Gear 2: Hỏa Ưng Quyền (Red Hawk)', description: 'Lao vọt 12 block tung cú đấm Haki bốc cháy gây vụ nổ lửa đẩy bay kẻ địch.', damage: 12.5, cooldownSec: 11, staminaCost: 32, material: 'FIRE_CORAL', defaultCmd: 2106 },
      { id: 'gomu_gear3', name: 'Gear 3: Bóng Xương (Elephant Gun)', description: 'Kích hoạt Gear 3 trong 12 giây: phồng cơ thể 1.28x bọc Haki đen-đỏ, Resistance II + Strength III & giáng Elephant Gun nghiền nát 7.5 block!', damage: 13.5, cooldownSec: 16, staminaCost: 36, material: 'ANVIL', defaultCmd: 2151 },
      { id: 'gomu_gear4', name: 'Gear 4: Boundman / Snakeman', description: 'Kích hoạt Gear 4 trong 15 giây (Ngồi + Dùng để đổi Boundman ↔ Snakeman): phồng cơ bắp 1.38x bọc Haki đỏ-đen + mây hơi nước + bay 5s + phóng King Kong Gun / Python!', damage: 14.5, cooldownSec: 20, staminaCost: 44, material: 'NETHERITE_INGOT', defaultCmd: 2152 },
      { id: 'gomu_gear5', name: 'Gear 5: Thức Tỉnh Thần Mặt Trời Nika', description: 'Thức Tỉnh Gear 5 trong 18 giây: dải mây trắng Hagoromo + tóc trắng + sét Nika 3D, bay mây 6s, Nhịp Trống Giải Phóng hồi máu/Stamina & giáng sét Dawn Whip!', damage: 14.0, cooldownSec: 24, staminaCost: 48, material: 'END_ROD', defaultCmd: 2153 },
      { id: 'gomu_bajrang', name: 'Gear 5: Bajrang Gun (Nika)', description: 'Tuyệt kỹ tối thượng giáng nắm đấm khổng lồ Thần Mặt Trời Nika từ bầu trời nghiền nát 8.5 block (+30% uy lực khi đang bật Gear 5)!', damage: 16.5, cooldownSec: 26, staminaCost: 54, material: 'SUNFLOWER', defaultCmd: 2107 },
    ],
  },
  'Ope Ope no Mi': {
    fruitId: 'ope_ope',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'HEART_OF_THE_SEA',
    defaultFruitCmd: 1022,
    passiveSummary: 'Bậc thầy không gian phẫu thuật ROOM: Khi ROOM đang kích hoạt tăng +20% sát thương & giảm 15% hồi chiêu Ope!',
    skills: [
      { id: 'ope_shambles', name: 'Hoán Đổi (Shambles)', description: 'Hoán đổi tức thời vị trí giữa bản thân và mục tiêu trong tầm nhìn 18 block.', damage: 4.5, cooldownSec: 8, staminaCost: 22, material: 'CHORUS_FRUIT', defaultCmd: 2055 },
      { id: 'ope_injection', name: 'Mũi Tiêm Chấn Động (Injection Shot)', description: 'Phóng lưỡi kiếm phẫu thuật xuyên thẳng 18 block cực chính xác kèm xung điện.', damage: 11.0, cooldownSec: 9, staminaCost: 26, material: 'TRIDENT', defaultCmd: 2108 },
      { id: 'ope_room', name: 'Không Gian ROOM', description: 'Triển khai mái vòm cầu xanh lam 12 block trong 6 giây gây sát thương cắt & cường hóa toàn bộ chiêu Ope!', damage: 7.5, cooldownSec: 12, staminaCost: 26, material: 'ENDER_PEARL', defaultCmd: 2054 },
      { id: 'ope_takt', name: 'Phẫu Thuật Nâng Vật (Takt & Scan)', description: 'Nhấc bổng mọi kẻ địch trong 10 block lên không trung rồi đập mạnh xuống đất + tự hồi 6 máu phẫu thuật!', damage: 11.5, cooldownSec: 13, staminaCost: 32, material: 'HEART_OF_THE_SEA', defaultCmd: 2154 },
      { id: 'ope_gamma', name: 'Dao Xung Điện (Gamma Knife)', description: 'Lao tới đâm nhát dao năng lượng xanh phá hủy nội tạng, gây sát thương lớn + Wither.', damage: 13.5, cooldownSec: 16, staminaCost: 40, material: 'DIAMOND_SWORD', defaultCmd: 2056 },
      { id: 'ope_puncture', name: 'Thức Tỉnh: Puncture Wille', description: 'Giáng cột sóng không gian xuyên đất trời oanh tạc diện rộng với uy lực cực đại.', damage: 15.5, cooldownSec: 20, staminaCost: 48, material: 'BEACON', defaultCmd: 2109 },
    ],
  },
  'Gura Gura no Mi': {
    fruitId: 'gura_gura',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'NETHER_STAR',
    defaultFruitCmd: 1023,
    passiveSummary: 'Trái Paramecia công phá mạnh nhất: 25% đòn đánh thường tạo sóng chấn động nhỏ lan 3 block quanh mục tiêu!',
    skills: [
      { id: 'gura_punch', name: 'Đấm Nứt Không Gian', description: 'Đấm vỡ không khí tạo sóng chấn động hình nón tầm 14 block đẩy bay kẻ địch.', damage: 11.5, cooldownSec: 8, staminaCost: 28, material: 'QUARTZ', defaultCmd: 2057 },
      { id: 'gura_helm', name: 'Chấn Động Bọc Quyền (Kabutowari)', description: 'Tạo vòng chấn động liên hoàn 7 block trong 4 giây rung chuyển mặt đất và làm chậm nặng.', damage: 10.5, cooldownSec: 13, staminaCost: 34, material: 'COBBLESTONE', defaultCmd: 2110 },
      { id: 'gura_tsunami', name: 'Sóng Thần Chấn Hải (Tsunami)', description: 'Phóng cơn sóng chấn động khổng lồ cuốn phăng mọi đối thủ phía trước 20 block.', damage: 13.5, cooldownSec: 16, staminaCost: 42, material: 'PRISMARINE_CRYSTALS', defaultCmd: 2111 },
      { id: 'gura_seaquake', name: 'Đại Chấn Động (Seaquake)', description: 'Đập mạnh hai tay tạo địa chấn bán kính 10 block hất tung và làm choáng toàn bộ mục tiêu.', damage: 14.5, cooldownSec: 18, staminaCost: 48, material: 'ECHO_SHARD', defaultCmd: 2058 },
      { id: 'gura_aircrack', name: 'Nứt Vỡ Bầu Trời (Heaven & Earth)', description: 'Chấn nghiêng cả không gian 12 block hất văng toàn bộ mục tiêu lên không trung kèm mù & choáng nặng!', damage: 15.5, cooldownSec: 22, staminaCost: 52, material: 'NETHER_STAR', defaultCmd: 2155 },
    ],
  },
  'Ito Ito no Mi': {
    fruitId: 'ito_ito',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'STRING',
    defaultFruitCmd: 1024,
    passiveSummary: 'Điều khiển tơ siêu sắc: Miễn nhiễm sát thương rơi khi đu tơ trên không & tự khâu nội tạng chữa thương bằng Thức Tỉnh!',
    skills: [
      { id: 'ito_fivecolor', name: 'Tơ Ngũ Sắc (Goshikito)', description: 'Quất cánh cung 5 sợi tơ siêu sắc chém xuyên 18 block gây sát thương sắc bén.', damage: 10.0, cooldownSec: 6, staminaCost: 22, material: 'STRING', defaultCmd: 2059 },
      { id: 'ito_skywalk', name: 'Đu Tơ Trên Mây', description: 'Bắn tơ móc lên không trung phóng bản thân bay vọt về phía trước 12 block.', damage: 0, cooldownSec: 7, staminaCost: 18, material: 'COBWEB', defaultCmd: 2060 },
      { id: 'ito_overheat', name: 'Roi Tơ Quá Nhiệt (Overheat)', description: 'Quất roi tơ rực cháy tầm xa 24 block thiêu đốt và chém xuyên kẻ địch.', damage: 12.0, cooldownSec: 10, staminaCost: 30, material: 'LEAD', defaultCmd: 2112 },
      { id: 'ito_birdcage', name: 'Lồng Chim (Torikago)', description: 'Triển khai mái vòm lưới tơ 8 block trong 5 giây trói chặt và cắt liên tục kẻ địch bên trong.', damage: 11.0, cooldownSec: 16, staminaCost: 38, material: 'WHITE_WOOL', defaultCmd: 2061 },
      { id: 'ito_awakening', name: 'Thức Tỉnh: Thập Lục Thần Tơ (God Thread)', description: 'Triệu hồi 6 mũi tơ khổng lồ oanh tạc khu vực ngắm đồng thời tự khâu nội tạng hồi ngay 5 máu!', damage: 10.5, cooldownSec: 19, staminaCost: 44, material: 'END_ROD', defaultCmd: 2156 },
    ],
  },
  'Zushi Zushi no Mi': {
    fruitId: 'zushi_zushi',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'AMETHYST_SHARD',
    defaultFruitCmd: 1025,
    passiveSummary: 'Thao túng trường trọng lực: Giảm 50% sát thương rơi, bay lượn bằng trọng lực và kéo thiên thạch từ vũ trụ.',
    skills: [
      { id: 'zushi_press', name: 'Đè Trọng Lực (Gravity Press)', description: 'Ép trọng lực cực đại trong 8 block khiến kẻ địch bị ghim chặt xuống đất và chậm nặng.', damage: 9.5, cooldownSec: 9, staminaCost: 26, material: 'AMETHYST_SHARD', defaultCmd: 2062 },
      { id: 'zushi_ragingtiger', name: 'Mãnh Hổ Trọng Lực (Moko)', description: 'Vung làn sóng trọng lực tím ngang đẩy văng toàn bộ đối thủ trong 20 block.', damage: 11.5, cooldownSec: 10, staminaCost: 28, material: 'AMETHYST_SHARD', defaultCmd: 2113 },
      { id: 'zushi_float', name: 'Phi Hành Trọng Lực (Gravity Flight)', description: 'Tạo trường trọng lực nâng bản thân bay tự do 7 giây đồng thời hất tung kẻ địch xung quanh!', damage: 8.0, cooldownSec: 15, staminaCost: 30, material: 'CHORUS_FRUIT', defaultCmd: 2157 },
      { id: 'zushi_gravwell', name: 'Vực Sâu Trọng Lực (Gravity Well)', description: 'Triển khai trường trọng lực 9 block trong 5 giây đè bẹp và rút máu kẻ địch bên trong.', damage: 10.5, cooldownSec: 16, staminaCost: 38, material: 'RESPAWN_ANCHOR', defaultCmd: 2114 },
      { id: 'zushi_meteor', name: 'Gọi Thiên Thạch (Meteor)', description: 'Kéo một khối thiên thạch rực lửa rơi thẳng xuống vị trí ngắm kèm vòng cảnh báo.', damage: 15.0, cooldownSec: 20, staminaCost: 48, material: 'MAGMA_BLOCK', defaultCmd: 2063 },
    ],
  },
  'Mochi Mochi no Mi (Đặc biệt)': {
    fruitId: 'mochi_mochi',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'SUGAR',
    defaultFruitCmd: 1026,
    passiveSummary: 'Paramecia Đặc biệt: Khi bật Haki Quan Sát có thêm 18% xác suất tự tách cơ thể Mochi né đòn vật lý miễn phí!',
    skills: [
      { id: 'mochi_dodge', name: 'Lách Mochi Tức Thời', description: 'Biến hình cơ thể mochi lướt né nhanh 8 block kèm tăng tốc ngắn.', damage: 0, cooldownSec: 6, staminaCost: 16, material: 'FEATHER', defaultCmd: 2066 },
      { id: 'mochi_barrage', name: 'Liên Hoàn Quyền Mochi', description: 'Tạo nhiều cánh tay mochi đấm liên tiếp 6 đòn về hướng ngắm.', damage: 3.3, cooldownSec: 7, staminaCost: 24, material: 'SUGAR', defaultCmd: 2064 },
      { id: 'mochi_trap', name: 'Trói Mochi Dẻo Dính', description: 'Phủ vùng mochi dính trong 7 block làm kẻ địch không thể di chuyển trong 3.5 giây.', damage: 7.5, cooldownSec: 11, staminaCost: 28, material: 'WHITE_DYE', defaultCmd: 2065 },
      { id: 'mochi_buzzcut', name: 'Cắt Mochi Bọc Haki (Buzz Cut)', description: 'Xoáy tròn bánh xe mochi bọc Haki lao tới nghiền nát mục tiêu dọc đường.', damage: 13.0, cooldownSec: 13, staminaCost: 34, material: 'SLIME_BLOCK', defaultCmd: 2115 },
      { id: 'mochi_awakening', name: 'Thức Tỉnh: Vô Song Bánh Dày (Peerless Donuts)', description: 'Triệu hồi vòng bánh mochi nổi không trung xả liên hoàn 8 nắm đấm bọc Haki cực uy lực!', damage: 4.4, cooldownSec: 17, staminaCost: 42, material: 'NETHERITE_INGOT', defaultCmd: 2158 },
    ],
  },
  'Nikyu Nikyu no Mi': {
    fruitId: 'nikyu_nikyu',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'PINK_DYE',
    defaultFruitCmd: 1027,
    passiveSummary: 'Đệm chân gấu: Phản 20% sát thương cận chiến & đẩy nhẹ kẻ đánh mình + Bong Bóng Đau Đớn tự chữa lành!',
    skills: [
      { id: 'nikyu_padcannon', name: 'Đạn Áp Suất (Pad Cannon)', description: 'Bắn sóng áp suất hình chân gấu tầm xa 20 block gây sát thương và hất văng mạnh.', damage: 9.0, cooldownSec: 5, staminaCost: 20, material: 'PINK_DYE', defaultCmd: 2067 },
      { id: 'nikyu_repel', name: 'Đẩy Lùi Ánh Sáng', description: 'Đẩy bản thân dịch chuyển chớp nhoáng 14 block hoặc hất văng kẻ địch trước mặt.', damage: 6.5, cooldownSec: 9, staminaCost: 22, material: 'WIND_CHARGE', defaultCmd: 2068 },
      { id: 'nikyu_tsuppari', name: 'Liên Pháo Đệm Thịt (Tsuppari)', description: 'Xả liên hoàn 7 đợt sóng áp suất chân gấu áp đảo mọi mục tiêu phía trước.', damage: 3.4, cooldownSec: 10, staminaCost: 28, material: 'QUARTZ', defaultCmd: 2116 },
      { id: 'nikyu_painbubble', name: 'Bong Bóng Đau Đớn (Pain Repel)', description: 'Đẩy thương tích ra ngoài hồi ngay 10 máu + xóa hiệu ứng xấu rồi phóng bong bóng đau đớn nổ vào địch!', damage: 11.5, cooldownSec: 16, staminaCost: 36, material: 'HEART_OF_THE_SEA', defaultCmd: 2159 },
      { id: 'nikyu_ursus', name: 'Bom Khí (Ursus Shock)', description: 'Nén không khí rồi kích nổ sóng áp suất bán kính 10 block cực uy lực.', damage: 14.5, cooldownSec: 19, staminaCost: 46, material: 'END_CRYSTAL', defaultCmd: 2069 },
    ],
  },
  'Bari Bari no Mi': {
    fruitId: 'bari_bari',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'LIGHT_BLUE_STAINED_GLASS',
    defaultFruitCmd: 1028,
    passiveSummary: 'Chuyên gia phòng thủ: Màng kết giới mỏng giảm 12% mọi sát thương vật lý nhận vào!',
    skills: [
      { id: 'bari_pistol', name: 'Kết Giới Quyền (Barrier Pistol)', description: 'Bọc nắm đấm trong kết giới ngọc bích vung cú đấm xung kích cực mạnh.', damage: 11.5, cooldownSec: 7, staminaCost: 22, material: 'LIME_STAINED_GLASS', defaultCmd: 2117 },
      { id: 'bari_crash', name: 'Đập Kết Giới (Barrier Crash)', description: 'Phóng bức tường kết giới đẩy ủi và nghiền nát kẻ địch phía trước 16 block.', damage: 10.5, cooldownSec: 8, staminaCost: 24, material: 'GLASS', defaultCmd: 2071 },
      { id: 'bari_stairs', name: 'Bậc Thang Kết Giới (Barrier Vault)', description: 'Tạo bệ kết giới phóng bản thân lao vọt 12 block lên không trung & nhận Absorption II trong 6 giây!', damage: 6.0, cooldownSec: 10, staminaCost: 22, material: 'LIGHT_BLUE_STAINED_GLASS', defaultCmd: 2160 },
      { id: 'bari_shield', name: 'Khiên Kết Giới', description: 'Bọc bản thân trong quả cầu kết giới bất hoại 4.5 giây (Resistance IV) và phản đẩy kẻ địch gần.', damage: 5.0, cooldownSec: 14, staminaCost: 28, material: 'SHIELD', defaultCmd: 2070 },
      { id: 'bari_dome', name: 'Lồng Kết Giới Nghiền Ép (Barrier Dome)', description: 'Nhốt kẻ địch trong lồng kết giới ngọc bích 7.5 block ép sát gây sát thương nghiền nát liên tục!', damage: 11.0, cooldownSec: 17, staminaCost: 38, material: 'BEACON', defaultCmd: 2161 },
    ],
  },
  'Doku Doku no Mi': {
    fruitId: 'doku_doku',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'FERMENTED_SPIDER_EYE',
    defaultFruitCmd: 1029,
    passiveSummary: 'Miễn nhiễm hoàn toàn Độc (Poison) & Wither + Biến thân Ác Quỷ Độc Dược Venom Demon ăn mòn mọi thứ!',
    skills: [
      { id: 'doku_hydra', name: 'Tam Đầu Xà Độc (Hydra)', description: 'Phóng luồng độc tím xoắn ốc tầm xa gây sát thương cộng Poison II và Wither.', damage: 9.0, cooldownSec: 7, staminaCost: 24, material: 'FERMENTED_SPIDER_EYE', defaultCmd: 2072 },
      { id: 'doku_chloroball', name: 'Cầu Độc Cay Mắt (Chloro Ball)', description: 'Xả 5 quả cầu khí độc liên hoàn làm mù và nhiễm độc mục tiêu.', damage: 3.4, cooldownSec: 8, staminaCost: 22, material: 'FERMENTED_SPIDER_EYE', defaultCmd: 2118 },
      { id: 'doku_venom', name: 'Địa Ngục Độc (Venom Road)', description: 'Phun sóng độc bán kính 8 block gây suy yếu và rút máu liên tục.', damage: 9.5, cooldownSec: 13, staminaCost: 34, material: 'SPIDER_EYE', defaultCmd: 2073 },
      { id: 'doku_swamp', name: 'Đầm Lầy Độc Tố (Venom Swamp)', description: 'Triển khai mái vòm đầm lầy độc 8 block trong 5 giây ăn mòn liên tục kẻ địch bên trong.', damage: 10.5, cooldownSec: 16, staminaCost: 38, material: 'SLIME_BALL', defaultCmd: 2119 },
      { id: 'doku_demonform', name: 'Ác Quỷ Độc Dược (Venom Demon)', description: 'Hóa thân Khổng Lồ Độc Đỏ 14 giây (scale 1.42x + hào quang độc 3D + Resistance II + Strength II + hào quang ăn mòn Poison II & Wither)!', damage: 12.0, cooldownSec: 21, staminaCost: 46, material: 'WITHER_SKELETON_SKULL', defaultCmd: 2162 },
    ],
  },
  'Bomu Bomu no Mi': {
    fruitId: 'bomu_bomu',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'GUNPOWDER',
    defaultFruitCmd: 1030,
    passiveSummary: 'Miễn nhiễm hoàn toàn với mọi vụ nổ (TNT, Creeper, chiêu nổ) + 25% đòn đánh thường phát nổ nhỏ (+3 sát thương)!',
    skills: [
      { id: 'bomu_breath', name: 'Đạn Bom Hơi Thở', description: 'Bắn tia kích nổ tức thời tại điểm ngắm gây nổ (không phá block server) và sát thương cao.', damage: 10.0, cooldownSec: 6, staminaCost: 22, material: 'GUNPOWDER', defaultCmd: 2074 },
      { id: 'bomu_nosecannon', name: 'Liên Pháo Đạn Nổ (Nose Cannon)', description: 'Xả liên hoàn 6 viên đạn kích nổ tầm xa 20 block oanh tạc mục tiêu!', damage: 3.8, cooldownSec: 8, staminaCost: 24, material: 'FIRE_CHARGE', defaultCmd: 2163 },
      { id: 'bomu_jetblast', name: 'Bộc Phá Phản Lực (Blast Jump)', description: 'Kích nổ dưới chân phóng bản thân vọt lên 14 block đồng thời hất tung kẻ địch xung quanh!', damage: 9.0, cooldownSec: 10, staminaCost: 24, material: 'BLAZE_POWDER', defaultCmd: 2164 },
      { id: 'bomu_kick', name: 'Bộc Phá Toàn Thân', description: 'Kích nổ sóng xung kích quanh bản thân bán kính 7 block đẩy bay mọi kẻ địch.', damage: 12.5, cooldownSec: 13, staminaCost: 34, material: 'TNT', defaultCmd: 2075 },
      { id: 'bomu_breeze', name: 'Liên Hoàn Bom Không Khí', description: 'Oanh tạc 5 vụ nổ không khí giáng liên tiếp xung quanh khu vực ngắm.', damage: 8.5, cooldownSec: 15, staminaCost: 36, material: 'GUNPOWDER', defaultCmd: 2120 },
    ],
  },
  'Mero Mero no Mi': {
    fruitId: 'mero_mero',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'ROSE_BUSH',
    defaultFruitCmd: 1031,
    passiveSummary: 'Khống chế hóa đá cực mạnh trong giao tranh PvP và PvE với hàng loạt chiêu hóa đá đơn & diện rộng.',
    skills: [
      { id: 'mero_arrow', name: 'Mũi Tên Nô Lệ (Slave Arrow)', description: 'Xả loạt 6 mũi tên hồng xuyên thấu gây sát thương và làm chậm mục tiêu.', damage: 3.4, cooldownSec: 7, staminaCost: 22, material: 'ARROW', defaultCmd: 2077 },
      { id: 'mero_perfume', name: 'Hương Phấn Đá Hóa (Perfume Femur)', description: 'Lao vút tung cú đá xoay 11 block hóa đá làm tê liệt đối thủ tại điểm va chạm.', damage: 11.0, cooldownSec: 9, staminaCost: 26, material: 'PINK_PETALS', defaultCmd: 2121 },
      { id: 'mero_pistol_kiss', name: 'Nụ Hôn Đạn Trái Tim (Pistol Kiss)', description: 'Bắn tia nụ hôn hồng siêu tốc 22 block gây sát thương chí mạng & hóa đá mục tiêu!', damage: 11.5, cooldownSec: 10, staminaCost: 26, material: 'PINK_DYE', defaultCmd: 2165 },
      { id: 'mero_mellow', name: 'Tia Hóa Đá (Mero Mellow)', description: 'Bắn chùm tia trái tim hóa đá làm bất động (Slowness VI + Weakness) kẻ địch 3.5 giây.', damage: 8.0, cooldownSec: 11, staminaCost: 28, material: 'RED_TULIP', defaultCmd: 2076 },
      { id: 'mero_domain', name: 'Lãnh Địa Mê Hoặc (Empress Charm)', description: 'Giải phóng trường hào quang Nữ Hoàng 8.5 block hóa đá toàn bộ kẻ địch xung quanh trong 4.5 giây!', damage: 12.5, cooldownSec: 17, staminaCost: 40, material: 'ROSE_BUSH', defaultCmd: 2166 },
    ],
  },
  'Yomi Yomi no Mi': {
    fruitId: 'yomi_yomi',
    javaClassFile: 'src/main/java/com/onepiece/fruits/fruit/ParameciaFruits.java',
    fruitMaterial: 'SOUL_SAND',
    defaultFruitCmd: 1032,
    passiveSummary: 'Hồi Sinh Linh Hồn (tự cứu sống 1 lần khi nhận đòn chí tử, hồi 50% máu, hồi 180s) + Chạy Nhanh Trên Mặt Nước (Water Sprint)!',
    skills: [
      { id: 'yomi_soulsolid', name: 'Nhát Chém Cõi Âm (Soul Solid)', description: 'Lao lướt 10 block chém luồng băng âm phủ gây sát thương lạnh và làm chậm nặng.', damage: 10.5, cooldownSec: 7, staminaCost: 24, material: 'IRON_SWORD', defaultCmd: 2078 },
      { id: 'yomi_hanauta', name: 'Ca Khúc Tam Bộ Trảm (Hanauta)', description: 'Vung lưỡi kiếm linh hồn hình cánh cung chém xuyên 18 block đóng băng mục tiêu.', damage: 11.5, cooldownSec: 9, staminaCost: 26, material: 'SOUL_TORCH', defaultCmd: 2122 },
      { id: 'yomi_astral', name: 'Xuất Hồn Xuyên Thấu (Soul Projection)', description: 'Hóa linh hồn tàng hình 5 giây (Invisibility + Speed IV + Slow Falling) lướt qua kẻ địch đóng băng chúng!', damage: 9.0, cooldownSec: 13, staminaCost: 28, material: 'PHANTOM_MEMBRANE', defaultCmd: 2167 },
      { id: 'yomi_lullaby', name: 'Khúc Hồn Ca Cõi Âm', description: 'Giải phóng sóng linh hồn bán kính 8 block ru ngủ làm mù, yếu và chậm kẻ địch xung quanh.', damage: 8.5, cooldownSec: 14, staminaCost: 32, material: 'MUSIC_DISC_13', defaultCmd: 2079 },
      { id: 'yomi_soulking', name: 'Hồn Vương Xuất Khiếu (Soul King)', description: 'Triển khai lãnh địa linh hồn 8 block trong 5 giây làm tê cóng và suy yếu mọi kẻ địch.', damage: 10.0, cooldownSec: 16, staminaCost: 38, material: 'SOUL_CAMPFIRE', defaultCmd: 2123 },
    ],
  },
};

interface RawCatalogEntry {
  category: FruitCategory;
  japaneseName: string;
  vietnameseName: string;
  owner: string;
  description: string;
}

const RAW_PDF_CATALOG: RawCatalogEntry[] = [
  // 1. LOGIA (13)
  { category: 'LOGIA', japaneseName: 'Moku Moku no Mi', vietnameseName: 'Trái Khói', owner: 'Smoker', description: 'Biến cơ thể thành khói, bay lượn và khống chế/trói đối thủ bằng các làn khói đặc.' },
  { category: 'LOGIA', japaneseName: 'Suna Suna no Mi', vietnameseName: 'Trái Cát', owner: 'Crocodile', description: 'Biến thành và điều khiển cát, tạo bão cát, hút cạn toàn bộ độ ẩm của sinh vật và vật thể khi chạm vào.' },
  { category: 'LOGIA', japaneseName: 'Mera Mera no Mi', vietnameseName: 'Trái Lửa', owner: 'Portgas D. Ace → Sabo', description: 'Biến cơ thể thành lửa, tạo ra và điều khiển hỏa lực với sức công phá lớn.' },
  { category: 'LOGIA', japaneseName: 'Goro Goro no Mi', vietnameseName: 'Trái Sấm Sét', owner: 'Enel', description: 'Biến thành điện năng lên đến 200 triệu vôn, di chuyển tốc độ sét qua vật dẫn, kích tim hồi sinh bản thân.' },
  { category: 'LOGIA', japaneseName: 'Hie Hie no Mi', vietnameseName: 'Trái Băng', owner: 'Kuzan (Aokiji)', description: 'Tạo ra và biến thành băng, đóng băng tức thì mọi vật thể kể cả một vùng biển rộng lớn.' },
  { category: 'LOGIA', japaneseName: 'Yami Yami no Mi', vietnameseName: 'Trái Bóng Tối', owner: 'Marshall D. Teach (Râu Đen)', description: 'Hệ Logia dị biệt: không né đòn bằng cách hóa nguyên tố mà chịu sát thương gấp bội, đổi lại tạo ra lực hút hố đen và vô hiệu hóa năng lực trái ác quỷ khác khi chạm vào.' },
  { category: 'LOGIA', japaneseName: 'Pika Pika no Mi', vietnameseName: 'Trái Ánh Sáng', owner: 'Borsalino (Kizaru)', description: 'Biến thành ánh sáng, di chuyển và ra đòn ở tốc độ ánh sáng, bắn ra tia laser phát nổ.' },
  { category: 'LOGIA', japaneseName: 'Magu Magu no Mi', vietnameseName: 'Trái Dung Nham', owner: 'Sakazuki (Akainu)', description: 'Biến thành và phun trào dung nham nóng chảy có sức sát thương cực đại, thậm chí thiêu cháy được cả lửa.' },
  { category: 'LOGIA', japaneseName: 'Numa Numa no Mi', vietnameseName: 'Trái Đầm Lầy', owner: 'Caribou', description: 'Biến thành bùn lầy không đáy, có thể nuốt chửng và cất giữ vô hạn vật thể hoặc người bên trong cơ thể.' },
  { category: 'LOGIA', japaneseName: 'Gasu Gasu no Mi', vietnameseName: 'Trái Khí Gas', owner: 'Caesar Clown', description: 'Tạo ra và điều khiển nhiều loại khí (khí độc, khí cháy nổ) hoặc rút sạch oxy trong một phạm vi.' },
  { category: 'LOGIA', japaneseName: 'Yuki Yuki no Mi', vietnameseName: 'Trái Tuyết', owner: 'Monet (đã chết)', description: 'Biến thành tuyết, tạo bão tuyết và làm hạ thân nhiệt đối thủ đến mức bất tỉnh.' },
  { category: 'LOGIA', japaneseName: 'Mori Mori no Mi', vietnameseName: 'Trái Rừng Rậm', owner: 'Aramaki (Ryokugyu)', description: 'Tạo ra, điều khiển và biến thành thực vật/rừng cây, có thể đâm rễ hút cạn chất dinh dưỡng của mục tiêu.' },
  { category: 'LOGIA', japaneseName: 'Susu Susu no Mi', vietnameseName: 'Trái Bồ Hóng', owner: 'Karasu', description: 'Biến cơ thể thành muội than/bồ hóng, thường tạo hình thành đàn quạ đen để do thám và tấn công.' },

  // 2.1 ZOAN NORMAL (19)
  { category: 'ZOAN_NORMAL', japaneseName: 'Ushi Ushi no Mi, Model: Bison', vietnameseName: 'Trái Bò – Mẫu: Bò Rừng', owner: 'Dalton', description: 'Biến thành bò rừng Bison, tăng mạnh sức húc và tốc độ lao tới.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Hito Hito no Mi', vietnameseName: 'Trái Người', owner: 'Tony Tony Chopper', description: 'Biến động vật thành người hoặc dạng lai người, mang lại trí tuệ và khả năng ngôn ngữ.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Tori Tori no Mi, Model: Falcon', vietnameseName: 'Trái Chim – Mẫu: Chim Ưng', owner: 'Pell', description: 'Biến thành chim ưng, ban cho khả năng bay lượn với tốc độ cao.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Mogu Mogu no Mi', vietnameseName: 'Trái Chuột Chũi', owner: 'Drophy (Miss Merry Christmas)', description: 'Biến thành chuột chũi, có móng vuốt đào hầm cực nhanh dưới lòng đất.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Inu Inu no Mi, Model: Dachshund', vietnameseName: 'Trái Chó – Mẫu: Chó Xúc Xích', owner: 'Lassoo (khẩu súng)', description: 'Vũ khí được ăn trái ác quỷ, biến thành chó xúc xích có thể hắt hơi ra đạn bom.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Inu Inu no Mi, Model: Jackal', vietnameseName: 'Trái Chó – Mẫu: Chó Rừng', owner: 'Chaka', description: 'Biến thành chó rừng Jackal, tăng tốc độ và sức mạnh cận chiến.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Uma Uma no Mi', vietnameseName: 'Trái Ngựa', owner: 'Pierre', description: 'Biến một con chim thành ngựa (khi ở dạng lai trở thành ngựa có cánh).' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Neko Neko no Mi, Model: Leopard', vietnameseName: 'Trái Mèo – Mẫu: Báo Đốm', owner: 'Rob Lucci', description: 'Biến thành báo đốm, tối ưu hóa sức mạnh sát thủ cận chiến và tốc độ (đã Thức tỉnh).' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Zou Zou no Mi', vietnameseName: 'Trái Voi', owner: 'Funkfreed (thanh kiếm)', description: 'Thanh kiếm của Spandam ăn trái ác quỷ, có thể biến thành voi chiến.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Inu Inu no Mi, Model: Wolf', vietnameseName: 'Trái Chó – Mẫu: Sói', owner: 'Jabra', description: 'Biến thành chó sói hung dữ với hàm răng và móng vuốt sắc nhọn.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Ushi Ushi no Mi, Model: Giraffe', vietnameseName: 'Trái Bò – Mẫu: Hươu Cao Cổ', owner: 'Kaku', description: 'Biến thành hươu cao cổ, tận dụng chiếc cổ dài và độ cứng để kết hợp với Lục Thức (đã Thức tỉnh).' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Hebi Hebi no Mi, Model: King Cobra', vietnameseName: 'Trái Rắn – Mẫu: Hổ Mang Chúa', owner: 'Boa Marigold', description: 'Biến thành rắn hổ mang chúa, có khả năng phun nọc độc ăn mòn.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Hebi Hebi no Mi, Model: Anaconda', vietnameseName: 'Trái Rắn – Mẫu: Trăn Khổng Lồ', owner: 'Boa Sandersonia', description: 'Biến thành trăn khổng lồ với lực siết cực mạnh.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Sara Sara no Mi, Model: Axolotl', vietnameseName: 'Trái Kỳ Nhông – Mẫu: Axolotl', owner: 'Smiley (đã chết)', description: 'Khí độc được ăn trái ác quỷ, biến thành sinh vật kỳ nhông khổng lồ.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Mushi Mushi no Mi, Model: Kabutomushi', vietnameseName: 'Trái Côn Trùng – Mẫu: Bọ Cánh Cứng', owner: 'Kabu', description: 'Biến thành bọ cánh cứng có lớp vỏ giáp cứng và khả năng bay.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Mushi Mushi no Mi, Model: Suzumebachi', vietnameseName: 'Trái Côn Trùng – Mẫu: Ong Bắp Cày', owner: 'Bian', description: 'Biến thành ong bắp cày, bay nhanh và tấn công bằng ngòi độc.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Kame Kame no Mi', vietnameseName: 'Trái Rùa', owner: 'Pekoms', description: 'Biến thành rùa với chiếc mai cứng ngang kim cương.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Inu Inu no Mi, Model: Tanuki', vietnameseName: 'Trái Chó – Mẫu: Lửng Chó', owner: 'Bunbuku (ấm trà)', description: 'Chiếc ấm trà của Tenguyama Hitetsu biến thành lửng chó.' },
  { category: 'ZOAN_NORMAL', japaneseName: 'Tama Tama no Mi (Đặc biệt)', vietnameseName: 'Trái Trứng', owner: 'Baron Tamago', description: 'Cơ thể có cấu trúc quả trứng; mỗi khi bị chém vỡ sẽ tiến hóa thành dạng mạnh hơn (Trứng → Gà Con → Gà Trống) theo vòng lặp.' },

  // 2.2 ZOAN ANCIENT (9)
  { category: 'ZOAN_ANCIENT', japaneseName: 'Ryu Ryu no Mi, Model: Allosaurus', vietnameseName: 'Trái Khủng Long – Mẫu: Allosaurus', owner: 'X Drake', description: 'Biến thành khủng long ăn thịt Allosaurus với lực cắn cực mạnh.' },
  { category: 'ZOAN_ANCIENT', japaneseName: 'Zou Zou no Mi, Model: Mammoth', vietnameseName: 'Trái Voi – Mẫu: Voi Ma Mút', owner: 'Jack', description: 'Biến thành voi ma mút khổng lồ với sức càn lướt và độ bền khủng khiếp.' },
  { category: 'ZOAN_ANCIENT', japaneseName: 'Ryu Ryu no Mi, Model: Spinosaurus', vietnameseName: 'Trái Khủng Long – Mẫu: Spinosaurus', owner: 'Page One', description: 'Biến thành khủng long Spinosaurus tốc độ cao và lực quất đuôi mạnh.' },
  { category: 'ZOAN_ANCIENT', japaneseName: 'Ryu Ryu no Mi, Model: Pteranodon', vietnameseName: 'Trái Khủng Long – Mẫu: Thằn Lằn Bay', owner: 'King', description: 'Biến thành thằn lằn bay Pteranodon, không chiến cực mạnh và kéo giãn mỏ như ná cao su.' },
  { category: 'ZOAN_ANCIENT', japaneseName: 'Ryu Ryu no Mi, Model: Brachiosaurus', vietnameseName: 'Trái Khủng Long – Mẫu: Khủng Long Cổ Dài', owner: 'Queen', description: 'Biến thành Brachiosaurus khổng lồ (có thể phóng phần cổ và thân như rắn).' },
  { category: 'ZOAN_ANCIENT', japaneseName: 'Ryu Ryu no Mi, Model: Pachycephalosaurus', vietnameseName: 'Trái Khủng Long – Mẫu: Đầu Dày', owner: 'Ulti', description: 'Biến thành khủng long đầu cứng, chuyên tung những cú thiết đầu công uy lực.' },
  { category: 'ZOAN_ANCIENT', japaneseName: 'Neko Neko no Mi, Model: Saber Tiger', vietnameseName: 'Trái Mèo – Mẫu: Hổ Răng Kiếm', owner: "Who's-Who", description: 'Biến thành hổ răng kiếm cổ đại với nanh dài và độ linh hoạt cao.' },
  { category: 'ZOAN_ANCIENT', japaneseName: 'Kumo Kumo no Mi, Model: Rosamygale Grauvogeli', vietnameseName: 'Trái Nhện – Mẫu: Nhện Cổ Đại', owner: 'Black Maria', description: 'Biến thành nhện khổng lồ thời tiền sử, có thể giăng tơ bẫy và dùng nọc độc.' },
  { category: 'ZOAN_ANCIENT', japaneseName: 'Ryu Ryu no Mi, Model: Triceratops', vietnameseName: 'Trái Khủng Long – Mẫu: Ba Sừng', owner: 'Sasaki', description: 'Biến thành khủng long 3 sừng Triceratops, có thể xoay diềm cổ như cánh quạt để bay.' },

  // 2.3 ZOAN MYTHICAL (9)
  { category: 'ZOAN_MYTHICAL', japaneseName: 'Hito Hito no Mi, Model: Nika (tên giả: Gomu Gomu no Mi)', vietnameseName: 'Trái Người – Mẫu: Thần Mặt Trời Nika', owner: 'Monkey D. Luffy', description: 'Cơ thể mang đặc tính cao su (miễn nhiễm đạn thường, điện). Khi thức tỉnh (Gear 5), biến môi trường thành cao su và chiến đấu tự do theo trí tưởng tượng.' },
  { category: 'ZOAN_MYTHICAL', japaneseName: 'Tori Tori no Mi, Model: Phoenix', vietnameseName: 'Trái Chim – Mẫu: Phượng Hoàng', owner: 'Marco', description: 'Biến thành phượng hoàng lửa xanh; ngọn lửa có tác dụng tái tạo và chữa lành mọi vết thương gần như tức thì.' },
  { category: 'ZOAN_MYTHICAL', japaneseName: 'Hito Hito no Mi, Model: Daibutsu', vietnameseName: 'Trái Người – Mẫu: Đại Phật', owner: 'Sengoku', description: 'Biến thành tượng Phật vàng khổng lồ, phóng ra sóng xung kích cực mạnh từ lòng bàn tay.' },
  { category: 'ZOAN_MYTHICAL', japaneseName: 'Inu Inu no Mi, Model: Kyubi no Kitsune', vietnameseName: 'Trái Chó – Mẫu: Cửu Vĩ Hồ', owner: 'Catarina Devon', description: 'Biến thành cáo chín đuôi, có khả năng giả dạng ngoại hình, giọng nói và trang phục của người khác.' },
  { category: 'ZOAN_MYTHICAL', japaneseName: 'Hebi Hebi no Mi, Model: Yamata no Orochi', vietnameseName: 'Trái Rắn – Mẫu: Bát Kỳ Đại Xà', owner: 'Kurozumi Orochi (đã chết)', description: 'Biến thành mãng xà 8 đầu, giúp người dùng sống sót qua nhiều lần bị chém đầu.' },
  { category: 'ZOAN_MYTHICAL', japaneseName: 'Uo Uo no Mi, Model: Seiryu', vietnameseName: 'Trái Cá – Mẫu: Thanh Long', owner: 'Kaido (bản nhân tạo: Momonosuke)', description: 'Biến thành rồng xanh khổng lồ, tạo mây lửa để bay và nâng đảo, phun hơi thở nhiệt, sấm sét và lưỡi gió.' },
  { category: 'ZOAN_MYTHICAL', japaneseName: 'Hito Hito no Mi, Model: Onyudo', vietnameseName: 'Trái Người – Mẫu: Yêu Tăng', owner: 'Onimaru', description: 'Biến một con cáo thành nhà sư khổng lồ (Onyudo).' },
  { category: 'ZOAN_MYTHICAL', japaneseName: 'Inu Inu no Mi, Model: Okuchi no Makami', vietnameseName: 'Trái Chó – Mẫu: Thần Sói', owner: 'Yamato', description: 'Biến thành thần sói bảo hộ vùng Wano với sức mạnh thể chất lớn và năng lực băng giá.' },
  { category: 'ZOAN_MYTHICAL', japaneseName: 'Uma Uma no Mi, Model: Pegasus', vietnameseName: 'Trái Ngựa – Mẫu: Thiên Mã', owner: 'Stronger', description: 'Biến con ngựa của Doc Q thành thiên mã Pegasus có cánh bay lượn.' },

  // 3. PARAMECIA A-Z (70)
  { category: 'PARAMECIA', japaneseName: 'Ato Ato no Mi', vietnameseName: 'Trái Nghệ Thuật', owner: 'Giolla', description: 'Biến người và vật thành các tác phẩm nghệ thuật trừu tượng, làm mất tác dụng chiến đấu của chúng.' },
  { category: 'PARAMECIA', japaneseName: 'Awa Awa no Mi', vietnameseName: 'Trái Bong Bóng', owner: 'Kalifa', description: 'Tạo ra bọt xà phòng có thể rửa trôi cả vết bẩn lẫn sức mạnh, làm bề mặt trơn trượt.' },
  { category: 'PARAMECIA', japaneseName: 'Bane Bane no Mi', vietnameseName: 'Trái Lò Xo', owner: 'Bellamy', description: 'Biến các bộ phận cơ thể thành lò xo để bật nhảy với tốc độ và lực va chạm cực lớn.' },
  { category: 'PARAMECIA', japaneseName: 'Bara Bara no Mi', vietnameseName: 'Trái Phân Tách', owner: 'Buggy', description: 'Phân tách cơ thể thành nhiều mảnh bay lơ lửng; miễn nhiễm hoàn toàn với mọi đòn chém.' },
  { category: 'PARAMECIA', japaneseName: 'Bari Bari no Mi', vietnameseName: 'Trái Kết Giới', owner: 'Kurozumi Semimaru → Bartolomeo', description: 'Tạo ra các tấm khiên/kết giới trong suốt gần như không thể bị phá hủy.' },
  { category: 'PARAMECIA', japaneseName: 'Bata Bata no Mi', vietnameseName: 'Trái Bơ', owner: 'Charlotte Galette', description: 'Tạo ra và điều khiển bơ để trói chặt hoặc khống chế đối thủ.' },
  { category: 'PARAMECIA', japaneseName: 'Beri Beri no Mi', vietnameseName: 'Trái Quả Mọng', owner: 'Very Good', description: 'Phân tách cơ thể thành nhiều quả cầu nhỏ giống quả mọng, miễn nhiễm đòn đánh vật lý cùn.' },
  { category: 'PARAMECIA', japaneseName: 'Beta Beta no Mi', vietnameseName: 'Trái Chất Nhờn', owner: 'Trebol', description: 'Tiết ra chất dịch siêu dính và cực kỳ dễ bắt lửa.' },
  { category: 'PARAMECIA', japaneseName: 'Bisu Bisu no Mi', vietnameseName: 'Trái Bánh Quy', owner: 'Charlotte Cracker', description: 'Tạo ra và điều khiển vô hạn bánh quy cứng như sắt, đúc thành quân đoàn chiến binh bánh quy.' },
  { category: 'PARAMECIA', japaneseName: 'Bomu Bomu no Mi', vietnameseName: 'Trái Bom', owner: 'Gem (Mr. 5)', description: 'Biến mọi bộ phận trên cơ thể (kể cả hơi thở, gỉ mũi) thành bom phát nổ; bản thân miễn nhiễm vụ nổ.' },
  { category: 'PARAMECIA', japaneseName: 'Buki Buki no Mi', vietnameseName: 'Trái Vũ Khí', owner: 'Baby 5', description: 'Biến bất kỳ bộ phận nào hoặc toàn bộ cơ thể thành mọi loại vũ khí (kiếm, súng, tên lửa...).' },
  { category: 'PARAMECIA', japaneseName: 'Buku Buku no Mi', vietnameseName: 'Trái Sách', owner: "Charlotte Mont-d'Or", description: 'Điều khiển sách, tạo ảo giác thế giới sách và giam giữ sinh vật sống bên trong trang sách.' },
  { category: 'PARAMECIA', japaneseName: 'Chiyu Chiyu no Mi', vietnameseName: 'Trái Chữa Lành', owner: 'Mansherry', description: 'Dùng nước mắt chữa lành tức thì mọi vết thương, thậm chí phục hồi đồ vật (đổi lại bằng tuổi thọ).' },
  { category: 'PARAMECIA', japaneseName: 'Choki Choki no Mi', vietnameseName: 'Trái Kéo', owner: 'Inazuma', description: 'Biến tay thành kéo khổng lồ, cắt mọi vật cứng như đá hay thép dễ dàng như cắt giấy.' },
  { category: 'PARAMECIA', japaneseName: 'Deka Deka no Mi', vietnameseName: 'Trái Khổng Lồ', owner: 'Sanjuan Wolf', description: 'Phóng đại kích thước cơ thể lên đến mức khổng lồ vượt xa người khổng lồ bình thường.' },
  { category: 'PARAMECIA', japaneseName: 'Doa Doa no Mi', vietnameseName: 'Trái Cánh Cửa', owner: 'Blueno', description: 'Tạo ra cánh cửa trên mọi bề mặt (kể cả không khí hoặc cơ thể người) để ẩn nấp và di chuyển.' },
  { category: 'PARAMECIA', japaneseName: 'Doku Doku no Mi', vietnameseName: 'Trái Độc Dược', owner: 'Magellan', description: 'Tạo ra và điều khiển vô số loại chất độc chết người; bản thân miễn nhiễm độc tố.' },
  { category: 'PARAMECIA', japaneseName: 'Doru Doru no Mi', vietnameseName: 'Trái Sáp Nến', owner: 'Galdino (Mr. 3)', description: 'Tạo ra và nặn sáp nến cứng như thép để làm giáp, chìa khóa hoặc tượng giam giữ.' },
  { category: 'PARAMECIA', japaneseName: 'Fude Fude no Mi', vietnameseName: 'Trái Bút Lông', owner: 'Kurozumi Kanjuro', description: 'Biến mọi hình vẽ từ mực của bản thân thành vật thể hoặc sinh vật thật ngoài đời.' },
  { category: 'PARAMECIA', japaneseName: 'Fuku Fuku no Mi', vietnameseName: 'Trái Trang Phục', owner: "Kin'emon", description: 'Biến lá cây hoặc đá đặt trên đầu thành trang phục cải trang theo ý muốn.' },
  { category: 'PARAMECIA', japaneseName: 'Fuwa Fuwa no Mi', vietnameseName: 'Trái Trôi Nổi', owner: 'Shiki', description: 'Làm bản thân và mọi vật vô tri từng chạm vào (kể cả hòn đảo) bay lơ lửng không trọng lực.' },
  { category: 'PARAMECIA', japaneseName: 'Gabu Gabu no Mi', vietnameseName: 'Trái Rượu', owner: 'Vasco Shot', description: 'Tạo ra, điều khiển rượu và phun lửa kết hợp từ hơi cồn.' },
  { category: 'PARAMECIA', japaneseName: 'Giro Giro no Mi', vietnameseName: 'Trái Thấu Thị', owner: 'Viola', description: 'Nhìn xuyên thấu vật thể, đọc suy nghĩ người khác và quan sát mọi thứ trong bán kính 4.000 km.' },
  { category: 'PARAMECIA', japaneseName: 'Gocha Gocha no Mi', vietnameseName: 'Trái Hợp Thể', owner: 'Charlotte Newshi', description: 'Cho phép người dùng hợp nhất cơ thể với những người khác thành một thực thể khổng lồ.' },
  { category: 'PARAMECIA', japaneseName: 'Gura Gura no Mi', vietnameseName: 'Trái Chấn Động', owner: 'Edward Newgate → Marshall D. Teach', description: 'Tạo ra sóng chấn động phá vỡ không gian, gây động đất và sóng thần kinh hoàng.' },
  { category: 'PARAMECIA', japaneseName: 'Guru Guru no Mi', vietnameseName: 'Trái Chóng Chóng', owner: 'Buffalo', description: 'Biến các bộ phận cơ thể thành cánh quạt xoay tốc độ cao để bay và thổi bay vật thể.' },
  { category: 'PARAMECIA', japaneseName: 'Hana Hana no Mi', vietnameseName: 'Trái Hoa', owner: 'Nico Robin', description: 'Mọc ra các bộ phận cơ thể (tay, chân, mắt, thậm chí bản sao khổng lồ) ở bất kỳ đâu trong tầm nhìn.' },
  { category: 'PARAMECIA', japaneseName: 'Hira Hira no Mi', vietnameseName: 'Trái Cờ Bay', owner: 'Diamante', description: 'Biến mọi vật thể rắn (kiếm, mặt đất...) trở nên mềm dẻo và bay phấp phới như lá cờ.' },
  { category: 'PARAMECIA', japaneseName: 'Hobi Hobi no Mi', vietnameseName: 'Trái Đồ Chơi', owner: 'Sugar', description: 'Biến người chạm vào thành đồ chơi sống và xóa sạch ký ức của cả thế giới về họ; người ăn ngừng lão hóa.' },
  { category: 'PARAMECIA', japaneseName: 'Horo Horo no Mi', vietnameseName: 'Trái Hồn Ma', owner: 'Perona', description: 'Tạo ra hồn ma tiêu cực làm bất kỳ ai bị xuyên qua mất hết ý chí, đồng thời xuất hồn trinh sát.' },
  { category: 'PARAMECIA', japaneseName: 'Horu Horu no Mi', vietnameseName: 'Trái Hormone', owner: 'Emporio Ivankov', description: 'Tiêm các loại hormone vào cơ thể để thay đổi giới tính, tăng thể lực, chữa trị hoặc hồi phục.' },
  { category: 'PARAMECIA', japaneseName: 'Hoya Hoya no Mi', vietnameseName: 'Trái Đèn Thần', owner: 'Charlotte Daifuku', description: 'Chà xát cơ thể để triệu hồi một vị Thần Đèn khổng lồ cầm trường đao chiến đấu.' },
  { category: 'PARAMECIA', japaneseName: 'Ishi Ishi no Mi', vietnameseName: 'Trái Đá', owner: 'Pica', description: 'Hòa nhập vào đá và điều khiển mọi cấu trúc đá xung quanh để tạo thành người đá khổng lồ.' },
  { category: 'PARAMECIA', japaneseName: 'Ito Ito no Mi', vietnameseName: 'Trái Tơ', owner: 'Donquixote Doflamingo', description: 'Tạo và điều khiển tơ siêu sắc để cắt, khâu nội tạng, điều khiển người như rối, bay trên mây (đã Thức tỉnh).' },
  { category: 'PARAMECIA', japaneseName: 'Jake Jake no Mi', vietnameseName: 'Trái Áo Khoác', owner: 'Kelly Funk', description: 'Biến cơ thể thành chiếc áo khoác; khi người khác mặc vào, người dùng sẽ chiếm quyền điều khiển thân xác đó.' },
  { category: 'PARAMECIA', japaneseName: 'Jiki Jiki no Mi', vietnameseName: 'Trái Từ Tính', owner: 'Eustass Kid', description: 'Tạo từ trường hút/đẩy kim loại để chế tạo vũ khí khổng lồ và bắn đại bác điện từ (đã Thức tỉnh).' },
  { category: 'PARAMECIA', japaneseName: 'Juku Juku no Mi', vietnameseName: 'Trái Chín Muồi', owner: 'Shinobu', description: 'Làm mọi vật thể hoặc sinh vật chạm vào lão hóa/già đi nhanh chóng cho đến khi mục nát.' },
  { category: 'PARAMECIA', japaneseName: 'Kage Kage no Mi', vietnameseName: 'Trái Bóng Ma', owner: 'Gecko Moria', description: 'Cắt bóng của người khác để nhét vào xác chết tạo ra Zombie, hoặc điều khiển bóng của chính mình chiến đấu.' },
  { category: 'PARAMECIA', japaneseName: 'Kibi Kibi no Mi', vietnameseName: 'Trái Bánh Kê', owner: 'Kurozumi Tama', description: 'Nặn bánh Kibi Dango từ má; động vật hoặc người ăn trái SMILE khi ăn vào sẽ hoàn toàn nghe lệnh.' },
  { category: 'PARAMECIA', japaneseName: 'Kilo Kilo no Mi', vietnameseName: 'Trái Kilogram', owner: 'Mikita (Miss Valentine)', description: 'Thay đổi trọng lượng cơ thể tùy ý từ 1 kg đến 10.000 kg.' },
  { category: 'PARAMECIA', japaneseName: 'Kobu Kobu no Mi', vietnameseName: 'Trái Cổ Vũ', owner: 'Belo Betty', description: 'Khích lệ tinh thần, đánh thức sức mạnh tiềm ẩn và ý chí chiến đấu của những người xung quanh.' },
  { category: 'PARAMECIA', japaneseName: 'Kuku Kuku no Mi', vietnameseName: 'Trái Nấu Ăn', owner: 'Streusen', description: 'Biến mọi vật vô tri thành thức ăn (nhưng hương vị thường không ngon bằng đồ thật).' },
  { category: 'PARAMECIA', japaneseName: 'Kuri Kuri no Mi', vietnameseName: 'Trái Kem Tươi', owner: 'Charlotte Opera', description: 'Tạo ra và điều khiển lớp kem tươi ngọt có thể gây bỏng rát khi dính vào da.' },
  { category: 'PARAMECIA', japaneseName: 'Maki Maki no Mi', vietnameseName: 'Trái Cuộn Giấy', owner: 'Raizo', description: 'Tạo ra cuộn giấy nhẫn thuật có thể hấp thụ đòn tấn công (lửa, nước, tia năng lượng) rồi phóng ngược lại.' },
  { category: 'PARAMECIA', japaneseName: 'Mane Mane no Mi', vietnameseName: 'Trái Bắt Chước', owner: 'Kurozumi Higurashi → Bentham (Mr. 2)', description: 'Chạm tay vào mặt ai đó để sao chép hoàn hảo ngoại hình và giọng nói của họ.' },
  { category: 'PARAMECIA', japaneseName: 'Mato Mato no Mi', vietnameseName: 'Trái Mục Tiêu', owner: 'Vander Decken IX', description: 'Đánh dấu mục tiêu bằng lòng bàn tay; mọi vật ném ra sẽ tự động bay đuổi theo mục tiêu đó tới cùng.' },
  { category: 'PARAMECIA', japaneseName: 'Memo Memo no Mi', vietnameseName: 'Trái Ký Ức', owner: 'Charlotte Pudding', description: 'Kéo ký ức ra khỏi đầu người khác dưới dạng cuộn phim để xem, cắt bỏ hoặc chỉnh sửa.' },
  { category: 'PARAMECIA', japaneseName: 'Mero Mero no Mi', vietnameseName: 'Trái Mê Hoặc', owner: 'Boa Hancock', description: 'Hóa đá bất kỳ ai có suy nghĩ tà niệm hoặc rung động trước vẻ đẹp của người dùng.' },
  { category: 'PARAMECIA', japaneseName: 'Mira Mira no Mi', vietnameseName: 'Trái Gương', owner: 'Charlotte Brûlée', description: 'Tạo gương phản chiếu đòn đánh, tạo bản sao và kết nối toàn bộ gương trên đảo vào Thế Giới Gương.' },
  { category: 'PARAMECIA', japaneseName: 'Mochi Mochi no Mi (Đặc biệt)', vietnameseName: 'Trái Bánh Dày', owner: 'Charlotte Katakuri', description: 'Hệ Paramecia đặc biệt: tạo ra, điều khiển và biến toàn bộ cơ thể thành mochi dẻo dính (đã Thức tỉnh).' },
  { category: 'PARAMECIA', japaneseName: 'Muchi Muchi no Mi', vietnameseName: 'Trái Roi', owner: 'Kujaku', description: 'Dùng roi quất vào bất cứ vật vô tri nào (kể cả tòa nhà) để ra lệnh cho chúng nghe lời mình.' },
  { category: 'PARAMECIA', japaneseName: 'Nagi Nagi no Mi', vietnameseName: 'Trái Tĩnh Lặng', owner: 'Donquixote Rosinante', description: 'Tạo ra không gian cách âm hoàn toàn, triệt tiêu mọi tiếng động bên trong hoặc từ người dùng.' },
  { category: 'PARAMECIA', japaneseName: 'Netsu Netsu no Mi', vietnameseName: 'Trái Nhiệt Độ', owner: 'Charlotte Oven', description: 'Tỏa ra nhiệt lượng cực cao từ cơ thể, làm nóng chảy vũ khí hoặc đun sôi cả vùng biển.' },
  { category: 'PARAMECIA', japaneseName: 'Nikyu Nikyu no Mi', vietnameseName: 'Trái Đệm Chân Gấu', owner: 'Bartholomew Kuma', description: 'Đệm thịt ở lòng bàn tay đẩy lùi mọi thứ ở tốc độ ánh sáng (không khí, đòn đánh, dịch chuyển người, đẩy nỗi đau/ký ức).' },
  { category: 'PARAMECIA', japaneseName: 'Nomi Nomi no Mi', vietnameseName: 'Trái Trí Não', owner: 'Tiến sĩ Vegapunk', description: 'Cho phép bộ não lưu trữ kiến thức vô hạn (khiến kích thước não phình to tương ứng với lượng thông tin).' },
  { category: 'PARAMECIA', japaneseName: 'Nori Nori no Mi', vietnameseName: 'Trái Cưỡi', owner: 'Bluegrass', description: 'Cho phép cưỡi và kiểm soát hoàn toàn bất kỳ vật thể hay sinh vật nào mà người dùng ngồi lên.' },
  { category: 'PARAMECIA', japaneseName: 'Noro Noro no Mi', vietnameseName: 'Trái Chậm Chạp', owner: 'Foxy', description: 'Bắn ra chùm tia photon làm chậm mọi chuyển động của mục tiêu trong vòng 30 giây.' },
  { category: 'PARAMECIA', japaneseName: 'Nui Nui no Mi', vietnameseName: 'Trái Khâu Vá', owner: 'Leo', description: 'Khâu và cố định mọi vật thể lại với nhau bằng kim chỉ mà không làm hư hại bề mặt.' },
  { category: 'PARAMECIA', japaneseName: 'Ope Ope no Mi', vietnameseName: 'Trái Phẫu Thuật', owner: 'Trafalgar D. Water Law', description: 'Tạo không gian ROOM để cắt ghép, hoán đổi vị trí, tách tim/linh hồn và thực hiện Phẫu thuật Bất tử (đã Thức tỉnh).' },
  { category: 'PARAMECIA', japaneseName: 'Ori Ori no Mi', vietnameseName: 'Trái Lồng Sắt', owner: 'Hina', description: 'Biến cơ thể thành các thanh sắt trói chặt bất kỳ ai đi xuyên qua người dùng.' },
  { category: 'PARAMECIA', japaneseName: 'Oshi Oshi no Mi', vietnameseName: 'Trái Đẩy Đất', owner: 'Morley', description: 'Nhào nặn và đẩy mặt đất như đất sét, tạo đường hầm di chuyển ngầm dễ dàng.' },
  { category: 'PARAMECIA', japaneseName: 'Pamu Pamu no Mi', vietnameseName: 'Trái Phồng Nổ', owner: 'Gladius', description: 'Làm bản thân hoặc mọi vật vô tri chạm vào phồng lên rồi phát nổ dữ dội.' },
  { category: 'PARAMECIA', japaneseName: 'Pero Pero no Mi', vietnameseName: 'Trái Kẹo', owner: 'Charlotte Perospero', description: 'Tạo ra và điều khiển kẹo cứng để làm vũ khí, công trình hoặc bọc kẹo làm ngạt thở đối thủ.' },
  { category: 'PARAMECIA', japaneseName: 'Poke Poke no Mi', vietnameseName: 'Trái Túi', owner: 'Blamenco', description: 'Tạo ra các túi không gian trên cơ thể để cất giữ những vật thể lớn hơn cơ thể rất nhiều.' },
  { category: 'PARAMECIA', japaneseName: 'Riki Riki no Mi', vietnameseName: 'Trái Sức Mạnh', owner: 'Jesus Burgess', description: 'Gia tăng sức mạnh cơ bắp lên mức siêu phàm, có thể nhấc bổng và ném cả một ngọn núi.' },
  { category: 'PARAMECIA', japaneseName: 'Sabi Sabi no Mi', vietnameseName: 'Trái Gỉ Sét', owner: 'Shu', description: 'Làm gỉ sét và mục nát ngay lập tức mọi kim loại (hoặc cơ thể người trong anime) khi chạm vào.' },
  { category: 'PARAMECIA', japaneseName: 'Shari Shari no Mi', vietnameseName: 'Trái Bánh Xe', owner: 'Sharinguru', description: 'Biến tay chân thành bánh xe xoay với tốc độ cao để tấn công và di chuyển.' },
  { category: 'PARAMECIA', japaneseName: 'Shibo Shibo no Mi', vietnameseName: 'Trái Vắt Kiệt', owner: 'Charlotte Smoothie', description: 'Vắt cạn chất lỏng từ sinh vật hoặc đồ vật (kể cả chất độc), hấp thụ chất lỏng để phóng to cơ thể.' },
  { category: 'PARAMECIA', japaneseName: 'Shiku Shiku no Mi', vietnameseName: 'Trái Bệnh Tật', owner: 'Doc Q', description: 'Tạo ra và lây lan các căn bệnh kỳ quái (như bệnh biến nam thành nữ) lên mục tiêu.' },
  { category: 'PARAMECIA', japaneseName: 'Shima Shima no Mi', vietnameseName: 'Trái Hòn Đảo', owner: 'Avalo Pizarro', description: 'Hòa nhập cơ thể vào môi trường của cả một hòn đảo để quan sát và điều khiển địa hình đảo.' },
  { category: 'PARAMECIA', japaneseName: 'Shiro Shiro no Mi', vietnameseName: 'Trái Lâu Đài', owner: 'Capone Bege', description: 'Biến cơ thể thành pháo đài sống chứa được cả một đội quân, vũ khí và có thể hóa thành pháo đài khổng lồ.' },
  { category: 'PARAMECIA', japaneseName: 'Soru Soru no Mi', vietnameseName: 'Trái Linh Hồn', owner: 'Carmel → Charlotte Linlin (Big Mom)', description: 'Rút tuổi thọ và thao túng linh hồn người khác để nhập vào đồ vật/thiên nhiên tạo ra sinh vật sống (Homies).' },
  { category: 'PARAMECIA', japaneseName: 'Sube Sube no Mi', vietnameseName: 'Trái Trơn Trượt', owner: 'Alvida', description: 'Làm làn da siêu mịn, khiến mọi đòn đánh vật lý trượt đi vô hại và thay đổi vóc dáng thon gọn.' },
  { category: 'PARAMECIA', japaneseName: 'Sui Sui no Mi', vietnameseName: 'Trái Bơi Lội', owner: 'Senor Pink (S-Shark)', description: 'Cho phép bơi lội tự do xuyên qua mặt đất, tường đá hay bất kỳ vật rắn nào như đang ở dưới nước.' },
  { category: 'PARAMECIA', japaneseName: 'Suke Suke no Mi', vietnameseName: 'Trái Tàng Hình', owner: 'Absalom → Shiryu', description: 'Biến bản thân và bất cứ thứ gì chạm vào trở nên tàng hình hoàn toàn.' },
  { category: 'PARAMECIA', japaneseName: 'Supa Supa no Mi', vietnameseName: 'Trái Lưỡi Dao', owner: 'Daz Bonez (Mr. 1)', description: 'Biến bất kỳ bộ phận nào trên cơ thể thành lưỡi dao thép sắc bén và cứng như sắt.' },
  { category: 'PARAMECIA', japaneseName: 'Toge Toge no Mi', vietnameseName: 'Trái Gai Nhọn', owner: 'Zala (Miss Doublefinger)', description: 'Mọc ra những chiếc gai cứng sắc nhọn từ mọi vị trí trên cơ thể.' },
  { category: 'PARAMECIA', japaneseName: 'Toki Toki no Mi', vietnameseName: 'Trái Thời Gian', owner: 'Kozuki Toki (đã chết)', description: 'Cho phép bản thân hoặc người khác du hành vượt thời gian về phía tương lai (không thể quay lại quá khứ).' },
  { category: 'PARAMECIA', japaneseName: 'Ton Ton no Mi', vietnameseName: 'Trái Tấn', owner: 'Machvise', description: 'Phiên bản cao cấp hơn của Kilo Kilo, tăng trọng lượng cơ thể lên hàng chục nghìn tấn để đè bẹp đối thủ.' },
  { category: 'PARAMECIA', japaneseName: 'Toshi Toshi no Mi', vietnameseName: 'Trái Tuổi Tác', owner: 'Jewelry Bonney', description: 'Thay đổi tuổi tác của bản thân và người khác, đồng thời hiện thực hóa các tương lai khả dĩ bằng trí tưởng tượng.' },
  { category: 'PARAMECIA', japaneseName: 'Wapu Wapu no Mi', vietnameseName: 'Trái Dịch Chuyển', owner: 'Van Augur', description: 'Dịch chuyển tức thời bản thân hoặc đồng đội từ vị trí này sang vị trí khác.' },
  { category: 'PARAMECIA', japaneseName: 'Wara Wara no Mi', vietnameseName: 'Trái Rơm', owner: 'Basil Hawkins', description: 'Tạo và điều khiển rơm rạ, chế tạo búp bê thế mạng chuyển sát thương sang người khác và bói toán.' },
  { category: 'PARAMECIA', japaneseName: 'Woshu Woshu no Mi', vietnameseName: 'Trái Giặt Giũ', owner: 'Tsuru', description: 'Giặt và phơi khô người/vật như quần áo, đồng thời tẩy rửa bớt phần nào tâm địa xấu xa của mục tiêu.' },
  { category: 'PARAMECIA', japaneseName: 'Yomi Yomi no Mi', vietnameseName: 'Trái Hồi Sinh', owner: 'Brook', description: 'Giúp linh hồn quay lại thân xác sau khi chết một lần; cho phép xuất hồn và dùng hơi lạnh cõi âm đóng băng đối thủ.' },
  { category: 'PARAMECIA', japaneseName: 'Zushi Zushi no Mi', vietnameseName: 'Trái Trọng Lực', owner: 'Issho (Fujitora)', description: 'Thao túng trường trọng lực, đè nát mục tiêu, nâng vật khổng lồ hoặc kéo thiên thạch từ vũ trụ rơi xuống.' },

  // 4.1 ARTIFICIAL (2)
  { category: 'ARTIFICIAL', japaneseName: 'Trái Nhân Tạo của Vegapunk (Seiryu Hồng)', vietnameseName: 'Trái Rồng Nhân Tạo', owner: 'Kozuki Momonosuke', description: 'Bản sao nhân tạo từ Nhân tố Huyết thống của Kaido (Uo Uo no Mi, Model: Seiryu). Năng lực gần như giống hệt bản gốc nhưng rồng có màu hồng thay vì xanh.' },
  { category: 'ARTIFICIAL', japaneseName: 'Trái SMILE (Nhân tạo)', vietnameseName: 'Trái Ác Quỷ SMILE', owner: 'Băng Bách Thú (Gifters & Pleasures)', description: 'Do Caesar Clown chế tạo: Tạo năng lực hệ Zoan lỗi với tỷ lệ thành công 10%, 90% thất bại mất biểu cảm ngoại trừ tiếng cười và mất khả năng bơi.' },

  // 4.2 MOVIE (4)
  { category: 'MOVIE', japaneseName: 'Uta Uta no Mi', vietnameseName: 'Trái Ca Hát', owner: 'Uta (Film: Red)', description: 'Đưa linh hồn những người nghe thấy giọng hát vào thế giới ảo Uta World nơi người dùng có toàn quyền điều khiển.' },
  { category: 'MOVIE', japaneseName: 'Goru Goru no Mi', vietnameseName: 'Trái Vàng', owner: 'Gild Tesoro (Film: Gold)', description: 'Điều khiển tự do mọi khối vàng mà người dùng từng chạm vào (đã Thức tỉnh).' },
  { category: 'MOVIE', japaneseName: 'Gasha Gasha no Mi', vietnameseName: 'Trái Lắp Ráp', owner: 'Douglas Bullet (Stampede)', description: 'Tháo rời và lắp ghép vật vô tri xung quanh thành vũ khí hoặc robot khổng lồ (đã Thức tỉnh).' },
  { category: 'MOVIE', japaneseName: 'Moa Moa no Mi', vietnameseName: 'Trái Nhân Bội', owner: 'Byrnndi World (3D2Y)', description: 'Khuếch đại kích thước, tốc độ và sức mạnh của bản thân hoặc vật thể chạm vào lên gấp 100 lần.' },
];

export const ENCYCLOPEDIA_FRUITS: EncyclopediaFruit[] = RAW_PDF_CATALOG.map((entry, idx) => ({
  index: idx + 1,
  ...entry,
  playable: PLAYABLE_FRUITS_MAP[entry.japaneseName],
}));

export const PLAYABLE_FRUITS: EncyclopediaFruit[] = ENCYCLOPEDIA_FRUITS.filter(
  (f): f is EncyclopediaFruit & { playable: PlayableFruitSpec } => Boolean(f.playable)
);
