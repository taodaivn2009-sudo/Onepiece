# OnePieceFruits — PaperMC 26.3 One Piece Plugin

Plugin Minecraft **PaperMC 26.3 (Java 25)** hỗ trợ đa nền tảng **Java + Bedrock (Geyser/Floodgate)** với **32 Trái Ác Quỷ chơi được trực tiếp**, **Sách Tra Cứu Bách Khoa 126 trái**, **Haki 3 loại** và **SQLite bất đồng bộ**.

## 1. Tự động biên dịch file .jar bằng GitHub Actions
1. Tạo repository mới trên GitHub và đẩy toàn bộ thư mục này lên nhánh `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial OnePieceFruits Paper 26.3 plugin"
   git branch -M main
   git remote add origin <URL_REPO_CUA_BAN>
   git push -u origin main
   ```
2. Vào tab **Actions** trên GitHub -> chọn workflow **Build OnePieceFruits (PaperMC 26.3)**.
3. Khi build xong, tải file `.jar` ở mục **Artifacts** và thả vào thư mục `plugins/` của server Paper 26.3.

## 2. Lệnh trong game
- `/fruit info` — Xem Trái Ác Quỷ hiện tại, nội tại và chỉ số Haki/Stamina.
- `/fruit book` — Mở Sách Tra Cứu Bách Khoa 126 Trái Ác Quỷ (tương thích cảm ứng PE).
- `/fruit list` — Xem danh sách 32 `fruit_id` đang kích hoạt trên máy chủ.
- `/fruit give <player> <fruit_id>` — (Admin) Cấp hoặc đổi Trái Ác Quỷ cho người chơi.
- `/fruit random <player>` — (Admin) Random lại một Trái Ác Quỷ ngẫu nhiên.
- `/fruit clear [player]` — (Creative / Admin) Xóa Trái Ác Quỷ hiện tại (không bị phạt nước sâu).
- `/fruit remover` — (Creative / Admin) Nhận nhanh vật phẩm **Đá Hải Lâu Tẩy Trái** để xóa trái bằng 1 chạm.
- `/fruit reload` — (Admin) Nạp lại cấu hình `config.yml`.
- `/haki <armament|observation|conqueror>` — Bật/tắt hoặc kích hoạt nhanh Haki.

## 3. Ghép Resource Pack Java (26.3) & Bedrock PE (Geyser)
- **Java Edition (26.3):** Tải trực tiếp file `*-java-26.3-pack-*.zip` từ mục **Releases** (hoặc nén thư mục `resourcepack/java/`) và đưa vào `resourcepacks/` hoặc `server.properties`.
- **Bedrock / PE (Geyser):**
  1. Bật `enable-custom-content: true` trong `plugins/Geyser-Spigot/config.yml`.
  2. Chép `onepiece_mappings.json` (từ **Releases** hoặc `resourcepack/geyser/custom_mappings/`) vào `plugins/Geyser-Spigot/custom_mappings/`.
  3. Chép file `*-pe-bedrock-pack-*.mcpack` (từ **Releases**) vào `plugins/Geyser-Spigot/packs/`.
