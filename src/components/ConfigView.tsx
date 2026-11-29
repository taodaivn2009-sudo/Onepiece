import { useMemo, useState } from 'react';
import { Code2, RotateCcw, Search } from 'lucide-react';
import { PLAYABLE_FRUITS } from '../data/pdfFruitsCatalog';
import { PluginConfig } from '../data/pluginConfig';

interface ConfigViewProps {
  config: PluginConfig;
  onChange: (next: PluginConfig) => void;
  onReset: () => void;
  onJumpToCode: (filePath: string) => void;
}

export function ConfigView({ config, onChange, onReset, onJumpToCode }: ConfigViewProps) {
  const [cmdSearch, setCmdSearch] = useState('');
  const [cmdGroup, setCmdGroup] = useState<'all' | 'haki' | 'fruits' | 'skills'>('all');

  const updateField = <K extends keyof PluginConfig>(key: K, value: PluginConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  const cmdRows = useMemo(() => {
    const rows: Array<{
      group: 'haki' | 'fruits' | 'skills';
      key: string;
      label: string;
      material: string;
      value: number;
      onEdit: (val: number) => void;
    }> = [];

    rows.push(
      {
        group: 'haki',
        key: 'haki_armament',
        label: 'Item Haki Vũ Trang',
        material: 'NETHERITE_INGOT',
        value: config.hakiCmds.armament,
        onEdit: (v) => onChange({ ...config, hakiCmds: { ...config.hakiCmds, armament: v } }),
      },
      {
        group: 'haki',
        key: 'haki_observation',
        label: 'Item Haki Quan Sát',
        material: 'ENDER_EYE',
        value: config.hakiCmds.observation,
        onEdit: (v) => onChange({ ...config, hakiCmds: { ...config.hakiCmds, observation: v } }),
      },
      {
        group: 'haki',
        key: 'haki_conqueror',
        label: 'Item Haki Bá Vương',
        material: 'NETHER_STAR',
        value: config.hakiCmds.conqueror,
        onEdit: (v) => onChange({ ...config, hakiCmds: { ...config.hakiCmds, conqueror: v } }),
      },
      {
        group: 'haki',
        key: 'encyclopedia_book',
        label: 'Sách Bách Khoa Trái Ác Quỷ',
        material: 'BOOK',
        value: config.hakiCmds.book,
        onEdit: (v) => onChange({ ...config, hakiCmds: { ...config.hakiCmds, book: v } }),
      },
      {
        group: 'haki',
        key: 'fruit_remover',
        label: 'Đá Hải Lâu Tẩy Trái (Sáng Tạo)',
        material: 'NETHERITE_SCRAP',
        value: config.hakiCmds.fruitRemover,
        onEdit: (v) => onChange({ ...config, hakiCmds: { ...config.hakiCmds, fruitRemover: v } }),
      }
    );

    for (const fruit of PLAYABLE_FRUITS) {
      const spec = fruit.playable!;
      rows.push({
        group: 'fruits',
        key: spec.fruitId,
        label: `${fruit.japaneseName} (${fruit.vietnameseName})`,
        material: spec.fruitMaterial,
        value: config.fruitCmds[spec.fruitId] ?? spec.defaultFruitCmd,
        onEdit: (v) =>
          onChange({
            ...config,
            fruitCmds: { ...config.fruitCmds, [spec.fruitId]: v },
          }),
      });
      for (const sk of spec.skills) {
        rows.push({
          group: 'skills',
          key: sk.id,
          label: `${sk.name} · ${spec.fruitId}`,
          material: sk.material,
          value: config.skillCmds[sk.id] ?? sk.defaultCmd,
          onEdit: (v) =>
            onChange({
              ...config,
              skillCmds: { ...config.skillCmds, [sk.id]: v },
            }),
        });
      }
    }

    const q = cmdSearch.trim().toLowerCase();
    return rows.filter((r) => {
      if (cmdGroup !== 'all' && r.group !== cmdGroup) return false;
      if (!q) return true;
      return (
        r.key.toLowerCase().includes(q) ||
        r.label.toLowerCase().includes(q) ||
        r.material.toLowerCase().includes(q) ||
        String(r.value).includes(q)
      );
    });
  }, [config, cmdSearch, cmdGroup, onChange]);

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-6">
      <div className="mb-6 flex flex-col gap-3 border-b border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Cấu hình Plugin &amp; Ánh xạ Resource Pack
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Mọi chỉnh sửa tại đây tự động đồng bộ vào <code className="text-amber-300">pom.xml</code>, <code className="text-amber-300">config.yml</code>, Java Pack 26.3 và <code className="text-amber-300">onepiece_mappings.json</code> khi bạn xuất file ZIP.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Đặt lại mặc định
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[440px_minmax(0,1fr)] items-start">
        {/* Left: Core Build & Gameplay Balance */}
        <div className="space-y-6">
          <section className="rounded-lg border border-slate-800 bg-[#111827] p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-100">Thông số PaperMC 26.3 &amp; Maven</h2>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs text-slate-400">
                Tên Plugin
                <input
                  type="text"
                  value={config.pluginName}
                  onChange={(e) => updateField('pluginName', e.target.value.replace(/[^A-Za-z0-9_-]/g, '') || 'OnePieceFruits')}
                  className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs text-slate-400">
                Phiên bản
                <input
                  type="text"
                  value={config.pluginVersion}
                  onChange={(e) => updateField('pluginVersion', e.target.value || '1.0.0')}
                  className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>
            </div>

            <label className="block text-xs text-slate-400">
              Phiên bản paper-api 26.3 mặc định (Maven)
              <input
                type="text"
                value={config.paperApiVersion}
                onChange={(e) => updateField('paperApiVersion', e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={config.autoResolvePaper263}
                onChange={(e) => updateField('autoResolvePaper263', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-700 accent-amber-500"
              />
              <span>
                Tự động dò bản build <code className="text-amber-300">26.3.*</code> mới nhất trên repo PaperMC khi chạy GitHub Actions (chống lỗi đổi số build).
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={config.useItemModelComponent}
                onChange={(e) => updateField('useItemModelComponent', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-700 accent-amber-500"
              />
              <span>
                Bật <code className="text-slate-200">item_model</code> component 26.3 (chỉ bật khi đã nạp Java Resource Pack để tránh ô tím đen).
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={config.giveCreativeRemoverInCreative}
                onChange={(e) => updateField('giveCreativeRemoverInCreative', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-700 accent-amber-500"
              />
              <span>
                Tự động phát <code className="text-amber-300">Đá Hải Lâu Tẩy Trái</code> khi vào chế độ Sáng tạo (Creative) và tự thu hồi khi chuyển về Sinh tồn.
              </span>
            </label>
          </section>

          <section className="rounded-lg border border-slate-800 bg-[#111827] p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-100">Cân bằng Stamina, Haki &amp; Nước biển</h2>

            <div className="grid grid-cols-2 gap-3">
              <NumberField
                label="Stamina tối đa"
                value={config.maxStamina}
                min={20}
                max={500}
                step={10}
                onChange={(v) => updateField('maxStamina', v)}
              />
              <NumberField
                label="Hồi Stamina / giây"
                value={config.staminaRegenPerSec}
                min={1}
                max={50}
                step={1}
                onChange={(v) => updateField('staminaRegenPerSec', v)}
              />
              <NumberField
                label="Hao Vũ Trang / giây"
                value={config.armamentDrainPerSec}
                min={1}
                max={30}
                step={1}
                onChange={(v) => updateField('armamentDrainPerSec', v)}
              />
              <NumberField
                label="Hệ số DMG Vũ Trang"
                value={config.armamentDamageMultiplier}
                min={1}
                max={3}
                step={0.05}
                onChange={(v) => updateField('armamentDamageMultiplier', v)}
              />
              <NumberField
                label="Lượt né Quan Sát"
                value={config.observationMaxDodges}
                min={1}
                max={10}
                step={1}
                onChange={(v) => updateField('observationMaxDodges', v)}
              />
              <NumberField
                label="Tầm Radar Quan Sát (m)"
                value={config.observationRadarRange}
                min={8}
                max={96}
                step={4}
                onChange={(v) => updateField('observationRadarRange', v)}
              />
              <NumberField
                label="Hồi chiêu Bá Vương (s)"
                value={config.conquerorCooldownSec}
                min={10}
                max={180}
                step={5}
                onChange={(v) => updateField('conquerorCooldownSec', v)}
              />
              <NumberField
                label="Lực kéo chìm nước"
                value={config.waterSinkStrength}
                min={0.04}
                max={0.4}
                step={0.02}
                onChange={(v) => updateField('waterSinkStrength', v)}
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => onJumpToCode('src/main/resources/config.yml')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-200 hover:border-amber-500/60 hover:text-amber-300"
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                Xem config.yml
              </button>
              <button
                type="button"
                onClick={() => onJumpToCode('resourcepack/geyser/custom_mappings/onepiece_mappings.json')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-200 hover:border-amber-500/60 hover:text-amber-300"
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                Xem Geyser Mapping v2
              </button>
            </div>
          </section>
        </div>

        {/* Right: CustomModelData Table */}
        <section className="rounded-lg border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Bảng ánh xạ CustomModelData (Java &amp; Bedrock)
              </h2>
              <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                Đang hiển thị {cmdRows.length} mã định danh (Trái 1001–1032 · Chiêu 2001–2123 · Haki/Sách/Sáng tạo 3001–3101)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                <input
                  type="text"
                  value={cmdSearch}
                  onChange={(e) => setCmdSearch(e.target.value)}
                  placeholder="Lọc ID hoặc CMD..."
                  aria-label="Lọc bảng CustomModelData"
                  className="w-44 rounded-md border border-slate-800 bg-[#0B1120] py-1.5 pl-8 pr-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center rounded-md bg-[#0B1120] p-0.5 border border-slate-800 text-[11px]">
                {(['all', 'haki', 'fruits', 'skills'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setCmdGroup(g)}
                    className={`cursor-pointer rounded px-2 py-1 font-medium whitespace-nowrap ${
                      cmdGroup === g ? 'bg-slate-800 text-amber-400' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {g === 'all' ? 'Tất cả' : g === 'haki' ? 'Haki/Sách' : g === 'fruits' ? '32 Trái' : 'Chiêu'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="max-h-[650px] overflow-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-slate-800 bg-[#0F172A] text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Khóa PDC / Model</th>
                  <th className="px-4 py-2.5 font-medium">Tên hiển thị</th>
                  <th className="px-4 py-2.5 font-medium">Material gốc</th>
                  <th className="px-4 py-2.5 font-medium text-right">CustomModelData</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {cmdRows.map((row) => (
                  <tr key={`${row.group}-${row.key}`} className="hover:bg-slate-800/40">
                    <td className="px-4 py-2 font-mono text-sky-300">{row.key}</td>
                    <td className="px-4 py-2 text-slate-200">{row.label}</td>
                    <td className="px-4 py-2 font-mono text-slate-400">{row.material}</td>
                    <td className="px-4 py-2 text-right">
                      <input
                        type="number"
                        value={row.value}
                        min={1}
                        max={999999}
                        onChange={(e) => {
                          const parsed = Number.parseInt(e.target.value, 10);
                          if (!Number.isNaN(parsed) && parsed > 0) {
                            row.onEdit(parsed);
                          }
                        }}
                        aria-label={`CustomModelData cho ${row.key}`}
                        className="w-24 rounded border border-slate-700 bg-[#0B1120] px-2 py-1 text-right font-mono text-xs text-amber-300 tabular-nums focus:border-amber-500 focus:outline-none"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

function NumberField({ label, value, min, max, step, onChange }: NumberFieldProps) {
  return (
    <label className="block text-xs text-slate-400">
      {label}
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const parsed = Number.parseFloat(e.target.value);
          if (!Number.isNaN(parsed)) {
            onChange(Math.min(max, Math.max(min, parsed)));
          }
        }}
        className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B1120] px-3 py-1.5 font-mono text-xs text-slate-100 tabular-nums focus:border-amber-500 focus:outline-none"
      />
    </label>
  );
}
