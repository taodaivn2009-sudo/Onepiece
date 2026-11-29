import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { buildDefaultPluginConfig } from '../src/data/pluginConfig';
import { buildResourcePackBundle } from '../src/generators/resourcePackFiles';

function getArg(flag: string, fallback: string): string {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  return fallback;
}

async function main() {
  const outDir = getArg('--out-dir', 'packs');
  const bundleDir = getArg('--bundle-dir', 'src/main/resources/bundled-packs');

  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(bundleDir, { recursive: true });

  const bundle = buildResourcePackBundle(buildDefaultPluginConfig());

  const javaZip = new JSZip();
  for (const entry of bundle.javaPackFiles) {
    javaZip.file(entry.relativePath, entry.content);
  }
  const javaBytes = await javaZip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  const javaPackPath = path.join(outDir, 'onepiece-java-26.3-pack.zip');
  fs.writeFileSync(javaPackPath, javaBytes);

  const peZip = new JSZip();
  for (const entry of bundle.bedrockPackFiles) {
    peZip.file(entry.relativePath, entry.content);
  }
  const peBytes = await peZip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  const pePackPath = path.join(bundleDir, 'onepiece-pe-bedrock-pack.mcpack');
  fs.writeFileSync(pePackPath, peBytes);

  const mappingPath = path.join(bundleDir, 'onepiece_mappings.json');
  fs.writeFileSync(mappingPath, bundle.geyserMappingJson, 'utf8');

  if (path.resolve(outDir) !== path.resolve(bundleDir)) {
    fs.copyFileSync(pePackPath, path.join(outDir, 'onepiece-pe-bedrock-pack.mcpack'));
    fs.copyFileSync(mappingPath, path.join(outDir, 'onepiece_mappings.json'));
  }

  console.log(
    `Generated packs (${bundle.assets.length} items): ` +
      `java=${javaBytes.length}B, bedrock=${peBytes.length}B, mapping=${bundle.geyserMappingJson.length}B`
  );
}

main().catch((err) => {
  console.error('Failed to generate resource packs:', err);
  process.exit(1);
});
