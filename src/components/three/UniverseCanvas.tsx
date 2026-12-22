import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import {
  createHeartGeometry,
  createPetalGeometry,
  prefersReducedMotion,
} from './geometries'
import {
  subscribeCelebrations,
  type CelebrationEvent,
} from '../../utils/celebrationBus'
import { CanvasErrorBoundary } from './CanvasErrorBoundary'

interface EdgeBalloonSpec {
  position: [number, number, number]
  scale: number
  color: string
  speed: number
  rotOffset: [number, number, number]
}

interface BurstParticle {
  active: boolean
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  rx: number
  ry: number
  rz: number
  vrx: number
  vry: number
  vrz: number
  age: number
  life: number
  baseScale: number
  color: THREE.Color
}

const DAYLIGHT_PALETTE = [
  '#ef5b92',
  '#f480ab',
  '#e49f4c',
  '#9c7bf0',
  '#eb4d88',
  '#f7a3c2',
]

function createParticlePool(count: number): BurstParticle[] {
  return Array.from({ length: count }, () => ({
    active: false,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    vrx: 0,
    vry: 0,
    vrz: 0,
    age: 0,
    life: 1,
    baseScale: 0.2,
    color: new THREE.Color('#ef5b92'),
  }))
}

/**
 * Instanced 3D heart & petal burst pool triggered when interacting with gifts, balloons, cake, or fireworks.
 */
