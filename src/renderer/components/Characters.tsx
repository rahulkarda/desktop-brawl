/**
 * Pixel-art SVG components for all 9 Desktop Brawl characters.
 * All use viewBox="0 0 64 64", shapeRendering="crispEdges", transparent bg.
 * Pure axis-aligned <rect> elements — same approach as pocket-clawd/Clawd.tsx.
 */
import type { ComponentType, SVGProps } from 'react'
import type { CharacterId } from '@shared/types'

// ──────────────────────────────────────────────────────────
// Batman — dark cowl, pointed ears, cape hint
// ──────────────────────────────────────────────────────────
const Batman: ComponentType<SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 64 64" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg" {...props}>
    {/* cape */}
    <rect x="2" y="28" width="8" height="20" rx="2" fill="#111" />
    <rect x="54" y="28" width="8" height="20" rx="2" fill="#111" />
    {/* body */}
    <rect x="10" y="18" width="44" height="30" rx="4" fill="#1a1a2e" />
    <rect x="10" y="42" width="44" height="6" fill="#111" />
    {/* cowl top */}
    <rect x="16" y="10" width="32" height="12" rx="2" fill="#111" />
    {/* bat ears */}
    <rect x="16" y="4" width="6" height="8" rx="1" fill="#111" />
    <rect x="42" y="4" width="6" height="8" rx="1" fill="#111" />
    {/* eyes — white slits */}
    <rect x="19" y="22" width="10" height="6" rx="1" fill="#fff" />
    <rect x="35" y="22" width="10" height="6" rx="1" fill="#fff" />
    <rect x="22" y="23" width="4" height="4" fill="#1a1a2e" />
    <rect x="38" y="23" width="4" height="4" fill="#1a1a2e" />
    {/* bat symbol */}
    <rect x="24" y="30" width="4" height="4" fill="#f0c040" />
    <rect x="36" y="30" width="4" height="4" fill="#f0c040" />
    <rect x="28" y="28" width="8" height="6" fill="#f0c040" />
    {/* legs */}
    <rect x="16" y="48" width="10" height="10" rx="2" fill="#1a1a2e" />
    <rect x="38" y="48" width="10" height="10" rx="2" fill="#1a1a2e" />
  </svg>
)

// ──────────────────────────────────────────────────────────
// Hulk — massive green body, torn purple shorts
// ──────────────────────────────────────────────────────────
const Hulk: ComponentType<SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 64 64" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg" {...props}>
    {/* arms — huge */}
    <rect x="0" y="16" width="12" height="8" rx="2" fill="#2d7a2d" />
    <rect x="52" y="16" width="12" height="8" rx="2" fill="#2d7a2d" />
    <rect x="0" y="20" width="10" height="14" rx="2" fill="#2d7a2d" />
    <rect x="54" y="20" width="10" height="14" rx="2" fill="#2d7a2d" />
    {/* fists */}
    <rect x="0" y="32" width="10" height="8" rx="2" fill="#1e5e1e" />
    <rect x="54" y="32" width="10" height="8" rx="2" fill="#1e5e1e" />
    {/* body */}
    <rect x="8" y="12" width="48" height="30" rx="4" fill="#2d7a2d" />
    <rect x="8" y="36" width="48" height="6" fill="#1e5e1e" />
    {/* purple shorts */}
    <rect x="10" y="42" width="44" height="12" rx="2" fill="#6b2fad" />
    {/* eyes — angry white */}
    <rect x="18" y="18" width="10" height="8" rx="1" fill="#fff" />
    <rect x="36" y="18" width="10" height="8" rx="1" fill="#fff" />
    <rect x="20" y="20" width="6" height="4" fill="#1e5e1e" />
    <rect x="38" y="20" width="6" height="4" fill="#1e5e1e" />
    {/* angry brows */}
    <rect x="18" y="16" width="10" height="3" fill="#1e5e1e" />
    <rect x="36" y="16" width="10" height="3" fill="#1e5e1e" />
    {/* legs */}
    <rect x="14" y="54" width="12" height="8" rx="2" fill="#2d7a2d" />
    <rect x="38" y="54" width="12" height="8" rx="2" fill="#2d7a2d" />
  </svg>
)

