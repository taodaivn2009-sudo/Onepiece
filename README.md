# OnePieceFruits — Plugin One Piece RPG (PaperMC 26.3 · Cross-Play PC & PE)

Plugin Minecraft sinh tồn nhập vai chủ đề **One Piece** xây dựng cho **PaperMC 26.3 (Java 25)**, tối ưu hoàn toàn cho máy chủ đa nền tảng **PC (Java Edition) & PE (Bedrock qua Geyser/Floodgate)**.

## 1. Giới thiệu tính năng nổi bật

- **32 Trái Ác Quỷ kích hoạt & 123 Chiêu thức VFX 3D:** Đầy đủ 3 hệ **Logia**, **Zoan (Thường / Cổ Đại / Thần Thoại)** và **Paramecia**, mỗi trái sở hữu từ **3 đến 5 chiêu thức** kèm hiệu ứng hạt, âm thanh và nội tại riêng biệt.
- **Sách Bách Khoa 126 Trái Ác Quỷ:** Giao diện Chest GUI trực quan giúp tra cứu toàn bộ 126 Trái Ác Quỷ theo hệ và xem rõ 32 trái đang hoạt động trên máy chủ.
- **Điều khiển thống nhất PC & PE + Chống mất/dupe đồ:**
  - Dùng vật phẩm chiêu thức (Chuột phải trên PC / Chạm giữ trên PE), đồng bộ bằng `PersistentDataContainer` (PDC) và `CustomModelData`.
  - Chặn vứt item chiêu ra đất, chặn cất vào rương/Shulker/khung tranh.
  - **Chết không mất đồ:** Giữ nguyên Trái Ác Quỷ, Haki và tự động cấp lại đầy đủ vật phẩm khi hồi sinh.
  - **Nhược điểm nước sâu:** Người ăn Trái Ác Quỷ khi chạm nước sâu hơn 1 block sẽ bị làm chậm, yếu, khóa toàn bộ kỹ năng và bị kéo chìm.
- **Lưu trữ SQLite bất đồng bộ:** Tự động lưu hồ sơ RPG, chỉ số, Thông Thạo, Haki và Tiền Truy Nã không gây tụt TPS.
- **Công trình thế giới, Tàu ngoài khơi & Hệ thống Vũ Khí One Piece:** Tự sinh cân bằng **Nhà Gỗ Cướp Biển, Làng Bỏ Hoang, Tháp Canh Hải Quân** trên đất liền và **Chiến Thuyền Hải Tặc, Chiến Hạm Hải Quân** ngoài đại dương; Cướp Biển dùng **Dao Hải Tặc** & một số cầm **Súng Hỏa Mai**, Hải Quân cầm **Súng Trường Hải Quân**; rương kho báu chứa lương thực, nguyên liệu, Trái Ác Quỷ, **Tinh Chất Đá Biển** cùng tỷ lệ cực hiếm loot được **Súng & Đạn Chì** (hỗ trợ bắn Đạn Phủ Haki Vũ Trang xuyên Logia!).
- **Hệ Thống 10 Chủng Tộc (GrandLine Race System) & Ngoại Hình 3D (PC & PE):** Chọn miễn phí 1 lần bằng `/race` (**Nhân Tộc, Người Cá, Tộc Thú Mink, Nguyệt Nhân Lunarian, Người Trời Skypiean, Tộc Ba Mắt, Người Khổng Lồ, Buccaneer, Tộc Quỷ Oni, Tộc Dài**), tiến hóa 4 bậc (I→IV), Thông Thạo Tộc Lv.1–6, 5 Nhiệm Vụ Chính + Daily + Boss + Thức Tỉnh + Nhiệm Vụ Bí Mật, và Vé Đổi Chủng Tộc (giữ nguyên tiến độ tộc cũ). Đồng thời hiển thị thật ngoại hình 3D bằng kích thước `Attribute.SCALE` & tạo hình hạt cho toàn bộ 10 Zoan, 3 loại Haki, Logia và 10 Chủng Tộc!
- **Trọn bộ Resource Pack 16×16 Pixel Art (173 vật phẩm):** Có sẵn bản **Java (`.zip`)**, **Bedrock/PE (`.mcpack`)** và file ánh xạ **Geyser v2 (`onepiece_mappings.json`)** được đóng gói tự động trên GitHub Releases.

