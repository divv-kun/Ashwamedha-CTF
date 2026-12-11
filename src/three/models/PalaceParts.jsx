/**
 * The architectural kit for the hero palace, after the courtyards of
 * Udaipur and Jaipur: cusped-arch arcades cut through solid walls, carved
 * pillars with bracket capitals, chhajja eaves, projecting jharokhas with
 * jaali screens, chhatri pavilions, onion domes, hanging brass lanterns,
 * cloth banners and the engraved brass seal.
 *
 * Geometry is real (extruded, turned, carved by bump maps), lit by the
 * scene's sun, so shadow and light fall across it as they would on stone.
 * Units are metres.
 */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BoxGeometry,
  BufferAttribute,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  LatheGeometry,
  MeshStandardMaterial,
  Path,
  PlaneGeometry,
  Shape,
  SplineCurve,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { carvedShaft, courtyardFloor, frieze, jaali, runner, sandstone, sealFace } from '../environments/palaceTextures'
import { royalBanner, gateWood } from '../environments/proceduralTextures'

/* ───────────── materials ───────────── */

/** One shared set of materials for the whole palace. Call `dispose()` on unmount. */
export function createPalaceMaterials(quality = 'high') {
  const stoneTex = sandstone('#c48d58')
  stoneTex.repeat.set(0.25, 0.25) // world-mapped: one texture per 4 m
  const paleTex = sandstone('#dcc4a0')
  paleTex.repeat.set(0.25, 0.25)
  const shaftTex = carvedShaft('#c48d58')
  const friezeTex = frieze('#c08a55')
  friezeTex.repeat.set(0.5, 1)
  const jaaliTex = jaali()
  const floor = courtyardFloor()
  floor.map.repeat.set(16, 24)
  floor.rough.repeat.set(16, 24)
  const runnerTex = runner()
  runnerTex.repeat.set(1, 6)
  const bannerTex = royalBanner()
  const woodTex = gateWood()
  const seal = sealFace()
  const bump = quality === 'high' ? 1 : 0.6

  const m = {
    stone: new MeshStandardMaterial({ map: stoneTex, bumpMap: stoneTex, bumpScale: 1.2 * bump, roughness: 0.92 }),
    pale: new MeshStandardMaterial({ map: paleTex, bumpMap: paleTex, bumpScale: 0.8 * bump, roughness: 0.75 }),
    shaft: new MeshStandardMaterial({ map: shaftTex, bumpMap: shaftTex, bumpScale: 3 * bump, roughness: 0.88 }),
    frieze: new MeshStandardMaterial({ map: friezeTex, bumpMap: friezeTex, bumpScale: 3 * bump, roughness: 0.88 }),
    marble: new MeshStandardMaterial({ color: '#efe3cc', roughness: 0.42 }),
    jaali: new MeshStandardMaterial({ color: '#d7a874', alphaMap: jaaliTex, alphaTest: 0.5, side: DoubleSide, roughness: 0.85 }),
    recess: new MeshStandardMaterial({ color: '#2a0f10', roughness: 1 }),
    floor: new MeshStandardMaterial({ map: floor.map, roughnessMap: floor.rough, roughness: 0.9, metalness: 0 }),
    runner: new MeshStandardMaterial({ map: runnerTex, roughness: 0.7 }),
    brass: new MeshStandardMaterial({ color: '#c99a4b', metalness: 1, roughness: 0.32 }),
    darkBrass: new MeshStandardMaterial({ color: '#8a6430', metalness: 1, roughness: 0.45 }),
    banner: new MeshStandardMaterial({ map: bannerTex, side: DoubleSide, alphaTest: 0.5, roughness: 0.95 }),
    wood: new MeshStandardMaterial({ map: woodTex, roughness: 0.8 }),
    sealFace: new MeshStandardMaterial({ map: seal.map, bumpMap: seal.bump, bumpScale: 4, metalness: 1, roughness: 0.3 }),
    flame: new MeshStandardMaterial({ color: '#2a1608', emissive: '#ffb45e', emissiveIntensity: 3 }),
  }
  const textures = [stoneTex, paleTex, shaftTex, friezeTex, jaaliTex, floor.map, floor.rough, runnerTex, bannerTex, woodTex, seal.map, seal.bump]
  m.dispose = () => {
    Object.values(m).forEach((v) => v?.dispose?.())
    textures.forEach((t) => t.dispose())
  }
  return m
}

