/** Window padding for transparent halo (future tooltip use). */
export const HALO_PX = 20

/** Avatar size clamp bounds. */
export const AVATAR_SIZE_MIN = 40
export const AVATAR_SIZE_MAX = 120

/** Konami code sequence. */
export const KONAMI = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  'b', 'a'
] as const

/** Rage-click threshold: N clicks within window ms triggers power move. */
export const RAGE_CLICK_COUNT = 5
export const RAGE_CLICK_WINDOW_MS = 1500
