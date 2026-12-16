import type { Character } from '../lib/types'
import styles from './Animal.module.css'

/**
 * Original, hand-drawn-style SVG friends. One shared cute face with
 * species ears/muzzle/tail variants; CSS animates bob, blink, and wag.
 */
const PALETTES: Record<Character['art'], { fur: string; patch: string; ear: string }> = {
  'snowshoe-cat': { fur: '#f4ead9', patch: '#6b4a35', ear: '#6b4a35' },
  'polar-bear': { fur: '#ffffff', patch: '#e8f1f8', ear: '#dbe9f4' },
  ferret: { fur: '#d9b48f', patch: '#8a6844', ear: '#8a6844' },
  fox: { fur: '#f2994a', patch: '#fff3e6', ear: '#c96a1e' },
  wolf: { fur: '#9db2c8', patch: '#e6eef6', ear: '#6d87a3' },
  'black-cat': { fur: '#333a45', patch: '#454f5e', ear: '#22282f' },
  squirrel: { fur: '#b08968', patch: '#f0e2d0', ear: '#8a6844' },
}

export function Animal({ art, title }: { art: Character['art']; title: string }) {
  const p = PALETTES[art]
  const pointy = art !== 'polar-bear' && art !== 'ferret'
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={title} className={styles.animal}>
      {/* tail */}
      {(art === 'squirrel' || art === 'fox' || art === 'ferret') && (
        <path
          className={styles.tail}
          d={art === 'squirrel'
            ? 'M150 170 C 195 150, 198 70, 160 45 C 185 95, 175 140, 140 155 Z'
            : 'M148 168 C 190 160, 196 110, 172 92 C 186 128, 172 150, 140 154 Z'}
          fill={p.ear}
        />
      )}
      {/* ears */}
      {pointy ? (
        <>
          <path d="M45 62 L58 18 L88 48 Z" fill={p.ear} />
          <path d="M155 62 L142 18 L112 48 Z" fill={p.ear} />
          <path d="M55 54 L62 32 L78 47 Z" fill="#f7c8d8" />
          <path d="M145 54 L138 32 L122 47 Z" fill="#f7c8d8" />
        </>
      ) : (
        <>
          <circle cx="52" cy="52" r="20" fill={p.ear} />
          <circle cx="148" cy="52" r="20" fill={p.ear} />
          <circle cx="52" cy="52" r="10" fill="#f7c8d8" />
          <circle cx="148" cy="52" r="10" fill="#f7c8d8" />
        </>
      )}
      {/* head */}
      <ellipse cx="100" cy="112" rx="66" ry="58" fill={p.fur} />
      {/* face patch (snowshoe mask / ferret mask / muzzle) */}
      {(art === 'snowshoe-cat' || art === 'ferret') && (
        <ellipse cx="100" cy="98" rx="46" ry="34" fill={p.patch} opacity="0.85" />
      )}
      <ellipse cx="100" cy="136" rx="34" ry="24" fill={p.patch} opacity={art === 'black-cat' ? 0.6 : 0.45} />
      {/* eyes */}
      <g className={styles.eyes}>
        <circle cx="76" cy="106" r="7" fill="#22303f" />
        <circle cx="124" cy="106" r="7" fill="#22303f" />
        <circle cx="78.5" cy="103.5" r="2.4" fill="#ffffff" />
        <circle cx="126.5" cy="103.5" r="2.4" fill="#ffffff" />
      </g>
      {/* nose + mouth */}
      <path d="M94 128 Q100 124 106 128 Q103 134 100 134 Q97 134 94 128Z" fill="#e56b8c" />
      <path d="M100 134 Q100 142 92 142 M100 134 Q100 142 108 142" stroke="#22303f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {/* blush */}
      <ellipse cx="58" cy="128" rx="10" ry="6" fill="#f7a8b8" opacity="0.65" />
      <ellipse cx="142" cy="128" rx="10" ry="6" fill="#f7a8b8" opacity="0.65" />
      {/* whiskers for cats */}
      {(art === 'snowshoe-cat' || art === 'black-cat') && (
        <g stroke="#9db2c8" strokeWidth="2" strokeLinecap="round">
          <path d="M30 122 L58 126 M32 138 L58 134" />
          <path d="M170 122 L142 126 M168 138 L142 134" />
        </g>
      )}
    </svg>
  )
}
