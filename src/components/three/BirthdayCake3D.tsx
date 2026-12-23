import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import {
  createCakePlaqueTexture,
  createDigit0Geometry,
  createDigit2Geometry,
  createFlameGeometry,
  createHeartGeometry,
  prefersReducedMotion,
} from './geometries'
import { useInView } from '../../utils/useInView'
import { CanvasErrorBoundary } from './CanvasErrorBoundary'

const CANDLE_SPECS: Array<{ pos: [number, number, number]; color: string; stripe: string }> = [
  { pos: [-0.52, 0.72, 0.14], color: '#fff8fb', stripe: '#ef5b92' },
  { pos: [-0.34, 0.72, -0.26], color: '#f7f1ff', stripe: '#9d7bf0' },
  { pos: [0.34, 0.72, -0.26], color: '#fff1f7', stripe: '#f0689c' },
  { pos: [0.52, 0.72, 0.14], color: '#f5f0ff', stripe: '#b28af2' },
]

function FlameWithSmoke({
  position,
  lit,
  index,
  flameGeo,
  reducedMotion,
}: {
  position: [number, number, number]
  lit: boolean
  index: number
  flameGeo: THREE.LatheGeometry
  reducedMotion: boolean
}) {
  const outerFlameRef = useRef<THREE.Mesh>(null)
  const innerFlameRef = useRef<THREE.Mesh>(null)
  const smokeRefs = useRef<Array<THREE.Mesh | null>>([])
  const smokeTimer = useRef(0)
  const blowElapsed = useRef(0)
  const wasLit = useRef(lit)
  const flameScale = useRef(lit ? 1 : 0)

  useEffect(() => {
    if (wasLit.current && !lit) {
      smokeTimer.current = 2.8
      blowElapsed.current = 0
    } else if (lit) {
      blowElapsed.current = 0
    }
    wasLit.current = lit
  }, [lit])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)

    const sweepDelay = index * 0.09
    if (!lit) {
      blowElapsed.current += dt
    }

    const shouldExtinguish = !lit && blowElapsed.current >= sweepDelay
    const target = shouldExtinguish ? 0 : 1
    flameScale.current = THREE.MathUtils.lerp(
      flameScale.current,
      target,
      dt * (lit ? 6.5 : 4.8),
    )

    const f = flameScale.current
    const breathBend = !lit && blowElapsed.current > Math.max(0, sweepDelay - 0.12) ? -0.42 : 0
    const flickerX = reducedMotion ? 0 : Math.sin(t * 11 + index * 2.1) * 0.08 + breathBend
    const flickerZ = reducedMotion ? 0 : Math.cos(t * 8.7 + index * 1.7) * 0.08
    const flickerY = reducedMotion ? 1 : 1 + Math.sin(t * 14 + index) * 0.09

    if (outerFlameRef.current) {
      outerFlameRef.current.scale.set(f, f * flickerY, f)
      outerFlameRef.current.rotation.z = THREE.MathUtils.lerp(
        outerFlameRef.current.rotation.z,
        flickerX,
        dt * 10,
      )
      outerFlameRef.current.rotation.x = flickerZ
      outerFlameRef.current.visible = f > 0.02
    }
    if (innerFlameRef.current) {
      innerFlameRef.current.scale.set(f * 0.56, f * 0.62 * flickerY, f * 0.56)
      innerFlameRef.current.visible = f > 0.02
    }

    if (smokeTimer.current > 0) {
      smokeTimer.current = Math.max(0, smokeTimer.current - dt)
    }
    const elapsedSmoke = Math.max(0, 2.8 - smokeTimer.current - sweepDelay)

    smokeRefs.current.forEach((puff, pIdx) => {
      if (!puff) return
      if (lit || smokeTimer.current <= 0 || blowElapsed.current < sweepDelay) {
        puff.visible = false
        return
      }
      const progress = Math.min(1, Math.max(0, (elapsedSmoke - pIdx * 0.16) / 1.9))
      if (progress <= 0 || progress >= 1) {
        puff.visible = false
        return
      }
      puff.visible = true
      puff.position.y = 0.04 + progress * 0.85
      puff.position.x = Math.sin(progress * 5 + index + pIdx) * 0.07 + progress * 0.08
      puff.position.z = Math.cos(progress * 4 + pIdx) * 0.05
      const puffScale = (0.035 + progress * 0.085) * (1 - progress * 0.35)
      puff.scale.setScalar(puffScale)
      const mat = puff.material as THREE.MeshBasicMaterial
      mat.opacity = Math.sin(progress * Math.PI) * 0.44
    })
  })

  return (
    <group position={position}>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.06, 8]} />
        <meshStandardMaterial color="#3b2636" />
      </mesh>
      <mesh ref={outerFlameRef} geometry={flameGeo} position={[0, 0, 0]}>
        <meshBasicMaterial color="#ff7a29" transparent opacity={0.95} />
      </mesh>
      <mesh ref={innerFlameRef} geometry={flameGeo} position={[0, 0.01, 0]}>
        <meshBasicMaterial color="#fff3b5" />
      </mesh>
      {[0, 1, 2].map((pIdx) => (
        <mesh
          key={pIdx}
          ref={(el) => {
            smokeRefs.current[pIdx] = el
          }}
          visible={false}
        >
          <sphereGeometry args={[1, 10, 10]} />
          <meshBasicMaterial color="#8d738d" transparent opacity={0.35} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

function Candle({
  pos,
  color,
  stripe,
  lit,
  index,
  flameGeo,
  reducedMotion,
}: {
  pos: [number, number, number]
  color: string
  stripe: string
  lit: boolean
  index: number
  flameGeo: THREE.LatheGeometry
  reducedMotion: boolean
}) {
  return (
    <group position={pos}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.042, 0.045, 0.4, 16]} />
        <meshStandardMaterial color={color} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.044, 0.044, 0.055, 16]} />
        <meshStandardMaterial color={stripe} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.044, 0.044, 0.055, 16]} />
        <meshStandardMaterial color={stripe} roughness={0.28} />
      </mesh>
      <FlameWithSmoke
        position={[0, 0.44, 0]}
        lit={lit}
        index={index}
        flameGeo={flameGeo}
        reducedMotion={reducedMotion}
      />
    </group>
  )
}

