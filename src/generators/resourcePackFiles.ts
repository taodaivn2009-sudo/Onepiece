import { PLAYABLE_FRUITS } from '../data/pdfFruitsCatalog';
import { PluginConfig } from '../data/pluginConfig';
import { ProjectFile } from './javaCoreFiles';

export function generateResourcePackFiles(config: PluginConfig): ProjectFile[] {
  // Nhóm các skill theo material để sinh file Java 26.3 range_dispatch sạch sẽ
  const blazeRodEntries: Array<{ cmd: number; model: string }> = [];
  const geyserItems: Record<string, Array<{
    name: string;
    custom_model_data: number;
    bedrock_identifier: string;
    icon: string;
  }>> = {};

  const textureData: Record<string, { textures: string }> = {
    haki_armament: { textures: 'textures/items/haki_armament' },
    haki_observation: { textures: 'textures/items/haki_observation' },
    haki_conqueror: { textures: 'textures/items/haki_conqueror' },
    encyclopedia_book: { textures: 'textures/items/encyclopedia_book' },
  };

  const addGeyserEntry = (material: string, name: string, cmd: number) => {
    const mcKey = `minecraft:${material.toLowerCase()}`;
    if (!geyserItems[mcKey]) {
      geyserItems[mcKey] = [];
    }
    geyserItems[mcKey].push({
      name,
      custom_model_data: cmd,
      bedrock_identifier: `onepiece:${name}`,
      icon: name,
    });
    textureData[name] = { textures: `textures/items/${name}` };
  };

  // Add Haki & Book
  addGeyserEntry('NETHERITE_INGOT', 'haki_armament', config.hakiCmds.armament);
  addGeyserEntry('ENDER_EYE', 'haki_observation', config.hakiCmds.observation);
  addGeyserEntry('NETHER_STAR', 'haki_conqueror', config.hakiCmds.conqueror);
  addGeyserEntry('BOOK', 'encyclopedia_book', config.hakiCmds.book);

  for (const fruit of PLAYABLE_FRUITS) {
    const spec = fruit.playable!;
    const fCmd = config.fruitCmds[spec.fruitId] ?? spec.defaultFruitCmd;
    addGeyserEntry(spec.fruitMaterial, `fruit_${spec.fruitId}`, fCmd);

    for (const sk of spec.skills) {
      const sCmd = config.skillCmds[sk.id] ?? sk.defaultCmd;
      addGeyserEntry(sk.material, `skill_${sk.id}`, sCmd);
      if (sk.material === 'BLAZE_ROD') {
        blazeRodEntries.push({ cmd: sCmd, model: `onepiece:item/skill_${sk.id}` });
      }
    }
  }

  blazeRodEntries.sort((a, b) => a.cmd - b.cmd);

  const javaBlazeRodJson = {
    model: {
      type: 'minecraft:range_dispatch',
      property: 'minecraft:custom_model_data',
      fallback: {
        type: 'minecraft:model',
        model: 'minecraft:item/blaze_rod',
      },
      entries: blazeRodEntries.map((e) => ({
        threshold: e.cmd,
        model: {
          type: 'minecraft:model',
          model: e.model,
        },
      })),
    },
  };

  const javaBookJson = {
    model: {
      type: 'minecraft:range_dispatch',
      property: 'minecraft:custom_model_data',
      fallback: {
        type: 'minecraft:model',
        model: 'minecraft:item/book',
      },
      entries: [
        {
          threshold: config.hakiCmds.book,
          model: {
            type: 'minecraft:model',
            model: 'onepiece:item/encyclopedia_book',
          },
        },
      ],
    },
  };

  const geyserV2Mapping = {
    format_version: 2,
    items: Object.fromEntries(
      Object.entries(geyserItems).map(([mcKey, list]) => [
        mcKey,
        list.map((entry) => ({
          name: entry.name,
          custom_model_data: entry.custom_model_data,
          model: `onepiece:${entry.name}`,
          bedrock_identifier: entry.bedrock_identifier,
          bedrock_item_model: 'minecraft:item/generated',
          icon: entry.icon,
          allow_offhand: false,
        })),
      ])
    ),
  };

  const bedrockManifest = {
    format_version: 2,
    header: {
      name: `${config.pluginName} Bedrock Pack`,
      description: 'Resource Pack One Piece (32 Trái Ác Quỷ, Haki & Sách Tra Cứu) cho GeyserMC',
      uuid: '8b2c4e10-7a11-4d8e-9b52-202626300001',
      version: [1, 0, 0],
      min_engine_version: [1, 21, 0],
    },
    modules: [
      {
        type: 'resources',
        uuid: '8b2c4e10-7a11-4d8e-9b52-202626300002',
        version: [1, 0, 0],
      },
    ],
  };

  const bedrockItemTexture = {
    resource_pack_name: 'onepiece_fruits_pack',
    texture_name: 'atlas.items',
    texture_data: textureData,
  };

  return [
    {
      path: 'resourcepack/java/pack.mcmeta',
      language: 'json',
      category: 'resourcepack',
      description: 'Khai báo gói tài nguyên Java Edition 26.3 (định dạng pack_format hiện đại).',
      content: JSON.stringify(
        {
          pack: {
            pack_format: 64,
            supported_formats: { min_inclusive: 46, max_inclusive: 99 },
            description: `${config.pluginName} Resource Pack (32 Devil Fruits & Haki)`,
          },
        },
        null,
        2
      ),
    },
    {
      path: 'resourcepack/java/assets/minecraft/items/blaze_rod.json',
      language: 'json',
      category: 'resourcepack',
      description: 'Mẫu Java 1.21.4+/26.3 range_dispatch ánh xạ CustomModelData cho các chiêu dùng Blaze Rod.',
      content: JSON.stringify(javaBlazeRodJson, null, 2),
    },
    {
      path: 'resourcepack/java/assets/minecraft/items/book.json',
      language: 'json',
      category: 'resourcepack',
      description: 'Ánh xạ CustomModelData cho Sách Tra Cứu Bách Khoa Trái Ác Quỷ.',
      content: JSON.stringify(javaBookJson, null, 2),
    },
    {
      path: 'resourcepack/geyser/custom_mappings/onepiece_mappings.json',
      language: 'json',
      category: 'resourcepack',
      description: 'File ánh xạ Geyser Custom Item API v2 đồng bộ toàn bộ 32 Trái, Chiêu, Haki & Sách cho Bedrock PE.',
      content: JSON.stringify(geyserV2Mapping, null, 2),
    },
    {
      path: 'resourcepack/bedrock/manifest.json',
      language: 'json',
      category: 'resourcepack',
      description: 'Manifest chuẩn của gói tài nguyên Bedrock (.mcpack) cho GeyserMC.',
      content: JSON.stringify(bedrockManifest, null, 2),
    },
    {
      path: 'resourcepack/bedrock/textures/item_texture.json',
      language: 'json',
      category: 'resourcepack',
      description: 'Bảng khai báo texture ảnh PNG cho toàn bộ Trái Ác Quỷ, Chiêu thức, Haki và Sách trên PE.',
      content: JSON.stringify(bedrockItemTexture, null, 2),
    },
  ];
}