---

## 2. Lối chơi RPG 4 Giai Đoạn

1. **Giai đoạn 1 — Khởi đầu:**
   - Lần đầu vào server tự động quay ngẫu nhiên 1 Trái Ác Quỷ (**70% Thường · 25% Hiếm · 5% Huyền Thoại**).
   - Bắt đầu ở Cấp Thông Thạo 0 và **mở khóa sẵn 2 Chiêu Cơ Bản (Chiêu 1 & Chiêu 2)** với thời gian hồi ngắn (2–5 giây); các chiêu chưa mở khóa được **ẩn hoàn toàn để trống ô đồ** và tự động xuất hiện khi đủ cấp.
2. **Giai đoạn 2 — Rèn luyện, Bảng Thuộc Tính (`/stats`) & Haki tự mở khóa:**
   - **Nhóm A — Thuộc Tính Thể Lực (Vĩnh viễn, giữ nguyên khi tẩy trái):** Giết quái/Boss để tăng **Cấp Nhân Vật** và nhận **Điểm Tiềm Năng** cộng vào **Thể Chất (Vitality)**, **Thể Lực (Stamina)**, **Cận Chiến (Melee)**.
   - **Haki tự thức tỉnh qua chiến đấu:** **Haki Vũ Trang** mở khi gây đủ sát thương cận chiến hoặc hạ đủ quái (đánh xuyên Logia, tăng công/thủ); **Haki Quan Sát** mở khi hứng chịu đủ sát thương (né đòn tự động + Radar khoảng cách trên ActionBar, không dùng `Glowing`).
   - **Nhóm B — Trái Ác Quỷ (Xóa sạch khi tẩy trái):** Chỉ tăng **Cấp Thông Thạo** khi kết liễu quái bằng chiêu Trái (giảm 90% điểm từ lồng Spawner chống máy farm AFK). Mở khóa sẵn **Chiêu 1 & Chiêu 2 (Lv.0 — Hồi nhanh)**, sau đó **cứ lên 1 cấp mở 1 chiêu đặc biệt mới**: **Chiêu 3 Đặc Biệt (Lv.1 — Kỹ năng nguyên tố/hệ)**, **Chiêu 4 Siêu Kỹ Năng (Lv.2 — Xuyên giáp & Hút sinh lực)**, **Chiêu 5 Tuyệt Kỹ Thức Tỉnh (Lv.3 — Chấn động diện rộng & Giáp Thức Tỉnh)**; mỗi cấp tăng **+8% sát thương** (tối đa +160%) và **giảm 5% hồi chiêu** (tối đa -50%).
3. **Giai đoạn 3 — Săn Trái Mới & Tẩy Trái Bằng Tinh Chất Đá Biển:**
   - **Nguồn Trái Ác Quỷ vật lý:** Rơi từ rương độ khó cao (**End City, Bastion, Ancient City, Trial Chambers** — không có ở rương làng), **Rương Sự Kiện (Supply Drop)** tự thả mỗi 2.5 giờ kèm thông báo tọa độ toàn server, và **Boss (Wither, Warden, Elder Guardian)**.
   - **An toàn cho PE:** Không thể ăn 2 trái cùng lúc (hệ thống hủy hành động và báo lỗi thay vì giết người chơi khi bấm nhầm).
   - **Tinh Chất Đá Biển:** Rơi từ Elder Guardian / Drowned hoặc mua tại `/shop`. Khi dùng sẽ mở **GUI xác nhận 2 bước** xóa sạch Trái + Thông Thạo nhưng **giữ nguyên toàn bộ Cấp Nhân Vật, Thể Chất/Thể Lực/Cận Chiến, Tiền Truy Nã và Haki**.
