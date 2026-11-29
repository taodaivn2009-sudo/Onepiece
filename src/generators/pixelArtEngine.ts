import { PLAYABLE_FRUITS } from '../data/pdfFruitsCatalog';
import { PluginConfig } from '../data/pluginConfig';

export interface TextureAssetItem {
  key: string;
  label: string;
  subtitle: string;
  group: 'fruit' | 'skill' | 'utility';
  material: string;
  customModelData: number;
  javaModelPath: string;
  bedrockIdentifier: string;
  pngBytes: Uint8Array;
}

type RGB = [number, number, number];
type RGBA = [number, number, number, number];

// ============================================================================
// Pure TypeScript RGBA PNG Encoder (Spec-compliant, works in Browser & Node)
// ============================================================================
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function adler32(buf: Uint8Array): number {
  let a = 1;
  let b = 0;
  const MOD = 65521;
  for (let i = 0; i < buf.length; i++) {
    a = (a + buf[i]) % MOD;
    b = (b + a) % MOD;
  }
  return ((b << 16) | a) >>> 0;
}

function writeU32BE(out: Uint8Array, offset: number, value: number) {
  out[offset] = (value >>> 24) & 0xff;
  out[offset + 1] = (value >>> 16) & 0xff;
  out[offset + 2] = (value >>> 8) & 0xff;
  out[offset + 3] = value & 0xff;
}

function makeChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  writeU32BE(chunk, 0, data.length);
  chunk[4] = type.charCodeAt(0);
  chunk[5] = type.charCodeAt(1);
  chunk[6] = type.charCodeAt(2);
  chunk[7] = type.charCodeAt(3);
  chunk.set(data, 8);
  const crc = crc32(chunk.subarray(4, 8 + data.length));
  writeU32BE(chunk, 8 + data.length, crc);
  return chunk;
}

function zlibUncompressed(raw: Uint8Array): Uint8Array {
  const maxBlock = 65535;
  const numBlocks = Math.max(1, Math.ceil(raw.length / maxBlock));
  const out = new Uint8Array(2 + raw.length + numBlocks * 5 + 4);
  let pos = 0;
  // Standard zlib header (CMF=0x78 deflate 32k, FLG=0x01 check bits)
  out[pos++] = 0x78;
  out[pos++] = 0x01;

  let offset = 0;
  for (let i = 0; i < numBlocks; i++) {
    const remaining = raw.length - offset;
    const len = Math.min(maxBlock, remaining);
    const isFinal = i === numBlocks - 1 ? 1 : 0;
    out[pos++] = isFinal;
    out[pos++] = len & 0xff;
    out[pos++] = (len >>> 8) & 0xff;
    const nlen = ~len & 0xffff;
    out[pos++] = nlen & 0xff;
    out[pos++] = (nlen >>> 8) & 0xff;
    out.set(raw.subarray(offset, offset + len), pos);
    pos += len;
    offset += len;
  }

  writeU32BE(out, pos, adler32(raw));
  return out;
}

export function encodeRGBAtoPNG(width: number, height: number, pixels: Uint8Array): Uint8Array {
  const stride = width * 4;
  const raw = new Uint8Array(height * (1 + stride));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + stride)] = 0; // Filter type 0 (None)
    raw.set(pixels.subarray(y * stride, (y + 1) * stride), y * (1 + stride) + 1);
  }

  const ihdr = new Uint8Array(13);
  writeU32BE(ihdr, 0, width);
  writeU32BE(ihdr, 4, height);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const cIHDR = makeChunk('IHDR', ihdr);
  const cIDAT = makeChunk('IDAT', zlibUncompressed(raw));
  const cIEND = makeChunk('IEND', new Uint8Array(0));

  const png = new Uint8Array(sig.length + cIHDR.length + cIDAT.length + cIEND.length);
  let p = 0;
  png.set(sig, p); p += sig.length;
  png.set(cIHDR, p); p += cIHDR.length;
  png.set(cIDAT, p); p += cIDAT.length;
  png.set(cIEND, p);
  return png;
}

