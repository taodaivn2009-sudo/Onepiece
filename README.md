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
### Lệnh Người chơi (`onepiece.use`)
- `/myprofile [player]` (bí danh: `/profile`, `/hoso`) — Xem hồ sơ hải tặc chi tiết (Trái Ác Quỷ, Nội tại, Stamina, 3 cấp Haki & trạng thái hồi chiêu).
- `/skills` (bí danh: `/chieu`) — Xem danh sách chiêu thức, sát thương, Stamina và hồi chiêu của trái hiện tại.
- `/syncitems` (bí danh: `/getitems`) — Cấp lại toàn bộ Item Chiêu, 3 Haki & Sách Bách Khoa lên Hotbar.
- `/codex` (bí danh: `/bachkhoa`) — Mở nhanh Sách Bách Khoa 126 Trái Ác Quỷ.
- `/fruit info | book | list | remover | clear` — Tra cứu trái, mở sách hoặc xóa trái trong chế độ Sáng tạo.
- `/haki <armament|observation|conqueror>` — Bật/tắt hoặc kích hoạt nhanh 3 loại Haki.

### Lệnh Quản trị viên (`onepiece.admin`)
- `/opadmin help` (bí danh: `/opa`) — Xem toàn bộ hướng dẫn lệnh Admin.
- `/opadmin inspect <player>` — Soi hồ sơ chi tiết, UUID, Stamina, cấp Haki và trạng thái chiến đấu.
- `/opadmin givefruit <player> <fruit_id>` / `randomfruit <player>` / `clearfruit <player>` — Cấp, random hoặc xóa Trái Ác Quỷ.
- `/opadmin sethaki <player> <armament|observation|conqueror|all> <1-10>` — Chỉnh cấp độ Haki.
- `/opadmin setstamina <player> <current> [max]` / `heal <player>` / `resetcd <player>` — Chỉnh Stamina, hồi đầy chỉ số và xóa hồi chiêu.
- `/opadmin sync <player|all>` / `giveremover <player>` / `resetplayer <player>` — Đồng bộ vật phẩm, cấp Đá Hải Lâu hoặc reset hồ sơ.
- `/opadmin stats` / `reload` — Xem thống kê phân bổ Trái Ác Quỷ toàn server và tải lại `config.yml`.

## 3. Ghép Resource Pack Java (26.3) & Bedrock PE (Geyser)
- **Java Edition (26.3):** Tải trực tiếp file `*-java-26.3-pack-*.zip` từ mục **Releases** (hoặc nén thư mục `resourcepack/java/`) và đưa vào `resourcepacks/` hoặc `server.properties`.
- **Bedrock / PE (Geyser):**
  1. Bật `enable-custom-content: true` trong `plugins/Geyser-Spigot/config.yml`.
  2. Chép `onepiece_mappings.json` (từ **Releases** hoặc `resourcepack/geyser/custom_mappings/`) vào `plugins/Geyser-Spigot/custom_mappings/`.
  3. Chép file `*-pe-bedrock-pack-*.mcpack` (từ **Releases**) vào `plugins/Geyser-Spigot/packs/`.