4. **Giai đoạn 4 — Endgame:**
   - **Haki Bá Vương:** Chỉ thức tỉnh được bằng **Cuộn Thức Tỉnh Haki Bá Vương** rơi từ Boss tối thượng hoặc Rương Sự Kiện.
   - **Hệ thống Tiền Truy Nã (`/bounty top`):** Tăng Berry khi hạ Boss hoặc chiến thắng PvP, xếp hạng Top 10 Hải Tặc toàn server.

---

## 3. Danh sách lệnh trong Plugin

### A. Lệnh dành cho Người chơi (Mem — quyền mặc định `onepiece.use`)

| Lệnh | Bí danh (Alias) | Chức năng |
| :--- | :--- | :--- |
| `/stats` | `/skill`, `/stat`, `/thuoctinh` | Mở Bảng Kỹ Năng & Thuộc Tính 27 ô (cộng điểm Thể Chất/Thể Lực/Cận Chiến, xem tiến độ Haki và Thông Thạo Trái). |
| `/myprofile` | `/profile`, `/opprofile`, `/hoso` | Xem hồ sơ chi tiết của bản thân (Cấp, Tiền Truy Nã, 3 chỉ số, Trái Ác Quỷ, Thông Thạo, Stamina, Haki). |
| `/skills` | `/chieu`, `/opskills` | Xem danh sách chiêu thức của trái hiện tại, trạng thái mở/khóa theo Thông Thạo, hồi chiêu thực tế và Stamina tiêu hao. |
| `/syncitems` | `/opitems`, `/getitems` | Đồng bộ và cấp lại toàn bộ Item Chiêu, Item Haki đã mở khóa và Sách Bách Khoa vào túi đồ (hồi lệnh 5 giây). |
| `/codex` | `/bachkhoa`, `/opbook` | Mở nhanh Sách Bách Khoa tra cứu 126 Trái Ác Quỷ theo hệ. |
| `/pack` | `/resourcepack`, `/oppack`, `/taigoi` | Kích hoạt tải lại gói tài nguyên 16×16 ngay trong game (PC) hoặc kiểm tra trạng thái tự nạp Geyser (PE). |
| `/board` | `/hud`, `/sidebar` | Bật/tắt bảng chỉ số & đếm ngược hồi chiêu chiêu thức ở cạnh phải màn hình (tối ưu cho PC & PE). |
| `/shop` | `/cuahang`, `/opshop` | Mở Cửa Hàng Sinh Tồn 27 ô đổi Kim Cương lấy **Tinh Chất Đá Biển**. |
| `/bounty [player]` | `/truyna`, `/topbounty` | Xem mức Tiền Truy Nã (Berry) của bản thân hoặc người chơi đang online. |
| `/bounty top` | `/truyna top`, `/topbounty top` | Xem Bảng Xếp Hạng **Top 10 Hải Tặc** có Tiền Truy Nã cao nhất server. |
| `/haki <armament\|observation\|conqueror>` | — | Bật/tắt nhanh Haki Vũ Trang, Haki Quan Sát hoặc bùng phát Haki Bá Vương (khi đã mở khóa). |
| `/fruit info` | — | Xem tóm tắt Trái Ác Quỷ hiện tại, nội tại, chiêu thức và cấp Haki. |
| `/fruit book` | — | Mở Sách Bách Khoa 126 Trái Ác Quỷ. |
| `/race [info\|quests\|evolve\|mode\|boss\|reroll]` | `/toc`, `/chungtoc` | Mở bảng chọn Chủng Tộc miễn phí 1 lần, quản lý tiến hóa 4 bậc, nhiệm vụ tộc, đổi chế độ và gọi Boss tộc. |
| `/fruit list` | — | Liệt kê danh sách 32 `fruit_id` đang kích hoạt trên server. |