function PatisserieCake({
  candlesLit,
  spinBoostRef,
  dragAngleRef,
}: {
  candlesLit: boolean
  spinBoostRef: React.MutableRefObject<number>
  dragAngleRef: React.MutableRefObject<{ rotY: number; dragging: boolean; vel: number }>
}) {
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])
  const cakeRef = useRef<THREE.Group>(null)
  const flameLightRef = useRef<THREE.PointLight>(null)

  const heartGeo = useMemo(() => createHeartGeometry(0.16, 0.05, 0.07), [])
  const digit2Geo = useMemo(() => createDigit2Geometry(0.09), [])
  const digit0Geo = useMemo(() => createDigit0Geometry(0.09), [])
  const flameGeo = useMemo(() => createFlameGeometry(), [])
  const plaqueTex = useMemo(() => createCakePlaqueTexture('Sravani'), [])

  useEffect(() => {
    return () => {
      heartGeo.dispose()
      digit2Geo.dispose()
      digit0Geo.dispose()
      flameGeo.dispose()
      plaqueTex.dispose()
    }
  }, [heartGeo, digit2Geo, digit0Geo, flameGeo, plaqueTex])

  const bottomPearls = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => {
        const a = (i / 20) * Math.PI * 2
        return [Math.cos(a) * 1.19, -0.58, Math.sin(a) * 1.19] as [number, number, number]
      }),
    [],
  )

  const topRimPearls = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2
        return [Math.cos(a) * 0.86, 0.08, Math.sin(a) * 0.86] as [number, number, number]
      }),
    [],
  )

  const sideHearts = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        // Skip front center where "Sravani" plaque sits
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6
        return {
          pos: [Math.cos(a) * 1.21, -0.26, Math.sin(a) * 1.21] as [number, number, number],
          rotY: -a + Math.PI / 2,
        }
      }),
    [],
  )

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)

    spinBoostRef.current = THREE.MathUtils.lerp(spinBoostRef.current, 0, dt * 3)
    const d = dragAngleRef.current
    if (!d.dragging) {
      d.rotY += d.vel * dt
      d.vel *= Math.pow(0.92, dt * 60)
      if (!reducedMotion && Math.abs(d.vel) < 0.08) {
        // Gentle front-facing sway so "20" & "Sravani" stay clearly readable
        const targetIdleY = Math.sin(t * 0.6) * 0.3 + spinBoostRef.current * 0.5
        d.rotY = THREE.MathUtils.lerp(d.rotY, targetIdleY, dt * 1.6)
      }
    }

    if (cakeRef.current) {
      cakeRef.current.rotation.y = d.rotY
      cakeRef.current.rotation.x = 0.22 + (reducedMotion ? 0 : Math.sin(t * 0.9) * 0.025)
    }

    if (flameLightRef.current) {
      const targetIntensity = candlesLit
        ? 11 + (reducedMotion ? 0 : Math.sin(t * 13) * 1.8)
        : 1.5
      flameLightRef.current.intensity = THREE.MathUtils.lerp(
        flameLightRef.current.intensity,
        targetIntensity,
        dt * 8,
      )
    }
  })

  return (
    <Float
      speed={reducedMotion ? 0 : 1.5}
      rotationIntensity={reducedMotion ? 0 : 0.1}
      floatIntensity={reducedMotion ? 0 : 0.32}
    >
      <group ref={cakeRef} position={[0, -0.22, 0]} rotation={[0.22, 0.1, 0]}>
        <pointLight
          ref={flameLightRef}
          position={[0, 1.55, 0.45]}
          color="#ffba6e"
          intensity={11}
          distance={6}
        />

        {/* Brushed Champagne-Gold Cake Stand */}
        <mesh position={[0, -0.7, 0]}>
          <cylinderGeometry args={[1.48, 1.44, 0.08, 48]} />
          <meshStandardMaterial color="#ebc58c" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.66, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.46, 0.035, 16, 48]} />
          <meshStandardMaterial color="#f5d7a6" metalness={0.82} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.96, 0]}>
          <cylinderGeometry args={[0.22, 0.36, 0.48, 32]} />
          <meshStandardMaterial color="#dfaf6e" metalness={0.78} roughness={0.25} />
        </mesh>
        <mesh position={[0, -1.22, 0]}>
          <cylinderGeometry args={[0.72, 0.78, 0.09, 36]} />
          <meshStandardMaterial color="#ebc58c" metalness={0.8} roughness={0.22} />
        </mesh>

        {/* Bottom Tier — Ivory Chantilly Buttercream */}
        <mesh position={[0, -0.28, 0]}>
          <cylinderGeometry args={[1.18, 1.21, 0.72, 48]} />
          <meshPhysicalMaterial
            color="#fff4f8"
            roughness={0.34}
            clearcoat={0.28}
            clearcoatRoughness={0.35}
          />
        </mesh>

        {/* Curved "Sravani" Frosting Name Plaque (front + back) */}
        <mesh position={[0, -0.27, 0]}>
          <cylinderGeometry args={[1.212, 1.222, 0.34, 48, 1, true, -0.82, 1.64]} />
          <meshStandardMaterial
            map={plaqueTex}
            transparent
            roughness={0.26}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0, -0.27, 0]}>
          <cylinderGeometry
            args={[1.212, 1.222, 0.34, 48, 1, true, Math.PI - 0.82, 1.64]}
          />
          <meshStandardMaterial
            map={plaqueTex}
            transparent
            roughness={0.26}
            metalness={0.08}
          />
        </mesh>

        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.06, 48]} />
          <meshPhysicalMaterial color="#ffd5e7" roughness={0.26} clearcoat={0.45} />
        </mesh>

        {/* Piped Rose Pearls around base */}
        {bottomPearls.map((p, i) => (
          <mesh key={`bp-${i}`} position={p}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshPhysicalMaterial color="#f68bb6" roughness={0.25} clearcoat={0.4} />
          </mesh>
        ))}

        {/* Decorative 3D Rose Hearts */}
        {sideHearts.map((h, i) => (
          <mesh
            key={`sh-${i}`}
            geometry={heartGeo}
            position={h.pos}
            rotation={[0, h.rotY, 0]}
            scale={0.18}
          >
            <meshStandardMaterial
              color="#ec4b87"
              emissive="#a82154"
              emissiveIntensity={0.22}
              roughness={0.2}
            />
          </mesh>
        ))}

        {/* Top Tier — Blush Strawberry Cream */}
        <mesh position={[0, 0.39, 0]}>
          <cylinderGeometry args={[0.84, 0.87, 0.62, 48]} />
          <meshPhysicalMaterial
            color="#ffb5d2"
            roughness={0.3}
            clearcoat={0.38}
            clearcoatRoughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.86, 0.86, 0.07, 48]} />
          <meshPhysicalMaterial
            color="#ffffff"
            roughness={0.14}
            clearcoat={0.9}
            clearcoatRoughness={0.12}
          />
        </mesh>

        {/* Top Tier Golden-Pearl Piping */}
        {topRimPearls.map((p, i) => (
          <mesh key={`tp-${i}`} position={p}>
            <sphereGeometry args={[0.065, 14, 14]} />
            <meshPhysicalMaterial
              color="#f4c784"
              roughness={0.22}
              metalness={0.45}
              clearcoat={0.5}
            />
          </mesh>
        ))}

        {/* Centerpiece 3D Golden "20" Number Toppers with Candle Flames */}
        <group position={[0, 0.72, 0.04]}>
          {/* Digit "2" */}
          <mesh position={[-0.22, 0.14, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.28, 10]} />
            <meshStandardMaterial color="#e5b363" metalness={0.82} roughness={0.2} />
          </mesh>
          <mesh geometry={digit2Geo} position={[-0.22, 0.44, 0]} scale={0.95}>
            <meshPhysicalMaterial
              color="#f6c87a"
              emissive="#c4741d"
              emissiveIntensity={0.22}
              metalness={0.76}
              roughness={0.16}
              clearcoat={0.9}
            />
          </mesh>
          <FlameWithSmoke
            position={[-0.22, 0.79, 0]}
            lit={candlesLit}
            index={2}
            flameGeo={flameGeo}
            reducedMotion={reducedMotion}
          />

          {/* Digit "0" */}
          <mesh position={[0.22, 0.14, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.28, 10]} />
            <meshStandardMaterial color="#e5b363" metalness={0.82} roughness={0.2} />
          </mesh>
          <mesh geometry={digit0Geo} position={[0.22, 0.44, 0]} scale={0.95}>
            <meshPhysicalMaterial
              color="#f6c87a"
              emissive="#c4741d"
              emissiveIntensity={0.22}
              metalness={0.76}
              roughness={0.16}
              clearcoat={0.9}
            />
          </mesh>
          <FlameWithSmoke
            position={[0.22, 0.79, 0]}
            lit={candlesLit}
            index={3}
            flameGeo={flameGeo}
            reducedMotion={reducedMotion}
          />
        </group>

        {/* Flanking Decorative Candles */}
        {CANDLE_SPECS.map((c, idx) => (
          <Candle
            key={idx}
            pos={c.pos}
            color={c.color}
            stripe={c.stripe}
            lit={candlesLit}
            index={idx < 2 ? idx : idx + 2}
            flameGeo={flameGeo}
            reducedMotion={reducedMotion}
          />
        ))}

        <Sparkles
          count={candlesLit ? 26 : 40}
          scale={[3.2, 2.8, 3.2]}
          size={candlesLit ? 2.2 : 3.2}
          speed={reducedMotion ? 0 : candlesLit ? 0.32 : 0.7}
          color={candlesLit ? '#e8a24a' : '#ef659d'}
        />
      </group>
    </Float>
  )
}