function CelebrationBurstPool({
  heartGeo,
  petalGeo,
}: {
  heartGeo: THREE.ExtrudeGeometry
  petalGeo: THREE.ExtrudeGeometry
}) {
  const MAX_HEARTS = 120
  const MAX_PETALS = 150

  const heartMeshRef = useRef<THREE.InstancedMesh>(null)
  const petalMeshRef = useRef<THREE.InstancedMesh>(null)

  const heartPool = useRef<BurstParticle[]>(createParticlePool(MAX_HEARTS))
  const petalPool = useRef<BurstParticle[]>(createParticlePool(MAX_PETALS))
  const heartCursor = useRef(0)
  const petalCursor = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useLayoutEffect(() => {
    const c = new THREE.Color('#ef5b92')
    if (heartMeshRef.current) {
      for (let i = 0; i < MAX_HEARTS; i++) {
        dummy.scale.setScalar(0)
        dummy.updateMatrix()
        heartMeshRef.current.setMatrixAt(i, dummy.matrix)
        heartMeshRef.current.setColorAt(i, c)
      }
      heartMeshRef.current.instanceMatrix.needsUpdate = true
      if (heartMeshRef.current.instanceColor) {
        heartMeshRef.current.instanceColor.needsUpdate = true
      }
      ;(heartMeshRef.current.material as THREE.Material).needsUpdate = true
    }
    if (petalMeshRef.current) {
      for (let i = 0; i < MAX_PETALS; i++) {
        dummy.scale.setScalar(0)
        dummy.updateMatrix()
        petalMeshRef.current.setMatrixAt(i, dummy.matrix)
        petalMeshRef.current.setColorAt(i, c)
      }
      petalMeshRef.current.instanceMatrix.needsUpdate = true
      if (petalMeshRef.current.instanceColor) {
        petalMeshRef.current.instanceColor.needsUpdate = true
      }
      ;(petalMeshRef.current.material as THREE.Material).needsUpdate = true
    }
  }, [dummy])

  useEffect(() => {
    const spawnBurst = (
      pool: BurstParticle[],
      cursorRef: React.MutableRefObject<number>,
      mesh: THREE.InstancedMesh | null,
      count: number,
      ox: number,
      oy: number,
      oz: number,
      speedBoost: number,
      baseSize: number,
    ) => {
      for (let i = 0; i < count; i++) {
        const idx = cursorRef.current % pool.length
        cursorRef.current += 1
        const p = pool[idx]

        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        const speed = (1.7 + Math.random() * 3.2) * speedBoost

        p.active = true
        p.x = ox + (Math.random() - 0.5) * 0.25
        p.y = oy + (Math.random() - 0.5) * 0.25
        p.z = oz + (Math.random() - 0.5) * 0.3
        p.vx = Math.sin(phi) * Math.cos(theta) * speed
        p.vy = Math.abs(Math.cos(phi)) * speed * 0.85 + 1.15 * speedBoost
        p.vz = Math.sin(phi) * Math.sin(theta) * speed * 0.7
        p.rx = Math.random() * Math.PI
        p.ry = Math.random() * Math.PI
        p.rz = Math.random() * Math.PI
        p.vrx = (Math.random() - 0.5) * 4.2
        p.vry = (Math.random() - 0.5) * 5.0
        p.vrz = (Math.random() - 0.5) * 3.8
        p.age = 0
        p.life = 1.8 + Math.random() * 1.1
        p.baseScale = baseSize * (0.7 + Math.random() * 0.7)
        p.color.set(
          DAYLIGHT_PALETTE[Math.floor(Math.random() * DAYLIGHT_PALETTE.length)],
        )

        if (mesh) {
          mesh.setColorAt(idx, p.color)
        }
      }
      if (mesh?.instanceColor) {
        mesh.instanceColor.needsUpdate = true
      }
    }

    const handleEvent = (evt: CelebrationEvent) => {
      const originX = evt.nx * 4.6
      const originY = evt.ny * 2.5

      if (evt.kind === 'enter' || evt.kind === 'firework') {
        const centers =
          evt.kind === 'enter'
            ? [
                [0, 0.2, 1.4],
                [-2.2, 0.9, 0.8],
                [2.2, 0.8, 0.8],
              ]
            : [
                [originX, originY, 1.5],
                [originX - 1.4, originY + 0.7, 0.9],
                [originX + 1.5, originY + 0.6, 1.1],
              ]

        centers.forEach(([cx, cy, cz]) => {
          spawnBurst(
            heartPool.current,
            heartCursor,
            heartMeshRef.current,
            15,
            cx,
            cy,
            cz,
            1.05,
            0.22,
          )
          spawnBurst(
            petalPool.current,
            petalCursor,
            petalMeshRef.current,
            24,
            cx,
            cy,
            cz,
            1.2,
            0.55,
          )
        })
      } else {
        spawnBurst(
          heartPool.current,
          heartCursor,
          heartMeshRef.current,
          evt.kind === 'letter' ? 18 : 20,
          originX,
          originY,
          1.6,
          0.95,
          0.21,
        )
        spawnBurst(
          petalPool.current,
          petalCursor,
          petalMeshRef.current,
          26,
          originX,
          originY,
          1.6,
          1.05,
          0.52,
        )
      }
    }

    return subscribeCelebrations(handleEvent)
  }, [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)

    const updatePool = (
      pool: BurstParticle[],
      mesh: THREE.InstancedMesh | null,
      gravity: number,
    ) => {
      if (!mesh) return
      let touched = false

      for (let i = 0; i < pool.length; i++) {
        const p = pool[i]
        if (!p.active) continue
        touched = true

        p.age += dt
        if (p.age >= p.life) {
          p.active = false
          dummy.scale.setScalar(0)
          dummy.updateMatrix()
          mesh.setMatrixAt(i, dummy.matrix)
          continue
        }

        const drag = Math.pow(0.985, dt * 60)
        p.vx *= drag
        p.vz *= drag
        p.vy = (p.vy - gravity * dt) * drag

        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += p.vz * dt
        p.rx += p.vrx * dt
        p.ry += p.vry * dt
        p.rz += p.vrz * dt

        const progress = p.age / p.life
        const popIn = Math.min(1, p.age / 0.14)
        const fadeOut = progress > 0.55 ? 1 - (progress - 0.55) / 0.45 : 1
        const s = Math.max(0, p.baseScale * popIn * fadeOut)

        dummy.position.set(p.x, p.y, p.z)
        dummy.rotation.set(p.rx, p.ry, p.rz)
        dummy.scale.setScalar(s)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      }

      if (touched) {
        mesh.instanceMatrix.needsUpdate = true
      }
    }

    updatePool(heartPool.current, heartMeshRef.current, 2.2)
    updatePool(petalPool.current, petalMeshRef.current, 1.45)
  })

  return (
    <>
      <instancedMesh
        ref={heartMeshRef}
        args={[heartGeo, undefined, MAX_HEARTS]}
        frustumCulled={false}
      >
        <meshPhysicalMaterial
          roughness={0.2}
          metalness={0.15}
          clearcoat={0.9}
          emissive="#c93c74"
          emissiveIntensity={0.18}
        />
      </instancedMesh>
      <instancedMesh
        ref={petalMeshRef}
        args={[petalGeo, undefined, MAX_PETALS]}
        frustumCulled={false}
      >
        <meshPhysicalMaterial
          roughness={0.28}
          metalness={0.05}
          clearcoat={0.55}
        />
      </instancedMesh>
    </>
  )
}