// ──────────────────────────────────────────────────────────
// Iron Man — red + gold armour, arc reactor
// ──────────────────────────────────────────────────────────
const IronMan: ComponentType<SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 64 64" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg" {...props}>
    {/* helmet */}
    <rect x="14" y="4" width="36" height="18" rx="4" fill="#c0392b" />
    {/* visor */}
    <rect x="16" y="10" width="32" height="8" rx="1" fill="#f39c12" />
    <rect x="20" y="12" width="10" height="4" fill="#c0392b" />
    <rect x="34" y="12" width="10" height="4" fill="#c0392b" />
    {/* body */}
    <rect x="10" y="22" width="44" height="28" rx="4" fill="#c0392b" />
    <rect x="10" y="44" width="44" height="6" fill="#922b21" />
    {/* chest plate gold */}
    <rect x="16" y="24" width="32" height="16" rx="2" fill="#f39c12" />
    {/* arc reactor */}
    <rect x="28" y="28" width="8" height="8" rx="4" fill="#74b9ff" />
    <rect x="30" y="30" width="4" height="4" rx="2" fill="#fff" />
    {/* shoulder pads */}
    <rect x="2" y="22" width="12" height="8" rx="2" fill="#f39c12" />
    <rect x="50" y="22" width="12" height="8" rx="2" fill="#f39c12" />
    {/* repulsor hands */}
    <rect x="2" y="30" width="8" height="8" rx="2" fill="#74b9ff" />
    <rect x="54" y="30" width="8" height="8" rx="2" fill="#74b9ff" />
    {/* legs */}
    <rect x="14" y="50" width="12" height="12" rx="2" fill="#c0392b" />
    <rect x="38" y="50" width="12" height="12" rx="2" fill="#c0392b" />
    <rect x="14" y="58" width="12" height="4" fill="#f39c12" />
    <rect x="38" y="58" width="12" height="4" fill="#f39c12" />
  </svg>
)

// ──────────────────────────────────────────────────────────
// Deadpool — red/black suit, mask, speech bubble
// ──────────────────────────────────────────────────────────
const Deadpool: ComponentType<SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 64 64" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg" {...props}>
    {/* body */}
    <rect x="10" y="16" width="44" height="30" rx="4" fill="#c0392b" />
    <rect x="10" y="40" width="44" height="6" fill="#922b21" />
    {/* black side panels */}
    <rect x="10" y="16" width="14" height="30" rx="2" fill="#2c3e50" />
    <rect x="40" y="16" width="14" height="30" rx="2" fill="#2c3e50" />
    {/* belt */}
    <rect x="12" y="38" width="40" height="4" fill="#2c3e50" />
    <rect x="28" y="38" width="8" height="4" fill="#f39c12" />
    {/* head */}
    <rect x="14" y="6" width="36" height="12" rx="4" fill="#c0392b" />
    {/* mask eyes — white oval with black surround */}
    <rect x="16" y="8" width="12" height="8" rx="4" fill="#fff" />
    <rect x="36" y="8" width="12" height="8" rx="4" fill="#fff" />
    <rect x="18" y="9" width="8" height="6" rx="3" fill="#111" />
    <rect x="38" y="9" width="8" height="6" rx="3" fill="#111" />
    {/* speech bubble hint above */}
    <rect x="44" y="0" width="14" height="8" rx="2" fill="#fff" />
    <rect x="48" y="8" width="4" height="3" rx="1" fill="#fff" />
    <rect x="46" y="2" width="10" height="2" fill="#111" />
    <rect x="46" y="5" width="6" height="2" fill="#111" />
    {/* arms */}
    <rect x="0" y="18" width="12" height="6" rx="2" fill="#c0392b" />
    <rect x="52" y="18" width="12" height="6" rx="2" fill="#c0392b" />
    {/* swords on back — small gold crosses */}
    <rect x="28" y="16" width="4" height="20" fill="#f39c12" />
    <rect x="22" y="22" width="16" height="4" fill="#f39c12" />
    {/* legs */}
    <rect x="14" y="46" width="12" height="12" rx="2" fill="#c0392b" />
    <rect x="38" y="46" width="12" height="12" rx="2" fill="#c0392b" />
  </svg>
)

// ──────────────────────────────────────────────────────────
// Spider-Man — red/blue suit, web pattern hint
// ──────────────────────────────────────────────────────────
const SpiderMan: ComponentType<SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 64 64" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg" {...props}>
    {/* body blue */}
    <rect x="10" y="18" width="44" height="30" rx="4" fill="#2980b9" />
    <rect x="10" y="42" width="44" height="6" fill="#1a5276" />
    {/* red torso */}
    <rect x="16" y="22" width="32" height="18" rx="2" fill="#e74c3c" />
    {/* spider symbol */}
    <rect x="28" y="26" width="8" height="10" fill="#111" />
    <rect x="22" y="28" width="20" height="4" fill="#111" />
    <rect x="24" y="32" width="4" height="6" fill="#111" />
    <rect x="36" y="32" width="4" height="6" fill="#111" />
    {/* head — red */}
    <rect x="16" y="6" width="32" height="14" rx="4" fill="#e74c3c" />
    {/* web eyes — big white */}
    <rect x="18" y="8" width="12" height="10" rx="5" fill="#fff" />
    <rect x="34" y="8" width="12" height="10" rx="5" fill="#fff" />
    {/* arms */}
    <rect x="0" y="20" width="12" height="6" rx="2" fill="#2980b9" />
    <rect x="52" y="20" width="12" height="6" rx="2" fill="#2980b9" />
    {/* web shooters — small gold */}
    <rect x="2" y="24" width="6" height="4" rx="1" fill="#f39c12" />
    <rect x="56" y="24" width="6" height="4" rx="1" fill="#f39c12" />
    {/* legs */}
    <rect x="14" y="48" width="12" height="12" rx="2" fill="#2980b9" />
    <rect x="38" y="48" width="12" height="12" rx="2" fill="#2980b9" />
  </svg>
)

