import JSZip from 'jszip';
import { PluginConfig } from '../data/pluginConfig';
import { generateCoreFiles, ProjectFile } from './javaCoreFiles';
import { generateFruitFiles } from './javaFruitFiles';
import { generateGameplayFiles } from './javaGameplayFiles';
import { generateSystemFiles } from './javaSystemFiles';
import { buildResourcePackBundle, generateResourcePackFiles } from './resourcePackFiles';

export function buildFullProject(config: PluginConfig): ProjectFile[] {
  return [
    ...generateCoreFiles(config),
    ...generateFruitFiles(),
    ...generateGameplayFiles(),
    ...generateSystemFiles(),
    ...generateResourcePackFiles(config),
  ];
}

export async function downloadProjectAsZip(config: PluginConfig, files: ProjectFile[]): Promise<void> {
  const zip = new JSZip();

  for (const file of files) {
    if (file.path.startsWith('resourcepack/')) continue;
    zip.file(file.path, file.content);
  }

  // Ghi trọn bộ Resource Pack Java (đủ 116 PNG + ~79 range_dispatch), Bedrock PE (đủ 116 PNG) và Geyser v2
  const bundle = buildResourcePackBundle(config);
  for (const entry of bundle.javaPackFiles) {
    zip.file(`resourcepack/java/${entry.relativePath}`, entry.content);
  }
  for (const entry of bundle.bedrockPackFiles) {
    zip.file(`resourcepack/bedrock/${entry.relativePath}`, entry.content);
  }
  zip.file('resourcepack/geyser/custom_mappings/onepiece_mappings.json', bundle.geyserMappingJson);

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