/* ───────────── geometry helpers ───────────── */

/**
 * Box-project UVs from world-scale positions, so a world-mapped texture
 * keeps one scale on every face of every block, whatever its size.
 */
export function worldUV(geo) {
  const p = geo.attributes.position
  const n = geo.attributes.normal
  const uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i))
    const ay = Math.abs(n.getY(i))
    const az = Math.abs(n.getZ(i))
    let u
    let v
    if (ax >= ay && ax >= az) [u, v] = [p.getZ(i), p.getY(i)]
    else if (ay >= az) [u, v] = [p.getX(i), p.getZ(i)]
    else [u, v] = [p.getX(i), p.getY(i)]
    uv[i * 2] = u
    uv[i * 2 + 1] = v
  }
  geo.setAttribute('uv', new BufferAttribute(uv, 2))
  return geo
}

/**
 * Trace a cusped (multifoil) arch opening into `path`: straight jambs up to
 * the springing, then `lobes` scalloped foils around a pointed arch, each
 * foil bulging outward so the cusps point into the opening.
 */
export function cuspedOpening(path, cx, w, spring, rise, lobes = 7, y0 = 0) {
  const hw = w / 2
  path.moveTo(cx - hw, y0)
  path.lineTo(cx - hw, y0 + spring)
  const pts = []
  for (let k = 0; k <= lobes; k++) {
    const t = k / lobes
    const a = Math.PI - t * Math.PI
    const peak = 1 - Math.abs(Math.cos(a))
    pts.push([cx + Math.cos(a) * hw, y0 + spring + Math.sin(a) * rise + peak * peak * rise * 0.18])
  }
  for (let k = 1; k < pts.length; k++) {
    const [px, py] = pts[k - 1]
    const [qx, qy] = pts[k]
    const mx = (px + qx) / 2
    const my = (py + qy) / 2
    let nx = mx - cx
    let ny = my - (y0 + spring)
    const len = Math.hypot(nx, ny) || 1
    nx /= len
    ny /= len
    const seg = Math.hypot(qx - px, qy - py)
    path.quadraticCurveTo(mx + nx * seg * 0.38, my + ny * seg * 0.38, qx, qy)
  }
  path.lineTo(cx + hw, y0)
  path.closePath()
  return path
}

/**
 * A wall pierced by cusped arches, as real extruded masonry. Openings are
 * `{ x, w, spring, rise, lobes }` along the wall (x measured from its centre).
 * The face looks toward +z; the wall runs from z=0 back to z=-depth.
 */
export function archedWallGeometry({ width, height, depth, openings }) {
  const s = new Shape()
  s.moveTo(-width / 2, 0)
  s.lineTo(width / 2, 0)
  s.lineTo(width / 2, height)
  s.lineTo(-width / 2, height)
  s.closePath()
  for (const o of openings) s.holes.push(cuspedOpening(new Path(), o.x, o.w, o.spring, o.rise, o.lobes ?? 7))
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 5 })
  g.translate(0, 0, -depth)
  return worldUV(g)
}

/** Evenly spaced arcade openings across a wall. */
export function arcadeOpenings(width, bays, { pier, spring, rise, lobes }) {
  const b = width / bays
  return Array.from({ length: bays }, (_, i) => ({ x: -width / 2 + b * (i + 0.5), w: b - pier, spring, rise, lobes }))
}

const v2 = (pts) => pts.map(([r, y]) => new Vector2(r, y))

/* ───────────── components ───────────── */

/* Blocks of the same size share one geometry; the palace reuses a few dozen sizes hundreds of times. */
const blockCache = new Map()
function blockGeometry(size) {
  const key = size.map((v) => v.toFixed(3)).join('x')
  let g = blockCache.get(key)
  if (!g) {
    g = worldUV(new BoxGeometry(size[0], size[1], size[2]))
    blockCache.set(key, g)
  }
  return g
}
/** Release the shared block geometries (when the palace unmounts). */
export function disposeBlocks() {
  blockCache.forEach((g) => g.dispose())
  blockCache.clear()
}

