import { useRef, type ReactNode } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion'

interface Tilt3DCardProps {
  children: ReactNode
  className?: string
  maxTilt?: number
  baseRotateZ?: number
  initialY?: number
  delay?: number
}

/**
 * Interactive CSS 3D perspective card with spring-damped pointer tilt and moving specular sheen.
 */
export default function Tilt3DCard({
  children,
  className = '',
  maxTilt = 12,
  baseRotateZ = 0,
  initialY = 28,
  delay = 0,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)

  const smoothX = useSpring(px, { stiffness: 220, damping: 24, mass: 0.6 })
  const smoothY = useSpring(py, { stiffness: 220, damping: 24, mass: 0.6 })

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt])
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt])

  const glareX = useTransform(smoothX, [0, 1], [0, 100])
  const glareY = useTransform(smoothY, [0, 1], [0, 100])
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 198, 224, 0.36), transparent 60%)`

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    px.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)))
    py.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)))
  }

  const handleLeave = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <div className="tilt-3d-perspective">
      <motion.div
        ref={cardRef}
        className={`tilt-3d-card ${className}`}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        initial={{ opacity: 0, y: initialY, rotateZ: baseRotateZ * 1.4, rotateX: 12 }}
        whileInView={{ opacity: 1, y: 0, rotateZ: baseRotateZ, rotateX: 0 }}
        whileHover={{ scale: 1.025, z: 16 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        <motion.div
          className="tilt-3d-glare"
          style={{ background: glareBg }}
          aria-hidden="true"
        />
        {children}
      </motion.div>
    </div>
  )
}
