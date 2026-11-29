import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { buildDefaultPluginConfig } from '../src/data/pluginConfig.ts';
import { buildResourcePackBundle } from '../src/generators/resourcePackFiles.ts';

async function main() {
  const outDir = path.resolve(process.cwd(), process.argv[2] || 'dist-packs');
  fs.mkdirSync(outDir, { recursive: true });

  const config = buildDefaultPluginConfig();
  const bundle = buildResourcePackBundle(config);

  // 1. Java Edition 26.3 Resource Pack (.zip)
  const javaZip = new JSZip();
  for (const entry of bundle.javaPackFiles) {
    javaZip.file(entry.relativePath, entry.content);
  }
  const javaBuffer = await javaZip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const javaOut = path.join(outDir, 'onepiece-java-26.3-pack.zip');
  fs.writeFileSync(javaOut, javaBuffer);

  // 2. Bedrock / PE Resource Pack (.mcpack)
  const peZip = new JSZip();
  for (const entry of bundle.bedrockPackFiles) {
    peZip.file(entry.relativePath, entry.content);
  }
  const peBuffer = await peZip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const peOut = path.join(outDir, 'onepiece-pe-bedrock-pack.mcpack');
  fs.writeFileSync(peOut, peBuffer);

  // 3. Geyser Custom Item Mapping (format_version "1" tương thích Geyser 2.x - 26.x)
  const mapOut = path.join(outDir, 'onepiece_mappings.json');
  fs.writeFileSync(mapOut, bundle.geyserMappingJson, 'utf8');

  console.log(
    JSON.stringify(
      {
        assets: bundle.assets.length,
        materials: bundle.materialCount,
        javaPackBytes: javaBuffer.length,
        pePackBytes: peBuffer.length,
        mappingBytes: Buffer.byteLength(bundle.geyserMappingJson, 'utf8'),
        outDir,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
