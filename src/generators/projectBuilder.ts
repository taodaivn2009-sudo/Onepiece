import JSZip from 'jszip';
import { PluginConfig } from '../data/pluginConfig';
import { generateCoreFiles, ProjectFile } from './javaCoreFiles';
import { generateFruitFiles } from './javaFruitFiles';
import { generateGameplayFiles } from './javaGameplayFiles';
import { generateRaceFiles } from './javaRaceFiles';
import { generateSystemFiles } from './javaSystemFiles';
import { generateWorldFiles } from './javaWorldFiles';
import { buildResourcePackBundle, generateResourcePackFiles } from './resourcePackFiles';

export function buildFullProject(config: PluginConfig): ProjectFile[] {
  return [
    ...generateCoreFiles(config),
    ...generateFruitFiles(),
    ...generateGameplayFiles(),
    ...generateRaceFiles(),
    ...generateSystemFiles(),
    ...generateWorldFiles(),
    ...generateResourcePackFiles(config),
  ];
}

export async function downloadProjectAsZip(config: PluginConfig, files: ProjectFile[]): Promise<void> {
  const zip = new JSZip();

  for (const file of files) {
    if (file.path.startsWith('resourcepack/')) continue;
    zip.file(file.path, file.content);
  }

  // Đóng gói gọn Resource Pack thành 3 tệp nén (tổng dự án chỉ ~48 tệp, dễ tải thẳng lên GitHub Web không vượt giới hạn 100 tệp)
  const bundle = buildResourcePackBundle(config);

  const javaZip = new JSZip();
  for (const entry of bundle.javaPackFiles) {
    javaZip.file(entry.relativePath, entry.content);
  }
  const javaPackBytes = await javaZip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  zip.file('packs/onepiece-java-26.3-pack.zip', javaPackBytes);

  const peZip = new JSZip();
  for (const entry of bundle.bedrockPackFiles) {
    peZip.file(entry.relativePath, entry.content);
  }
  const pePackBytes = await peZip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  zip.file('src/main/resources/bundled-packs/onepiece-pe-bedrock-pack.mcpack', pePackBytes);
  zip.file('src/main/resources/bundled-packs/onepiece_mappings.json', bundle.geyserMappingJson);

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