export default function BirthdayCake3D({
  candlesLit,
  paused = false,
  onCakeClick,
}: {
  candlesLit: boolean
  paused?: boolean
  onCakeClick: (clientX: number, clientY: number) => void
}) {
  const [containerRef, inView] = useInView()
  const spinBoostRef = useRef(0)
  const dragAngleRef = useRef({ rotY: 0.08, dragging: false, vel: 0 })
  const pointerTracker = useRef({ lastX: 0, moved: false })

  useEffect(() => {
    if (!candlesLit) {
      spinBoostRef.current = 1
    }
  }, [candlesLit])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragAngleRef.current.dragging = true
    pointerTracker.current.lastX = e.clientX
    pointerTracker.current.moved = false
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragAngleRef.current.dragging) return
    const dx = e.clientX - pointerTracker.current.lastX
    if (Math.abs(dx) > 3) pointerTracker.current.moved = true
    dragAngleRef.current.rotY += dx * 0.012
    dragAngleRef.current.vel = dx * 0.075
    pointerTracker.current.lastX = e.clientX
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragAngleRef.current.dragging) return
    dragAngleRef.current.dragging = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    if (!pointerTracker.current.moved) {
      onCakeClick(e.clientX, e.clientY)
    }
  }

  return (
    <div
      ref={containerRef}
      className="cake-3d-stage"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      title={
        candlesLit
          ? 'Drag to rotate · Tap to blow out candles'
          : 'Drag to rotate · Candles relight when you scroll away'
      }
    >
      <CanvasErrorBoundary fallback={<div className="cake-emoji">🎂</div>}>
        <Canvas
          frameloop={inView && !paused ? 'always' : 'demand'}
          camera={{ position: [0, 0.85, 5.1], fov: 40 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <hemisphereLight args={['#ffffff', '#ffd6e8', 1.35]} />
          <directionalLight position={[4, 6, 5]} intensity={1.75} color="#fff5eb" />
          <directionalLight position={[-4, 2, 4]} intensity={0.85} color="#ffd0e5" />
          <pointLight position={[0, 2.5, 4.5]} intensity={10} color="#ffffff" />
          <PatisserieCake
            candlesLit={candlesLit}
            spinBoostRef={spinBoostRef}
            dragAngleRef={dragAngleRef}
          />
        </Canvas>
      </CanvasErrorBoundary>
      <span className="cake-hint">
        {candlesLit ? 'tap cake to blow candles · drag to spin' : 'wish sent into sunlight ✿'}
      </span>
    </div>
  )
}
