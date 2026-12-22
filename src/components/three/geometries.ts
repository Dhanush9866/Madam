import * as THREE from 'three'

/**
 * Creates a smooth sculpted 3D beveled heart ExtrudeGeometry centered at origin.
 */
export function createHeartGeometry(
  depth = 0.22,
  bevelSize = 0.075,
  bevelThickness = 0.1,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0.24)
  shape.bezierCurveTo(-0.08, 0.56, -0.5, 0.65, -0.68, 0.28)
  shape.bezierCurveTo(-0.86, -0.09, -0.42, -0.46, 0, -0.79)
  shape.bezierCurveTo(0.42, -0.46, 0.86, -0.09, 0.68, 0.28)
  shape.bezierCurveTo(0.5, 0.65, 0.08, 0.56, 0, 0.24)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 8,
    steps: 2,
    bevelSize,
    bevelThickness,
    curveSegments: 36,
  })
  geometry.center()
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Creates a crisp 3D beveled star geometry (default 4-point sparkle star).
 */
export function createStarGeometry(
  points = 4,
  outerRadius = 0.5,
  innerRadius = 0.16,
  depth = 0.08,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  const total = points * 2

  for (let i = 0; i < total; i++) {
    const angle = (i * Math.PI) / points - Math.PI / 2
    const radius = i % 2 === 0 ? outerRadius : innerRadius
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.045,
    curveSegments: 12,
  })
  geometry.center()
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Creates a soft teardrop flame geometry for 3D birthday candles.
 */
export function createFlameGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = []
  const steps = 16
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = t * 0.34
    // Wide near bottom, tapering cleanly to tip
    const r = Math.sin(Math.pow(t, 0.55) * Math.PI) * (1 - t * 0.48) * 0.085
    pts.push(new THREE.Vector2(Math.max(0.0001, r), y))
  }
  const geom = new THREE.LatheGeometry(pts, 20)
  geom.computeVertexNormals()
  return geom
}

/**
 * Creates a ribbon bow loop geometry using a 3D closed CatmullRom spline.
 */
export function createBowLoopGeometry(
  side: 1 | -1 = 1,
  tiltZ = 0.25,
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.34, 0.22 + tiltZ * 0.15, 0.14),
      new THREE.Vector3(side * 0.56, 0.12 + tiltZ * 0.2, 0),
      new THREE.Vector3(side * 0.34, -0.02, -0.14),
      new THREE.Vector3(0, 0, 0),
    ],
    true,
  )
  return new THREE.TubeGeometry(curve, 36, 0.055, 12, true)
}

/**
 * Creates a soft organic 3D cherry-blossom petal geometry.
 */
export function createPetalGeometry(
  scale = 0.42,
  depth = 0.028,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.45 * scale)
  shape.bezierCurveTo(
    -0.36 * scale,
    -0.18 * scale,
    -0.44 * scale,
    0.28 * scale,
    -0.16 * scale,
    0.46 * scale,
  )
  shape.bezierCurveTo(
    -0.05 * scale,
    0.5 * scale,
    -0.02 * scale,
    0.34 * scale,
    0,
    0.32 * scale,
  )
  shape.bezierCurveTo(
    0.02 * scale,
    0.34 * scale,
    0.05 * scale,
    0.5 * scale,
    0.16 * scale,
    0.46 * scale,
  )
  shape.bezierCurveTo(
    0.44 * scale,
    0.28 * scale,
    0.36 * scale,
    -0.18 * scale,
    0,
    -0.45 * scale,
  )

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.02 * scale,
    bevelThickness: 0.02 * scale,
    curveSegments: 24,
  })
  geometry.center()
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Creates a sculpted 3D "2" digit topper geometry centered at origin.
 */
export function createDigit2Geometry(depth = 0.09): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(-0.2, -0.31)
  shape.lineTo(0.2, -0.31)
  shape.lineTo(0.2, -0.21)
  shape.lineTo(-0.04, -0.21)
  shape.quadraticCurveTo(0.19, 0.0, 0.19, 0.14)
  shape.bezierCurveTo(0.19, 0.27, 0.1, 0.33, 0.0, 0.33)
  shape.bezierCurveTo(-0.11, 0.33, -0.19, 0.25, -0.19, 0.14)
  shape.lineTo(-0.09, 0.14)
  shape.bezierCurveTo(-0.09, 0.2, -0.05, 0.23, 0.0, 0.23)
  shape.bezierCurveTo(0.06, 0.23, 0.09, 0.19, 0.09, 0.13)
  shape.quadraticCurveTo(0.09, -0.02, -0.2, -0.23)
  shape.closePath()

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.022,
    curveSegments: 28,
  })
  geom.center()
  geom.computeVertexNormals()
  return geom
}

/**
 * Creates a sculpted 3D "1" digit topper geometry centered at origin.
 */
export function createDigit1Geometry(depth = 0.09): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(-0.15, -0.31)
  shape.lineTo(0.16, -0.31)
  shape.lineTo(0.16, -0.21)
  shape.lineTo(0.06, -0.21)
  shape.lineTo(0.06, 0.32)
  shape.lineTo(-0.04, 0.32)
  shape.lineTo(-0.16, 0.19)
  shape.lineTo(-0.1, 0.11)
  shape.lineTo(-0.04, 0.18)
  shape.lineTo(-0.04, -0.21)
  shape.lineTo(-0.15, -0.21)
  shape.closePath()

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.022,
    curveSegments: 16,
  })
  geom.center()
  geom.computeVertexNormals()
  return geom
}

/**
 * Renders a crisp high-DPI frosting ribbon CanvasTexture displaying the birthday name.
 */
export function createCakePlaqueTexture(name = 'Sravani'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 280
  const ctx = canvas.getContext('2d')!

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  // Soft ivory-blush icing banner with rounded ends
  const padX = 56
  const padY = 34
  const w = canvas.width - padX * 2
  const h = canvas.height - padY * 2
  const r = h / 2

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(padX + r, padY)
  ctx.lineTo(padX + w - r, padY)
  ctx.arcTo(padX + w, padY, padX + w, padY + r, r)
  ctx.arcTo(padX + w, padY + h, padX + w - r, padY + h, r)
  ctx.lineTo(padX + r, padY + h)
  ctx.arcTo(padX, padY + h, padX, padY + r, r)
  ctx.arcTo(padX, padY, padX + r, padY, r)
  ctx.closePath()

  const bgGrad = ctx.createLinearGradient(0, padY, 0, padY + h)
  bgGrad.addColorStop(0, 'rgba(255, 250, 252, 0.98)')
  bgGrad.addColorStop(1, 'rgba(255, 232, 242, 0.98)')
  ctx.fillStyle = bgGrad
  ctx.fill()

  ctx.lineWidth = 6
  ctx.strokeStyle = '#e5a956'
  ctx.stroke()
  ctx.restore()

  // Name typography
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'italic 600 108px "Playfair Display", Georgia, serif'
  ctx.shadowColor = 'rgba(219, 71, 130, 0.22)'
  ctx.shadowBlur = 10
  ctx.shadowOffsetY = 3
  ctx.fillStyle = '#cf2e6d'
  ctx.fillText(`✿  ${name}  ✿`, canvas.width / 2, canvas.height / 2 + 4)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

/**
 * Checks whether the user prefers reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
