import { useMemo, useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { CATEGORY_META, PLAYABLE_FRUITS } from '../data/pdfFruitsCatalog';
import { PluginConfig } from '../data/pluginConfig';

interface DeployGuideViewProps {
  config: PluginConfig;
  onNotify: (msg: string) => void;
}

interface HotbarSlotInfo {
  slot: number;
  title: string;
  role: 'SKILL' | 'HAKI' | 'BOOK' | 'EMPTY';
  material: string;
  pdcSummary: string;
  cmd: number;
  controlHint: string;
  detail: string;
}

const COMMAND_LIST = [
  { cmd: '/fruit info', role: 'Người chơi', desc: 'Xem Trái Ác Quỷ hiện tại, nội tại, danh sách chiêu & cấp Haki/Stamina.' },
  { cmd: '/fruit book', role: 'Người chơi', desc: 'Mở Sách Bách Khoa 126 Trái Ác Quỷ (GUI 54 ô thân thiện cảm ứng PE).' },
  { cmd: '/fruit list', role: 'Người chơi', desc: 'Liệt kê toàn bộ 32 mã fruit_id đang kích hoạt trên máy chủ.' },
  { cmd: '/fruit give <player> <fruit_id>', role: 'Admin (OP)', desc: 'Cấp hoặc đổi ngay Trái Ác Quỷ + đồng bộ Item Chiêu cho người chơi.' },
  { cmd: '/fruit random <player>', role: 'Admin (OP)', desc: 'Random lại một Trái Ác Quỷ mới trong danh sách 32 trái.' },
  { cmd: '/fruit reload', role: 'Admin (OP)', desc: 'Nạp lại file config.yml mà không cần khởi động lại server.' },
  { cmd: '/haki <armament|observation|conqueror>', role: 'Người chơi', desc: 'Bật/tắt Haki Vũ Trang, Quan Sát hoặc bùng phát Haki Bá Vương.' },
];

export function DeployGuideView({ config, onNotify }: DeployGuideViewProps) {
  const [selectedFruitId, setSelectedFruitId] = useState<string>('mera_mera');
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number>(0);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const selectedFruit = useMemo(
    () => PLAYABLE_FRUITS.find((f) => f.playable?.fruitId === selectedFruitId) ?? PLAYABLE_FRUITS[0],
    [selectedFruitId]
  );

  const hotbarSlots = useMemo<HotbarSlotInfo[]>(() => {
    const spec = selectedFruit.playable!;
    const slots: HotbarSlotInfo[] = [];

    spec.skills.forEach((sk, idx) => {
      slots.push({
        slot: idx + 1,
        title: sk.name,
        role: 'SKILL',
        material: sk.material,
        pdcSummary: `item_role="SKILL" · fruit_id="${spec.fruitId}" · skill_id="${sk.id}"`,
        cmd: config.skillCmds[sk.id] ?? sk.defaultCmd,
        controlHint: 'PC: Chuột phải · PE: Chạm giữ màn hình',
        detail: `${sk.description} (DMG ${sk.damage > 0 ? sk.damage : 'Buff'}, CD ${sk.cooldownSec}s, ST ${sk.staminaCost})`,
      });
    });

    if (config.giveHakiToggleItemsOnJoin) {
      slots.push(
        {
          slot: slots.length + 1,
          title: 'Haki Vũ Trang',
          role: 'HAKI',
          material: 'NETHERITE_INGOT',
          pdcSummary: 'item_role="HAKI" · haki_type="armament"',
          cmd: config.hakiCmds.armament,
          controlHint: 'PC: Chuột phải · PE: Chạm giữ để bật/tắt',
          detail: `Trừ ${config.armamentDrainPerSec} ST/s, đánh xuyên toàn bộ hệ Logia, x${config.armamentDamageMultiplier} sát thương & giảm ${Math.round(config.armamentDamageReduction * 100)}% sát thương nhận vào.`,
        },
        {
          slot: slots.length + 1,
          title: 'Haki Quan Sát',
          role: 'HAKI',
          material: 'ENDER_EYE',
          pdcSummary: 'item_role="HAKI" · haki_type="observation"',
          cmd: config.hakiCmds.observation,
          controlHint: 'PC: Chuột phải · PE: Chạm giữ để bật/tắt',
          detail: `Tối đa ${config.observationMaxDodges} lượt né tự động (dịch chuyển ngang + âm thanh) và radar ActionBar đo khoảng cách kẻ địch trong ${config.observationRadarRange}m (không dùng Glowing).`,
        },
        {
          slot: slots.length + 1,
          title: 'Haki Bá Vương',
          role: 'HAKI',
          material: 'NETHER_STAR',
          pdcSummary: 'item_role="HAKI" · haki_type="conqueror"',
          cmd: config.hakiCmds.conqueror,
          controlHint: 'PC: Chuột phải · PE: Chạm giữ để kích hoạt',
          detail: `Gây choáng, chậm, suy yếu và đẩy lùi toàn bộ mục tiêu trong ${config.conquerorRadius} block (CD ${config.conquerorCooldownSec}s, ST ${config.conquerorStaminaCost}).`,
        }
      );
    }

    if (config.giveEncyclopediaBookOnJoin) {
      slots.push({
        slot: slots.length + 1,
        title: 'Sách Bách Khoa',
        role: 'BOOK',
        material: 'BOOK',
        pdcSummary: 'item_role="BOOK"',
        cmd: config.hakiCmds.book,
        controlHint: 'PC: Chuột phải · PE: Chạm giữ để mở GUI',
        detail: 'Mở kho tra cứu 126 Trái Ác Quỷ theo 6 nhóm từ tài liệu PDF kèm bản Written Book chi tiết.',
      });
    }

    while (slots.length < 9) {
      slots.push({
        slot: slots.length + 1,
        title: 'Ô trống',
        role: 'EMPTY',
        material: 'AIR',
        pdcSummary: 'Không có thẻ PDC — người chơi tự do đặt vũ khí, thức ăn hoặc block.',
        cmd: 0,
        controlHint: 'Ô túi đồ tự do',
        detail: 'Các ô còn lại trên thanh Hotbar dành cho vật phẩm sinh tồn thông thường.',
      });
    }

    return slots.slice(0, 9);
  }, [selectedFruit, config]);

  const activeSlot = hotbarSlots[selectedSlotIdx] ?? hotbarSlots[0];

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(text);
      onNotify(`Đã sao chép: ${text}`);
      window.setTimeout(() => setCopiedCmd(null), 1600);
    } catch {
      onNotify('Không thể truy cập clipboard.');
    }
  };

  const gitSteps = `git init
git add .
git commit -m "Deploy ${config.pluginName} PaperMC 26.3 (32 Devil Fruits)"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main`;

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-6 space-y-6">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          Cơ chế Cross-Play PC/PE &amp; Hướng dẫn Triển khai GitHub
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Kiểm tra trực quan bố cục thanh Hotbar tách riêng từng Item Chiêu, thanh Stamina BossBar/ActionBar thân thiện Bedrock và quy trình build tự động ra file .jar.
        </p>
      </div>

      {/* Interactive Hotbar & HUD Simulator */}
      <section className="rounded-lg border border-slate-800 bg-[#111827] p-5 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Mô phỏng Thanh Hotbar tách Item Chiêu &amp; HUD Stamina (PC + Geyser PE)
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Chọn 1 trong 32 Trái Ác Quỷ và bấm từng ô Hotbar để kiểm tra thẻ PDC và mã CustomModelData.
            </p>
          </div>
          <select
            value={selectedFruitId}
            onChange={(e) => {
              setSelectedFruitId(e.target.value);
              setSelectedSlotIdx(0);
            }}
            aria-label="Chọn Trái Ác Quỷ để mô phỏng Hotbar"
            className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs font-medium text-slate-100 focus:border-amber-500 focus:outline-none"
          >
            {PLAYABLE_FRUITS.map((f) => (
              <option key={f.playable!.fruitId} value={f.playable!.fruitId}>
                {f.japaneseName} ({f.vietnameseName}) — {CATEGORY_META[f.category].shortLabel}
              </option>
            ))}
          </select>
        </div>

        {/* Simulated BossBar + ActionBar (Plain text, zero custom fonts for PE safety) */}
        <div className="rounded-md border border-slate-800 bg-[#0B1120] p-4 space-y-3">
          <div className="mx-auto max-w-xl space-y-1.5 text-center">
            <div className="font-mono text-xs text-amber-200 tabular-nums">
              Stamina: {config.maxStamina}/{config.maxStamina} | [Vu Trang] | [Quan Sat: {config.observationMaxDodges}]
            </div>
            <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-800">
              <div className="h-full w-4/5 bg-amber-500" />
            </div>
            <div className="pt-1 font-mono text-[11px] text-sky-300 tabular-nums">
              ActionBar: Quan Sat Radar | Gan nhat: PirateKing (11.4m) | Ne don: {config.observationMaxDodges}
            </div>
          </div>

          {/* 9-Slot Minecraft Hotbar */}
          <div className="mx-auto grid max-w-4xl grid-cols-3 gap-2 pt-2 sm:grid-cols-9">
            {hotbarSlots.map((slot, idx) => {
              const isSelected = idx === selectedSlotIdx;
              const roleTone =
                slot.role === 'SKILL'
                  ? 'text-amber-300'
                  : slot.role === 'HAKI'
                    ? 'text-sky-300'
                    : slot.role === 'BOOK'
                      ? 'text-emerald-300'
                      : 'text-slate-600';
              return (
                <button
                  key={slot.slot}
                  type="button"
                  onClick={() => setSelectedSlotIdx(idx)}
                  className={`flex cursor-pointer flex-col items-start justify-between rounded border p-2 text-left transition-colors min-h-[76px] ${
                    isSelected
                      ? 'border-amber-400 bg-slate-800'
                      : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                  }`}
                >
                  <div className="flex w-full items-center justify-between font-mono text-[10px] text-slate-500 tabular-nums">
                    <span>#{slot.slot}</span>
                    {slot.cmd > 0 && <span>{slot.cmd}</span>}
                  </div>
                  <div className={`mt-1.5 text-[11px] font-medium leading-tight line-clamp-2 ${roleTone}`}>
                    {slot.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Slot PDC Inspector */}
          <div className="mx-auto max-w-4xl border-t border-slate-800 pt-3 text-xs space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-100">
                Ô #{activeSlot.slot}: {activeSlot.title}
              </span>
              <span className="font-mono text-slate-400">
                Material: {activeSlot.material} {activeSlot.cmd > 0 ? `· CMD ${activeSlot.cmd}` : ''}
              </span>
            </div>
            <div className="font-mono text-[11px] text-amber-300">{activeSlot.pdcSummary}</div>
            <p className="text-slate-300">{activeSlot.detail}</p>
            <div className="text-[11px] text-slate-500">{activeSlot.controlHint}</div>
          </div>
        </div>
      </section>

      {/* Two-Column Technical Reference: Commands + GitHub/Geyser Steps */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
        {/* Left: Commands & Core Rules */}
        <div className="space-y-6">
          <section className="rounded-lg border border-slate-800 bg-[#111827] overflow-hidden">
            <div className="border-b border-slate-800 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-slate-100">Danh sách Lệnh Người chơi &amp; Admin</h2>
            </div>
            <div className="divide-y divide-slate-800/70">
              {COMMAND_LIST.map((item) => (
                <div key={item.cmd} className="flex items-start justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="text-xs font-medium text-amber-300">{item.cmd}</code>
                      <span className="text-[11px] text-slate-500">· {item.role}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(item.cmd)}
                    aria-label={`Sao chép lệnh ${item.cmd}`}
                    className="shrink-0 cursor-pointer rounded border border-slate-700 bg-slate-800/70 p-1.5 text-slate-300 hover:text-amber-300"
                  >
                    {copiedCmd === item.cmd ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-800 bg-[#111827] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-100">Cơ chế An toàn &amp; Chống Dupe đã tích hợp</h2>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
              <li>
                <strong className="text-slate-100">1. Định danh PDC tuyệt đối:</strong> Chỉ nhận diện bằng <code className="text-sky-300">PersistentDataContainer</code> (<code className="text-sky-300">fruit_id</code>, <code className="text-sky-300">skill_id</code>, <code className="text-sky-300">haki_type</code>, <code className="text-sky-300">item_role</code>), không bao giờ kiểm tra qua DisplayName.
              </li>
              <li>
                <strong className="text-slate-100">2. Bảo vệ 6 lớp chống mất/dupe:</strong> Chặn vứt (<code className="text-slate-200">PlayerDropItemEvent</code>), chặn cất vào rương/hopper/chế tạo (<code className="text-slate-200">InventoryClickEvent</code>, <code className="text-slate-200">InventoryDragEvent</code>), chặn gắn ItemFrame/ArmorStand (<code className="text-slate-200">PlayerInteractEntityEvent</code>), chặn đổi tay phụ (<code className="text-slate-200">PlayerSwapHandItemsEvent</code>).
              </li>
              <li>
                <strong className="text-slate-100">3. Không kích hoạt nhầm trên PC &amp; PE:</strong> Chỉ bắt <code className="text-slate-200">EquipmentSlot.HAND</code> và tự động bỏ qua khi bấm vào block có chức năng (<code className="text-slate-200">isInteractable()</code> như cửa, rương, nút bấm).
              </li>
              <li>
                <strong className="text-slate-100">4. Không mất đồ khi chết:</strong> Lọc sạch toàn bộ Item Chiêu khỏi <code className="text-slate-200">PlayerDeathEvent#getDrops()</code> và cấp lại đầy đủ khi <code className="text-slate-200">PlayerRespawnEvent</code>, giữ nguyên Trái Ác Quỷ &amp; Haki trong SQLite.
              </li>
            </ul>
          </section>
        </div>

        {/* Right: GitHub Actions & Geyser Deployment Guide */}
        <div className="space-y-6">
          <section className="rounded-lg border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                Quy trình Đẩy GitHub &amp; Tự động Build .jar
              </h2>
              <button
                type="button"
                onClick={() => copyText(gitSteps)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:text-amber-300"
              >
                <Terminal className="h-3 w-3" aria-hidden="true" />
                Chép lệnh Git
              </button>
            </div>

            <ol className="space-y-2.5 text-xs text-slate-300 leading-relaxed list-decimal pl-4">
              <li>
                Nhấn <strong className="text-amber-400">Tải ZIP GitHub</strong> ở góc trên bên phải và giải nén thư mục <code className="text-slate-200">{config.pluginName}/</code>.
              </li>
              <li>
                Mở terminal tại thư mục vừa giải nén và đẩy code lên nhánh <code className="text-slate-200">main</code>:
                <pre className="mt-2 overflow-x-auto rounded-md border border-slate-800 bg-[#0B1120] p-3 font-mono text-[11px] text-sky-200">
                  {gitSteps}
                </pre>
              </li>
              <li>
                Vào tab <strong className="text-slate-100">Actions</strong> trên GitHub — workflow <code className="text-slate-200">.github/workflows/build.yml</code> sẽ tự cài <strong>JDK 25</strong>, tự dò Paper 26.3 mới nhất, biên dịch Maven, lưu artifact <code className="text-slate-200">paper-plugin-jar</code> và <strong>tự động tạo bản phát hành trên mục Releases</strong>.
              </li>
              <li>
                Vào thẳng mục <strong className="text-emerald-300">Releases</strong> bên phải trang repo để tải trực tiếp file <code className="text-emerald-300">&lt;repo&gt;-build-&lt;số&gt;.jar</code> (không cần giải nén ZIP) và thả vào thư mục <code className="text-slate-200">plugins/</code> của server PaperMC 26.3.
              </li>
            </ol>

            <div className="border-t border-slate-800 pt-3.5 text-xs space-y-1.5 text-slate-400">
              <div className="font-semibold text-amber-300">Nếu vào tab Actions không thấy tự chạy:</div>
              <p>
                1. Kiểm tra file <code className="text-slate-200">.github/workflows/build.yml</code> và <code className="text-slate-200">pom.xml</code> phải nằm ở <strong>thư mục gốc</strong> của repo (không nằm lồng trong thư mục con).
              </p>
              <p>
                2. Nếu bạn tải lên bằng trình duyệt (Upload files), Windows/macOS thường ẩn thư mục <code className="text-slate-200">.github</code>. Hãy bấm <strong>Add file → Create new file</strong> trên GitHub, nhập đường dẫn <code className="text-slate-200">.github/workflows/build.yml</code> rồi dán nội dung file đó từ tab <strong>Mã nguồn</strong> và bấm Commit.
              </p>
              <p>
                3. Sau khi Commit, vào tab <strong>Actions</strong> chọn workflow và bấm <strong>Run workflow</strong> (hoặc đẩy code lên nhánh <code className="text-slate-200">main</code> / <code className="text-slate-200">master</code>).
              </p>
            </div>
          </section>

          <section className="rounded-lg border border-slate-800 bg-[#111827] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Hướng dẫn Ghép Resource Pack Java (.zip) &amp; Geyser Bedrock (.mcpack)
            </h2>
            <div className="space-y-2.5 text-xs leading-relaxed text-slate-300">
              <p>
                <strong className="text-slate-100">Java Edition 26.3:</strong> Thêm ảnh PNG vào <code className="text-slate-200">resourcepack/java/assets/onepiece/textures/item/</code>, nén thư mục <code className="text-slate-200">resourcepack/java/</code> thành file <code className="text-slate-200">.zip</code> và khai báo link vào <code className="text-slate-200">server.properties</code>.
              </p>
              <p>
                <strong className="text-slate-100">Bedrock Edition (GeyserMC):</strong>
              </p>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-400">
                <li>
                  Mở <code className="text-slate-200">plugins/Geyser-Spigot/config.yml</code> và đặt <code className="text-emerald-300">enable-custom-content: true</code>.
                </li>
                <li>
                  Sao chép <code className="text-slate-200">resourcepack/geyser/custom_mappings/onepiece_mappings.json</code> vào <code className="text-slate-200">plugins/Geyser-Spigot/custom_mappings/</code>.
                </li>
                <li>
                  Thêm ảnh PNG cùng tên vào <code className="text-slate-200">resourcepack/bedrock/textures/items/</code>, nén thành <code className="text-slate-200">OnePiecePack.mcpack</code> và thả vào <code className="text-slate-200">plugins/Geyser-Spigot/packs/</code>.
                </li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
