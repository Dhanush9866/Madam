import { motion } from 'framer-motion'

/**
 * Animated pointing finger cue with a gentle tap ripple attached to a CTA button.
 */
export default function PointerFingerHint({ visible = true }: { visible?: boolean }) {
  if (!visible) return null

  return (
    <motion.span
      className="pointer-finger-cue"
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.6 }}
      transition={{ duration: 0.3 }}
    >
      <span className="pointer-ripple" />
      <motion.span
        className="pointer-hand"
        animate={{
          x: [7, -1, 7],
          y: [7, -1, 7],
          scale: [1, 0.92, 1],
          rotate: -26,
        }}
        transition={{
          duration: 1.25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        👆
      </motion.span>
    </motion.span>
  )
}