function EdgeBalloon3D({ color, scale }: { color: string; scale: number }) {
  const stringGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.56, 0),
      new THREE.Vector3(0.06, -0.85, 0.04),
      new THREE.Vector3(-0.06, -1.18, -0.03),
      new THREE.Vector3(0.04, -1.5, 0.02),
    ])
    return new THREE.TubeGeometry(curve, 20, 0.012, 6, false)
  }, [])

  useEffect(() => () => stringGeo.dispose(), [stringGeo])

  return (
    <group scale={scale}>
      <mesh scale={[1, 1.18, 1]}>
        <sphereGeometry args={[0.45, 24, 24]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.14}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.1}
          iridescence={0.4}
        />
      </mesh>
      <mesh position={[0, -0.54, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.055, 0.09, 12]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <mesh geometry={stringGeo}>
        <meshStandardMaterial color="#dfa25c" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  )
}

function PartyAmbientScene() {
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])
  const heartGeo = useMemo(() => createHeartGeometry(0.24, 0.08, 0.11), [])
  const petalGeo = useMemo(() => createPetalGeometry(0.55, 0.032), [])

  useEffect(() => {
    return () => {
      heartGeo.dispose()
      petalGeo.dispose()
    }
  }, [heartGeo, petalGeo])

  // Keep ambient 3D balloons strictly on outer viewport margins so center typography & portraits stay 100% unobstructed
  const edgeBalloons = useMemo<EdgeBalloonSpec[]>(
    () => [
      { position: [-6.8, 2.2, -2.8], scale: 0.78, color: '#f47aa9', speed: 1.0, rotOffset: [0.04, 0.1, 0.06] },
      { position: [6.8, 2.1, -2.8], scale: 0.8, color: '#f2c37c', speed: 0.95, rotOffset: [-0.04, -0.1, -0.05] },
      { position: [-7.0, -1.9, -3.0], scale: 0.72, color: '#c4a6f7', speed: 1.15, rotOffset: [0.05, 0.15, -0.05] },
      { position: [7.0, -2.0, -3.0], scale: 0.75, color: '#ff9fc5', speed: 1.1, rotOffset: [0.04, -0.15, 0.05] },
    ],
    [],
  )

  const mouseRef = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1
      const h = window.innerHeight || 1
      mouseRef.current.x = (e.clientX / w) * 2 - 1
      mouseRef.current.y = -((e.clientY / h) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((state) => {
    if (reducedMotion) return
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      mouseRef.current.x * 0.28,
      0.04,
    )
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      mouseRef.current.y * 0.22,
      0.04,
    )
    state.camera.lookAt(0, 0, -2)
  })

  return (
    <>
      <hemisphereLight args={['#ffffff', '#ffd6e8', 1.3]} />
      <directionalLight position={[4, 6, 6]} intensity={1.65} color="#fff4ea" />
      <directionalLight position={[-4, 2, 4]} intensity={0.85} color="#ffd4e7" />

      {/* Delicate ambient sparkles */}
      <Sparkles
        count={42}
        scale={[15, 9, 4]}
        size={2.1}
        speed={reducedMotion ? 0 : 0.25}
        color="#ef6ca2"
      />
      <Sparkles
        count={32}
        scale={[14, 8, 4]}
        size={1.9}
        speed={reducedMotion ? 0 : 0.2}
        color="#e4a752"
      />

      {edgeBalloons.map((b, idx) => (
        <Float
          key={idx}
          speed={reducedMotion ? 0 : b.speed}
          rotationIntensity={reducedMotion ? 0 : 0.28}
          floatIntensity={reducedMotion ? 0 : 0.75}
        >
          <group position={b.position} rotation={b.rotOffset}>
            <EdgeBalloon3D color={b.color} scale={b.scale} />
          </group>
        </Float>
      ))}

      <CelebrationBurstPool heartGeo={heartGeo} petalGeo={petalGeo} />
    </>
  )
}

export default function UniverseCanvas() {
  return (
    <div className="scene-canvas" aria-hidden="true">
      <CanvasErrorBoundary>
        <Canvas
          camera={{ position: [0, 0, 8.2], fov: 48 }}
          dpr={[1, 1.65]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <PartyAmbientScene />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  )
}
