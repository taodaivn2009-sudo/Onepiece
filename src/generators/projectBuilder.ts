import JSZip from 'jszip';
import { PluginConfig } from '../data/pluginConfig';
import { generateCoreFiles, ProjectFile } from './javaCoreFiles';
import { generateFruitFiles } from './javaFruitFiles';
import { generateSystemFiles } from './javaSystemFiles';
import { generateResourcePackFiles } from './resourcePackFiles';

export function buildFullProject(config: PluginConfig): ProjectFile[] {
  return [
    ...generateCoreFiles(config),
    ...generateFruitFiles(),
    ...generateSystemFiles(),
    ...generateResourcePackFiles(config),
  ];
}

export async function downloadProjectAsZip(config: PluginConfig, files: ProjectFile[]): Promise<void> {
  const zip = new JSZip();
  const rootFolder = zip.folder(config.pluginName) ?? zip;

  for (const file of files) {
    rootFolder.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${config.pluginName}-Paper26.3-GitHubReady.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
