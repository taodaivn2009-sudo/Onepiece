import { useMemo, useState } from 'react';
import { BookOpen, Code2, Grid3x3, Search, Table2 } from 'lucide-react';
import {
  CATEGORY_META,
  ENCYCLOPEDIA_FRUITS,
  EncyclopediaFruit,
  FruitCategory,
  PLAYABLE_FRUITS,
} from '../data/pdfFruitsCatalog';
import { PluginConfig } from '../data/pluginConfig';

interface EncyclopediaViewProps {
  config: PluginConfig;
  onJumpToCode: (filePath: string) => void;
}

type CodexFilter = 'ALL' | 'PLAYABLE' | FruitCategory;

const FILTER_OPTIONS: Array<{ id: CodexFilter; label: string }> = [
  { id: 'PLAYABLE', label: '32 Trái Chơi Được' },
  { id: 'ALL', label: 'Tất cả (126)' },
  { id: 'LOGIA', label: 'Logia (13)' },
  { id: 'ZOAN_NORMAL', label: 'Zoan Thường (19)' },
  { id: 'ZOAN_ANCIENT', label: 'Zoan Cổ Đại (9)' },
  { id: 'ZOAN_MYTHICAL', label: 'Zoan Thần Thoại (9)' },
  { id: 'PARAMECIA', label: 'Paramecia (70)' },
  { id: 'ARTIFICIAL', label: 'Nhân Tạo (2)' },
  { id: 'MOVIE', label: 'Movie (4)' },
];

