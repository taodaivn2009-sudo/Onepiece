import JSZip from 'jszip';
import { PluginConfig } from '../data/pluginConfig';
import { ProjectFile } from './javaCoreFiles';
import { generateAllTextureAssets, renderPackIcon64PNG, TextureAssetItem } from './pixelArtEngine';

export interface PackEntry {
  /** Path relative to pack root (e.g. 'pack.mcmeta', 'assets/onepiece/textures/item/mera_mera.png') */
  relativePath: string;
  content: string | Uint8Array;
}

export interface FullResourcePackBundle {
  assets: TextureAssetItem[];
  packIconPng: Uint8Array;
  javaPackFiles: PackEntry[];
  bedrockPackFiles: PackEntry[];
  geyserMappingJson: string;
  materialCount: number;
}

/**
 * Xây dựng trọn bộ Gói Tài Nguyên Java (PaperMC 26.3 .zip),
 * Gói Tài Nguyên Bedrock/PE (.mcpack) và file Geyser Custom Item API v2 mapping.
 */
export function buildResourcePackBundle(config: PluginConfig): FullResourcePackBundle {
  const assets = generateAllTextureAssets(config);
  const packIconPng = renderPackIcon64PNG();

  // Nhóm toàn bộ 116 vật phẩm theo Vanilla Material
  const byMaterial: Record<string, TextureAssetItem[]> = {};
  for (const item of assets) {
    const matKey = item.material.toLowerCase();
    if (!byMaterial[matKey]) {
      byMaterial[matKey] = [];
    }
    byMaterial[matKey].push(item);
  }

  // ============================================================================
  // 1. JAVA EDITION 26.3 RESOURCE PACK (.zip)
  // ============================================================================
  const javaPackFiles: PackEntry[] = [];

  javaPackFiles.push({
    relativePath: 'pack.mcmeta',
    content: JSON.stringify(
      {
        pack: {
          pack_format: 64,
          min_format: [46, 0],
          max_format: [99, 0],
          supported_formats: { min_inclusive: 46, max_inclusive: 99 },
          description: `${config.pluginName} Java 26.3 Pack (${assets.length} Pixel Art 16x16 Items)`,
        },
      },
      null,
      2
    ),
  });

  javaPackFiles.push({
    relativePath: 'pack.png',
    content: packIconPng,
  });

  // 1a. Tạo file range_dispatch cho TẤT CẢ vật phẩm nền vanilla được dùng (~79 materials)
  for (const [matLower, items] of Object.entries(byMaterial)) {
    const sorted = [...items].sort((a, b) => a.customModelData - b.customModelData);
    const dispatchJson = {
      model: {
        type: 'minecraft:range_dispatch',
        property: 'minecraft:custom_model_data',
        index: 0,
        fallback: {
          type: 'minecraft:model',
          model: `minecraft:item/${matLower}`,
        },
        entries: sorted.map((it) => ({
          threshold: it.customModelData,
          model: {
            type: 'minecraft:model',
            model: it.javaModelPath,
          },
        })),
      },
    };
    javaPackFiles.push({
      relativePath: `assets/minecraft/items/${matLower}.json`,
      content: JSON.stringify(dispatchJson, null, 2),
    });
  }

  // 1b. Tạo item definition (cho item_model component 26.3), model JSON & PNG 16x16 cho cả 116 vật phẩm
  for (const item of assets) {
    javaPackFiles.push({
      relativePath: `assets/onepiece/items/${item.key}.json`,
      content: JSON.stringify(
        {
          model: {
            type: 'minecraft:model',
            model: item.javaModelPath,
          },
        },
        null,
        2
      ),
    });

    javaPackFiles.push({
      relativePath: `assets/onepiece/models/item/${item.key}.json`,
      content: JSON.stringify(
        {
          parent: 'minecraft:item/generated',
          textures: {
            layer0: item.javaModelPath,
          },
        },
        null,
        2
      ),
    });

    javaPackFiles.push({
      relativePath: `assets/onepiece/textures/item/${item.key}.png`,
      content: item.pngBytes,
    });
  }

  // ============================================================================
  // 2. BEDROCK / PE RESOURCE PACK (.mcpack)
  // ============================================================================
  const bedrockPackFiles: PackEntry[] = [];

  bedrockPackFiles.push({
    relativePath: 'manifest.json',
    content: JSON.stringify(
      {
        format_version: 2,
        header: {
          name: `${config.pluginName} PE Pack`,
          description: `One Piece Resource Pack 16x16 Vanilla (${assets.length} vật phẩm: ${assets.filter((a) => a.group === 'fruit').length} Trái, ${assets.filter((a) => a.group === 'skill').length} Chiêu, Haki, Sách, Tinh Chất Đá Biển & Cuộn Haki) cho GeyserMC`,
          uuid: '8b2c4e10-7a11-4d8e-9b52-202626300001',
          version: [1, 1, 0],
          min_engine_version: [1, 21, 0],
        },
        modules: [
          {
            type: 'resources',
            uuid: '8b2c4e10-7a11-4d8e-9b52-202626300002',
            version: [1, 1, 0],
          },
        ],
      },
      null,
      2
    ),
  });

  bedrockPackFiles.push({
    relativePath: 'pack_icon.png',
    content: packIconPng,
  });

  const textureData: Record<string, { textures: string }> = {};
  const viLangLines: string[] = [];
  const enLangLines: string[] = [];

  for (const item of assets) {
    textureData[item.key] = { textures: `textures/items/${item.key}` };
    bedrockPackFiles.push({
      relativePath: `textures/items/${item.key}.png`,
      content: item.pngBytes,
    });
    viLangLines.push(`item.${item.bedrockIdentifier}.name=${item.label}`);
    enLangLines.push(`item.${item.bedrockIdentifier}.name=${item.label}`);
  }

  bedrockPackFiles.push({
    relativePath: 'textures/item_texture.json',
    content: JSON.stringify(
      {
        resource_pack_name: 'onepiece_fruits_pack',
        texture_name: 'atlas.items',
        texture_data: textureData,
      },
      null,
      2
    ),
  });

  bedrockPackFiles.push({
    relativePath: 'texts/languages.json',
    content: JSON.stringify(['en_US', 'vi_VN'], null, 2),
  });
  bedrockPackFiles.push({
    relativePath: 'texts/en_US.lang',
    content: enLangLines.join('\n') + '\n',
  });
  bedrockPackFiles.push({
    relativePath: 'texts/vi_VN.lang',
    content: viLangLines.join('\n') + '\n',
  });

  // ============================================================================
  // 3. GEYSERMC CUSTOM ITEM API v2 MAPPING
  // ============================================================================
  const geyserItems: Record<
    string,
    Array<{
      name: string;
      custom_model_data: number;
      bedrock_identifier: string;
      bedrock_item_model: string;
      icon: string;
      allow_offhand: boolean;
    }>
  > = {};

  for (const [matLower, items] of Object.entries(byMaterial)) {
    const sorted = [...items].sort((a, b) => a.customModelData - b.customModelData);
    geyserItems[`minecraft:${matLower}`] = sorted.map((it) => ({
      name: it.key,
      custom_model_data: it.customModelData,
      bedrock_identifier: it.bedrockIdentifier,
      bedrock_item_model: 'minecraft:item/generated',
      icon: it.key,
      allow_offhand: false,
    }));
  }

  const geyserMappingJson = JSON.stringify(
    {
      format_version: 2,
      items: geyserItems,
    },
    null,
    2
  );

  return {
    assets,
    packIconPng,
    javaPackFiles,
    bedrockPackFiles,
    geyserMappingJson,
    materialCount: Object.keys(byMaterial).length,
  };
}

