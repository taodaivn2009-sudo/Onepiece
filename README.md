# OnePieceFruits — PaperMC 26.3 One Piece RPG Plugin (Cross-Play PC & PE)

Plugin Minecraft **PaperMC 26.3 (Java 25)** hỗ trợ đa nền tảng **Java + Bedrock (Geyser/Floodgate)** với **32 Trái Ác Quỷ (123 Chiêu thức VFX 3D)**, **Bách Khoa 126 Trái**, **Lối chơi 4 giai đoạn RPG**, **Bảng Thuộc Tính 27 ô**, **Haki tự mở khóa**, **Rương Sự Kiện (Supply Drop)**, **Tinh Chất Đá Biển** và **Bảng Truy Nã (Bounty)**.

## 1. Lối chơi 4 Giai Đoạn
1. **Khởi đầu:** Vào server lần đầu nhận ngẫu nhiên 1 Trái Ác Quỷ (**70% Thường · 25% Hiếm · 5% Huyền Thoại**) ở Cấp Thông Thạo 0 (mở sẵn Chiêu 1).
2. **Rèn luyện & Thuộc tính (`/stats` hoặc `/skill`):**
   - **Nhóm Thể Lực (Vĩnh viễn — giữ nguyên khi tẩy trái):** Lên cấp nhận Điểm Tiềm Năng cộng vào **Thể Chất (Máu/Hồi máu)**, **Thể Lực (Stamina/Hồi Stamina)**, **Cận Chiến (Sát thương tay/vũ khí & Haki Vũ Trang)**. Tự mở khóa **Haki Vũ Trang** (gây sát thương cận chiến / hạ quái) và **Haki Quan Sát** (hứng chịu sát thương).
   - **Nhóm Trái Ác Quỷ (Xóa khi tẩy trái):** Kết liễu quái bằng chiêu Trái để tăng **Cấp Thông Thạo** (giảm 90% từ lồng Spawner chống farm AFK). Mở khóa **Chiêu 1 (Lv.0)**, **Chiêu 2 (Lv.25)**, **Chiêu 3 (Lv.60)**, Chiêu 4 (Lv.85), Chiêu 5 (Lv.110).
3. **Săn Trái Mới & Tẩy Trái:**
   - Săn Trái Ác Quỷ vật lý từ **End City / Bastion / Ancient City / Trial Chambers**, **Rương Sự Kiện (Supply Drop)** mỗi 2.5 giờ và **Boss (Wither, Warden, Elder Guardian)**.
   - Không thể ăn 2 trái cùng lúc (chặn an toàn, không giết người chơi PE khi bấm nhầm).
   - Dùng **Tinh Chất Đá Biển** (rơi từ Elder Guardian / Drowned hoặc mua tại `/shop`) mở **GUI xác nhận 2 bước** để xóa sạch Trái + Thông Thạo mà giữ nguyên Cấp, Thể Lực, Tiền Truy Nã & Haki.
4. **Endgame:**
   - **Haki Bá Vương:** Chỉ thức tỉnh bằng **Cuộn Haki Bá Vương** rơi từ Boss hoặc Rương Sự Kiện.
   - **Tiền Truy Nã (`/bounty top`):** Tăng khi hạ Boss hoặc thắng PvP, lưu bảng xếp hạng SQLite.

## 2. Lệnh trong game
### Lệnh Người chơi (`onepiece.use`)
- `/stats` (bí danh: `/skill`, `/thuoctinh`) — Mở Bảng Kỹ Năng & Thuộc Tính 27 ô (PC & PE).
- `/bounty [top|player]` — Xem Tiền Truy Nã & Top 10 Hải Tặc toàn server.
- `/shop` — Mở Cửa Hàng Sinh Tồn mua Tinh Chất Đá Biển.
- `/myprofile [player]` — Xem hồ sơ chi tiết (Cấp, Chỉ số, Trái, Thông Thạo, Bounty, Haki).
- `/skills` · `/syncitems` · `/codex` · `/fruit` · `/haki`.

### Lệnh Quản trị viên (`onepiece.admin`)
- `/opadmin help` — Toàn bộ lệnh quản trị: `inspect`, `givefruit`, `randomfruit`, `clearfruit`, `givefruititem`, `giveessence`, `givescroll`, `supplydrop`, `setmastery`, `addpoints`, `setbounty`, `sethaki`, `setstamina`, `heal`, `resetcd`, `sync`, `giveremover`, `resetplayer`, `stats`, `reload`.

## 3. Resource Pack Java (26.3) & Bedrock PE (Geyser)
- **Java Edition (26.3):** Tải file `*-java-26.3-pack-*.zip` từ **Releases** -> `resourcepacks/`.
- **Bedrock / PE (Geyser):** Bật `enable-custom-content: true`, chép `onepiece_mappings.json` vào `plugins/Geyser-Spigot/custom_mappings/` và file `.mcpack` vào `plugins/Geyser-Spigot/packs/`.
