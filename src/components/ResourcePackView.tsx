import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileJson, ImageDown, Package, Search, Smartphone } from 'lucide-react';
import { PluginConfig } from '../data/pluginConfig';
import { bytesToDataUrl, TextureAssetItem } from '../generators/pixelArtEngine';
import {
  buildResourcePackBundle,
  downloadBedrockMcpack,
  downloadGeyserMappingJson,
  downloadJavaResourcePackZip,
  downloadSingleTexturePng,
} from '../generators/resourcePackFiles';

interface ResourcePackViewProps {
  config: PluginConfig;
  onNotify: (message: string) => void;
}

type AssetFilter = 'all' | 'fruit' | 'skill' | 'utility';

export function ResourcePackView({ config, onNotify }: ResourcePackViewProps) {
  const [filter, setFilter] = useState<AssetFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState<string>('fruit_gomu_gomu');
  const [downloading, setDownloading] = useState<'java' | 'pe' | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const bundle = useMemo(() => buildResourcePackBundle(config), [config]);

  const packIconUrl = useMemo(() => bytesToDataUrl(bundle.packIconPng), [bundle.packIconPng]);

  const dataUrlMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of bundle.assets) {
      map.set(item.key, bytesToDataUrl(item.pngBytes));
    }
    return map;
  }, [bundle.assets]);

  const counts = useMemo(() => {
    let fruit = 0;
    let skill = 0;
    let utility = 0;
    for (const item of bundle.assets) {
      if (item.group === 'fruit') fruit++;
      else if (item.group === 'skill') skill++;
      else utility++;
    }
    return { all: bundle.assets.length, fruit, skill, utility };
  }, [bundle.assets]);

  const filteredAssets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bundle.assets.filter((item) => {
      if (filter !== 'all' && item.group !== filter) return false;
      if (!q) return true;
      return (
        item.key.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.material.toLowerCase().includes(q) ||
        String(item.customModelData).includes(q)
      );
    });
  }, [bundle.assets, filter, query]);

  const selectedAsset: TextureAssetItem = useMemo(() => {
    return (
      bundle.assets.find((a) => a.key === selectedKey) ??
      filteredAssets[0] ??
      bundle.assets[0]
    );
  }, [bundle.assets, filteredAssets, selectedKey]);

  const handleDownloadJava = async () => {
    setDownloading('java');
    try {
      const result = await downloadJavaResourcePackZip(config);
      onNotify(`Đã tải gói Java Edition: ${result.filename} (${result.fileCount} tệp)`);
    } catch {
      onNotify('Không thể tạo gói Java (.zip). Vui lòng thử lại.');
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadPe = async () => {
    setDownloading('pe');
    try {
      const result = await downloadBedrockMcpack(config);
      onNotify(`Đã tải gói Bedrock / PE: ${result.filename} (${result.fileCount} tệp)`);
    } catch {
      onNotify('Không thể tạo gói PE (.mcpack). Vui lòng thử lại.');
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadGeyser = () => {
    const filename = downloadGeyserMappingJson(config);
    onNotify(`Đã tải file ánh xạ Geyser v2: ${filename}`);
  };

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(id);
      onNotify(`Đã sao chép: ${value}`);
      window.setTimeout(() => {
        setCopiedField((cur) => (cur === id ? null : cur));
      }, 1800);
    } catch {
      onNotify('Trình duyệt không cho phép sao chép tự động.');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 border-b border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Gói Tài Nguyên Java &amp; PE (Pixel Art 16×16 Vanilla)
          </h1>
          <p className="mt-1 text-sm text-slate-400 tabular-nums">
            {counts.all} vật phẩm hoàn chỉnh · {counts.fruit} Trái Ác Quỷ · {counts.skill} Chiêu thức · {counts.utility} Haki, Sách &amp; Đá Hải Lâu Sáng tạo · {bundle.materialCount} vật phẩm nền Vanilla
          </p>
        </div>
        <span className="text-xs text-slate-400 tabular-nums">
          GitHub Actions tự phát hành đủ 4 tệp (JAR + Java .zip + PE .mcpack + Geyser .json)
        </span>
      </div>

      {/* 2-Column Pack Download Cards (Equal height, single elevation) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Java Edition Card */}
        <section className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#111827] p-5">
          <div>
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-[#0B1120] p-1.5">
                <img
                  src={packIconUrl}
                  alt="Biểu tượng gói Java Edition"
                  className="h-12 w-12 [image-rendering:pixelated]"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-slate-50">
                    Bản Java Edition (PaperMC 26.3)
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-400 tabular-nums">
                  {bundle.javaPackFiles.length} tệp · pack_format 64 (hỗ trợ 1.21.4 – 26.3) · {bundle.materialCount} định tuyến range_dispatch &amp; item_model
                </p>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  Chép file <code className="text-amber-300">.zip</code> vào thư mục <code className="text-slate-200">.minecraft/resourcepacks/</code> hoặc gán link tải từ GitHub Releases vào <code className="text-slate-200">resource-pack=</code> trong <code className="text-slate-200">server.properties</code>.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={handleDownloadJava}
              disabled={downloading !== null}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {downloading === 'java' ? 'Đang đóng gói Java...' : 'Tải gói Java (.zip)'}
            </button>
            <span className="font-mono text-[11px] text-slate-500">
              {config.pluginName}-Java-26.3-ResourcePack.zip
            </span>
          </div>
        </section>

        {/* Bedrock / PE Card */}
        <section className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#111827] p-5">
          <div>
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-[#0B1120] p-1.5">
                <img
                  src={packIconUrl}
                  alt="Biểu tượng gói Bedrock PE"
                  className="h-12 w-12 [image-rendering:pixelated]"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-slate-50">
                    Bản PE / Bedrock (GeyserMC + Floodgate)
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-400 tabular-nums">
                  {bundle.bedrockPackFiles.length} tệp · manifest v2 · item_texture.json + ngôn ngữ vi_VN/en_US + Geyser API v2
                </p>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  Đặt <code className="text-sky-300">.mcpack</code> vào <code className="text-slate-200">plugins/Geyser-Spigot/packs/</code>, đặt <code className="text-sky-300">onepiece_mappings.json</code> vào <code className="text-slate-200">plugins/Geyser-Spigot/custom_mappings/</code> và bật <code className="text-slate-200">enable-custom-content: true</code>.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={handleDownloadPe}
              disabled={downloading !== null}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {downloading === 'pe' ? 'Đang đóng gói PE...' : 'Tải gói PE (.mcpack)'}
            </button>
            <button
              type="button"
              onClick={handleDownloadGeyser}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-sky-500/60 hover:text-sky-300"
            >
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              Tải Geyser Mapping (.json)
            </button>
          </div>
        </section>
      </div>

      {/* Texture Preview Studio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] items-start">
        {/* Left: Filter Bar + 16x16 Texture Grid */}
        <section className="rounded-lg border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1 rounded-md border border-slate-800 bg-[#0B1120] p-1 text-xs">
              {(
                [
                  { id: 'all', label: `Tất cả (${counts.all})` },
                  { id: 'fruit', label: `${counts.fruit} Trái Ác Quỷ` },
                  { id: 'skill', label: `${counts.skill} Chiêu thức` },
                  { id: 'utility', label: `Haki, Sách & Sáng tạo (${counts.utility})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`cursor-pointer rounded px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap ${
                    filter === tab.id
                      ? 'bg-slate-800 text-amber-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên trái, chiêu, ID, CMD..."
                aria-label="Tìm kiếm ảnh texture"
                className="w-full sm:w-60 rounded-md border border-slate-800 bg-[#0B1120] py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {filteredAssets.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <p className="text-sm font-medium text-slate-300">
                Không tìm thấy vật phẩm khớp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setQuery('');
                }}
                className="cursor-pointer rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid max-h-[680px] grid-cols-2 gap-2.5 overflow-y-auto p-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {filteredAssets.map((item) => {
                const isSelected = selectedAsset.key === item.key;
                const src = dataUrlMap.get(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSelectedKey(item.key)}
                    className={`group flex cursor-pointer flex-col items-center rounded-md border p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-amber-500 bg-slate-800/80'
                        : 'border-slate-800 bg-[#0B1120] hover:border-slate-700 hover:bg-slate-900/80'
                    }`}
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded border border-slate-800/80 bg-[#111827]">
                      {src && (
                        <img
                          src={src}
                          alt={item.label}
                          className="h-12 w-12 [image-rendering:pixelated]"
                        />
                      )}
                    </div>
                    <div className="mt-2.5 w-full min-w-0 text-center">
                      <p className="truncate text-xs font-medium text-slate-100" title={item.label}>
                        {item.label}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                        CMD {item.customModelData}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Sticky 8x Pixel Inspector */}
        <aside className="sticky top-20 rounded-lg border border-slate-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <h2 className="text-sm font-semibold text-slate-100">Soi chi tiết Texture 16×16</h2>
            <span className="font-mono text-xs text-amber-400 tabular-nums">
              CMD #{selectedAsset.customModelData}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-md border border-slate-800 bg-[#0B1120] py-7">
            <img
              src={dataUrlMap.get(selectedAsset.key)}
              alt={selectedAsset.label}
              className="h-32 w-32 [image-rendering:pixelated]"
            />
            <span className="mt-3 font-mono text-[11px] text-slate-500">
              16 × 16 px RGBA · phóng 8×
            </span>
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-50">{selectedAsset.label}</h3>
            <p className="mt-0.5 text-xs text-slate-400">{selectedAsset.subtitle}</p>
          </div>

          <dl className="divide-y divide-slate-800/80 border-t border-b border-slate-800 text-xs">
            <InspectorRow
              label="Material gốc"
              value={selectedAsset.material}
              copied={copiedField === 'mat'}
              onCopy={() => handleCopy('mat', selectedAsset.material)}
            />
            <InspectorRow
              label="Java Model"
              value={selectedAsset.javaModelPath}
              copied={copiedField === 'java'}
              onCopy={() => handleCopy('java', selectedAsset.javaModelPath)}
            />
            <InspectorRow
              label="Bedrock ID"
              value={selectedAsset.bedrockIdentifier}
              copied={copiedField === 'bedrock'}
              onCopy={() => handleCopy('bedrock', selectedAsset.bedrockIdentifier)}
            />
            <InspectorRow
              label="Tệp PNG"
              value={`${selectedAsset.key}.png`}
              copied={copiedField === 'png'}
              onCopy={() => handleCopy('png', `${selectedAsset.key}.png`)}
            />
          </dl>

          {selectedAsset.key === 'fruit_remover' && (
            <div className="rounded-md border border-slate-800 bg-[#0B1120] p-3 text-xs text-slate-300 leading-relaxed">
              Vật phẩm Sáng tạo tự cấp khi vào <code className="text-amber-300">/gamemode creative</code> (hoặc lấy qua <code className="text-amber-300">/fruit remover</code>). Chuột phải PC hoặc nhấn giữ PE để xóa sạch Trái Ác Quỷ hiện tại.
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              downloadSingleTexturePng(selectedAsset);
              onNotify(`Đã tải ảnh 16×16: ${selectedAsset.key}.png`);
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-amber-500/60 hover:text-amber-300"
          >
            <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
            Tải riêng ảnh PNG 16×16
          </button>
        </aside>
      </div>
    </div>
  );
}

interface InspectorRowProps {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}

function InspectorRow({ label, value, copied, onCopy }: InspectorRowProps) {
  return (
    <div className="flex items-center justify-between gap-2 py-2">
      <dt className="text-slate-400 shrink-0">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1.5">
        <span className="truncate font-mono text-slate-200" title={value}>
          {value}
        </span>
        <button
          type="button"
          onClick={onCopy}
          aria-label={`Sao chép ${label}`}
          className="cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200 shrink-0"
        >
          {copied ? (
            <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="h-3 w-3" aria-hidden="true" />
          )}
        </button>
      </dd>
    </div>
  );
}