/** A world-mapped stone block. */
export function Block({ size, position, rotation, material, ...rest }) {
  return <mesh geometry={blockGeometry(size)} position={position} rotation={rotation} material={material} {...rest} />
}

/**
 * A carved pillar: square plinth, turned pot base, a fluted and banded
 * shaft, a turned capital under a square abacus, and stepped bracket
 * corbels reaching out to carry the beam.
 */
export function Pillar({ h = 6, r = 0.35, position = [0, 0, 0], m, brackets = true, sides = 16 }) {
  const parts = useMemo(() => {
    const plinth = 0.06 * h
    const base = 0.1 * h
    const cap = 0.1 * h
    const shaftH = h - plinth - base - cap - 0.05 * h
    const baseGeo = new LatheGeometry(
      v2([[0, 0], [r * 1.45, 0], [r * 1.45, base * 0.12], [r * 1.25, base * 0.2], [r * 1.5, base * 0.5], [r * 1.2, base * 0.82], [r * 1.05, base], [0, base]]),
      sides,
    )
    const capGeo = new LatheGeometry(
      v2([[0, 0], [r * 1.05, 0], [r * 1.2, cap * 0.15], [r * 1.0, cap * 0.3], [r * 1.5, cap * 0.75], [r * 1.55, cap], [0, cap]]),
      sides,
    )
    const shaftGeo = new CylinderGeometry(r, r * 1.04, shaftH, sides, 1, true)
    return { plinth, base, cap, shaftH, baseGeo, capGeo, shaftGeo }
  }, [h, r, sides])
  useEffect(
    () => () => {
      parts.baseGeo.dispose()
      parts.capGeo.dispose()
      parts.shaftGeo.dispose()
    },
    [parts],
  )
  const { plinth, base, cap, shaftH } = parts
  const yBase = plinth
  const yShaft = yBase + base
  const yCap = yShaft + shaftH
  const yAbacus = yCap + cap
  const abacus = 0.05 * h
  const S = r * 3.2
  return (
    <group position={position}>
      <Block size={[S, plinth, S]} position={[0, plinth / 2, 0]} material={m.stone} />
      <mesh geometry={parts.baseGeo} position-y={yBase} material={m.stone} />
      <mesh geometry={parts.shaftGeo} position-y={yShaft + shaftH / 2} material={m.shaft} />
      <mesh geometry={parts.capGeo} position-y={yCap} material={m.stone} />
      <Block size={[S * 1.05, abacus, S * 1.05]} position={[0, yAbacus + abacus / 2, 0]} material={m.frieze} />
      {brackets &&
        [0, Math.PI / 2, Math.PI, -Math.PI / 2].map((a) => (
          <group key={a} rotation-y={a} position-y={yAbacus + abacus}>
            {[0, 1, 2].map((k) => (
              <Block
                key={k}
                size={[r * 0.9, r * 0.32, S * 0.5 + k * r * 0.55]}
                position={[0, r * 0.16 + k * r * 0.32, S * 0.25 + k * r * 0.27]}
                material={m.stone}
              />
            ))}
          </group>
        ))}
    </group>
  )
}

/** Chhajja: a deep, thin, sloping stone eave on a row of brackets, running along x. */
export function Chhajja({ length, depth = 1.1, position, m, brackets = 0 }) {
  const geo = useMemo(() => {
    const s = new Shape()
    s.moveTo(0, 0)
    s.lineTo(depth, -depth * 0.42)
    s.lineTo(depth, -depth * 0.52)
    s.lineTo(0, -depth * 0.2)
    s.closePath()
    const g = new ExtrudeGeometry(s, { depth: length, bevelEnabled: false })
    // the profile's x becomes +z (outward); the extrusion runs along x
    g.rotateY(-Math.PI / 2)
    g.translate(length / 2, 0, 0)
    return worldUV(g)
  }, [length, depth])
  useEffect(() => () => geo.dispose(), [geo])
  const n = brackets || Math.max(2, Math.round(length / 1.6))
  return (
    <group position={position}>
      <mesh geometry={geo} material={m.pale} />
      {Array.from({ length: n }, (_, i) => {
        const x = -length / 2 + (length / n) * (i + 0.5)
        return (
          <group key={i} position={[x, -depth * 0.3, 0]}>
            <Block size={[0.14, 0.22, depth * 0.55]} position={[0, -0.05, depth * 0.27]} material={m.stone} />
            <Block size={[0.14, 0.3, depth * 0.3]} position={[0, -0.28, depth * 0.15]} material={m.stone} />
          </group>
        )
      })}
    </group>
  )
}