/**
 * Trả về các tệp JSON đại diện hiển thị gọn trong trình duyệt mã nguồn (CodeExplorerView).
 * Toàn bộ 116 ảnh PNG và ~79 tệp range_dispatch đều được đóng gói đầy đủ khi xuất ZIP / .mcpack / GitHub.
 */
export function generateResourcePackFiles(config: PluginConfig): ProjectFile[] {
  const bundle = buildResourcePackBundle(config);
  const findJava = (rel: string) =>
    String(bundle.javaPackFiles.find((f) => f.relativePath === rel)?.content ?? '{}');
  const findBedrock = (rel: string) =>
    String(bundle.bedrockPackFiles.find((f) => f.relativePath === rel)?.content ?? '{}');

  const totalCount = bundle.assets.length;
  const fruitCount = bundle.assets.filter((a) => a.group === 'fruit').length;
  const skillCount = bundle.assets.filter((a) => a.group === 'skill').length;

  return [
    {
      path: 'resourcepack/java/pack.mcmeta',
      language: 'json',
      category: 'resourcepack',
      description: `Khai báo gói tài nguyên Java Edition 26.3 (min_format/max_format hiện đại, kèm đủ ${totalCount} ảnh 16x16).`,
      content: findJava('pack.mcmeta'),
    },
    {
      path: 'resourcepack/java/assets/minecraft/items/blaze_rod.json',
      language: 'json',
      category: 'resourcepack',
      description: `Mẫu định tuyến Java 26.3 range_dispatch cho các chiêu dùng Blaze Rod (đủ toàn bộ ${bundle.materialCount} vật phẩm nền khi xuất gói).`,
      content: findJava('assets/minecraft/items/blaze_rod.json'),
    },
    {
      path: 'resourcepack/java/assets/minecraft/items/netherite_scrap.json',
      language: 'json',
      category: 'resourcepack',
      description: 'Định tuyến CustomModelData cho Vật phẩm Xóa Trái Ác Quỷ chế độ Sáng tạo (Đá Hải Lâu).',
      content: findJava('assets/minecraft/items/netherite_scrap.json'),
    },
    {
      path: 'resourcepack/java/assets/minecraft/items/book.json',
      language: 'json',
      category: 'resourcepack',
      description: 'Ánh xạ CustomModelData cho Sách Tra Cứu Bách Khoa Trái Ác Quỷ.',
      content: findJava('assets/minecraft/items/book.json'),
    },
    {
      path: 'resourcepack/geyser/custom_mappings/onepiece_mappings.json',
      language: 'json',
      category: 'resourcepack',
      description: `File ánh xạ Geyser Custom Item API v2 đồng bộ toàn bộ ${totalCount} vật phẩm (${fruitCount} Trái, ${skillCount} Chiêu, Haki, Sách & Đá Xóa Trái).`,
      content: bundle.geyserMappingJson,
    },
    {
      path: 'resourcepack/bedrock/manifest.json',
      language: 'json',
      category: 'resourcepack',
      description: 'Manifest chuẩn của gói tài nguyên Bedrock/PE (.mcpack) cho GeyserMC.',
      content: findBedrock('manifest.json'),
    },
    {
      path: 'resourcepack/bedrock/textures/item_texture.json',
      language: 'json',
      category: 'resourcepack',
      description: `Bảng khai báo texture ảnh PNG 16x16 cho toàn bộ ${totalCount} vật phẩm trên Bedrock PE.`,
      content: findBedrock('textures/item_texture.json'),
    },
  ];
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Tải trực tiếp Gói Tài Nguyên Java Edition 26.3 (.zip)
 */
export async function downloadJavaResourcePackZip(config: PluginConfig): Promise<{ fileCount: number; filename: string }> {
  const bundle = buildResourcePackBundle(config);
  const zip = new JSZip();
  for (const entry of bundle.javaPackFiles) {
    zip.file(entry.relativePath, entry.content);
  }
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = `${config.pluginName}-Java-26.3-ResourcePack.zip`;
  triggerBlobDownload(blob, filename);
  return { fileCount: bundle.javaPackFiles.length, filename };
}

/**
 * Tải trực tiếp Gói Tài Nguyên Bedrock / PE (.mcpack)
 */
export async function downloadBedrockMcpack(config: PluginConfig): Promise<{ fileCount: number; filename: string }> {
  const bundle = buildResourcePackBundle(config);
  const zip = new JSZip();
  for (const entry of bundle.bedrockPackFiles) {
    zip.file(entry.relativePath, entry.content);
  }
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = `${config.pluginName}-PE-Bedrock-Pack.mcpack`;
  triggerBlobDownload(blob, filename);
  return { fileCount: bundle.bedrockPackFiles.length, filename };
}

/**
 * Tải trực tiếp file ánh xạ Geyser v2 (onepiece_mappings.json)
 */
export function downloadGeyserMappingJson(config: PluginConfig): string {
  const bundle = buildResourcePackBundle(config);
  const blob = new Blob([bundle.geyserMappingJson], { type: 'application/json;charset=utf-8' });
  const filename = 'onepiece_mappings.json';
  triggerBlobDownload(blob, filename);
  return filename;
}

/**
 * Tải riêng 1 ảnh PNG 16x16 bất kỳ từ thư viện xem trước
 */
export function downloadSingleTexturePng(item: TextureAssetItem) {
  const copy = new Uint8Array(item.pngBytes.length);
  copy.set(item.pngBytes);
  const blob = new Blob([copy.buffer], { type: 'image/png' });
  triggerBlobDownload(blob, `${item.key}.png`);
}
