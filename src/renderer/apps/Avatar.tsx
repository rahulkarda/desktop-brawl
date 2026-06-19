/**
 * Avatar — the floating character widget.
 *
 * Handles:
 *   - Rendering the active character SVG
 *   - Play mode physics transforms (funFrame from main)
 *   - Drag to move (normal) / drag to referee-separate (battle windows)
 *   - Scroll to resize
 *   - Rage-click detection (5 fast clicks → power move)
 *   - Screen shake (Hulk wall hit)
 *   - Power move particle burst
 *   - Time-of-day idle (Batman broods at night, Pikachu sleeps after 22:00)
 *   - Konami code relay to main
 *   - Trail component
 *   - Right-click → context menu
 *   - Battle window: ✕ button to stop battle, drag to separate fighters
 */
import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CHARACTER_SVGS } from '../components/Characters'
import { Trail } from '../components/Trail'
import { playSound, setMuted, setVolume } from '../components/soundEngine'
import { HALO_PX, RAGE_CLICK_COUNT, RAGE_CLICK_WINDOW_MS } from '@shared/constants'
import { CHARACTERS } from '@shared/characters'
import type { CharacterId, AppSettings, AvatarLayout, FunFrame } from '@shared/types'
import type { BrawlSoundName } from '@shared/types'

// Read URL search params so battle/chaos windows know their character
const urlParams = new URLSearchParams(window.location.search)
const urlChar = urlParams.get('char') as CharacterId | null
const isBattleWindow = urlParams.get('battle') === '1'
const isChaosWindow = urlParams.get('chaos') === '1'
const battleFid = urlParams.get('fid') ?? ''

function clamp(n: number, lo: number, hi: number): number { return Math.max(lo, Math.min(hi, n)) }

// ─── Time-of-day helpers ─────────────────────────────────
function isNight(): boolean {
  const h = new Date().getHours(); return h >= 21 || h < 6
}
function isLateNight(): boolean {
  const h = new Date().getHours(); return h >= 22 || h < 5
}

// ─── Konami tracker ──────────────────────────────────────
const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown',
  'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']
let konamiIdx = 0