/** A turned dome: onion-profiled, on a short neck, crowned by a kalash finial. */
export function Dome({ r = 1, position, m, material, finial = true }) {
  const geo = useMemo(() => {
    // onion: swells past its drum, then draws up to a point
    const profile = new SplineCurve(
      v2([[0.92, 0], [1.06, 0.16], [1.1, 0.36], [1.0, 0.62], [0.78, 0.88], [0.5, 1.12], [0.24, 1.33], [0.07, 1.5], [0, 1.56]]),
    )
    const pts = profile.getPoints(28).map((p) => new Vector2(p.x * r, p.y * r))
    pts.unshift(new Vector2(0, 0))
    return new LatheGeometry(pts, 32)
  }, [r])
  const finialGeo = useMemo(
    () =>
      new LatheGeometry(
        v2([[0, 0], [r * 0.12, 0], [r * 0.16, r * 0.08], [r * 0.06, r * 0.16], [r * 0.11, r * 0.24], [r * 0.03, r * 0.34], [r * 0.05, r * 0.4], [0, r * 0.6]]),
        16,
      ),
    [r],
  )
  useEffect(
    () => () => {
      geo.dispose()
      finialGeo.dispose()
    },
    [geo, finialGeo],
  )
  return (
    <group position={position}>
      <mesh geometry={geo} material={material ?? m.marble} />
      {finial && <mesh geometry={finialGeo} position-y={r * 1.42} material={m.brass} />}
    </group>
  )
}

/** Chhatri: an open domed pavilion on four slender pillars. */
export function Chhatri({ size = 2, position, m }) {
  const h = size * 1.1
  const c = size * 0.38
  return (
    <group position={position}>
      <Block size={[size, size * 0.12, size]} position={[0, size * 0.06, 0]} material={m.stone} />
      {[
        [-c, -c],
        [c, -c],
        [-c, c],
        [c, c],
      ].map(([x, z]) => (
        <Pillar key={`${x}${z}`} h={h} r={size * 0.05} position={[x, size * 0.12, z]} m={m} brackets={false} sides={8} />
      ))}
      <Block size={[size * 1.2, size * 0.08, size * 1.2]} position={[0, size * 0.12 + h + size * 0.04, 0]} material={m.pale} />
      <Dome r={size * 0.44} position={[0, size * 0.2 + h, 0]} m={m} />
    </group>
  )
}

/**
 * Jharokha: an overhanging balcony window. Stepped corbels carry its floor;
 * a jaali parapet screens its front; slim pillars hold a curved eave and a
 * small dome. It projects toward +z from the wall it is set into.
 */
