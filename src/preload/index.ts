/**
 * Preload bridge — exposes typed window.api to all renderer processes.
 */
import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '@shared/ipc'
import type {
  AppSettings,
  AvatarLayout,
  FunFrame,
  CharacterId,
  BattleFrame
} from '@shared/types'

const api = {
  // ─── Settings ────────────────────────────────────────
  settings: {
    get: (): Promise<AppSettings> => ipcRenderer.invoke(IPC.SETTINGS_GET),
    update: (patch: Partial<AppSettings>): Promise<AppSettings> =>
      ipcRenderer.invoke(IPC.SETTINGS_UPDATE, patch),
    onChanged: (cb: (s: AppSettings) => void): (() => void) => {
      const fn = (_e: unknown, s: AppSettings): void => cb(s)
      ipcRenderer.on(IPC.SETTINGS_CHANGED, fn)
      return () => ipcRenderer.off(IPC.SETTINGS_CHANGED, fn)
    }
  },

  // ─── Avatar window ───────────────────────────────────
  avatar: {
    resize: (size: number): Promise<void> => ipcRenderer.invoke(IPC.AVATAR_RESIZE, size),
    dragStart: (x: number, y: number): Promise<void> =>
      ipcRenderer.invoke(IPC.AVATAR_DRAG_START, x, y),
    dragTo: (x: number, y: number): Promise<void> =>
      ipcRenderer.invoke(IPC.AVATAR_DRAG_TO, x, y),
    dragEnd: (): Promise<void> => ipcRenderer.invoke(IPC.AVATAR_DRAG_END),
    showContextMenu: (): Promise<void> => ipcRenderer.invoke(IPC.AVATAR_CONTEXT_MENU),
    getLayout: (): Promise<AvatarLayout | null> => ipcRenderer.invoke(IPC.AVATAR_GET_LAYOUT),
    onLayout: (cb: (l: AvatarLayout) => void): (() => void) => {
      const fn = (_e: unknown, l: AvatarLayout): void => cb(l)
      ipcRenderer.on(IPC.AVATAR_LAYOUT, fn)
      return () => ipcRenderer.off(IPC.AVATAR_LAYOUT, fn)
    },

    // ─── Fun mode ──────────────────────────────────────
    funToggle: (): Promise<boolean> => ipcRenderer.invoke(IPC.AVATAR_FUN_TOGGLE),
    onFunState: (cb: (state: { active: boolean }) => void): (() => void) => {
      const fn = (_e: unknown, s: { active: boolean }): void => cb(s)
      ipcRenderer.on(IPC.AVATAR_FUN_STATE, fn)
      return () => ipcRenderer.off(IPC.AVATAR_FUN_STATE, fn)
    },
    onFunFrame: (cb: (f: FunFrame) => void): (() => void) => {
      const fn = (_e: unknown, f: FunFrame): void => cb(f)
      ipcRenderer.on(IPC.AVATAR_FUN_FRAME, fn)
      return () => ipcRenderer.off(IPC.AVATAR_FUN_FRAME, fn)
    },

    // ─── Interactions ──────────────────────────────────
    rageClick: (): Promise<void> => ipcRenderer.invoke(IPC.AVATAR_RAGE_CLICK),
    onPowerMove: (cb: (p: { characterId: CharacterId; emoji: string }) => void): (() => void) => {
      const fn = (_e: unknown, p: { characterId: CharacterId; emoji: string }): void => cb(p)
      ipcRenderer.on(IPC.AVATAR_POWER_MOVE, fn)
      return () => ipcRenderer.off(IPC.AVATAR_POWER_MOVE, fn)
    },
    onScreenShake: (cb: () => void): (() => void) => {
      const fn = (): void => cb()
      ipcRenderer.on(IPC.AVATAR_SCREEN_SHAKE, fn)
      return () => ipcRenderer.off(IPC.AVATAR_SCREEN_SHAKE, fn)
    },
    onPlaySound: (cb: (name: string) => void): (() => void) => {
      const fn = (_e: unknown, name: string): void => cb(name)
      ipcRenderer.on(IPC.AVATAR_PLAY_SOUND, fn)
      return () => ipcRenderer.off(IPC.AVATAR_PLAY_SOUND, fn)
    }
  },

  // ─── Character ───────────────────────────────────────
  character: {
    set: (id: CharacterId): Promise<void> => ipcRenderer.invoke(IPC.CHARACTER_SET, id),
    onChanged: (cb: (id: CharacterId) => void): (() => void) => {
      const fn = (_e: unknown, id: CharacterId): void => cb(id)
      ipcRenderer.on(IPC.CHARACTER_CHANGED, fn)
      return () => ipcRenderer.off(IPC.CHARACTER_CHANGED, fn)
    }
  },

  // ─── Picker ──────────────────────────────────────────
  picker: {
    open: (): Promise<void> => ipcRenderer.invoke(IPC.PICKER_OPEN),
    close: (): Promise<void> => ipcRenderer.invoke(IPC.PICKER_CLOSE)
  },

  // ─── Battle ──────────────────────────────────────────
  battle: {
    start: (challengerId: CharacterId): Promise<void> =>
      ipcRenderer.invoke(IPC.BATTLE_START, challengerId),
    stop: (): Promise<void> => ipcRenderer.invoke(IPC.BATTLE_STOP),
    dragStart: (fid: string, screenX: number, screenY: number): Promise<void> =>
      ipcRenderer.invoke(IPC.BATTLE_DRAG_START, fid, screenX, screenY),
    dragTo: (fid: string, screenX: number, screenY: number): Promise<void> =>
      ipcRenderer.invoke(IPC.BATTLE_DRAG_TO, fid, screenX, screenY),
    dragEnd: (fid: string): Promise<void> =>
      ipcRenderer.invoke(IPC.BATTLE_DRAG_END, fid),
    onState: (cb: (s: { active: boolean; fighters: { id: string; characterId: CharacterId }[] }) => void): (() => void) => {
      const fn = (_e: unknown, s: { active: boolean; fighters: { id: string; characterId: CharacterId }[] }): void => cb(s)
      ipcRenderer.on(IPC.BATTLE_STATE, fn)
      return () => ipcRenderer.off(IPC.BATTLE_STATE, fn)
    },
    onFrame: (cb: (f: BattleFrame) => void): (() => void) => {
      const fn = (_e: unknown, f: BattleFrame): void => cb(f)
      ipcRenderer.on(IPC.BATTLE_FRAME, fn)
      return () => ipcRenderer.off(IPC.BATTLE_FRAME, fn)
    }
  },

  // ─── Chaos ───────────────────────────────────────────
  chaos: {
    start: (): Promise<void> => ipcRenderer.invoke(IPC.CHAOS_START),
    stop: (): Promise<void> => ipcRenderer.invoke(IPC.CHAOS_STOP),
    onState: (cb: (s: { active: boolean }) => void): (() => void) => {
      const fn = (_e: unknown, s: { active: boolean }): void => cb(s)
      ipcRenderer.on(IPC.CHAOS_STATE, fn)
      return () => ipcRenderer.off(IPC.CHAOS_STATE, fn)
    }
  },

  // ─── App ─────────────────────────────────────────────
  app: {
    quit: (): Promise<void> => ipcRenderer.invoke(IPC.APP_QUIT),
    sendKey: (key: string): void => ipcRenderer.send('key:down', key)
  }
}

contextBridge.exposeInMainWorld('api', api)
export type Api = typeof api
