import { useMemo, useState } from 'react';
import { Check, Copy, FileCode2, FolderTree, Search } from 'lucide-react';
import { ProjectFile } from '../generators/javaCoreFiles';

interface CodeExplorerViewProps {
  files: ProjectFile[];
  selectedPath: string;
  onSelectPath: (path: string) => void;
  onNotify: (msg: string) => void;
}

type CategoryFilter = 'all' | 'build' | 'config' | 'java' | 'resourcepack';

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'build', label: 'Build & CI' },
  { id: 'config', label: 'Config' },
  { id: 'java', label: 'Java' },
  { id: 'resourcepack', label: 'Pack' },
];

export function CodeExplorerView({
  files,
  selectedPath,
  onSelectPath,
  onNotify,
}: CodeExplorerViewProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<CategoryFilter>('all');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return files.filter((f) => {
      if (catFilter !== 'all' && f.category !== catFilter) return false;
      if (!q) return true;
      return (
        f.path.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
      );
    });
  }, [files, search, catFilter]);

  const activeFile = useMemo(
    () => files.find((f) => f.path === selectedPath) ?? files[0],
    [files, selectedPath]
  );

  const totalLines = useMemo(
    () => files.reduce((acc, f) => acc + f.content.split('\n').length, 0),
    [files]
  );

  const activeLines = useMemo(
    () => (activeFile ? activeFile.content.split('\n') : []),
    [activeFile]
  );

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      onNotify(`Đã sao chép ${activeFile.path}`);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      onNotify('Trình duyệt chặn truy cập clipboard, hãy chọn mã thủ công.');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-6">
      {/* Compact Workspace Header */}
      <div className="mb-6 flex flex-col gap-3 border-b border-slate-800 pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Mã nguồn Plugin One Piece — PaperMC 26.3
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Dự án Maven Java 25 đầy đủ, sẵn sàng đẩy thẳng lên GitHub Actions biên dịch ra file .jar cho PC &amp; Bedrock Geyser.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 tabular-nums">
          <span>
            <strong className="font-semibold text-slate-100">{files.length}</strong> tệp mã nguồn
          </span>
          <span aria-hidden="true" className="text-slate-700">·</span>
          <span>
            <strong className="font-semibold text-slate-100">{totalLines.toLocaleString('vi-VN')}</strong> dòng mã hoàn chỉnh
          </span>
          <span aria-hidden="true" className="text-slate-700">·</span>
          <span>Paper API 26.3 / JDK 25 / SQLite</span>
        </div>
      </div>

      {/* Main Split Console: Sidebar Tree + Code Viewer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[310px_minmax(0,1fr)] items-start">
        {/* Left Tree Sidebar */}
        <aside className="rounded-lg border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="border-b border-slate-800 p-3.5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span className="inline-flex items-center gap-2">
                <FolderTree className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                Cấu trúc dự án Maven
              </span>
              <span className="font-mono text-slate-500 tabular-nums">{filteredFiles.length}/{files.length}</span>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên file..."
                aria-label="Tìm tên file trong dự án"
                className="w-full rounded-md border border-slate-800 bg-[#0B1120] py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1 rounded-md bg-[#0B1120] p-1">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCatFilter(tab.id)}
                  className={`cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    catFilter === tab.id
                      ? 'bg-slate-800 text-amber-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[680px] overflow-y-auto divide-y divide-slate-800/60">
            {filteredFiles.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Không tìm thấy tệp nào khớp từ khóa.
              </div>
            ) : (
              filteredFiles.map((file) => {
                const isSelected = activeFile?.path === file.path;
                const fileName = file.path.split('/').pop() ?? file.path;
                const dirPath = file.path.includes('/')
                  ? file.path.slice(0, file.path.lastIndexOf('/'))
                  : 'root';

                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => onSelectPath(file.path)}
                    className={`w-full cursor-pointer px-3.5 py-2.5 text-left transition-colors duration-100 ${
                      isSelected
                        ? 'bg-slate-800/90 text-amber-300'
                        : 'text-slate-300 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-medium">{fileName}</span>
                      <span className="shrink-0 font-mono text-[10px] text-slate-500 tabular-nums">
                        {file.content.split('\n').length}L
                      </span>
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                      {dirPath}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Code Viewer */}
        <section className="min-w-0 rounded-lg border border-slate-800 bg-[#111827] overflow-hidden">
          {activeFile && (
            <>
              <div className="flex flex-col gap-3 border-b border-slate-800 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-mono font-medium text-slate-100">
                    <FileCode2 className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span className="truncate">{activeFile.path}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{activeFile.description}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {activeLines.length} dòng · {activeFile.language.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    {copiedPath === activeFile.path ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        Đã chép
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Sao chép
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="max-h-[700px] overflow-auto bg-[#0B1120] p-4 font-mono text-[12.5px] leading-6">
                <table className="w-full border-collapse">
                  <tbody>
                    {activeLines.map((line, i) => (
                      <tr key={i} className="hover:bg-slate-900/70">
                        <td className="w-12 select-none pr-4 text-right align-top text-slate-600 tabular-nums">
                          {i + 1}
                        </td>
                        <td className="whitespace-pre text-slate-200">
                          {renderHighlightedLine(line, activeFile.language)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function renderHighlightedLine(line: string, language: ProjectFile['language']) {
  const trimmed = line.trim();
  if (
    trimmed.startsWith('//') ||
    trimmed.startsWith('/*') ||
    trimmed.startsWith('*') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('<!--')
  ) {
    return <span className="text-slate-500">{line}</span>;
  }

  if (language === 'yaml' && trimmed.includes(':')) {
    const colonIdx = line.indexOf(':');
    const keyPart = line.slice(0, colonIdx);
    const rest = line.slice(colonIdx);
    return (
      <>
        <span className="text-sky-300">{keyPart}</span>
        <span className="text-amber-200">{rest}</span>
      </>
    );
  }

  if (language === 'java') {
    if (trimmed.startsWith('package ') || trimmed.startsWith('import ')) {
      return <span className="text-sky-300">{line}</span>;
    }
    if (trimmed.startsWith('@')) {
      return <span className="text-amber-400">{line}</span>;
    }
    if (
      /\b(public|private|protected)\s+(final\s+|abstract\s+|static\s+)*(class|interface|enum|record)\b/.test(
        trimmed
      )
    ) {
      return <span className="text-emerald-300 font-medium">{line}</span>;
    }
  }

  if (language === 'xml' && trimmed.startsWith('<')) {
    return <span className="text-sky-200">{line}</span>;
  }

  return line || ' ';
}