export function Jharokha({ w = 2.2, position, rotation, m }) {
  const d = w * 0.45
  const h = w * 0.95
  return (
    <group position={position} rotation={rotation}>
      {/* stepped corbels */}
      {[0, 1, 2].map((k) => (
        <Block key={k} size={[w * (0.55 + k * 0.2), 0.18, d * (0.35 + k * 0.3)]} position={[0, -0.5 + k * 0.18, d * (0.17 + k * 0.15)]} material={m.stone} />
      ))}
      <Block size={[w, 0.12, d]} position={[0, 0.06, d / 2]} material={m.pale} />
      {/* jaali parapet: front and sides */}
      <mesh position={[0, 0.42, d - 0.03]} material={m.jaali}>
        <planeGeometry args={[w - 0.1, 0.6]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 - 0.03), 0.42, d / 2]} rotation-y={Math.PI / 2} material={m.jaali}>
          <planeGeometry args={[d - 0.06, 0.6]} />
        </mesh>
      ))}
      <Block size={[w, 0.06, d]} position={[0, 0.74, d / 2]} material={m.stone} />
      {/* pillars and the dark window behind */}
      {[-1, 1].map((s) => (
        <Pillar key={s} h={h * 0.7} r={0.045} position={[s * (w / 2 - 0.08), 0.77, d - 0.1]} m={m} brackets={false} sides={8} />
      ))}
      <mesh position={[0, 0.8 + h * 0.35, 0.02]} material={m.recess}>
        <planeGeometry args={[w * 0.82, h * 0.7]} />
      </mesh>
      {/* curved eave and dome */}
      <Chhajja length={w + 0.3} depth={d + 0.35} position={[0, 0.8 + h * 0.74, -0.1]} m={m} brackets={2} />
      <Block size={[w * 0.7, 0.18, d * 0.8]} position={[0, 0.8 + h * 0.8, d * 0.35]} material={m.stone} />
      <Dome r={w * 0.28} position={[0, 0.8 + h * 0.86, d * 0.35]} m={m} />
    </group>
  )
}

/** Battlemented parapet: a row of merlons along x. */
export function Parapet({ length, position, m, size = 0.5 }) {
  const n = Math.round(length / (size * 1.6))
  return (
    <group position={position}>
      <Block size={[length, size * 0.4, size * 0.6]} position={[0, size * 0.2, 0]} material={m.pale} />
      {Array.from({ length: n }, (_, i) => (
        <Block
          key={i}
          size={[size * 0.8, size, size * 0.5]}
          position={[-length / 2 + (length / n) * (i + 0.5), size * 0.4 + size / 2, 0]}
          material={m.stone}
        />
      ))}
    </group>
  )
}

/* ───────────── things that move ───────────── */

/**
 * A pierced brass lantern on a chain, with a flame glowing inside. It
 * swings gently from its hook; `motion` 0 holds it still.
 */
export function HangingLamp({ position, chain = 3, m, phase = 0, motion = 1, light = true }) {
  const swing = useRef()
  const lightRef = useRef()
  const cage = useMemo(() => {
    const ribs = []
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2
      const pts = [0, 0.25, 0.5, 0.75, 1].map((t) => {
        const r = 0.08 + Math.sin(t * Math.PI) * 0.17
        return new Vector3(Math.cos(a) * r, -t * 0.62, Math.sin(a) * r)
      })
      ribs.push(new TubeGeometry(new CatmullRomCurve3(pts), 10, 0.012, 5))
    }
    // one geometry for the whole cage
    const cageGeo = mergeGeometries(ribs, false)
    ribs.forEach((g) => g.dispose())
    return cageGeo
  }, [])
  const cap = useMemo(() => new LatheGeometry(v2([[0, 0], [0.2, 0], [0.12, 0.1], [0.04, 0.22], [0.05, 0.28], [0, 0.32]]), 16), [])
  const foot = useMemo(() => new LatheGeometry(v2([[0, 0], [0.09, 0], [0.04, -0.1], [0.06, -0.16], [0, -0.3]]), 12), [])
  useEffect(
    () => () => {
      cage.dispose()
      cap.dispose()
      foot.dispose()
    },
    [cage, cap, foot],
  )
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (swing.current) {
      swing.current.rotation.z = motion * (Math.sin(t * 0.7 + phase) * 0.035 + Math.sin(t * 1.3 + phase * 2) * 0.01)
      swing.current.rotation.x = motion * Math.sin(t * 0.55 + phase * 1.7) * 0.02
    }
    if (lightRef.current) lightRef.current.intensity = 6 * (1 + motion * 0.08 * Math.sin(t * 9 + phase * 5) * Math.sin(t * 3.1))
  })
  return (
    <group position={position}>
      <group ref={swing}>
        <mesh position-y={-chain / 2} material={m.darkBrass}>
          <cylinderGeometry args={[0.015, 0.015, chain, 5]} />
        </mesh>
        <group position-y={-chain}>
          <mesh geometry={cap} position-y={-0.04} material={m.brass} />
          <mesh geometry={cage} material={m.brass} />
          <mesh geometry={foot} position-y={-0.62} material={m.brass} />
          <mesh position-y={-0.33} scale={[1, 1.6, 1]} material={m.flame}>
            <sphereGeometry args={[0.04, 12, 10]} />
          </mesh>
          {light && <pointLight ref={lightRef} position-y={-0.33} color="#ffb766" intensity={6} distance={9} decay={2} />}
        </group>
      </group>
    </group>
  )
}

