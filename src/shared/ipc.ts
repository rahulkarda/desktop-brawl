/** Centralized IPC channel names — single source of truth for main + preload + renderer. */

export const IPC = {
  // ─── Settings ───────────────────────────────────────
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  SETTINGS_CHANGED: 'settings:changed',

  // ─── Avatar window ─────────────────────────────────
  AVATAR_RESIZE: 'avatar:resize',
  AVATAR_DRAG_START: 'avatar:drag-start',
  AVATAR_DRAG_TO: 'avatar:drag-to',
  AVATAR_DRAG_END: 'avatar:drag-end',
  AVATAR_CONTEXT_MENU: 'avatar:context-menu',
  AVATAR_LAYOUT: 'avatar:layout',
  AVATAR_GET_LAYOUT: 'avatar:get-layout',

  // ─── Play / fun mode ────────────────────────────────
  AVATAR_FUN_TOGGLE: 'avatar:fun-toggle',
  AVATAR_FUN_STATE: 'avatar:fun-state',
  AVATAR_FUN_FRAME: 'avatar:fun-frame',

  // ─── Character ──────────────────────────────────────
  CHARACTER_SET: 'character:set',
  CHARACTER_CHANGED: 'character:changed',
  PICKER_OPEN: 'picker:open',
  PICKER_CLOSE: 'picker:close',

  // ─── Interactions ───────────────────────────────────
  AVATAR_RAGE_CLICK: 'avatar:rage-click',         // renderer → main: user clicked fast
  AVATAR_POWER_MOVE: 'avatar:power-move',         // broadcast: trigger signature move anim
  AVATAR_SCREEN_SHAKE: 'avatar:screen-shake',     // broadcast: shake the screen (Hulk)
  AVATAR_TRAIL_FRAME: 'avatar:trail-frame',       // broadcast: per-frame trail particle pos
  AVATAR_PLAY_SOUND: 'avatar:play-sound',         // broadcast: renderer plays named sound
  AVATAR_ANIM_STATE: 'avatar:anim-state',         // broadcast: idle|play|rage|power|sleep

  // ─── Battle mode ────────────────────────────────────
  BATTLE_START: 'battle:start',
  BATTLE_STOP: 'battle:stop',
  BATTLE_STATE: 'battle:state',                   // broadcast: { active, fighters }
  BATTLE_FRAME: 'battle:frame',                   // broadcast: { id, x, y, rotateDeg, scaleX, scaleY }
  BATTLE_DRAG_START: 'battle:drag-start',         // renderer → main: { fid, screenX, screenY }
  BATTLE_DRAG_TO: 'battle:drag-to',               // renderer → main: { fid, screenX, screenY }
  BATTLE_DRAG_END: 'battle:drag-end',             // renderer → main: { fid }

  // ─── Chaos mode ─────────────────────────────────────
  CHAOS_START: 'chaos:start',
  CHAOS_STOP: 'chaos:stop',
  CHAOS_STATE: 'chaos:state',                     // broadcast: { active }

  // ─── App ────────────────────────────────────────────
  APP_QUIT: 'app:quit'
} as const

export type IpcChannel = (typeof IPC)[keyof typeof IPC]
