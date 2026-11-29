import { Download } from 'lucide-react';

export type StudioTab = 'code' | 'packs' | 'codex' | 'config' | 'guide';

interface TopBarProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
  onDownloadZip: () => void;
  isExporting: boolean;
}

const NAV_ITEMS: Array<{ id: StudioTab; label: string }> = [
  { id: 'code', label: 'Mã nguồn' },
  { id: 'packs', label: 'Tài nguyên' },
  { id: 'codex', label: 'Bách khoa' },
  { id: 'config', label: 'Cấu hình' },
  { id: 'guide', label: 'Triển khai' },
];

export function TopBar({ activeTab, onSelectTab, onDownloadZip, isExporting }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B1120]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('code')}
          className="cursor-pointer font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm"
        >
          Grand Line Forge
        </button>

        {/* Zone 2: 4 single-line text navigation links */}
        <nav aria-label="Điều hướng chính" className="flex items-center gap-6 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative cursor-pointer py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm ${
                  isActive ? 'text-amber-400' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-amber-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isExporting}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors duration-150 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {isExporting ? 'Đang đóng gói...' : 'Tải ZIP GitHub'}
          </button>
        </div>
      </div>
    </header>
  );
}
