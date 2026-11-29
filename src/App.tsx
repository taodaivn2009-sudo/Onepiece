/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useMemo, useState } from 'react';
import { CodeExplorerView } from './components/CodeExplorerView';
import { ConfigView } from './components/ConfigView';
import { DeployGuideView } from './components/DeployGuideView';
import { EncyclopediaView } from './components/EncyclopediaView';
import { ResourcePackView } from './components/ResourcePackView';
import { StudioTab, TopBar } from './components/TopBar';
import { buildDefaultPluginConfig, PluginConfig } from './data/pluginConfig';
import { buildFullProject, downloadProjectAsZip } from './generators/projectBuilder';

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>('code');
  const [config, setConfig] = useState<PluginConfig>(() => buildDefaultPluginConfig());
  const [selectedFilePath, setSelectedFilePath] = useState<string>('.github/workflows/build.yml');
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const projectFiles = useMemo(() => buildFullProject(config), [config]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2800);
  }, []);

  const handleDownloadZip = useCallback(async () => {
    setIsExporting(true);
    try {
      await downloadProjectAsZip(config, projectFiles);
      showToast(`Đã xuất gói ${config.pluginName}-Paper26.3-GitHubReady.zip (${projectFiles.length} tệp)`);
    } catch {
      showToast('Không thể nén file ZIP. Vui lòng thử lại.');
    } finally {
      setIsExporting(false);
    }
  }, [config, projectFiles, showToast]);

  const handleJumpToCode = useCallback((filePath: string) => {
    setSelectedFilePath(filePath);
    setActiveTab('code');
  }, []);

  const handleResetConfig = useCallback(() => {
    setConfig(buildDefaultPluginConfig());
    showToast('Đã khôi phục toàn bộ cấu hình và CustomModelData mặc định.');
  }, [showToast]);

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onDownloadZip={handleDownloadZip}
        isExporting={isExporting}
      />

      <main className="flex-1">
        {activeTab === 'code' && (
          <CodeExplorerView
            files={projectFiles}
            selectedPath={selectedFilePath}
            onSelectPath={setSelectedFilePath}
            onNotify={showToast}
          />
        )}
        {activeTab === 'packs' && (
          <ResourcePackView config={config} onNotify={showToast} />
        )}
        {activeTab === 'codex' && (
          <EncyclopediaView config={config} onJumpToCode={handleJumpToCode} />
        )}
        {activeTab === 'config' && (
          <ConfigView
            config={config}
            onChange={setConfig}
            onReset={handleResetConfig}
            onJumpToCode={handleJumpToCode}
          />
        )}
        {activeTab === 'guide' && (
          <DeployGuideView config={config} onNotify={showToast} />
        )}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0B1120]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-6 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Grand Line Forge · Plugin PaperMC 26.3 (Java 25 · Maven · SQLite · Geyser/Floodgate)</span>
          <span>32 Trái Ác Quỷ · 123 Chiêu (3–5/trái) · 162 Texture 16×16 (Java &amp; PE)</span>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-slate-700 bg-[#1E293B] px-4 py-2.5 text-xs font-medium text-slate-100 shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
