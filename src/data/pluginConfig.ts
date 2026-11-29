import { PLAYABLE_FRUITS } from './pdfFruitsCatalog';

export interface PluginConfig {
  pluginName: string;
  pluginVersion: string;
  paperApiVersion: string;
  autoResolvePaper263: boolean;
  chatPrefix: string;
  maxStamina: number;
  staminaRegenPerSec: number;
  armamentDrainPerSec: number;
  armamentDamageMultiplier: number;
  armamentDamageReduction: number;
  observationMaxDodges: number;
  observationRadarRange: number;
  conquerorCooldownSec: number;
  conquerorRadius: number;
  conquerorStaminaCost: number;
  waterSinkStrength: number;
  giveEncyclopediaBookOnJoin: boolean;
  giveHakiToggleItemsOnJoin: boolean;
  giveCreativeRemoverInCreative: boolean;
  useItemModelComponent: boolean;
  hakiCmds: {
    armament: number;
    observation: number;
    conqueror: number;
    book: number;
    fruitRemover: number;
    seaprismEssence: number;
    conquerorScroll: number;
  };
  weaponCmds: {
    pirateDagger: number;
    flintlockPistol: number;
    marineMusket: number;
    leadBullet: number;
  };
  raceCmds: {
    raceSkill1: number;
    raceSkill2: number;
    raceSkill3: number;
    raceAwakening: number;
    raceRerollTicket: number;
    raceMaterial: number;
    raceFlameToggle: number;
  };
  fruitCmds: Record<string, number>;
  skillCmds: Record<string, number>;
}

export function buildDefaultPluginConfig(): PluginConfig {
  const fruitCmds: Record<string, number> = {};
  const skillCmds: Record<string, number> = {};

  for (const entry of PLAYABLE_FRUITS) {
    if (!entry.playable) continue;
    fruitCmds[entry.playable.fruitId] = entry.playable.defaultFruitCmd;
    for (const sk of entry.playable.skills) {
      skillCmds[sk.id] = sk.defaultCmd;
    }
  }

  return {
    pluginName: 'OnePieceFruits',
    pluginVersion: '1.0.0',
    paperApiVersion: '26.3.build.265-stable',
    autoResolvePaper263: true,
    chatPrefix: '[OnePiece]',
    maxStamina: 100,
    staminaRegenPerSec: 8,
    armamentDrainPerSec: 5,
    armamentDamageMultiplier: 1.35,
    armamentDamageReduction: 0.25,
    observationMaxDodges: 3,
    observationRadarRange: 32,
    conquerorCooldownSec: 45,
    conquerorRadius: 12,
    conquerorStaminaCost: 45,
    waterSinkStrength: 0.14,
    giveEncyclopediaBookOnJoin: true,
    giveHakiToggleItemsOnJoin: true,
    giveCreativeRemoverInCreative: true,
    useItemModelComponent: false,
    hakiCmds: {
      armament: 3001,
      observation: 3002,
      conqueror: 3003,
      book: 3100,
      fruitRemover: 3101,
      seaprismEssence: 3102,
      conquerorScroll: 3103,
    },
    weaponCmds: {
      pirateDagger: 3201,
      flintlockPistol: 3202,
      marineMusket: 3203,
      leadBullet: 3204,
    },
    raceCmds: {
      raceSkill1: 3301,
      raceSkill2: 3302,
      raceSkill3: 3303,
      raceAwakening: 3304,
      raceRerollTicket: 3305,
      raceMaterial: 3306,
      raceFlameToggle: 3307,
    },
    fruitCmds,
    skillCmds,
  };
}