// ──────────────────────────────────────────────────────────
// Goku — orange gi, black hair spikes
// ──────────────────────────────────────────────────────────
const Goku: ComponentType<SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 64 64" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg" {...props}>
    {/* ki aura glow */}
    <rect x="6" y="4" width="4" height="4" rx="2" fill="#3498db" opacity="0.5" />
    <rect x="54" y="8" width="4" height="4" rx="2" fill="#3498db" opacity="0.5" />
    <rect x="2" y="20" width="4" height="4" rx="2" fill="#3498db" opacity="0.5" />
    <rect x="58" y="30" width="4" height="4" rx="2" fill="#3498db" opacity="0.5" />
    {/* hair spikes — black */}
    <rect x="14" y="0" width="6" height="12" rx="2" fill="#111" />
    <rect x="22" y="0" width="6" height="10" rx="2" fill="#111" />
    <rect x="30" y="0" width="6" height="8" rx="2" fill="#111" />
    <rect x="38" y="0" width="6" height="10" rx="2" fill="#111" />
    <rect x="44" y="0" width="6" height="12" rx="2" fill="#111" />
    {/* face */}
    <rect x="14" y="8" width="36" height="14" rx="4" fill="#f5cba7" />
    {/* eyes */}
    <rect x="18" y="13" width="8" height="6" rx="1" fill="#111" />
    <rect x="38" y="13" width="8" height="6" rx="1" fill="#111" />
    <rect x="20" y="14" width="4" height="4" fill="#2980b9" />
    <rect x="40" y="14" width="4" height="4" fill="#2980b9" />
    {/* gi — orange */}
    <rect x="10" y="22" width="44" height="28" rx="4" fill="#f39c12" />
    <rect x="10" y="44" width="44" height="6" fill="#d68910" />
    {/* gi collar — blue */}
    <rect x="24" y="22" width="16" height="8" rx="1" fill="#2980b9" />
    {/* belt — blue */}
    <rect x="10" y="40" width="44" height="6" fill="#2980b9" />
    {/* arms */}
    <rect x="0" y="22" width="12" height="6" rx="2" fill="#f39c12" />
    <rect x="52" y="22" width="12" height="6" rx="2" fill="#f39c12" />
    {/* power pose — one arm raised */}
    <rect x="0" y="14" width="6" height="10" rx="2" fill="#f5cba7" />
    {/* legs */}
    <rect x="14" y="50" width="12" height="12" rx="2" fill="#f39c12" />
    <rect x="38" y="50" width="12" height="12" rx="2" fill="#f39c12" />
  </svg>
)

// ──────────────────────────────────────────────────────────
// Among Us Crewmate — classic bean shape + visor
// ──────────────────────────────────────────────────────────
const Crewmate: ComponentType<SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 64 64" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg" {...props}>
    {/* backpack */}
    <rect x="44" y="16" width="12" height="20" rx="4" fill="#b03a2e" />
    {/* body */}
    <rect x="12" y="20" width="36" height="32" rx="6" fill="#e74c3c" />
    {/* head — larger dome */}
    <rect x="14" y="6" width="32" height="20" rx="10" fill="#e74c3c" />
    {/* visor */}
    <rect x="16" y="8" width="28" height="14" rx="6" fill="#74b9ff" />
    <rect x="18" y="10" width="12" height="10" rx="4" fill="#fff" opacity="0.4" />
    {/* shoes */}
    <rect x="14" y="50" width="14" height="10" rx="4" fill="#c0392b" />
    <rect x="36" y="50" width="14" height="10" rx="4" fill="#c0392b" />
  </svg>
)