export function Avatar(): JSX.Element {
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [characterId, setCharacterId] = useState<CharacterId>(urlChar ?? 'batman')
  const [layout, setLayout] = useState<AvatarLayout | null>(null)
  const [size, setSize] = useState(64)
  const [funActive, setFunActive] = useState(false)
  const [funFrame, setFunFrame] = useState<FunFrame | null>(null)
  const [powerEmoji, setPowerEmoji] = useState<string | null>(null)
  const [shaking, setShaking] = useState(false)
  const [timeIdle, setTimeIdle] = useState(false)

  const wheelAccum = useRef(0)
  const lastResize = useRef(0)
  const rageClicks = useRef<number[]>([])
  const powerTimer = useRef<number | null>(null)
  const shakeTimer = useRef<number | null>(null)
  const timeIdleTimer = useRef<number | null>(null)

  // Init
  useEffect(() => {
    void window.api.settings.get().then((s) => {
      setSettings(s)
      if (!urlChar) setCharacterId(s.characterId)
      setSize(clamp(s.avatarSize, 40, 120))
      setMuted(s.mute === true)
      setVolume(typeof s.volume === 'number' ? s.volume : 0.6)
    })
    void window.api.avatar.getLayout().then((l) => { if (l) setLayout(l) })

    const offSettings = window.api.settings.onChanged((s) => {
      setSettings(s)
      if (!urlChar) setCharacterId(s.characterId)
      setSize(clamp(s.avatarSize, 40, 120))
      setMuted(s.mute === true)
      setVolume(typeof s.volume === 'number' ? s.volume : 0.6)
    })
    const offLayout = window.api.avatar.onLayout(setLayout)
    const offFunState = window.api.avatar.onFunState(({ active }) => setFunActive(active))
    const offFunFrame = window.api.avatar.onFunFrame(setFunFrame)
    const offCharacter = window.api.character.onChanged((id) => { if (!urlChar) setCharacterId(id) })

    const offPower = window.api.avatar.onPowerMove(({ emoji }) => {
      setPowerEmoji(emoji)
      if (powerTimer.current) clearTimeout(powerTimer.current)
      powerTimer.current = window.setTimeout(() => setPowerEmoji(null), 1200)
    })

    const offShake = window.api.avatar.onScreenShake(() => {
      setShaking(true)
      if (shakeTimer.current) clearTimeout(shakeTimer.current)
      shakeTimer.current = window.setTimeout(() => setShaking(false), 350)
    })

    const offSound = window.api.avatar.onPlaySound((name) => {
      playSound(name as BrawlSoundName)
    })

    const handleKey = (e: KeyboardEvent): void => {
      void window.api.app.sendKey(e.key)
      if (e.key === KONAMI[konamiIdx]) {
        konamiIdx++
        if (konamiIdx === KONAMI.length) { konamiIdx = 0 }
      } else {
        konamiIdx = e.key === KONAMI[0] ? 1 : 0
      }
    }
    window.addEventListener('keydown', handleKey)

    const checkTime = (): void => {
      const idle =
        (characterId === 'batman' && isNight()) ||
        (characterId === 'pikachu' && isLateNight())
      setTimeIdle(idle)
    }
    checkTime()
    timeIdleTimer.current = window.setInterval(checkTime, 60_000)

    return () => {
      offSettings(); offLayout(); offFunState(); offFunFrame()
      offCharacter(); offPower(); offShake(); offSound()
      window.removeEventListener('keydown', handleKey)
      if (timeIdleTimer.current) clearInterval(timeIdleTimer.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const idle =
      (characterId === 'batman' && isNight()) ||
      (characterId === 'pikachu' && isLateNight())
    setTimeIdle(idle)
  }, [characterId])

  // ─── Drag ───────────────────────────────────────────────
  const isDragging = useRef(false)
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null)

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    if (funActive) return  // play mode: capture only, no drag
    isDragging.current = false
    pointerDownPos.current = { x: e.clientX, y: e.clientY }
    if (isBattleWindow) {
      void window.api.battle.dragStart(battleFid, e.screenX, e.screenY)
    } else {
      void window.api.avatar.dragStart(e.screenX, e.screenY)
    }
  }, [funActive])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (funActive) return
    if (!pointerDownPos.current) return
    const dx = e.clientX - pointerDownPos.current.x
    const dy = e.clientY - pointerDownPos.current.y
    if (Math.sqrt(dx * dx + dy * dy) > 4) isDragging.current = true
    if (isBattleWindow) {
      void window.api.battle.dragTo(battleFid, e.screenX, e.screenY)
    } else {
      void window.api.avatar.dragTo(e.screenX, e.screenY)
    }
  }, [funActive])

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return

    if (isBattleWindow) {
      void window.api.battle.dragEnd(battleFid)
      pointerDownPos.current = null
      return
    }

    if (isChaosWindow) {
      // chaos: click to stop (no drag in chaos)
      void window.api.chaos.stop()
      pointerDownPos.current = null
      return
    }

    if (funActive) {
      void window.api.avatar.funToggle()
      rageClicks.current = []
      pointerDownPos.current = null
      return
    }

    void window.api.avatar.dragEnd()
    if (!isDragging.current) {
      const now = Date.now()
      rageClicks.current = [...rageClicks.current.filter((t) => now - t < RAGE_CLICK_WINDOW_MS), now]
      if (rageClicks.current.length >= RAGE_CLICK_COUNT) {
        rageClicks.current = []
        void window.api.avatar.rageClick()
      }
    }
    pointerDownPos.current = null
  }, [funActive])

  // ─── Scroll to resize ───────────────────────────────────
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (isBattleWindow) return
    const now = Date.now()
    if (now - lastResize.current < 80) return
    wheelAccum.current += e.deltaY
    if (Math.abs(wheelAccum.current) >= 20) {
      const delta = wheelAccum.current > 0 ? -4 : 4
      wheelAccum.current = 0
      lastResize.current = now
      const newSize = clamp((settings?.avatarSize ?? size) + delta, 40, 120)
      setSize(newSize)
      void window.api.avatar.resize(newSize)
    }
  }, [settings, size])

  // ─── Right-click ────────────────────────────────────────
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    if (!isBattleWindow && !isChaosWindow) void window.api.avatar.showContextMenu()
  }, [])

  const transform = funFrame
    ? `rotate(${funFrame.rotateDeg}deg) scaleX(${funFrame.scaleX}) scaleY(${funFrame.scaleY})`
    : undefined

  const CharSvg = CHARACTER_SVGS[characterId]

  const idleVariant = timeIdle
    ? { scale: [1, 0.97, 1], transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' } }
    : { scale: [1, 1.06, 1], transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' } }

  const slotInsetX = layout?.slotInsetX ?? 0
  const slotInsetY = layout?.slotInsetY ?? HALO_PX

  const avatarCenterX = slotInsetX + size / 2
  const avatarCenterY = slotInsetY + size / 2

  const char = CHARACTERS[characterId]

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'visible' }}>
      {shaking && (
        <style>{`
          @keyframes shake {
            0%   { transform: translate(0,0); }
            15%  { transform: translate(-8px, 4px); }
            30%  { transform: translate(8px, -4px); }
            45%  { transform: translate(-6px, 6px); }
            60%  { transform: translate(6px, -2px); }
            75%  { transform: translate(-4px, 2px); }
            90%  { transform: translate(4px, -2px); }
            100% { transform: translate(0,0); }
          }
        `}</style>
      )}

      {funActive && (
        <Trail
          characterId={characterId}
          cx={avatarCenterX}
          cy={avatarCenterY}
          active={funActive}
        />
      )}

      {/* ✕ stop button — only shown on battle windows */}
      {isBattleWindow && (
        <div
          onClick={() => void window.api.battle.stop()}
          style={{
            position: 'absolute',
            top: 0, right: 0,
            width: 18, height: 18,
            background: 'rgba(220,40,40,0.85)',
            color: '#fff',
            fontSize: 11,
            fontWeight: 'bold',
            fontFamily: 'monospace',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: 3,
            cursor: 'pointer',
            zIndex: 99999,
            userSelect: 'none',
            lineHeight: 1,
          }}
        >
          ✕
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: slotInsetX,
          top: slotInsetY,
          width: size,
          height: size,
          cursor: isBattleWindow ? 'grab' : 'grab'
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onContextMenu={handleContextMenu}
        onWheel={handleWheel}
      >
        <motion.div
          style={{
            width: size,
            height: size,
            transform,
            transformOrigin: 'center bottom'
          }}
          animate={!funActive ? idleVariant : undefined}
        >
          <CharSvg width={size} height={size} />
        </motion.div>

        {timeIdle && !funActive && (
          <div style={{
            position: 'absolute', top: -14, left: size / 2 - 8,
            fontSize: 14, pointerEvents: 'none'
          }}>
            {characterId === 'batman' ? '🌑' : '💤'}
          </div>
        )}

        <AnimatePresence>
          {powerEmoji && (
            <motion.div
              key="power"
              initial={{ scale: 0, opacity: 1, y: 0 }}
              animate={{ scale: 2.5, opacity: 0, y: -40 }}
              exit={{}}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                top: -10, left: size / 2 - 16,
                fontSize: 28, pointerEvents: 'none',
                zIndex: 10000
              }}
            >
              {powerEmoji}
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{
          position: 'absolute', top: -22, left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: char.color,
          color: '#fff', fontSize: 10, fontFamily: 'monospace',
          padding: '2px 5px', borderRadius: 3,
          opacity: 0, transition: 'opacity 0.2s',
          pointerEvents: 'none', whiteSpace: 'nowrap'
        }}
        onMouseOver={(e) => { (e.currentTarget as HTMLElement).style.opacity = '1' }}
        onMouseOut={(e) => { (e.currentTarget as HTMLElement).style.opacity = '0' }}
        >
          {char.label}
        </div>
      </div>
    </div>
  )
}