> **Chế độ Sáng tạo (Creative):** Người chơi ở chế độ Creative (hoặc có quyền Admin) dùng được thêm `/fruit remover` (nhận Đá Hải Lâu Tẩy Trái Creative) và `/fruit clear` (tự xóa Trái Ác Quỷ của mình).

---

### B. Lệnh dành cho Admin (quyền `onepiece.admin`, mặc định OP)

#### 1. Hệ thống quản trị trung tâm `/opadmin` *(bí danh: `/opa`, `/onepieceadmin`)*

| Lệnh | Chức năng |
| :--- | :--- |
| `/opadmin help` | Hiển thị danh sách hướng dẫn lệnh quản trị. |
| `/opadmin inspect <player>` | Soi toàn bộ hồ sơ RPG (Cấp, Điểm dư, VIT/STA/MEL, Trái, Thông Thạo, Bounty, Stamina, Haki) của người chơi. |
| `/opadmin givefruit <player> <fruit_id>` | Gán trực tiếp Trái Ác Quỷ cho người chơi. |
| `/opadmin givefruititem <player> <fruit_id>` | Trao **Trái Ác Quỷ dạng vật phẩm** vào túi đồ (có thể cất rương, giao dịch, chuột phải để ăn). |
| `/opadmin randomfruit <player>` | Quay ngẫu nhiên lại Trái Ác Quỷ mới theo tỷ lệ Thường/Hiếm/Huyền Thoại cho người chơi. |
| `/opadmin clearfruit <player>` | Xóa Trái Ác Quỷ & Thông Thạo Trái của người chơi (giữ nguyên Cấp, Thể Lực, Bounty và Haki). |
| `/opadmin giveessence <player>` | Trao vật phẩm **Tinh Chất Đá Biển** (tẩy trái sinh tồn). |
| `/opadmin givescroll <player>` | Trao **Cuộn Thức Tỉnh Haki Bá Vương**. |
| `/opadmin giveremover <player>` | Cấp vật phẩm **Đá Hải Lâu Tẩy Trái (Creative)** vào túi đồ. |
| `/opadmin supplydrop` | Thả ngay **Rương Sự Kiện (Supply Drop)** tại thế giới hiện tại kèm thông báo tọa độ toàn server. |
| `/opadmin setmastery <player> <0-200>` | Đặt Cấp Thông Thạo Trái Ác Quỷ và tự mở khóa các chiêu tương ứng. |
| `/opadmin addpoints <player> <số_điểm>` | Cộng Điểm Tiềm Năng cho người chơi để tăng chỉ số trong `/stats`. |
| `/opadmin setbounty <player> <berry>` | Đặt mức Tiền Truy Nã (Berry) cho người chơi. |
| `/opadmin sethaki <player> <armament\|observation\|conqueror\|all> <1-10>` | Tự động mở khóa và đặt cấp Haki (từ 1 đến 10). |
| `/opadmin setstamina <player> <current> [max]` | Chỉnh Stamina hiện tại và Stamina tối đa (20–10000). |
| `/opadmin heal <player>` | Hồi đầy Stamina, hồi đầy lượt né Haki Quan Sát và xóa toàn bộ hồi chiêu. |
| `/opadmin resetcd <player>` | Xóa sạch thời gian hồi chiêu hiện tại của người chơi. |
| `/opadmin sync <player\|all>` | Đồng bộ lại vật phẩm plugin cho 1 người chơi hoặc toàn bộ người chơi đang online. |
| `/opadmin resetplayer <player>` | Reset toàn bộ hồ sơ RPG One Piece của người chơi về trạng thái ban đầu. |
| `/opadmin stats` | Xem thống kê server (tổng số trái kích hoạt, người chơi online phân bổ theo hệ Logia/Zoan/Paramecia). |
| `/opadmin structure <spawn <loại>\|list\|toggle>` | Triệu hồi ngay Nhà Cướp Biển, Làng Bỏ Hoang, Tháp Canh Hải Quân, Tàu Hải Tặc hoặc Chiến Hạm Hải Quân, xem thống kê hoặc bật/tắt tự sinh. |
| `/opadmin giveweapon <player> <dagger\|pistol\|musket\|bullet> [số_lượng]` | Trao Dao Hải Tặc, Súng Lục Hỏa Mai, Súng Trường Hải Quân hoặc Đạn Chì cho người chơi. |
| `/opadmin pack <status\|syncgeyser\|push <player\|all>>` | Xem trạng thái tự nạp Resource Pack PC/PE, ép đồng bộ gói PE sang Geyser hoặc gửi lại pack cho PC online. |
| `/opadmin race <set\|reset\|setevo\|setmastery\|giveticket\|givemat\|spawnboss>` | Quản trị toàn bộ Chủng Tộc: gán tộc, reset quyền chọn tộc, chỉnh bậc tiến hóa/Thông Thạo, cấp Vé Đổi Tộc, cấp nguyên liệu tộc & triệu hồi Boss tộc. |
| `/opadmin reload` | Tải lại `config.yml`, metadata Resource Pack và khởi động lại lịch thả Rương Sự Kiện. |