export function EncyclopediaView({ config, onJumpToCode }: EncyclopediaViewProps) {
  const [filter, setFilter] = useState<CodexFilter>('PLAYABLE');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'ingame_gui'>('table');
  const [guiPage, setGuiPage] = useState(0);
  const [selectedFruit, setSelectedFruit] = useState<EncyclopediaFruit>(PLAYABLE_FRUITS[0]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ENCYCLOPEDIA_FRUITS.filter((item) => {
      if (filter === 'PLAYABLE' && !item.playable) return false;
      if (filter !== 'ALL' && filter !== 'PLAYABLE' && item.category !== filter) return false;
      if (!q) return true;
      return (
        item.japaneseName.toLowerCase().includes(q) ||
        item.vietnameseName.toLowerCase().includes(q) ||
        item.owner.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.playable?.fruitId.toLowerCase().includes(q) ?? false)
      );
    });
  }, [filter, search]);

  const guiPageSize = 36;
  const totalGuiPages = Math.max(1, Math.ceil(filtered.length / guiPageSize));
  const safeGuiPage = Math.min(guiPage, totalGuiPages - 1);
  const guiItems = filtered.slice(safeGuiPage * guiPageSize, (safeGuiPage + 1) * guiPageSize);

  const handleFilterChange = (next: CodexFilter) => {
    setFilter(next);
    setGuiPage(0);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-6">
      {/* Header & Summary Counts */}
      <div className="mb-6 flex flex-col gap-4 border-b border-slate-800 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Bách Khoa Trái Ác Quỷ One Piece
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Toàn bộ 126 Trái Ác Quỷ trích xuất từ tài liệu PDF đính kèm — tích hợp sẵn trong lệnh <code className="text-amber-300">/fruit book</code> và Item Sách Tra Cứu trên cả PC &amp; PE.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 tabular-nums">
          <span>
            <strong className="font-semibold text-amber-400">{PLAYABLE_FRUITS.length}</strong> trái chơi được
          </span>
          <span aria-hidden="true" className="text-slate-700">·</span>
          <span>
            <strong className="font-semibold text-slate-100">{ENCYCLOPEDIA_FRUITS.length}</strong> mục Bách Khoa
          </span>
          <span aria-hidden="true" className="text-slate-700">·</span>
          <span>10 Logia / 10 Zoan / 12 Paramecia</span>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#111827] p-1 border border-slate-800">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleFilterChange(opt.id)}
              className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === opt.id
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setGuiPage(0);
              }}
              placeholder="Tìm tên Nhật, Việt, chủ nhân..."
              aria-label="Tìm kiếm Trái Ác Quỷ"
              className="w-full rounded-lg border border-slate-800 bg-[#111827] py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center rounded-lg border border-slate-800 bg-[#111827] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'table' ? 'bg-slate-800 text-amber-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              Bảng
            </button>
            <button
              type="button"
              onClick={() => setViewMode('ingame_gui')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'ingame_gui' ? 'bg-slate-800 text-amber-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Grid3x3 className="h-3.5 w-3.5" aria-hidden="true" />
              Sách GUI
            </button>
          </div>
        </div>
      </div>

      {/* Main Content + Detail Drawer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px] items-start">
        {viewMode === 'table' ? (
          <div className="rounded-lg border border-slate-800 bg-[#111827] overflow-hidden">
            <div className="max-h-[680px] overflow-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 border-b border-slate-800 bg-[#0F172A] text-slate-400">
                  <tr>
                    <th className="w-12 px-4 py-3 font-medium text-right tabular-nums">#</th>
                    <th className="px-4 py-3 font-medium">Trái Ác Quỷ</th>
                    <th className="px-4 py-3 font-medium">Phân hệ</th>
                    <th className="px-4 py-3 font-medium">Chủ sở hữu</th>
                    <th className="px-4 py-3 font-medium text-right">Trạng thái Plugin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                        Không tìm thấy Trái Ác Quỷ nào phù hợp bộ lọc hiện tại.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => {
                      const isSelected = selectedFruit.index === item.index;
                      const meta = CATEGORY_META[item.category];
                      return (
                        <tr
                          key={item.index}
                          onClick={() => setSelectedFruit(item)}
                          className={`cursor-pointer transition-colors duration-100 ${
                            isSelected ? 'bg-slate-800/90' : 'hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="px-4 py-3 text-right font-mono text-slate-500 tabular-nums">
                            {item.index}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-slate-100">{item.japaneseName}</div>
                            <div className="mt-0.5 text-[11px] text-slate-400">{item.vietnameseName}</div>
                          </td>
                          <td className={`px-4 py-3 font-medium whitespace-nowrap ${meta.accentText}`}>
                            {meta.shortLabel}
                          </td>
                          <td className="px-4 py-3 text-slate-300">{item.owner}</td>
                          <td className="px-4 py-3 text-right font-mono whitespace-nowrap tabular-nums">
                            {item.playable ? (
                              <span className="text-emerald-400">
                                {item.playable.fruitId} · {item.playable.skills.length} chiêu
                              </span>
                            ) : (
                              <span className="text-slate-500">Hồ sơ Sách</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* In-game 54-slot Inventory GUI Preview (PC + Geyser PE) */
          <div className="rounded-lg border border-slate-800 bg-[#111827] p-5">
            <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="text-sm font-semibold text-amber-300">
                Mô phỏng Sách Rương 54 ô trong game (/fruit book)
              </div>
              <div className="text-xs text-slate-400 font-mono tabular-nums">
                Trang {safeGuiPage + 1}/{totalGuiPages} · {filtered.length} mục
              </div>
            </div>

            <div className="grid grid-cols-9 gap-1.5 rounded-md border border-slate-800 bg-[#0B1120] p-3">
              {Array.from({ length: 36 }).map((_, slotIdx) => {
                const entry = guiItems[slotIdx];
                if (!entry) {
                  return (
                    <div
                      key={slotIdx}
                      className="aspect-square rounded border border-slate-800/60 bg-slate-900/40"
                    />
                  );
                }
                const isSelected = selectedFruit.index === entry.index;
                const meta = CATEGORY_META[entry.category];
                return (
                  <button
                    key={entry.index}
                    type="button"
                    onClick={() => setSelectedFruit(entry)}
                    title={`${entry.japaneseName} (${entry.vietnameseName})`}
                    className={`flex aspect-square cursor-pointer flex-col items-center justify-center rounded border p-1 text-center transition-colors ${
                      isSelected
                        ? 'border-amber-400 bg-slate-800'
                        : entry.playable
                          ? 'border-emerald-800/80 bg-slate-900 hover:border-slate-600'
                          : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                    }`}
                  >
                    <span className={`font-mono text-[10px] font-semibold leading-tight truncate w-full ${meta.accentText}`}>
                      {entry.japaneseName.split(' ')[0]}
                    </span>
                    <span className="mt-0.5 text-[9px] text-slate-500 tabular-nums">
                      #{entry.index}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs">
              <button
                type="button"
                disabled={safeGuiPage === 0}
                onClick={() => setGuiPage((p) => Math.max(0, p - 1))}
                className="cursor-pointer rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Trang trước
              </button>
              <span className="text-slate-400">
                Ô viền xanh lục = Trái đang kích hoạt chơi được trên server
              </span>
              <button
                type="button"
                disabled={safeGuiPage >= totalGuiPages - 1}
                onClick={() => setGuiPage((p) => Math.min(totalGuiPages - 1, p + 1))}
                className="cursor-pointer rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Trang sau
              </button>
            </div>
          </div>
        )}

        {/* Right Detail Inspector (Written Book style + Skill Table) */}
        <aside className="rounded-lg border border-slate-800 bg-[#111827] p-5 space-y-5">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className={CATEGORY_META[selectedFruit.category].accentText}>
                {CATEGORY_META[selectedFruit.category].label}
              </span>
              <span className="font-mono text-slate-500 tabular-nums">
                Mục #{selectedFruit.index}
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-slate-50">
              {selectedFruit.japaneseName}
            </h2>
            <p className="text-sm text-slate-300">{selectedFruit.vietnameseName}</p>
            <div className="mt-2 text-xs text-slate-400">
              Người sở hữu trong truyện:{' '}
              <span className="font-medium text-slate-200">{selectedFruit.owner}</span>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4">
            <h3 className="text-xs font-semibold text-slate-300">Mô tả năng lực (Bách Khoa PDF)</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {selectedFruit.description}
            </p>
          </div>

          {selectedFruit.playable ? (
            <>
              <div className="border-t border-slate-800 pt-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-400">Đang kích hoạt trong Plugin</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    CMD {config.fruitCmds[selectedFruit.playable.fruitId] ?? selectedFruit.playable.defaultFruitCmd}
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  Mã lệnh Admin:{' '}
                  <code className="text-amber-300">/fruit give &lt;player&gt; {selectedFruit.playable.fruitId}</code>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  <strong className="text-slate-200">Nội tại: </strong>
                  {selectedFruit.playable.passiveSummary}
                </p>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-3">
                <h3 className="text-xs font-semibold text-slate-300">
                  Danh sách Item Chiêu tách riêng trên Hotbar ({selectedFruit.playable.skills.length})
                </h3>
                <div className="divide-y divide-slate-800/80 border-y border-slate-800/80">
                  {selectedFruit.playable.skills.map((sk, idx) => (
                    <div key={sk.id} className="py-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-100">
                          {idx + 1}. {sk.name}
                        </span>
                        <span className="font-mono text-[11px] text-amber-400 tabular-nums shrink-0">
                          CMD {config.skillCmds[sk.id] ?? sk.defaultCmd}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">{sk.description}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-400 tabular-nums">
                        <span>DMG {sk.damage > 0 ? sk.damage.toFixed(1) : 'Buff'}</span>
                        <span aria-hidden="true" className="text-slate-700">·</span>
                        <span>CD {sk.cooldownSec}s</span>
                        <span aria-hidden="true" className="text-slate-700">·</span>
                        <span>ST {sk.staminaCost}</span>
                        <span aria-hidden="true" className="text-slate-700">·</span>
                        <span>{sk.material}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToCode(selectedFruit.playable!.javaClassFile)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-amber-500/60 hover:text-amber-300"
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Xem mã nguồn Java của trái này
                </button>
              </div>
            </>
          ) : (
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <BookOpen className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                Hồ sơ Sách Tra Cứu trong game
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Trái này đã được lưu đầy đủ trong <code className="text-slate-200">EncyclopediaCatalog.java</code> để người chơi đọc trong Sách Tra Cứu. Bạn có thể mở rộng thành trái chơi được bằng cách kế thừa lớp <code className="text-slate-200">DevilFruit</code>.
              </p>
              <button
                type="button"
                onClick={() => onJumpToCode('src/main/java/com/onepiece/fruits/book/EncyclopediaCatalog.java')}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600"
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                Mở EncyclopediaCatalog.java
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
