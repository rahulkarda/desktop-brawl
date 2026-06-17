/**
 * Shared types crossing the main/renderer/preload boundary.
 */

// ──────────────────────────────────────────────────────────
// Characters
// ──────────────────────────────────────────────────────────

export type CharacterId =
  | 'batman'
  | 'hulk'
  | 'ironman'
  | 'deadpool'
  | 'spiderman'
  | 'goku'
  | 'crewmate'
  | 'pikachu'
  | 'doge'

export interface CharacterPhysics {
  /** Base horizontal run speed px/s. */
  runSpeed: number
  /** Fast run multiplier. */
  fastRunMult: number
  /** Gravity px/s². */
  gravity: number
  /** Bounce damping 0..1 (1 = no loss). */
  bounceDamping: number
  /** Whether this character sticks to walls (Spider-Man). */
  wallCrawl: boolean
  /** Initial upward jump velocity px/s. */
  jumpVy: number
}

export interface CharacterDef {
  id: CharacterId
  label: string
  /** Primary body fill colour. */
  color: string
  physics: CharacterPhysics
  /** Sound cue played on wall bounce. */
  bounceSound: BrawlSoundName
  /** Sound cue played on power move. */
  powerSound: BrawlSoundName
  /** Emoji displayed as power move particle. */
  powerEmoji: string
  /** Trail colour (CSS colour string or 'none'). */
  trailColor: string
}

// ──────────────────────────────────────────────────────────
// Settings
// ──────────────────────────────────────────────────────────

export interface AppSettings {
  avatarSize: number
  avatarPosition: { x: number; y: number } | null
  characterId: CharacterId
  showOnAllSpaces: boolean
  mute: boolean
  volume: number
  openAtLogin: boolean
}

export const DEFAULT_SETTINGS: AppSettings = {
  avatarSize: 64,
  avatarPosition: null,
  characterId: 'batman',
  showOnAllSpaces: true,
  mute: false,
  volume: 0.6,
  openAtLogin: false
}

// ──────────────────────────────────────────────────────────
// Fun mode / battle
// ──────────────────────────────────────────────────────────

export interface FunFrame {
  rotateDeg: number
  scaleX: number
  scaleY: number
  /** Visual mood hint for avatar rendering. */
  mood: 'excited' | 'dizzy' | 'rage' | 'power' | 'crawl'
}

export interface AvatarLayout {
  slotInsetX: number
  slotInsetY: number
  windowWidth: number
  windowHeight: number
  avatarSize: number
}

export type AvatarAnimState = 'idle' | 'play' | 'rage' | 'power' | 'sleep' | 'time-idle'

// ──────────────────────────────────────────────────────────
// Battle mode
// ──────────────────────────────────────────────────────────

export interface BattleFighter {
  id: string          // nanoid
  characterId: CharacterId
  windowId: number    // BrowserWindow id
}

export interface BattleFrame {
  id: string
  x: number
  y: number
  rotateDeg: number
  scaleX: number
  scaleY: number
  mood: FunFrame['mood']
}

// ──────────────────────────────────────────────────────────
// Sounds
// ──────────────────────────────────────────────────────────

export type BrawlSoundName =
  | 'wall-bounce'
  | 'batman-power'
  | 'hulk-smash'
  | 'ironman-blast'
  | 'deadpool-quip'
  | 'spiderman-thwip'
  | 'goku-kamehameha'
  | 'crewmate-vent'
  | 'pikachu-thunder'
  | 'doge-wow'
  | 'chaos-start'
  | 'battle-clash'
  | 'power-move'