#### 2. Lệnh Admin mở rộng trên `/fruit` & `/myprofile`

| Lệnh | Quyền yêu cầu | Chức năng |
| :--- | :--- | :--- |
| `/fruit give <player> <fruit_id>` | `onepiece.admin` | Gán trực tiếp Trái Ác Quỷ cho người chơi. |
| `/fruit random <player>` | `onepiece.admin` | Quay ngẫu nhiên lại Trái Ác Quỷ cho người chơi. |
| `/fruit clear <player>` | `onepiece.admin` | Xóa Trái Ác Quỷ của người chơi khác. |
| `/fruit reload` | `onepiece.admin` | Tải lại file cấu hình `config.yml`. |
| `/myprofile <player>` | `onepiece.profile.others` hoặc `onepiece.admin` | Xem hồ sơ chi tiết của người chơi khác. |

---

## 4. Phân quyền (Permissions)

- `onepiece.use` *(mặc định: tất cả người chơi)*: Sử dụng toàn bộ nhóm lệnh Mem (`/stats`, `/bounty`, `/shop`, `/pack`, `/myprofile`, `/skills`, `/syncitems`, `/codex`, `/fruit`, `/haki`).
- `onepiece.profile.others` *(mặc định: OP)*: Cho phép xem hồ sơ của người chơi khác bằng `/myprofile <player>`.
- `onepiece.admin` *(mặc định: OP)*: Toàn quyền quản trị hệ thống `/opadmin` và các lệnh Admin mở rộng.

---

## 5. Cài đặt siêu gọn (Tự động nạp Resource Pack cho PC & PE)

Người chơi **PC và PE KHÔNG cần tải hay cài thủ công bất kỳ gói tài nguyên nào** — chỉ cần vào server là tự động nạp đủ 162 hình ảnh 16×16:

1. Tải duy nhất file **Plugin JAR (`*-build-*.jar`)** từ mục **GitHub Releases** và thả vào thư mục `plugins/` của máy chủ **PaperMC 26.3 (Java 25)**.
2. **Với PC (Java Edition):** Plugin đã nhúng sẵn đường dẫn cố định và mã `SHA-1` từ bản phát hành mới nhất, tự động gửi gói tài nguyên chồng lên (không ghi đè pack cũ của server) khi người chơi vào game.
3. **Với PE (Bedrock / Geyser):** Khi server khởi động, plugin tự động giải nén sẵn `onepiece-pe-bedrock-pack.mcpack` vào `plugins/Geyser-Spigot/packs/` và `onepiece_mappings.json` vào `plugins/Geyser-Spigot/custom_mappings/`. Chỉ cần bật `enable-custom-content: true` trong `plugins/Geyser-Spigot/config.yml` và khởi động lại 1 lần là Geyser tự đẩy pack xuống điện thoại mỗi khi người chơi PE vào server.
