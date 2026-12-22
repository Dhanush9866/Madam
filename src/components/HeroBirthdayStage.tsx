import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import Tilt3DCard from './Tilt3DCard'
import type { MemoryItem } from '../config/personalize'
import { emitCelebration } from '../utils/celebrationBus'

interface HeroBirthdayStageProps {
  memories: MemoryItem[]
}

const HAPPY_CHARS = ['H', 'A', 'P', 'P', 'Y']
const BIRTHDAY_CHARS = ['B', 'I', 'R', 'T', 'H', 'D', 'A', 'Y']

const LETTER_TONES = [
  'letter-rose',
  'letter-gold',
  'letter-ivory',
  'letter-blush',
  'letter-lilac',
]

function HeroBalloonBouquet({ side }: { side: 'left' | 'right' }) {
  const specs =
    side === 'left'
      ? [
          { cls: 'balloon-rose', x: -10, y: 12, scale: 1.06, label: '♡', delay: 0 },
          { cls: 'balloon-gold', x: 32, y: -12, scale: 1.14, label: '21', delay: 0.35 },
          { cls: 'balloon-ivory', x: -42, y: 36, scale: 0.92, label: '', delay: 0.7 },
          { cls: 'balloon-blush', x: 14, y: 46, scale: 0.85, label: '✿', delay: 1.05 },
        ]
      : [
          { cls: 'balloon-blush', x: -32, y: -10, scale: 1.12, label: '21', delay: 0.2 },
          { cls: 'balloon-lilac', x: 12, y: 10, scale: 1.02, label: '✿', delay: 0.55 },
          { cls: 'balloon-gold', x: 42, y: 36, scale: 0.9, label: '', delay: 0.9 },
          { cls: 'balloon-rose', x: -12, y: 48, scale: 0.86, label: '♡', delay: 1.2 },
        ]

  return (
    <div className={`hero-balloon-bouquet hero-bouquet-${side}`}>
      {specs.map((b, idx) => (
        <motion.button
          key={idx}
          type="button"
          className={`party-balloon ${b.cls}`}
          style={{
            left: `calc(50% + ${b.x}px)`,
            top: `${b.y}px`,
            transform: `translateX(-50%) scale(${b.scale})`,
          }}
          animate={{
            y: [0, -10, 0],
            rotate: [-3, 3, -3],
          }}
          transition={{
            duration: 3.9 + idx * 0.5,
            delay: b.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          whileHover={{ scale: b.scale * 1.12, y: -14 }}
          whileTap={{ scale: b.scale * 0.92 }}
          onClick={(e) => emitCelebration('heart', e.clientX, e.clientY)}
          aria-label="Tap birthday balloon decoration"
        >
          <span className="balloon-shine" />
          {b.label && <span className="balloon-label">{b.label}</span>}
          <span className="balloon-knot" />
          <svg className="balloon-ribbon" viewBox="0 0 20 64" fill="none" aria-hidden="true">
            <path
              d="M10 0 C17 16, 3 32, 11 48 C15 56, 8 61, 10 64"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </motion.button>
      ))}
    </div>
  )
}

function HangingFontRow({
  chars,
  colorOffset,
}: {
  chars: string[]
  colorOffset: number
}) {
  return (
    <div className="hanging-font-row">
      <svg
        className="hanging-font-wire"
        viewBox="0 0 800 50"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M 8 8 Q 400 50 792 8"
          fill="none"
          stroke="rgba(210, 140, 174, 0.55)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <div className="hanging-font-letters">
        {chars.map((char, idx) => {
          const mid = (chars.length - 1) / 2
          const dist = Math.abs(idx - mid) / Math.max(1, mid)
          const drop = Math.round((1 - dist * dist) * 16)
          const baseRot = (idx - mid) * 1.6
          const tone = LETTER_TONES[(idx + colorOffset) % LETTER_TONES.length]

          return (
            <motion.button
              key={`${char}-${idx}`}
              type="button"
              className={`hanging-font-char ${tone}`}
              style={{ marginTop: `${drop}px` }}
              initial={{ opacity: 0, y: -16, rotate: baseRot }}
              animate={{
                opacity: 1,
                y: 0,
                rotate: [baseRot - 2.4, baseRot + 2.4, baseRot - 2.4],
              }}
              transition={{
                rotate: {
                  duration: 3.3 + (idx % 3) * 0.55,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: idx * 0.12,
                },
                opacity: { duration: 0.45, delay: idx * 0.05 },
                y: { duration: 0.45, delay: idx * 0.05 },
              }}
              whileHover={{ scale: 1.14, y: 4 }}
              whileTap={{ scale: 0.92 }}
              onClick={(e) => emitCelebration('heart', e.clientX, e.clientY)}
              aria-label={`Hanging letter ${char}`}
            >
              <span className="hanging-thread" aria-hidden="true" />
              <span className="hanging-char-glyph">{char}</span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Full Hero Stage:
 * - Top Balloon Decoration adorning Hanging "HAPPY BIRTHDAY" Fonts
 * - Behind Hanging Backdrop Font + Centered "Sravani" Name
 * - Blank Hanging Portrait Photo Frames ready to fill later
 */
export default function HeroBirthdayStage({ memories }: HeroBirthdayStageProps) {
  const fairyLights = [7, 16, 25, 34, 44, 54, 64, 74, 84, 93]

  return (
    <section id="home" className="hero-party section-wrap">
      {/* Subtle behind-name hanging watermark typography */}
      <div className="hero-behind-watermark" aria-hidden="true">
        <span>Happy Birthday</span>
      </div>

      {/* Balloon Decoration framing the Hanging "HAPPY BIRTHDAY" Fonts */}
      <div className="hero-garland-stage">
        <HeroBalloonBouquet side="left" />

        <div className="hanging-fonts-stack">
          <div className="arch-mini-balloons" aria-hidden="true">
            <span className="arch-dot dot-rose" />
            <span className="arch-dot dot-gold" />
            <span className="arch-dot dot-ivory" />
            <span className="arch-dot dot-blush" />
            <span className="arch-dot dot-lilac" />
            <span className="arch-dot dot-gold" />
            <span className="arch-dot dot-rose" />
          </div>
          <HangingFontRow chars={HAPPY_CHARS} colorOffset={0} />
          <HangingFontRow chars={BIRTHDAY_CHARS} colorOffset={2} />
        </div>

        <div className="hero-side-hang-col">
          <HeroBalloonBouquet side="right" />

          {/* Long hanging thread holding Sravani's portrait beside HAPPY BIRTHDAY */}
          <motion.div
            className="long-thread-pendant"
            animate={{ rotate: [-2.6, 2.6, -2.6] }}
            transition={{
              duration: 4.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <span className="thread-anchor-bead" aria-hidden="true" />
            <div className="long-hanging-thread" aria-hidden="true">
              <span className="thread-knot" style={{ top: '34%' }} />
              <span className="thread-knot" style={{ top: '68%' }} />
            </div>
            <div className="portrait-clothespin long-thread-clasp" aria-hidden="true">
              <span />
            </div>
            <Tilt3DCard className="portrait-frame-card long-thread-card" maxTilt={12}>
              <div className="photo-placeholder portrait-photo-box long-thread-photo-box depth-layer-mid">
                <img
                  src="/assets/birthday-side-portrait.jpg"
                  alt="Sravani smiling beside the Happy Birthday banner"
                />
                <button
                  type="button"
                  className="photo-heart depth-layer-front"
                  aria-label="Send birthday heart"
                  onClick={(e) => emitCelebration('heart', e.clientX, e.clientY)}
                >
                  ♡
                </button>
              </div>
            </Tilt3DCard>
          </motion.div>
        </div>
      </div>

      {/* Name Centerpiece */}
      <motion.div
        className="hero-name-block"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15 }}
      >
        <p className="eyebrow">23 DECEMBER 2026 · CELEBRATING 21</p>
        <h1 className="hero-sravani-name">
          <em>Sravani</em>
          <span className="age-21-pill">21</span>
        </h1>
        <p className="hero-subnote">
          Wishing you the happiest 21st filled with laughter, warm memories, and everything your
          heart wishes for.
        </p>
        <a className="text-link" href="#celebrate">
          Make a birthday wish <ArrowDown size={16} />
        </a>
      </motion.div>

      {/* Hanging Blank Portrait Photo Frames */}
      <div className="hero-portraits-stage">
        <div className="portrait-garland-wire" aria-hidden="true">
          <svg viewBox="0 0 1000 72" preserveAspectRatio="none">
            <path
              d="M 0 12 Q 500 72 1000 12"
              fill="none"
              stroke="rgba(205, 132, 168, 0.56)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          {fairyLights.map((pct, i) => {
            const norm = (pct - 50) / 50
            const y = 12 + (1 - norm * norm) * 30
            return (
              <span
                key={pct}
                className="fairy-bulb"
                style={{
                  left: `${pct}%`,
                  top: `${y}px`,
                  animationDelay: `${i * 0.28}s`,
                }}
              />
            )
          })}
        </div>

        <div className="hero-portrait-grid">
          {memories.map((memory, i) => {
            const dropOffsets = [10, 26, 26, 10]
            const baseAngles = [-2.5, 1.4, -1.6, 2.5]
            const accentBalloons = ['balloon-rose', 'balloon-gold', 'balloon-blush', 'balloon-lilac']

            return (
              <motion.div
                key={i}
                className="hanging-portrait-slot"
                style={{ marginTop: `${dropOffsets[i] ?? 14}px` }}
                animate={{
                  rotate: [
                    (baseAngles[i] ?? 0) - 1.3,
                    (baseAngles[i] ?? 0) + 1.3,
                    (baseAngles[i] ?? 0) - 1.3,
                  ],
                }}
                transition={{
                  duration: 4.4 + i * 0.55,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.25,
                }}
              >
                <div className="portrait-string" aria-hidden="true" />
                <div className="portrait-clothespin" aria-hidden="true">
                  <span />
                </div>

                {/* Dainty hanging balloon accent beside frame */}
                <motion.button
                  type="button"
                  className={`mini-hanging-balloon ${accentBalloons[i % accentBalloons.length]}`}
                  animate={{ y: [0, -7, 0], rotate: [-4, 4, -4] }}
                  transition={{
                    duration: 3.4 + i * 0.4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  whileHover={{ scale: 1.15 }}
                  onClick={(e) => emitCelebration('heart', e.clientX, e.clientY)}
                  aria-label="Tap floating balloon"
                >
                  <span className="balloon-shine" />
                </motion.button>

                <Tilt3DCard
                  className="portrait-frame-card blank-portrait-card"
                  baseRotateZ={0}
                  delay={i * 0.1}
                  maxTilt={11}
                >
                  <div className="photo-placeholder portrait-photo-box blank-matte depth-layer-mid">
                    {memory.image && (
                      <img
                        key={memory.image}
                        src={memory.image}
                        alt={memory.label || `Sravani portrait ${i + 1}`}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    )}
                    <button
                      type="button"
                      className="photo-heart depth-layer-front"
                      aria-label="Send birthday heart"
                      onClick={(e) => emitCelebration('heart', e.clientX, e.clientY)}
                    >
                      ♡
                    </button>
                  </div>
                  {(memory.label || memory.note) && (
                    <div className="portrait-caption depth-layer-low">
                      {memory.label && <h3>{memory.label}</h3>}
                      {memory.note && <p>{memory.note}</p>}
                    </div>
                  )}
                </Tilt3DCard>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
