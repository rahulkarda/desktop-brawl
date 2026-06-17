/**
 * Sound engine — synthesized SFX via Web Audio API.
 * No external assets. Each sound is a short recipe building on oscillators,
 * filters, and gain envelopes. Character-specific tones reflect personality.
 *
 * How it works:
 *   main → IPC.AVATAR_PLAY_SOUND → renderer calls playSound(name)
 */
import type { BrawlSoundName } from '@shared/types'

let audioCtx: AudioContext | null = null
let masterBus: GainNode | null = null
let muted = false
let masterVolume = 0.6

function ensureContext(): { ctx: AudioContext; bus: GainNode } | null {
  try {
    if (!audioCtx) {
      const Ctx =
        (window as unknown as { AudioContext: typeof AudioContext }).AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      audioCtx = new Ctx()
      masterBus = audioCtx.createGain()
      masterBus.gain.value = muted ? 0 : masterVolume
      masterBus.connect(audioCtx.destination)
    }
    if (!masterBus) return null
    return { ctx: audioCtx, bus: masterBus }
  } catch { return null }
}

export function setMuted(v: boolean): void {
  muted = v
  if (masterBus && audioCtx) {
    const now = audioCtx.currentTime
    masterBus.gain.cancelScheduledValues(now)
    masterBus.gain.setValueAtTime(masterBus.gain.value, now)
    masterBus.gain.linearRampToValueAtTime(muted ? 0 : masterVolume, now + 0.05)
  }
}

export function setVolume(v: number): void {
  masterVolume = Math.max(0, Math.min(1, v))
  if (!muted && masterBus && audioCtx) {
    const now = audioCtx.currentTime
    masterBus.gain.cancelScheduledValues(now)
    masterBus.gain.setValueAtTime(masterBus.gain.value, now)
    masterBus.gain.linearRampToValueAtTime(masterVolume, now + 0.05)
  }
}

// ─── Helpers ──────────────────────────────────────────────

function osc(ctx: AudioContext, bus: GainNode, freq: number, type: OscillatorType,
  startGain: number, endGain: number, duration: number, startAt?: number): void {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(startGain, startAt ?? ctx.currentTime)
  g.gain.linearRampToValueAtTime(endGain, (startAt ?? ctx.currentTime) + duration)
  o.connect(g); g.connect(bus)
  o.start(startAt ?? ctx.currentTime)
  o.stop((startAt ?? ctx.currentTime) + duration + 0.01)
}

function noise(ctx: AudioContext, bus: GainNode, startGain: number, duration: number): void {
  const bufSize = ctx.sampleRate * duration
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = buf
  const g = ctx.createGain()
  g.gain.setValueAtTime(startGain, ctx.currentTime)
  g.gain.linearRampToValueAtTime(0, ctx.currentTime + duration)
  src.connect(g); g.connect(bus)
  src.start()
}

// ─── Sound recipes ────────────────────────────────────────

const SOUNDS: Record<BrawlSoundName, (ctx: AudioContext, bus: GainNode) => void> = {
  'wall-bounce': (ctx, bus) => {
    osc(ctx, bus, 220, 'square', 0.3, 0, 0.12)
    osc(ctx, bus, 440, 'square', 0.15, 0, 0.08)
  },

  'batman-power': (ctx, bus) => {
    // dark brooding swoop down
    const now = ctx.currentTime
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(600, now)
    o.frequency.linearRampToValueAtTime(80, now + 0.4)
    g.gain.setValueAtTime(0.4, now)
    g.gain.linearRampToValueAtTime(0, now + 0.4)
    o.connect(g); g.connect(bus)
    o.start(now); o.stop(now + 0.42)
  },

  'hulk-smash': (ctx, bus) => {
    // deep boom
    noise(ctx, bus, 0.8, 0.3)
    osc(ctx, bus, 60, 'sine', 0.7, 0, 0.35)
    osc(ctx, bus, 30, 'sine', 0.5, 0, 0.5)
  },

  'ironman-blast': (ctx, bus) => {
    // repulsor charge + pop
    const now = ctx.currentTime
    osc(ctx, bus, 300, 'square', 0.2, 0.5, 0.15, now)
    osc(ctx, bus, 1200, 'sine', 0, 0.4, 0.05, now + 0.12)
    osc(ctx, bus, 800, 'sine', 0.4, 0, 0.2, now + 0.15)
  },

  'deadpool-quip': (ctx, bus) => {
    // short snappy beep-boop
    osc(ctx, bus, 880, 'square', 0.3, 0, 0.08)
    osc(ctx, bus, 440, 'square', 0.3, 0, 0.08)
    osc(ctx, bus, 660, 'square', 0.25, 0, 0.06)
  },

  'spiderman-thwip': (ctx, bus) => {
    // web thwip — short noise burst with high pitch
    noise(ctx, bus, 0.3, 0.15)
    osc(ctx, bus, 2000, 'sine', 0.2, 0, 0.1)
  },

  'goku-kamehameha': (ctx, bus) => {
    // ki charge buildup
    const now = ctx.currentTime
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(100, now)
    o.frequency.exponentialRampToValueAtTime(800, now + 0.5)
    g.gain.setValueAtTime(0, now)
    g.gain.linearRampToValueAtTime(0.5, now + 0.3)
    g.gain.linearRampToValueAtTime(0.8, now + 0.45)
    g.gain.linearRampToValueAtTime(0, now + 0.6)
    o.connect(g); g.connect(bus)
    o.start(now); o.stop(now + 0.65)
  },

  'crewmate-vent': (ctx, bus) => {
    // air whoosh
    noise(ctx, bus, 0.4, 0.25)
    osc(ctx, bus, 200, 'sine', 0.2, 0, 0.2)
  },

  'pikachu-thunder': (ctx, bus) => {
    // electric zap
    noise(ctx, bus, 0.5, 0.08)
    osc(ctx, bus, 800, 'sawtooth', 0.4, 0, 0.12)
    osc(ctx, bus, 1600, 'sine', 0.2, 0, 0.06)
  },

  'doge-wow': (ctx, bus) => {
    // happy ascending blip
    const now = ctx.currentTime
    osc(ctx, bus, 440, 'sine', 0.3, 0, 0.12, now)
    osc(ctx, bus, 660, 'sine', 0.3, 0, 0.12, now + 0.1)
    osc(ctx, bus, 880, 'sine', 0.3, 0, 0.12, now + 0.2)
  },

  'chaos-start': (ctx, bus) => {
    // ascending fanfare
    const now = ctx.currentTime
    const freqs = [261, 329, 392, 523, 659, 784]
    freqs.forEach((f, i) => osc(ctx, bus, f, 'square', 0.25, 0, 0.15, now + i * 0.07))
  },

  'battle-clash': (ctx, bus) => {
    // sword-like metallic hit
    noise(ctx, bus, 0.4, 0.12)
    osc(ctx, bus, 400, 'sawtooth', 0.3, 0, 0.15)
  },

  'power-move': (ctx, bus) => {
    // dramatic impact
    noise(ctx, bus, 0.6, 0.2)
    osc(ctx, bus, 150, 'sine', 0.5, 0, 0.4)
    osc(ctx, bus, 1000, 'square', 0.3, 0, 0.1)
  }
}

export function playSound(name: BrawlSoundName): void {
  if (muted) return
  const c = ensureContext()
  if (!c) return
  try {
    SOUNDS[name]?.(c.ctx, c.bus)
  } catch { /* audio failure is non-fatal */ }
}