/** A cloth banner hanging from its rod, rippling in a slow breeze. */
export function Banner({ position, rotation, w = 1.1, h = 4.4, m, phase = 0, motion = 1, userData }) {
  const geo = useMemo(() => {
    const g = new PlaneGeometry(w, h, 6, 16)
    g.translate(0, -h / 2, 0)
    return g
  }, [w, h])
  const rest = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo])
  useEffect(() => () => geo.dispose(), [geo])
  useLayoutEffect(() => {
    geo.computeVertexNormals()
  }, [geo])
  useFrame((state) => {
    if (!motion) return
    const t = state.clock.elapsedTime
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = rest[i * 3]
      const y = rest[i * 3 + 1]
      const hang = -y / h // 0 at the rod, 1 at the tail
      const wave = Math.sin(t * 1.1 + phase - hang * 3.2 + x * 1.5) * 0.09 + Math.sin(t * 0.47 + phase * 2) * 0.12
      p.setZ(i, wave * hang * hang)
      p.setX(i, x + Math.sin(t * 0.6 + phase) * 0.05 * hang)
    }
    p.needsUpdate = true
    geo.computeVertexNormals()
  })
  return (
    <group position={position} rotation={rotation} userData={userData}>
      <mesh rotation-z={Math.PI / 2} position-y={0.04} material={m.brass}>
        <cylinderGeometry args={[0.035, 0.035, w + 0.3, 8]} />
      </mesh>
      <mesh geometry={geo} material={m.banner} />
    </group>
  )
}

/**
 * The Royal Seal: an engraved brass disc set in a carved stone roundel on
 * the palace face. A small light travels across it now and then, so the
 * engraving catches and releases the light. `reveal` (0..1) is read each
 * frame from `state.seal`.
 */
export function RoyalSeal({ position, r = 1.4, m, state }) {
  const group = useRef()
  const glint = useRef()
  const geo = useMemo(() => new CylinderGeometry(r, r, 0.16, 96, 1), [r])
  useEffect(() => () => geo.dispose(), [geo])
  useFrame((s) => {
    const rv = state.seal
    if (group.current) {
      const k = 0.9 + 0.1 * rv
      group.current.scale.setScalar(k)
    }
    if (glint.current) {
      // a slow sweep across the face every few seconds, plus the reveal sweep
      const t = state.still ? 0.35 : (s.clock.elapsedTime * 0.12) % 1
      const sweep = state.still ? 0.35 : t
      const x = -r * 1.6 + sweep * r * 3.2
      glint.current.position.set(x, r * 0.5 - sweep * r * 0.6, 1.1)
      glint.current.intensity = rv * (state.still ? 3 : 2 + 5 * Math.sin(Math.min(1, t * 1.25) * Math.PI))
    }
  })
  return (
    <group position={position}>
      <group ref={group}>
        {/* stone roundel with a carved rim */}
        <mesh rotation-x={Math.PI / 2} position-z={-0.05} material={m.frieze}>
          <cylinderGeometry args={[r * 1.32, r * 1.38, 0.25, 64, 1]} />
        </mesh>
        <mesh position-z={0.08} material={m.pale}>
          <torusGeometry args={[r * 1.12, r * 0.07, 10, 72]} />
        </mesh>
        {/* the brass disc: side, engraved face, back */}
        <mesh geometry={geo} rotation-x={Math.PI / 2} position-z={0.12} material={[m.darkBrass, m.sealFace, m.darkBrass]} />
        <mesh position-z={0.22} material={m.brass}>
          <torusGeometry args={[r * 1.0, 0.035, 8, 96]} />
        </mesh>
      </group>
      <pointLight ref={glint} color="#ffe2a8" intensity={0} distance={4} decay={2} />
    </group>
  )
}
