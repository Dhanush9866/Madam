import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import PointerFingerHint from './PointerFingerHint'

interface IntroInvitationDoorsProps {
  opening: boolean
  onOpen: () => void
}

/**
 * Full-screen interactive 3D double-door birthday invitation sealed with a "21" crest & satin ribbon.
 * Opens instantly with zero WebGL startup delay and parts smoothly in 3D perspective when tapped.
 */
export default function IntroInvitationDoors({
  opening,
  onOpen,
}: IntroInvitationDoorsProps) {
  return (
    <motion.section
      className="intro-doors-overlay"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Top corner balloon accents framing the entrance */}
      <div className="intro-corner-balloons left" aria-hidden="true">
        <span className="ic-balloon b-rose" />
        <span className="ic-balloon b-gold" />
      </div>
      <div className="intro-corner-balloons right" aria-hidden="true">
        <span className="ic-balloon b-lilac" />
        <span className="ic-balloon b-blush" />
      </div>

      {/* 3D Perspective Double-Door Keepsake Cover */}
      <div className="intro-3d-frame">
        <div className="intro-doors-perspective">
          {/* Left 3D Swing Door */}
          <motion.div
            className="intro-door door-left"
            animate={{
              rotateY: opening ? -105 : 0,
              opacity: opening ? 0.35 : 1,
            }}
            transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="door-inner-border" />
            <span className="door-corner-ornament">✿</span>
          </motion.div>

          {/* Right 3D Swing Door */}
          <motion.div
            className="intro-door door-right"
            animate={{
              rotateY: opening ? 105 : 0,
              opacity: opening ? 0.35 : 1,
            }}
            transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="door-inner-border" />
            <span className="door-corner-ornament">✿</span>
          </motion.div>

          {/* Horizontal Satin Ribbon Band untying */}
          <motion.div
            className="intro-satin-ribbon"
            animate={{
              scaleX: opening ? 0.1 : 1,
              opacity: opening ? 0 : 1,
            }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
          />

          {/* Center Invitation Typography + 21 Gold Seal + CTA */}
          <motion.div
            className="intro-door-content"
            animate={{
              opacity: opening ? 0 : 1,
              scale: opening ? 0.94 : 1,
              y: opening ? -10 : 0,
            }}
            transition={{ duration: 0.42 }}
          >
            <motion.button
              type="button"
              className="seal-21-crest"
              onClick={onOpen}
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.94 }}
              aria-label="Tap 21 seal to open invitation"
            >
              <span className="seal-ring" />
              <span className="seal-num">21</span>
            </motion.button>

            <p className="eyebrow">23 DECEMBER 2026 · AN INVITATION FOR YOU</p>
            <h1>
              Happy 21st Birthday
              <br />
              <em>Sravani</em>
            </h1>
            <p className="intro-copy">
              Surprises Inside ❤️
            </p>

            <span className="cta-pointer-wrap">
              <button
                type="button"
                className="primary-button"
                onClick={onOpen}
              >
                {opening ? 'Opening doors...' : 'Open your invitation'} <Sparkles size={17} />
              </button>
              <PointerFingerHint visible={!opening} />
            </span>

            <p className="tiny-note">tap to untie the ribbon · feel-good melody begins ♡</p>
          </motion.div>
        </div>
      </div>
    </motion.section>
  )
}