// ──────────────────────────────────────────────────────────
// Pikachu — yellow round body, red cheeks, lightning tail
// ──────────────────────────────────────────────────────────
const Pikachu: ComponentType<SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 64 64" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg" {...props}>
    {/* lightning tail */}
    <rect x="50" y="20" width="6" height="6" rx="1" fill="#f1c40f" />
    <rect x="54" y="26" width="6" height="6" rx="1" fill="#f1c40f" />
    <rect x="50" y="32" width="6" height="6" rx="1" fill="#f1c40f" />
    <rect x="56" y="36" width="4" height="8" rx="1" fill="#111" />
    {/* ears */}
    <rect x="14" y="0" width="8" height="16" rx="2" fill="#f1c40f" />
    <rect x="42" y="0" width="8" height="16" rx="2" fill="#f1c40f" />
    <rect x="16" y="0" width="4" height="10" rx="2" fill="#111" />
    <rect x="44" y="0" width="4" height="10" rx="2" fill="#111" />
    {/* head */}
    <rect x="12" y="10" width="40" height="20" rx="8" fill="#f1c40f" />
    {/* eyes */}
    <rect x="18" y="14" width="8" height="8" rx="4" fill="#111" />
    <rect x="38" y="14" width="8" height="8" rx="4" fill="#111" />
    <rect x="19" y="15" width="3" height="3" fill="#fff" />
    <rect x="39" y="15" width="3" height="3" fill="#fff" />
    {/* red cheeks */}
    <rect x="12" y="20" width="8" height="6" rx="3" fill="#e74c3c" opacity="0.8" />
    <rect x="44" y="20" width="8" height="6" rx="3" fill="#e74c3c" opacity="0.8" />
    {/* body */}
    <rect x="14" y="28" width="36" height="24" rx="6" fill="#f1c40f" />
    <rect x="14" y="46" width="36" height="6" fill="#d4ac0d" />
    {/* tummy stripe */}
    <rect x="18" y="30" width="28" height="12" rx="4" fill="#f5cba7" />
    {/* legs */}
    <rect x="16" y="50" width="12" height="10" rx="4" fill="#f1c40f" />
    <rect x="36" y="50" width="12" height="10" rx="4" fill="#f1c40f" />
  </svg>
)

// ──────────────────────────────────────────────────────────
// Doge — shiba face, such wow
// ──────────────────────────────────────────────────────────
const Doge: ComponentType<SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 64 64" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg" {...props}>
    {/* floating text hints */}
    <rect x="4" y="4" width="12" height="4" rx="1" fill="#ff6b9d" opacity="0.6" />
    <rect x="48" y="8" width="10" height="4" rx="1" fill="#a29bfe" opacity="0.6" />
    <rect x="2" y="36" width="8" height="4" rx="1" fill="#55efc4" opacity="0.6" />
    {/* ears — shiba floppy */}
    <rect x="10" y="8" width="14" height="12" rx="4" fill="#d4a96a" />
    <rect x="40" y="8" width="14" height="12" rx="4" fill="#d4a96a" />
    <rect x="12" y="10" width="10" height="8" rx="3" fill="#e6bc8a" />
    <rect x="42" y="10" width="10" height="8" rx="3" fill="#e6bc8a" />
    {/* head */}
    <rect x="12" y="12" width="40" height="24" rx="8" fill="#e6bc8a" />
    {/* eyes — big round */}
    <rect x="16" y="16" width="12" height="12" rx="6" fill="#111" />
    <rect x="36" y="16" width="12" height="12" rx="6" fill="#111" />
    <rect x="17" y="17" width="5" height="5" fill="#fff" />
    <rect x="37" y="17" width="5" height="5" fill="#fff" />
    {/* snout */}
    <rect x="22" y="26" width="20" height="10" rx="4" fill="#c8a060" />
    {/* nose */}
    <rect x="28" y="26" width="8" height="4" rx="2" fill="#8b5e1a" />
    {/* smile */}
    <rect x="24" y="32" width="16" height="3" rx="1" fill="#8b5e1a" />
    {/* body */}
    <rect x="14" y="36" width="36" height="20" rx="6" fill="#e6bc8a" />
    {/* collar */}
    <rect x="14" y="36" width="36" height="5" rx="2" fill="#e74c3c" />
    {/* legs */}
    <rect x="16" y="52" width="10" height="10" rx="3" fill="#e6bc8a" />
    <rect x="38" y="52" width="10" height="10" rx="3" fill="#e6bc8a" />
    {/* tail */}
    <rect x="50" y="30" width="6" height="14" rx="3" fill="#e6bc8a" />
    <rect x="52" y="24" width="6" height="8" rx="3" fill="#e6bc8a" />
  </svg>
)

// ──────────────────────────────────────────────────────────
// Map + export
// ──────────────────────────────────────────────────────────

export const CHARACTER_SVGS: Record<CharacterId, ComponentType<SVGProps<SVGSVGElement>>> = {
  batman: Batman,
  hulk: Hulk,
  ironman: IronMan,
  deadpool: Deadpool,
  spiderman: SpiderMan,
  goku: Goku,
  crewmate: Crewmate,
  pikachu: Pikachu,
  doge: Doge
}