export function bytesToDataUrl(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:image/png;base64,${btoa(binary)}`;
}

// ============================================================================
// Pixel Canvas Helpers (16x16 Vanilla Minecraft style)
// ============================================================================
class PixelGrid {
  readonly size: number;
  readonly data: Uint8Array;

  constructor(size: number) {
    this.size = size;
    this.data = new Uint8Array(size * size * 4);
  }

  set(x: number, y: number, c: RGBA) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    if (xi < 0 || yi < 0 || xi >= this.size || yi >= this.size) return;
    const idx = (yi * this.size + xi) * 4;
    this.data[idx] = c[0];
    this.data[idx + 1] = c[1];
    this.data[idx + 2] = c[2];
    this.data[idx + 3] = c[3];
  }

  getAlpha(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.size || y >= this.size) return 0;
    return this.data[(y * this.size + x) * 4 + 3];
  }

  fillFromMask(mask: string[], palette: Record<string, RGBA>) {
    for (let y = 0; y < mask.length && y < this.size; y++) {
      const row = mask[y];
      for (let x = 0; x < row.length && x < this.size; x++) {
        const ch = row[x];
        if (ch !== '.' && ch !== ' ' && palette[ch]) {
          this.set(x, y, palette[ch]);
        }
      }
    }
  }

  toPNG(): Uint8Array {
    return encodeRGBAtoPNG(this.size, this.size, this.data);
  }
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function shade(rgb: RGB, factor: number, alpha = 255): RGBA {
  return [
    clampByte(rgb[0] * factor),
    clampByte(rgb[1] * factor),
    clampByte(rgb[2] * factor),
    alpha,
  ];
}

function mix(a: RGB, b: RGB, t: number, alpha = 255): RGBA {
  return [
    clampByte(a[0] + (b[0] - a[0]) * t),
    clampByte(a[1] + (b[1] - a[1]) * t),
    clampByte(a[2] + (b[2] - a[2]) * t),
    alpha,
  ];
}

// ============================================================================
// Fruit Palettes & Templates (All 32 Playable Devil Fruits)
// ============================================================================
interface FruitVisualSpec {
  primary: RGB;
  secondary: RGB;
  stem: RGB;
  shape: 'sphere' | 'heart' | 'flame' | 'crystal' | 'melon' | 'vortex' | 'dragon' | 'crown';
}

const FRUIT_VISUALS: Record<string, FruitVisualSpec> = {
  // 10 Logia
  mera_mera: { primary: [242, 108, 25], secondary: [255, 206, 56], stem: [96, 165, 58], shape: 'flame' },
  goro_goro: { primary: [65, 195, 255], secondary: [255, 240, 102], stem: [48, 128, 196], shape: 'crystal' },
  hie_hie: { primary: [110, 218, 255], secondary: [222, 248, 255], stem: [58, 142, 196], shape: 'crystal' },
  pika_pika: { primary: [255, 224, 72], secondary: [255, 252, 204], stem: [186, 148, 32], shape: 'crown' },
  magu_magu: { primary: [198, 42, 24], secondary: [255, 138, 28], stem: [68, 42, 42], shape: 'flame' },
  moku_moku: { primary: [168, 178, 190], secondary: [226, 232, 240], stem: [98, 108, 122], shape: 'sphere' },
  suna_suna: { primary: [216, 178, 108], secondary: [245, 222, 164], stem: [138, 104, 52], shape: 'melon' },
  yami_yami: { primary: [92, 40, 132], secondary: [38, 18, 56], stem: [58, 138, 72], shape: 'vortex' },
  gasu_gasu: { primary: [158, 102, 228], secondary: [122, 242, 168], stem: [74, 150, 92], shape: 'vortex' },
  yuki_yuki: { primary: [224, 242, 254], secondary: [164, 214, 242], stem: [86, 152, 188], shape: 'crystal' },
  // 10 Zoan
  neko_leopard: { primary: [226, 164, 58], secondary: [94, 56, 28], stem: [92, 152, 54], shape: 'melon' },
  tori_falcon: { primary: [176, 132, 92], secondary: [240, 224, 194], stem: [84, 136, 62], shape: 'sphere' },
  inu_wolf: { primary: [124, 134, 152], secondary: [204, 214, 228], stem: [76, 122, 68], shape: 'sphere' },
  ushi_giraffe: { primary: [232, 182, 66], secondary: [148, 74, 34], stem: [98, 156, 52], shape: 'melon' },
  ryu_pteranodon: { primary: [82, 44, 56], secondary: [232, 92, 44], stem: [110, 62, 52], shape: 'flame' },
  zou_mammoth: { primary: [142, 104, 78], secondary: [232, 222, 196], stem: [92, 132, 58], shape: 'melon' },
  tori_phoenix: { primary: [42, 196, 232], secondary: [255, 220, 86], stem: [48, 146, 184], shape: 'flame' },
  uo_seiryu: { primary: [36, 168, 214], secondary: [88, 238, 198], stem: [238, 186, 52], shape: 'dragon' },
  hito_daibutsu: { primary: [246, 196, 48], secondary: [255, 240, 148], stem: [176, 122, 24], shape: 'crown' },
  inu_okuchi: { primary: [124, 212, 244], secondary: [246, 250, 255], stem: [92, 152, 218], shape: 'crystal' },
  // 12 Paramecia
  gomu_gomu: { primary: [142, 74, 206], secondary: [198, 138, 248], stem: [92, 168, 66], shape: 'sphere' },
  ope_ope: { primary: [228, 52, 76], secondary: [255, 144, 164], stem: [88, 168, 66], shape: 'heart' },
  gura_gura: { primary: [188, 218, 242], secondary: [255, 255, 255], stem: [94, 136, 178], shape: 'crown' },
  ito_ito: { primary: [242, 238, 246], secondary: [246, 126, 186], stem: [192, 74, 132], shape: 'sphere' },
  zushi_zushi: { primary: [126, 72, 188], secondary: [194, 142, 255], stem: [84, 52, 136], shape: 'vortex' },
  mochi_mochi: { primary: [244, 236, 224], secondary: [232, 182, 198], stem: [154, 114, 88], shape: 'melon' },
  nikyu_nikyu: { primary: [244, 138, 176], secondary: [255, 218, 232], stem: [148, 86, 108], shape: 'heart' },
  bari_bari: { primary: [82, 228, 192], secondary: [188, 255, 238], stem: [48, 158, 134], shape: 'crystal' },
  doku_doku: { primary: [148, 42, 178], secondary: [212, 92, 242], stem: [88, 152, 62], shape: 'vortex' },
  bomu_bomu: { primary: [74, 78, 88], secondary: [246, 128, 42], stem: [238, 188, 56], shape: 'flame' },
  mero_mero: { primary: [242, 94, 156], secondary: [255, 196, 224], stem: [104, 166, 72], shape: 'heart' },
  yomi_yomi: { primary: [72, 198, 186], secondary: [216, 246, 242], stem: [68, 92, 106], shape: 'vortex' },
};

const FRUIT_MASKS: Record<FruitVisualSpec['shape'], string[]> = {
  sphere: [
    '........OO......',
    '.......OSSO.....',
    '........OS......',
    '.....OOOOOO.....',
    '...OOHHHBBBOO...',
    '..OHHBSBBBSBBO..',
    '..OHBSSBBSBBBO..',
    '.OBBBBBBBSSBDBO.',
    '.OBBSBBBBBBSBDO.',
    '.OBBSSBBBSBBDDO.',
    '..OBBBSSBBBDDDO.',
    '..OBBBBBBBDDDDO.',
    '...OOBBBDDDDDO..',
    '.....OODDDDDO...',
    '.......OOOO.....',
    '................',
  ],
  heart: [
    '.......OO.......',
    '......OSSO......',
    '.......OS.......',
    '..OOOO....OOOO..',
    '.OHHHBO..OBBBBO.',
    'OHHBSBBOOBBSBBBO',
    'OHBSSBBBBBBSSPDO',
    'OBBBBBBBBBBBBDDO',
    'OBBSBBBBBBBSBDDO',
    '.OBBSSBBBBBBDDDO',
    '..OBBBBBBBBDDDO.',
    '...OBBBBSSDDDO..',
    '....OBBBBBDDDO..',
    '.....OOBBDDDO...',
    '.......OODDO....',
    '........OO......',
  ],
  flame: [
    '.......OO.......',
    '......OSSO......',
    '....O..OS..O....',
    '...OHOOOOOOHO...',
    '...OHHBBBBHHO...',
    '..OOHBSBBBSBHO..',
    '.OHBBSSBBBSSBBO.',
    '.OBBBBBBBBBBBDO.',
    '.OBBSBBBBBBBSDO.',
    '.OBBSSBBBSBBDDO.',
    '..OBBBSSBBDDDDO.',
    '..OOBBBBBBDDDO..',
    '...OOBBBDDDDO...',
    '.....OODDDDO....',
    '.......OOOO.....',
    '................',
  ],
  crystal: [
    '.......OO.......',
    '......OSSO......',
    '......OOS.......',
    '.....OOHHOO.....',
    '....OHHBBBBO....',
    '...OHBBSBBBBO...',
    '..OHBBSSBBBBDO..',
    '.OHBBBBBBBSSDDO.',
    '.OBBSBBBBBBSDDO.',
    '..OBBSSBBBDDDO..',
    '...OBBBBBDDDDO..',
    '....OBBBDDDDO...',
    '.....OBBDDDDO...',
    '......OODDDO....',
    '.......OODO.....',
    '........OO......',
  ],
  melon: [
    '.......OO.......',
    '......OSSO......',
    '.......OS.......',
    '....OOOOOOOO....',
    '..OOHHBBBBBBBO..',
    '.OHHBSBBBBBSBBO.',
    '.OHBBSSBBBBSSBDO',
    '.OBBBBBBBBBBBBDO',
    '.OBBSBBSSBBBSBDO',
    '.OBBSSBBBBBBBDDO',
    '.OBBBBBBBBBDDDDO',
    '..OBBSSBDDDDDDO.',
    '...OOBBBDDDDDO..',
    '.....OODDDDDO...',
    '.......OOOO.....',
    '................',
  ],
  vortex: [
    '.......OO.......',
    '......OSSO......',
    '.....OOOS.......',
    '....OOBBBBOO....',
    '...OHBSSSBBBO...',
    '..OHBSBBBSBBBO..',
    '.OBBBSBHBSBBBDO.',
    '.OBBSBBBBBSBBDO.',
    '.OBBBSBBBSBBDDO.',
    '.OBBBSSSSBBBDDO.',
    '..OBBBBBBBDDDDO.',
    '..OOBBSSSDDDDO..',
    '...OOBBBDDDDO...',
    '.....OODDDDO....',
    '.......OOOO.....',
    '................',
  ],
  dragon: [
    '.......OO.......',
    '......OSSO......',
    '....OO.OS.OO....',
    '...OSSO..OSSO...',
    '..OOHHBBBBBBBO..',
    '.OHBBSBBBSBBBBO.',
    '.OBBSSBBSBBSSBDO',
    '.OBBSBBBSBBBSBDO',
    '.OBBSSBBSBBSSDDO',
    '.OBBSBBBSBBBDDDO',
    '..OBBSSBBSBDDDO.',
    '..OOBBBBBDDDDO..',
    '...OOBBBDDDDO...',
    '.....OODDDDO....',
    '.......OOOO.....',
    '................',
  ],
  crown: [
    '....O..OO..O....',
    '...OHOOSSOOHO...',
    '...OHHBBBBHHO...',
    '...OOBBBBBBOO...',
    '..OHHBSBBBSBBO..',
    '.OHBBSSBBBSSBBO.',
    '.OBBBBBBBBBBBDO.',
    '.OBBSBBHHBBBSDO.',
    '.OBBSSBBBBBSDDO.',
    '.OBBBBBBBBBDDDO.',
    '..OBBSSSBBDDDO..',
    '..OOBBBBBDDDDO..',
    '...OOBBBDDDDO...',
    '.....OODDDDO....',
    '.......OOOO.....',
    '................',
  ],
};

function renderDevilFruitPNG(spec: FruitVisualSpec): Uint8Array {
  const g = new PixelGrid(16);
  const mask = FRUIT_MASKS[spec.shape];
  const palette: Record<string, RGBA> = {
    O: shade(spec.primary, 0.24),
    D: shade(spec.primary, 0.65),
    B: [...spec.primary, 255],
    H: mix(spec.primary, [255, 255, 255], 0.42),
    S: [...spec.secondary, 255],
    P: shade(spec.primary, 0.5),
  };
  // Stem color on top 3 rows
  g.fillFromMask(mask, palette);
  for (let y = 0; y <= 3; y++) {
    const row = mask[y];
    for (let x = 0; x < 16; x++) {
      if (row[x] === 'S' && y <= 2) {
        g.set(x, y, [...spec.stem, 255]);
      } else if (row[x] === 'O' && y <= 2) {
        g.set(x, y, shade(spec.stem, 0.35));
      }
    }
  }
  return g.toPNG();
}

// ============================================================================
// Skill Icon Templates (14 Combat Archetypes tinted to Fruit Palette)
// ============================================================================
type SkillArchetype =
  | 'fist'
  | 'beam'
  | 'barrage'
  | 'meteor'
  | 'lightning'
  | 'ice'
  | 'wave'
  | 'blade'
  | 'shield'
  | 'dash'
  | 'zoan'
  | 'poison'
  | 'heart'
  | 'vortex';

const SKILL_MASKS: Record<SkillArchetype, string[]> = {
  fist: [
    '................',
    '....OOOOOOOO....',
    '...OHHBBBBBBBO..',
    '..OHBBOOBBOOBBO.',
    '..OHBBOOBBOOBDO.',
    '..OBBBBBBBBBBDO.',
    '..OBBSSSSBBBDDO.',
    '..OBBBBBBBBBDDDO',
    '...OBBHHHBBDDDO.',
    '...OBBBBBBBDDDO.',
    '....OOBBBBBDDDO.',
    '.....OBBBBDDDO..',
    '.....OBBBDDDDO..',
    '.....OODDDDDDO..',
    '......OOOOOOO...',
    '................',
  ],
  beam: [
    '................',
    '............OO..',
    '...........OHSO.',
    '..........OHSSO.',
    '.........OHBSSO.',
    '........OHBBBO..',
    '......OOHBBBO...',
    '.....OHBSSBBO...',
    '....OHBSSBBO....',
    '...OHBBSSBO.....',
    '..OHBBSSBO......',
    '.OOBBBDBO.......',
    '.OOBBDDO........',
    '..OODDO.........',
    '...OOO..........',
    '................',
  ],
  barrage: [
    '................',
    '..OOOO..........',
    '.OHBBBO....OOOO.',
    '.OBSSBDO..OHBBBO',
    '..OODDO...OBSSDO',
    '...........OODO.',
    '.....OOOO.......',
    '....OHBBBO......',
    '....OBSSBDDO....',
    '.....OODDDDO....',
    '.OOOO......OOOO.',
    'OHBBBO....OHBBBO',
    'OBSSBDO...OBSSDO',
    '.OODDO.....OODO.',
    '................',
    '................',
  ],
  meteor: [
    '..........OO....',
    '........OOHSO...',
    '.......OHBSSO...',
    '......OHBBBO....',
    '....OOHBBBOO....',
    '...OHBBBBBBBO...',
    '..OHBBSSSSBBBO..',
    '..OBBSHHHHSBDO..',
    '.OBBSHSSSSSBDDO.',
    '.OBBBSSSSBBBDDO.',
    '.OBBBBBBBBBDDDO.',
    '..OBBBBBBBDDDO..',
    '..OOBBBBBDDDO...',
    '...OODDDDDDO....',
    '.....OOOOOO.....',
    '................',
  ],
  lightning: [
    '................',
    '........OOOOO...',
    '.......OHHHBO...',
    '......OHBBBO....',
    '.....OHBSSO.....',
    '....OHBSSBBO....',
    '...OHBSSSSBBO...',
    '...OOBBBSSBBDO..',
    '.......OHBBDDO..',
    '......OHBBDO....',
    '.....OHBSBO.....',
    '....OHBBDO......',
    '...OHBDDO.......',
    '...OBDDO........',
    '...OODO.........',
    '....OO..........',
  ],
  ice: [
    '.......OO.......',
    '......OHSO......',
    '.....OHBSSO.....',
    '....OHBBBSBO....',
    '...OHBBSSBBDO...',
    '..OHBBSBBSBBDO..',
    '...OOBBSSBBDDO..',
    '.....OBBBBDDO...',
    '.....OBBSBDDO...',
    '.....OBBSBDDO...',
    '.....OBBBBDDO...',
    '......OBBDDO....',
    '......OBBDDO....',
    '.......OBDO.....',
    '.......OODO.....',
    '........OO......',
  ],
  wave: [
    '................',
    '....OOOOOOOO....',
    '..OOHHBBBBBBBO..',
    '.OHBBBSSSSBBBBO.',
    '.OBBSO....OSBDO.',
    'OBBSO..OO..OSBDO',
    'OBBO..OHSO..OBDO',
    'OBBO..OSSO..OBDO',
    'OBBO..OSSO..OBDO',
    'OBBSO..OO..OSBDO',
    '.OBBSO....OSBDO.',
    '.OOBBBSSSSBBDDDO',
    '..OOBBBBBDDDDDO.',
    '....OODDDDDDO...',
    '......OOOOOO....',
    '................',
  ],
  blade: [
    '.............OO.',
    '............OHSO',
    '...........OHSSO',
    '..........OHBSSO',
    '.........OHBSBDO',
    '........OHBSBDO.',
    '.......OHBSBDO..',
    '......OHBSBDO...',
    '.....OHBSBDO....',
    '...OOHBSBDO.....',
    '..OSSOBBDO......',
    '...OOBBDO.......',
    '..OOBDDO........',
    '.OBBDOOO........',
    '.OODO...........',
    '..OO............',
  ],
  shield: [
    '................',
    '...OOOOOOOOOO...',
    '..OHHHHHHHHHHO..',
    '.OHBBBBBBBBBBBO.',
    '.OHBBSSSSSSBBDO.',
    '.OBBSBBBBBBBSDO.',
    '.OBBSBBHHBBBSDO.',
    '.OBBSBBHHBBBSDO.',
    '.OBBSBBBBBBBSDO.',
    '..OBBSSSSSSBDDO.',
    '..OBBBBBBBBDDDO.',
    '...OBBBBBBBDDDO.',
    '....OBBBBBDDDO..',
    '.....OOBBDDDO...',
    '.......OODDO....',
    '........OO......',
  ],
  dash: [
    '................',
    '.........OOOO...',
    '.......OOHHSSO..',
    '.....OOHBBSSBO..',
    '...OOHBBBSSBBO..',
    '.OOHBBBBSSBBDO..',
    '..OOBBBSSBBDO...',
    '....OOBBSBBDO...',
    '..OOHBBBBBBDO...',
    '.OHBBBSSBBDO....',
    '..OOBBBSSBO.....',
    '....OOBBBO......',
    '......OOBDO.....',
    '.......OODO.....',
    '................',
    '................',
  ],
  zoan: [
    '................',
    '..OO........OO..',
    '.OHBO......OBHO.',
    '.OHBBOOOOOOBBHO.',
    '..OBBBBBBBBBBO..',
    '..OBBHHBBHHBBO..',
    '.OBBHSOBBOSHBDO.',
    '.OBBBBBBBBBBBDO.',
    '.OBBBBSBBSBBBDO.',
    '..OBBBBSSBBBDDO.',
    '..OBBSBBBBBSDDO.',
    '...OBBSSSSBDDDO.',
    '....OBBBBBDDDO..',
    '.....OODDDDDO...',
    '.......OOOO.....',
    '................',
  ],
  poison: [
    '................',
    '....OOOOOOOO....',
    '...OHHBBBBBBBO..',
    '..OHBBBBBBBBBBBO',
    '..OBBBOOBBOOBBDO',
    '..OBBSOOBBOSBBDO',
    '..OBBBBBBBBBBBDO',
    '...OBBBBSBBBBDO.',
    '...OOBBBBBBBDDDO',
    '....OBOBOBOBDDO.',
    '....OBOBOBOBDDO.',
    '.....OOBBBBDDO..',
    '..OO...OOOO..OO.',
    '.OSSO.......OSSO',
    '..OO.........OO.',
    '................',
  ],
  heart: [
    '................',
    '................',
    '..OOOO....OOOO..',
    '.OHHHBO..OBBBBO.',
    'OHHBSBBOOBBSBBBO',
    'OHBSSBBBBBBSSBDO',
    'OBBBBBBBBBBBBDDO',
    'OBBBBBBBBBBBBDDO',
    '.OBBBBBBBBBDDDDO',
    '..OBBBBBBBBDDDO.',
    '...OBBBBBBBDDDO.',
    '....OBBBBBDDDO..',
    '.....OOBBDDDO...',
    '.......OODDO....',
    '........OO......',
    '................',
  ],
  vortex: [
    '................',
    '.....OOOOOO.....',
    '...OOHHBBBBBO...',
    '..OHBBSSSSBBBO..',
    '.OHBSO....OSBBO.',
    '.OBBS.OOOO.SBDO.',
    '.OBBS.OHSO.SBDO.',
    '.OBBS.OSSO.SBDO.',
    '.OBBS.OOOO.SBDO.',
    '.OBBSO....OSBDO.',
    '..OBBBSSSSBBDDO.',
    '...OOBBBBBDDDO..',
    '.....OODDDDDO...',
    '.......OOOO.....',
    '................',
    '................',
  ],
};

function inferSkillArchetype(skillId: string): SkillArchetype {
  const id = skillId.toLowerCase();
  if (id.includes('hybrid') || id.includes('gear4') || id.includes('gear5') || id.includes('awakening') || id.includes('amaru') || id.includes('demonform') || id.includes('monster') || id.includes('flameclouds')) return 'zoan';
  if (id.includes('gear3') || id.includes('bajrang')) return 'fist';
  if (id.includes('gear2') || id.includes('lightform')) return 'dash';
  if (id.includes('meteor') || id.includes('ryusei') || id.includes('entei') || id.includes('bolo') || id.includes('karyudon') || id.includes('volcano') || id.includes('stomp')) return 'meteor';
  if (id.includes('elthor') || id.includes('vari') || id.includes('raimei') || id.includes('sango') || id.includes('raigo')) return 'lightning';
  if (id.includes('ice') || id.includes('partisan') || id.includes('glacier') || id.includes('yuki') || id.includes('frost')) return 'ice';
  if (id.includes('shield') || id.includes('bari') || id.includes('mirror') || id.includes('brand') || id.includes('sanctuary')) return 'shield';
  if (id.includes('gatling') || id.includes('barrage') || id.includes('yasakani') || id.includes('kaifu') || id.includes('rabi') || id.includes('claw') || id.includes('arrow') || id.includes('talon') || id.includes('rain') || id.includes('nosecannon') || id.includes('wrath') || id.includes('desertlapis') || id.includes('tsuppari') || id.includes('hotarubi')) return 'barrage';
  if (id.includes('sword') || id.includes('spada') || id.includes('amanedachi') || id.includes('gamma') || id.includes('soulsolid') || id.includes('fivecolor') || id.includes('tabira') || id.includes('hanauta') || id.includes('rankyaku') || id.includes('meigo') || id.includes('barjan')) return 'blade';
  if (id.includes('flash') || id.includes('dive') || id.includes('skywalk') || id.includes('dodge') || id.includes('repel') || id.includes('shambles') || id.includes('bluebird') || id.includes('pounce') || id.includes('flight') || id.includes('float') || id.includes('smokejet') || id.includes('astral') || id.includes('jetblast') || id.includes('stairs') || id.includes('kagero') || id.includes('fang')) return 'dash';
  if (id.includes('doku') || id.includes('venom') || id.includes('hydra') || id.includes('gasu') || id.includes('karakuni')) return 'poison';
  if (id.includes('mero') || id.includes('heal') || id.includes('painbubble') || id.includes('kiss')) return 'heart';
  if (id.includes('blackhole') || id.includes('room') || id.includes('press') || id.includes('whiteout') || id.includes('birdcage') || id.includes('trap') || id.includes('lullaby') || id.includes('vortex') || id.includes('dome') || id.includes('domain') || id.includes('whitevine') || id.includes('takt')) return 'vortex';
  if (id.includes('pillar') || id.includes('sables') || id.includes('seaquake') || id.includes('ursus') || id.includes('shockwave') || id.includes('stampede') || id.includes('kick') || id.includes('grounddeath') || id.includes('roar') || id.includes('aircrack') || id.includes('moonrush') || id.includes('tatsumaki')) return 'wave';
  if (id.includes('hiken') || id.includes('pistol') || id.includes('punch') || id.includes('daifunka') || id.includes('whiteblow') || id.includes('rokuogan') || id.includes('redhawk') || id.includes('palm')) return 'fist';
  return 'beam';
}

function renderSkillPNG(skillId: string, fruitSpec: FruitVisualSpec): Uint8Array {
  const g = new PixelGrid(16);
  const archetype = inferSkillArchetype(skillId);
  const mask = SKILL_MASKS[archetype];
  let primary = fruitSpec.primary;
  let secondary = fruitSpec.secondary;
  if (skillId === 'gomu_gear2') {
    primary = [232, 72, 92];
    secondary = [255, 218, 224];
  } else if (skillId === 'gomu_gear3') {
    primary = [62, 34, 46];
    secondary = [225, 168, 72];
  } else if (skillId === 'gomu_gear4') {
    primary = [34, 24, 38];
    secondary = [224, 36, 56];
  } else if (skillId === 'gomu_gear5' || skillId === 'gomu_bajrang') {
    primary = [242, 246, 255];
    secondary = [255, 220, 72];
  }
  const palette: Record<string, RGBA> = {
    O: shade(primary, 0.22),
    D: shade(primary, 0.62),
    B: [...primary, 255],
    H: mix(primary, [255, 255, 255], 0.48),
    S: [...secondary, 255],
  };
  g.fillFromMask(mask, palette);
  return g.toPNG();
}

// ============================================================================
// Utility Icons: 3 Haki + Encyclopedia Book + Creative Fruit Remover + Pack Icon
// ============================================================================
function renderHakiArmamentPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '................',
    '....OOOOOOOO....',
    '...OOHHHBBBOO...',
    '..OOBBSSSSBBBO..',
    '..OBBSBBBBBSBO..',
    '.OBBBOOBBBOOBBO.',
    '.OBBBBBBBBBBBDO.',
    '.OBBSSRBBBRSBDO.',
    '.OBBRRBBBBRRBDO.',
    '..OBBBBBBBBBDDDO',
    '..OOBBHHHHBBDDO.',
    '...OBBBBBBBDDDO.',
    '...OOBBBBBDDDDO.',
    '....OODDDDDDDO..',
    '......OOOOOOO...',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [14, 12, 20, 255],
    D: [34, 30, 46, 255],
    B: [56, 52, 72, 255],
    H: [112, 108, 138, 255],
    S: [220, 38, 62, 255],
    R: [255, 110, 128, 255],
  });
  return g.toPNG();
}

function renderHakiObservationPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '................',
    '.....OOOOOO.....',
    '...OOHHBBBBBO...',
    '..OHBBBBBBBBBO..',
    '.OHBBOOOOOOBBBO.',
    '.OBBOWWWWWWWBDO.',
    'OBBOWWSSSSWWBBDO',
    'OBBOWSSHHSSWBBDO',
    'OBBOWSSGGSSWBBDO',
    'OBBOWWSSSSWWBBDO',
    '.OBBOWWWWWWWBDO.',
    '.OOBBOOOOOOBBDO.',
    '..OOBBBBBBBBDO..',
    '...OODDDDDDDO...',
    '.....OOOOOO.....',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [12, 34, 52, 255],
    D: [24, 98, 136, 255],
    B: [42, 178, 218, 255],
    H: [168, 244, 255, 255],
    W: [240, 252, 255, 255],
    S: [18, 128, 186, 255],
    G: [255, 214, 68, 255],
  });
  return g.toPNG();
}

function renderHakiConquerorPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '.......OO.......',
    '......ORRO......',
    '.....ORBBRO.....',
    '..OO.ORBBRO.OO..',
    '.ORRROBBBBORRRO.',
    '..ORBBBBBBBBRO..',
    '...OBBGGGGGBO...',
    'OOORBBGWWGBBROOO',
    'ORBBBBGWWGBBBBRO',
    '...OBBGGGGGBO...',
    '..ORBBBBBBBBRO..',
    '.ORRROBBBBORRRO.',
    '..OO.ORBBRO.OO..',
    '.....ORBBRO.....',
    '......ORRO......',
    '.......OO.......',
  ];
  g.fillFromMask(mask, {
    O: [22, 6, 12, 255],
    B: [132, 14, 34, 255],
    R: [232, 36, 62, 255],
    G: [255, 198, 46, 255],
    W: [255, 248, 204, 255],
  });
  return g.toPNG();
}

function renderEncyclopediaBookPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '................',
    '...OOOOOOOOOO...',
    '..OGGGGGGGGGGO..',
    '.OGBBBBBBBBBBGO.',
    '.OGBPPPPPPPPBGO.',
    '.OGBPGGPPGGPBGO.',
    '.OGBPGPPPPGPBGO.',
    '.OGBPPGGGGPPBGO.',
    '.OGBPPGPGGPPBGO.',
    '.OGBPPPPPPPPBGO.',
    '.OGBBBBBBBBBBGO.',
    '.OGGGGGGGGGGGGO.',
    '..OOWWWWWWWWWWO.',
    '..OOBBBBBBRBBBO.',
    '...OOOOOOORRO...',
    '..........OO....',
  ];
  g.fillFromMask(mask, {
    O: [38, 22, 16, 255],
    G: [244, 192, 52, 255],
    B: [122, 54, 32, 255],
    P: [142, 72, 198, 255],
    W: [244, 236, 212, 255],
    R: [224, 48, 62, 255],
  });
  return g.toPNG();
}

/**
 * Vật phẩm Xóa Trái Ác Quỷ cho chế độ Sáng tạo: Đá Hải Lâu (Sea-Prism Stone Crystal)
 */
function renderCreativeFruitRemoverPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '.......OO.......',
    '......OHHO......',
    '.....OHBBHO.....',
    '....OHBBBBHO....',
    '...OHBBRRBBHO...',
    '..OHBBRBBRBBHO..',
    '.OHBBBRBBRBBBDO.',
    '.OBBBRBHHBRBBDO.',
    '.OBBBRBHHBRBBDO.',
    '.OBBBBRBBRBBDDO.',
    '..OBBBRBBRBBDDO.',
    '...OBBBRRBBDDDO.',
    '....OBBBBBDDDO..',
    '.....OOBBDDDO...',
    '......OODDDO....',
    '........OO......',
  ];
  g.fillFromMask(mask, {
    O: [12, 34, 42, 255],
    D: [26, 98, 114, 255],
    B: [48, 178, 194, 255],
    H: [162, 248, 255, 255],
    R: [245, 196, 62, 255],
  });
  return g.toPNG();
}

function renderSeaPrismEssencePNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '................',
    '......OOOO......',
    '.....OHHHHO.....',
    '....OHBBBSHO....',
    '...OHBBSSSBHO...',
    '..OHBSSSSSSBHO..',
    '..OBBSHHHSSBDO..',
    '.OBBBSHHHSSBBDO.',
    '.OBBBSSSSSSBBDO.',
    '..OBBBSSSSBBDO..',
    '..OOBBBBBBBDDDO.',
    '...OOBBBBBDDDO..',
    '....OOBBBDDDO...',
    '.....OODDDDO....',
    '.......OOOO.....',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [10, 42, 62, 255],
    D: [18, 92, 128, 255],
    B: [36, 168, 212, 255],
    S: [96, 232, 248, 255],
    H: [216, 252, 255, 255],
  });
  return g.toPNG();
}

function renderConquerorScrollPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '................',
    '...OOOOOOOOOO...',
    '..OGGGGGGGGGGO..',
    '..OOWWWWWWWWOO..',
    '...OWWRRRRWWDO..',
    '...OWRGGGGRODO..',
    '...OWRGWWGRODO..',
    '...OWRGGGGRODO..',
    '...OWWRRRRWWDO..',
    '...OWWBBBBWWDO..',
    '...OWWWWWWWWDO..',
    '..OOWWWWWWWWDDO.',
    '..OGGGGGGGGGGO..',
    '...OOOOOOOOOO...',
    '................',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [38, 12, 16, 255],
    G: [242, 186, 44, 255],
    W: [246, 234, 204, 255],
    D: [198, 174, 134, 255],
    R: [204, 24, 48, 255],
    B: [98, 16, 32, 255],
  });
  return g.toPNG();
}

function renderPirateDaggerPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '............OOO.',
    '...........OHHHO',
    '..........OHSSHO',
    '.........OHSSDO.',
    '........OHSSDO..',
    '.......OHSSDO...',
    '......OHSSDO....',
    '.....OHSSDO.....',
    '...OOGGSSO......',
    '..OGGGGBO.......',
    '...OORRO........',
    '..ORRBRO........',
    '.ORRBO..........',
    '.OGGO...........',
    '..OO............',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [22, 20, 28, 255],
    H: [236, 244, 252, 255],
    S: [176, 188, 202, 255],
    D: [108, 118, 134, 255],
    G: [236, 184, 48, 255],
    R: [196, 34, 44, 255],
    B: [110, 42, 26, 255],
  });
  return g.toPNG();
}

function renderFlintlockPistolPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '................',
    '................',
    '................',
    '.....OOOOOOOOOO.',
    '....OHSSSSSSSSSO',
    '....OODDDDDDDGGO',
    '...OGGWWWWWWOOO.',
    '..OWWBBWWWWBBO..',
    '..OWBBO.OOGGO...',
    '.OWBBO...OO.....',
    '.OWBO...........',
    '.OGGO...........',
    '..OO............',
    '................',
    '................',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [24, 18, 16, 255],
    H: [206, 214, 224, 255],
    S: [132, 140, 152, 255],
    D: [74, 80, 92, 255],
    G: [232, 180, 46, 255],
    W: [148, 86, 44, 255],
    B: [96, 52, 24, 255],
  });
  return g.toPNG();
}

function renderMarineMusketPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '.............OO.',
    '............OHHO',
    '...........OHSDO',
    '..........OHSDO.',
    '.........OHSDO..',
    '........OHSDO...',
    '.......OBBDO....',
    '......OWBBO.....',
    '.....OWWWBO.....',
    '....OWWGBO......',
    '...OWWWBO.......',
    '..OWWWBO........',
    '.OWWWBO.........',
    '.OOBBO..........',
    '..OOO...........',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [18, 22, 32, 255],
    H: [232, 240, 250, 255],
    S: [154, 166, 182, 255],
    D: [82, 92, 110, 255],
    B: [36, 114, 212, 255],
    W: [164, 102, 54, 255],
    G: [240, 194, 56, 255],
  });
  return g.toPNG();
}

function renderLeadBulletPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '................',
    '................',
    '.....OOOO.......',
    '....OHHSSO......',
    '...OHHSSSDDO....',
    '...OHSSSDDDO....',
    '....OSSDDDO.OOO.',
    '.....OOOO..OHHSO',
    '..OOOO....OHSSDO',
    '.OHHSSOO..OSSDDO',
    'OHHSSSDDO..OOOO.',
    'OHSSSDDDO.......',
    '.OSSDDDDO.......',
    '..OODDDDO.......',
    '....OOOO........',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [20, 22, 28, 255],
    H: [212, 220, 232, 255],
    S: [134, 144, 158, 255],
    D: [72, 78, 92, 255],
  });
  return g.toPNG();
}

function renderRaceOrbPNG(primary: RGBA, highlight: RGBA, dark: RGBA, core: RGBA): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '.....OOOOOO.....',
    '...OOHHHHHHOO...',
    '..OHHPPPPPPHHO..',
    '.OHPPCCPPPPHHDO.',
    '.OPPCWWCPPPPDDDO',
    'OPPCCWWCCPPPPDDO',
    'OPPPCCCCPPPPPDDO',
    'OPPPPPPPPPPPDDDO',
    'OPPPPPPPPPPPDDDO',
    'ODPPPPPPPPPPDDDO',
    '.ODPPPPPPPPDDDO.',
    '.OODPPPPPPDDDO..',
    '..OODDDDDDDDO...',
    '...OODDDDDDO....',
    '.....OOOOOO.....',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [18, 16, 28, 255],
    P: primary,
    H: highlight,
    D: dark,
    C: core,
    W: [255, 255, 255, 255],
  });
  return g.toPNG();
}

function renderRaceAwakeningPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '.......OO.......',
    '......OGGO......',
    '.....OGWWGO.....',
    '..OO.OGPPGO.OO..',
    '.OGGOGPWWPGOGGO.',
    '..OGPPWWWWPPGO..',
    '...OPWWGGWWPO...',
    'OOOGPWGWWGWPGOOO',
    'OGPPWWGWWGWWPPGO',
    '...OPWWGGWWPO...',
    '..OGPPWWWWPPGO..',
    '.OGGOGPWWPGOGGO.',
    '..OO.OGPPGO.OO..',
    '.....OGWWGO.....',
    '......OGGO......',
    '.......OO.......',
  ];
  g.fillFromMask(mask, {
    O: [28, 12, 38, 255],
    G: [255, 206, 52, 255],
    P: [176, 62, 245, 255],
    W: [255, 252, 232, 255],
  });
  return g.toPNG();
}

function renderRaceRerollTicketPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '................',
    '..OOOOOOOOOOOO..',
    '.OGGGGGGGGGGGGO.',
    '.OGWWWWWWWWWWGO.',
    '..OWWPPPPPPWWO..',
    '..OWPGGWWGGPWO..',
    '.OGWPGWWWWGPWGO.',
    '.OGWPGWPPWGPWGO.',
    '.OGWPGWWWWGPWGO.',
    '..OWPGGWWGGPWO..',
    '..OWWPPPPPPWWO..',
    '.OGWWWWWWWWWWGO.',
    '.OGGGGGGGGGGGGO.',
    '..OOOOOOOOOOOO..',
    '................',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [38, 18, 52, 255],
    G: [244, 192, 48, 255],
    W: [250, 242, 218, 255],
    P: [138, 54, 214, 255],
  });
  return g.toPNG();
}

function renderRaceMaterialPNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '.......OO.......',
    '......OHHO......',
    '.....OHCCHO.....',
    '....OHCCCCDO....',
    '...OHCCWWCCDO...',
    '..OHCCWWWWCCDO..',
    '.OHCCCWWWWCCCDO.',
    '.OCCCCWCCWCCCCO.',
    '..OCCCCCCCCDDO..',
    '...OCCCCCCDDDO..',
    '....OCCCCDDDO...',
    '.....OCCDDDO....',
    '......ODDDO.....',
    '.......OOO......',
    '................',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [18, 28, 48, 255],
    H: [184, 248, 255, 255],
    C: [62, 198, 236, 255],
    D: [28, 108, 168, 255],
    W: [255, 255, 255, 255],
  });
  return g.toPNG();
}

function renderFlameModeTogglePNG(): Uint8Array {
  const g = new PixelGrid(16);
  const mask = [
    '.......OO.......',
    '......ORRO......',
    '.....ORFYRO.....',
    '....ORFFYYRO....',
    '...ORFFYYFFRO...',
    '..ORFFYWWYFFRO..',
    '..ORFYWWWWYFRO..',
    '.ORFFYWWWWYFFRO.',
    '.ORFFYYWWYYFFRO.',
    '..ORFFYYYYFFRO..',
    '..OORFFFFFFROO..',
    '...OORRRRRROO...',
    '....OODDDDOO....',
    '.....OOOOOO.....',
    '................',
    '................',
  ];
  g.fillFromMask(mask, {
    O: [34, 10, 10, 255],
    D: [122, 22, 18, 255],
    R: [216, 46, 26, 255],
    F: [248, 126, 28, 255],
    Y: [255, 212, 58, 255],
    W: [255, 250, 216, 255],
  });
  return g.toPNG();
}

export function renderPackIcon64PNG(): Uint8Array {
  const g = new PixelGrid(64);
  // Deep ocean navy background with golden border
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const border = x < 3 || y < 3 || x >= 61 || y >= 61;
      const inner = x === 3 || y === 3 || x === 60 || y === 60;
      if (border) {
        g.set(x, y, [218, 158, 36, 255]);
      } else if (inner) {
        g.set(x, y, [78, 52, 16, 255]);
      } else {
        const shadeY = 14 + Math.floor((y / 64) * 18);
        g.set(x, y, [shadeY, shadeY + 12, shadeY + 34, 255]);
      }
    }
  }
  // Upscale Gomu Gomu fruit sprite 3x in center (48x48 centered at 8,8)
  const fruitMask = FRUIT_MASKS.sphere;
  const palette: Record<string, RGBA> = {
    O: [38, 16, 64, 255],
    D: [98, 46, 152, 255],
    B: [152, 82, 224, 255],
    H: [216, 168, 255, 255],
    S: [245, 194, 62, 255],
  };
  for (let my = 0; my < 16; my++) {
    for (let mx = 0; mx < 16; mx++) {
      const ch = fruitMask[my][mx];
      if (ch === '.' || ch === ' ') continue;
      let color = palette[ch];
      if (my <= 2 && ch === 'S') color = [96, 184, 72, 255];
      if (my <= 2 && ch === 'O') color = [34, 78, 26, 255];
      if (!color) continue;
      for (let dy = 0; dy < 3; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          g.set(8 + mx * 3 + dx, 8 + my * 3 + dy, color);
        }
      }
    }
  }
  return g.toPNG();
}

// ============================================================================
// Master Catalog Builder (All 162 Textures synced with PluginConfig)
// ============================================================================
export function generateAllTextureAssets(config: PluginConfig): TextureAssetItem[] {
  const assets: TextureAssetItem[] = [];

  // 1. Utility Items (3 Haki + Book + Creative Remover + Sea-Prism Essence + Conqueror Scroll)
  assets.push(
    {
      key: 'haki_armament',
      label: 'Haki Vũ Trang',
      subtitle: 'Bật/tắt đánh xuyên Logia · tăng sát thương',
      group: 'utility',
      material: 'NETHERITE_INGOT',
      customModelData: config.hakiCmds.armament,
      javaModelPath: 'onepiece:item/haki_armament',
      bedrockIdentifier: 'onepiece:haki_armament',
      pngBytes: renderHakiArmamentPNG(),
    },
    {
      key: 'haki_observation',
      label: 'Haki Quan Sát',
      subtitle: 'Né đòn tự động & Radar ActionBar',
      group: 'utility',
      material: 'ENDER_EYE',
      customModelData: config.hakiCmds.observation,
      javaModelPath: 'onepiece:item/haki_observation',
      bedrockIdentifier: 'onepiece:haki_observation',
      pngBytes: renderHakiObservationPNG(),
    },
    {
      key: 'haki_conqueror',
      label: 'Haki Bá Vương',
      subtitle: 'Bùng phát áp đảo diện rộng',
      group: 'utility',
      material: 'NETHER_STAR',
      customModelData: config.hakiCmds.conqueror,
      javaModelPath: 'onepiece:item/haki_conqueror',
      bedrockIdentifier: 'onepiece:haki_conqueror',
      pngBytes: renderHakiConquerorPNG(),
    },
    {
      key: 'encyclopedia_book',
      label: 'Sách Bách Khoa Trái Ác Quỷ',
      subtitle: 'Tra cứu 126 Trái Ác Quỷ One Piece',
      group: 'utility',
      material: 'BOOK',
      customModelData: config.hakiCmds.book,
      javaModelPath: 'onepiece:item/encyclopedia_book',
      bedrockIdentifier: 'onepiece:encyclopedia_book',
      pngBytes: renderEncyclopediaBookPNG(),
    },
    {
      key: 'fruit_remover',
      label: 'Đá Hải Lâu Tẩy Trái (Sáng Tạo)',
      subtitle: 'Chuột phải / Chạm giữ trong Creative để xóa Trái Ác Quỷ',
      group: 'utility',
      material: 'NETHERITE_SCRAP',
      customModelData: config.hakiCmds.fruitRemover,
      javaModelPath: 'onepiece:item/fruit_remover',
      bedrockIdentifier: 'onepiece:fruit_remover',
      pngBytes: renderCreativeFruitRemoverPNG(),
    },
    {
      key: 'seaprism_essence',
      label: 'Tinh Chất Đá Biển',
      subtitle: 'Mở GUI xác nhận 2 bước tẩy Trái Ác Quỷ (giữ nguyên Cấp, Thể Lực & Haki)',
      group: 'utility',
      material: 'PRISMARINE_CRYSTALS',
      customModelData: config.hakiCmds.seaprismEssence,
      javaModelPath: 'onepiece:item/seaprism_essence',
      bedrockIdentifier: 'onepiece:seaprism_essence',
      pngBytes: renderSeaPrismEssencePNG(),
    },
    {
      key: 'conqueror_scroll',
      label: 'Cuộn Thức Tỉnh Haki Bá Vương',
      subtitle: 'Rơi từ Boss & Rương Sự Kiện — dùng để thức tỉnh Haki Bá Vương',
      group: 'utility',
      material: 'PAPER',
      customModelData: config.hakiCmds.conquerorScroll,
      javaModelPath: 'onepiece:item/conqueror_scroll',
      bedrockIdentifier: 'onepiece:conqueror_scroll',
      pngBytes: renderConquerorScrollPNG(),
    },
    {
      key: 'pirate_dagger',
      label: 'Dao Hải Tặc',
      subtitle: 'Vũ khí cận chiến nhanh của Cướp Biển',
      group: 'utility',
      material: 'IRON_SWORD',
      customModelData: config.weaponCmds?.pirateDagger ?? 3201,
      javaModelPath: 'onepiece:item/pirate_dagger',
      bedrockIdentifier: 'onepiece:pirate_dagger',
      pngBytes: renderPirateDaggerPNG(),
    },
    {
      key: 'flintlock_pistol',
      label: 'Súng Lục Hỏa Mai Hải Tặc',
      subtitle: 'Súng cực hiếm rơi từ Xạ Thủ Cướp Biển & Tàu Hải Tặc — bắn bằng Đạn Chì',
      group: 'utility',
      material: 'CARROT_ON_A_STICK',
      customModelData: config.weaponCmds?.flintlockPistol ?? 3202,
      javaModelPath: 'onepiece:item/flintlock_pistol',
      bedrockIdentifier: 'onepiece:flintlock_pistol',
      pngBytes: renderFlintlockPistolPNG(),
    },
    {
      key: 'marine_musket',
      label: 'Súng Trường Hải Quân',
      subtitle: 'Súng tầm xa cực hiếm rơi từ Hải Quân & Chiến Hạm — bắn bằng Đạn Chì',
      group: 'utility',
      material: 'WARPED_FUNGUS_ON_A_STICK',
      customModelData: config.weaponCmds?.marineMusket ?? 3203,
      javaModelPath: 'onepiece:item/marine_musket',
      bedrockIdentifier: 'onepiece:marine_musket',
      pngBytes: renderMarineMusketPNG(),
    },
    {
      key: 'lead_bullet',
      label: 'Đạn Chì',
      subtitle: 'Đạn cực hiếm dùng cho Súng Hỏa Mai & Súng Trường Hải Quân',
      group: 'utility',
      material: 'IRON_NUGGET',
      customModelData: config.weaponCmds?.leadBullet ?? 3204,
      javaModelPath: 'onepiece:item/lead_bullet',
      bedrockIdentifier: 'onepiece:lead_bullet',
      pngBytes: renderLeadBulletPNG(),
    },
    {
      key: 'race_skill_1',
      label: 'Kỹ Năng Chủng Tộc I',
      subtitle: 'Kỹ năng mở khóa ở Cấp I (BASIC)',
      group: 'utility',
      material: 'EMERALD',
      customModelData: config.raceCmds?.raceSkill1 ?? 3301,
      javaModelPath: 'onepiece:item/race_skill_1',
      bedrockIdentifier: 'onepiece:race_skill_1',
      pngBytes: renderRaceOrbPNG([46, 204, 113, 255], [164, 248, 198, 255], [22, 118, 64, 255], [232, 255, 236, 255]),
    },
    {
      key: 'race_skill_2',
      label: 'Kỹ Năng Chủng Tộc II',
      subtitle: 'Kỹ năng mở khóa ở Cấp II (ADVANCED)',
      group: 'utility',
      material: 'DIAMOND',
      customModelData: config.raceCmds?.raceSkill2 ?? 3302,
      javaModelPath: 'onepiece:item/race_skill_2',
      bedrockIdentifier: 'onepiece:race_skill_2',
      pngBytes: renderRaceOrbPNG([42, 178, 238, 255], [166, 236, 255, 255], [20, 98, 156, 255], [222, 250, 255, 255]),
    },
    {
      key: 'race_skill_3',
      label: 'Kỹ Năng Chủng Tộc III',
      subtitle: 'Kỹ năng mở khóa ở Cấp III (ELITE)',
      group: 'utility',
      material: 'AMETHYST_SHARD',
      customModelData: config.raceCmds?.raceSkill3 ?? 3303,
      javaModelPath: 'onepiece:item/race_skill_3',
      bedrockIdentifier: 'onepiece:race_skill_3',
      pngBytes: renderRaceOrbPNG([178, 72, 238, 255], [230, 174, 255, 255], [102, 30, 156, 255], [248, 224, 255, 255]),
    },
    {
      key: 'race_awakening',
      label: 'Thức Tỉnh Chủng Tộc',
      subtitle: 'Trạng thái Thức Tỉnh tối thượng ở Cấp IV (AWAKENED)',
      group: 'utility',
      material: 'ECHO_SHARD',
      customModelData: config.raceCmds?.raceAwakening ?? 3304,
      javaModelPath: 'onepiece:item/race_awakening',
      bedrockIdentifier: 'onepiece:race_awakening',
      pngBytes: renderRaceAwakeningPNG(),
    },
    {
      key: 'race_reroll_ticket',
      label: 'Vé Đổi Chủng Tộc',
      subtitle: 'Dùng để đổi chủng tộc (giữ nguyên Mastery & Nhiệm vụ của tộc cũ)',
      group: 'utility',
      material: 'NAME_TAG',
      customModelData: config.raceCmds?.raceRerollTicket ?? 3305,
      javaModelPath: 'onepiece:item/race_reroll_ticket',
      bedrockIdentifier: 'onepiece:race_reroll_ticket',
      pngBytes: renderRaceRerollTicketPNG(),
    },
    {
      key: 'race_material',
      label: 'Nguyên Liệu Tiến Hóa Chủng Tộc',
      subtitle: 'Nguyên liệu dùng để tiến hóa Chủng Tộc lên Cấp II, III & IV',
      group: 'utility',
      material: 'QUARTZ',
      customModelData: config.raceCmds?.raceMaterial ?? 3306,
      javaModelPath: 'onepiece:item/race_material',
      bedrockIdentifier: 'onepiece:race_material',
      pngBytes: renderRaceMaterialPNG(),
    },
    {
      key: 'race_flame_toggle',
      label: 'Chuyển Trạng Thái Ngọn Lửa (Lunarian)',
      subtitle: 'Chuyển đổi giữa Defense Mode (Phòng Thủ) và Speed Mode (Tốc Độ)',
      group: 'utility',
      material: 'BLAZE_POWDER',
      customModelData: config.raceCmds?.raceFlameToggle ?? 3307,
      javaModelPath: 'onepiece:item/race_flame_toggle',
      bedrockIdentifier: 'onepiece:race_flame_toggle',
      pngBytes: renderFlameModeTogglePNG(),
    }
  );

  // 2. All 32 Playable Devil Fruits & 123 Skill Items
  for (const fruit of PLAYABLE_FRUITS) {
    const spec = fruit.playable!;
    const visual = FRUIT_VISUALS[spec.fruitId] ?? {
      primary: [160, 96, 224] as RGB,
      secondary: [248, 212, 92] as RGB,
      stem: [88, 168, 66] as RGB,
      shape: 'sphere' as const,
    };

    const fruitCmd = config.fruitCmds[spec.fruitId] ?? spec.defaultFruitCmd;
    assets.push({
      key: `fruit_${spec.fruitId}`,
      label: fruit.japaneseName,
      subtitle: `${fruit.vietnameseName} · ${fruit.owner}`,
      group: 'fruit',
      material: spec.fruitMaterial,
      customModelData: fruitCmd,
      javaModelPath: `onepiece:item/fruit_${spec.fruitId}`,
      bedrockIdentifier: `onepiece:fruit_${spec.fruitId}`,
      pngBytes: renderDevilFruitPNG(visual),
    });

    for (const sk of spec.skills) {
      const skillCmd = config.skillCmds[sk.id] ?? sk.defaultCmd;
      assets.push({
        key: `skill_${sk.id}`,
        label: sk.name,
        subtitle: `Chiêu của ${fruit.japaneseName} · CD ${sk.cooldownSec}s`,
        group: 'skill',
        material: sk.material,
        customModelData: skillCmd,
        javaModelPath: `onepiece:item/skill_${sk.id}`,
        bedrockIdentifier: `onepiece:skill_${sk.id}`,
        pngBytes: renderSkillPNG(sk.id, visual),
      });
    }
  }

  return assets;
}
