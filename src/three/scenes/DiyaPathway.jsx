/**
 * THE FIVE SACRED DIYAS: a palace corridor at dusk. A sandstone path,
 * inlaid with brass, runs before a burgundy wall of cusped niches; five
 * brass lamps stand along it, one per competition stage.
 *
 * Scroll drives a single number, `f` (the stage the visitor has reached,
 * as a float). The rig glides the camera from lamp to lamp along the path
 * and, as each lamp is approached, sets it alight; lamps stay lit. At the
 * end the camera draws back to show all five burning together.
 *
 * No shadows, five point lights (always present, so shaders never
 * recompile), one draw call of dust. Renders only while on screen.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { attachWebGLTracing } from '../../utils/telemetry'
import { Environment, Lightformer } from '@react-three/drei'
import { AdditiveBlending, BufferAttribute, BufferGeometry, MathUtils, ShaderMaterial, Shape, Vector3 } from 'three'
import BrassDiya from '../models/BrassDiya'
import { nicheWall, pathStone, rangoli, stagePlaque } from '../environments/diyaTextures'
import { FINALE, IGNITE_LEAD, LAMPS, stageAt } from './diyaTimeline'

const BAY = 2.2
const X = (i) => (i - (LAMPS - 1) / 2) * BAY
const BAYS = 11
const BG = '#140d0b'

const MAJOR = [false, false, true, false, true]
const RANGOLI_AT = { 0: [8, 0], 2: [12, 1], 4: [16, 2] }

/* ───────────── the architecture ───────────── */

function Corridor() {
  const tex = useMemo(
    () => ({ wall: nicheWall(BAYS), path: pathStone(BAYS * 1.5) }),
    [],
  )
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex])
  const span = BAYS * BAY

  return (
    <group>
      {/* the wall of niches; one niche stands behind every lamp */}
      <mesh position={[0, 2.0, -2.15]}>
        <planeGeometry args={[span, 4.6]} />
        {/* a little of the dusk still held in the plaster */}
        <meshStandardMaterial map={tex.wall} emissiveMap={tex.wall} emissive="#ffffff" emissiveIntensity={0.14} roughness={0.95} />
      </mesh>
      {/* piers between the bays */}
      {Array.from({ length: BAYS + 1 }, (_, k) => {
        const x = (k - BAYS / 2) * BAY
        return (
          <group key={k} position={[x, 0, -1.95]}>
            <mesh position-y={0.09}>
              <boxGeometry args={[0.46, 0.18, 0.4]} />
              <meshStandardMaterial color="#6b4e33" roughness={0.9} />
            </mesh>
            <mesh position-y={1.7}>
              <boxGeometry args={[0.3, 3.2, 0.3]} />
              <meshStandardMaterial color="#7d5c3c" roughness={0.88} />
            </mesh>
            <mesh position-y={3.3}>
              <boxGeometry args={[0.48, 0.14, 0.42]} />
              <meshStandardMaterial color="#6b4e33" roughness={0.9} />
            </mesh>
            <mesh position-y={3.22}>
              <boxGeometry args={[0.38, 0.03, 0.36]} />
              <meshStandardMaterial color="#9a7840" metalness={1} roughness={0.4} />
            </mesh>
          </group>
        )
      })}
      {/* the open floor of the hall */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.03}>
        <planeGeometry args={[60, 24]} />
        <meshStandardMaterial color="#21160f" roughness={0.92} />
      </mesh>
      {/* the processional path */}
      <mesh position-y={-0.025}>
        <boxGeometry args={[span, 0.05, 1.5]} />
        <meshStandardMaterial map={tex.path} roughness={0.82} />
      </mesh>
      {/* raised kerbs */}
      {[-0.82, 0.82].map((z) => (
        <mesh key={z} position={[0, 0.0, z]}>
          <boxGeometry args={[span, 0.07, 0.14]} />
          <meshStandardMaterial color="#5c4229" roughness={0.9} />
        </mesh>
      ))}
      {/* brass inlay lines, unbroken from the first lamp to the last */}
      {[-0.68, 0.68].map((z) => (
        <mesh key={z} position={[0, 0.001, z]}>
          <boxGeometry args={[span, 0.004, 0.022]} />
          <meshStandardMaterial color="#b88f48" metalness={1} roughness={0.3} />
        </mesh>
      ))}
      {/* brass rosettes set into the stone between the lamps */}
      {Array.from({ length: LAMPS + 1 }, (_, k) => (
        <mesh key={k} position={[X(k) - BAY / 2, 0.002, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.004, 24]} />
          <meshStandardMaterial color="#d4ad66" metalness={1} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

function Rangoli({ x, petals, variant }) {
  const map = useMemo(() => rangoli(petals, variant), [petals, variant])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[x, 0.003, 0]}>
      <planeGeometry args={[1.3, 1.3]} />
      <meshStandardMaterial map={map} transparent roughness={1} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  )
}

/** Stele outline for the stage plaque: a block with an ogee crown. */
function plaqueShape(w, h) {
  const s = new Shape()
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(w / 2, h * 0.78)
  s.quadraticCurveTo(w / 2, h * 0.9, w * 0.18, h * 0.93)
  s.quadraticCurveTo(0, h * 0.95, 0, h)
  s.quadraticCurveTo(0, h * 0.95, -w * 0.18, h * 0.93)
  s.quadraticCurveTo(-w / 2, h * 0.9, -w / 2, h * 0.78)
  s.closePath()
  return s
}

/** The carved stone beside each lamp, bearing its stage numeral; the brass inlay warms as the lamp lights. */
function Plaque({ index, store }) {
  const invalidate = useThree((s) => s.invalidate)
  const W = 0.26
  const H = 0.36
  const { colour, mask } = useMemo(() => {
    const t = stagePlaque(index, () => invalidate())
    for (const m of [t.colour, t.mask]) {
      m.repeat.set(1 / W, 1 / H)
      m.offset.set(0.5, 0)
    }
    return t
  }, [index, invalidate])
  const shape = useMemo(() => plaqueShape(W, H), [])
  const mat = useRef()
  useEffect(
    () => () => {
      colour.dispose()
      mask.dispose()
    },
    [colour, mask],
  )
  useFrame((state) => {
    const lamp = store.lamps[index]
    const t = lamp.start === null ? 0 : state.clock.elapsedTime - lamp.start
    mat.current.emissiveIntensity = 0.55 * MathUtils.smoothstep(t, 0.4, 2.4)
  })
  return (
    <group position={[X(index) + 0.5, 0, 0.36]} rotation-y={-0.32} scale={0.8}>
      <mesh>
        <extrudeGeometry args={[shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }]} />
        <meshStandardMaterial
          ref={mat}
          attach="material-0"
          map={colour}
          emissiveMap={mask}
          emissive="#ffb35e"
          emissiveIntensity={0}
          roughness={0.85}
        />
        <meshStandardMaterial attach="material-1" color="#6e5034" roughness={0.9} />
      </mesh>
    </group>
  )
}

/* ───────────── golden dust ───────────── */

const dustVert = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uPixel;
  uniform float uLit[${LAMPS}];
  uniform float uLampX[${LAMPS}];
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.02 + aSeed.x * 0.04), 3.4);
    p.x += sin(uTime * 0.17 + aSeed.y * 6.2831) * 0.3;
    p.z += cos(uTime * 0.12 + aSeed.z * 6.2831) * 0.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // motes catch the lamplight: brighter the nearer they drift to a burning flame
    float near = 0.0;
    for (int i = 0; i < ${LAMPS}; i++) {
      vec2 d = vec2(p.x - uLampX[i], (p.y - 0.55) * 1.4);
      near += uLit[i] * exp(-dot(d, d) * 0.9 - p.z * p.z * 0.4);
    }
    float twinkle = 0.6 + 0.4 * sin(uTime * (0.7 + aSeed.w * 1.5) + aSeed.y * 40.0);
    vAlpha = (0.12 + 1.1 * min(near, 1.3)) * twinkle * (0.4 + aSeed.w * 0.6);
    gl_PointSize = (0.018 + aSeed.x * 0.04) * uPixel / -mv.z;
  }
`
const dustFrag = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(1.0, 0.82, 0.55, a * a * vAlpha);
  }
`

function Dust({ store, count }) {
  const { size, viewport } = useThree()
  const geo = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 4)
    const half = (BAY * LAMPS) / 2 + 1.5
    for (let i = 0; i < count; i++) {
      pos.set([(Math.random() * 2 - 1) * half, Math.random() * 3.4, -1.8 + Math.random() * 3.6], i * 3)
      seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
    }
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 4))
    return g
  }, [count])
  useEffect(() => () => geo.dispose(), [geo])
  // Built here (not as JSX) so the uniforms updated each frame are the material's own.
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: dustVert,
        fragmentShader: dustFrag,
        uniforms: {
          uTime: { value: 0 },
          uPixel: { value: 1 },
          uLit: { value: new Array(LAMPS).fill(0) },
          uLampX: { value: Array.from({ length: LAMPS }, (_, i) => X(i)) },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [],
  )
  useEffect(() => () => mat.dispose(), [mat])
  const uniforms = mat.uniforms
  useFrame((state) => {
    const now = state.clock.elapsedTime
    uniforms.uTime.value = store.still ? 30 : now
    uniforms.uPixel.value = size.height * viewport.dpr * 0.5
    for (let i = 0; i < LAMPS; i++) {
      const s = store.lamps[i].start
      uniforms.uLit.value[i] = s === null ? 0 : MathUtils.smoothstep(now - s, 0.3, 2.5)
    }
  })
  return (
    <points geometry={geo} material={mat} frustumCulled={false} />
  )
}

/* ───────────── the camera's walk ───────────── */

const tmpPos = new Vector3()
const tmpLook = new Vector3()
const finPos = new Vector3()
const finLook = new Vector3()

function Rig({ progress, store }) {
  const pos = useRef(new Vector3())
  const look = useRef(new Vector3())
  const first = useRef(true)

  useFrame((state, dt) => {
    const now = state.clock.elapsedTime
    const f = store.still ? LAMPS + 0.4 : stageAt(progress?.get() ?? 0)

    // Light every lamp the visitor has reached. A fast scroll that passes
    // several at once lights them one after another, never together.
    for (let i = 0; i < LAMPS; i++) {
      const lamp = store.lamps[i]
      if (lamp.start !== null || f < i - IGNITE_LEAD) continue
      const prev = i > 0 ? (store.lamps[i - 1].start ?? -Infinity) : -Infinity
      lamp.start = store.still ? -100 : Math.max(now, prev + 0.45)
    }

    const cam = state.camera
    const aspect = state.size.width / state.size.height
    const portrait = aspect < 1.05
    const fov = portrait ? 46 : 34
    if (cam.fov !== fov) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }

    // walking the path: rest on the lamp being read
    const sf = MathUtils.clamp(f, 0, LAMPS - 1)
    const fx = MathUtils.lerp(X(Math.floor(sf)), X(Math.ceil(sf)), smooth(sf - Math.floor(sf)))
    const sway = store.still ? 0 : Math.sin(now * 0.31) * 0.03
    if (portrait) {
      tmpPos.set(fx + 1.35, 1.3 + sway, 3.1)
      tmpLook.set(fx - 0.35, 0.38, -0.1)
    } else {
      tmpPos.set(fx - 0.75, 1.5 + sway, 4.6)
      tmpLook.set(fx - 1.0, 0.45, -0.4)
    }
    // approaching from further back before the first lamp
    const intro = MathUtils.smoothstep(-f, 0, 0.6)
    tmpPos.x -= 0.8 * intro
    tmpPos.y += 0.45 * intro
    tmpPos.z += 1.1 * intro

    // the closing view: all five lamps burning together
    const fin = MathUtils.smoothstep(f, FINALE, FINALE + 0.55)
    if (fin > 0) {
      let fp
      let fl
      if (portrait) {
        // looking back down the path from beyond the last lamp
        fp = finPos.set(X(LAMPS - 1) + 2.1, 1.0, 1.7)
        fl = finLook.set(X(1), 0.5, -0.25)
      } else {
        const half = (BAY * (LAMPS - 1)) / 2 + 1.1
        const d = MathUtils.clamp(half / (Math.tan(MathUtils.degToRad(fov / 2)) * aspect), 5.5, 16)
        fp = finPos.set(0, 0.55 + d * 0.11, d)
        fl = finLook.set(0, 1.0, 0)
      }
      tmpPos.lerp(fp, fin)
      tmpLook.lerp(fl, fin)
    }

    const k = first.current || store.still ? 1 : 1 - Math.exp(-dt * 2.4)
    first.current = false
    pos.current.lerp(tmpPos, k)
    look.current.lerp(tmpLook, k)
    cam.position.copy(pos.current)
    cam.lookAt(look.current)
  })
  return null
}

function smooth(x) {
  return x * x * (3 - 2 * x)
}

/* ───────────── the scene ───────────── */

function Scene({ progress, store, quality }) {
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 7, 23]} />
      {/* dusk: a little warm sky through the colonnade, burgundy bounce from below */}
      <hemisphereLight args={['#8a4a33', '#1d0a0c', 0.75]} />
      <directionalLight position={[-4, 5, 3]} intensity={0.35} color="#d98a5c" />
      {/* reflections for the brass: a warm skylight and a red-plaster bounce */}
      <Environment resolution={64} frames={1} environmentIntensity={0.8}>
        <Lightformer form="rect" intensity={2.2} color="#ffbe7a" scale={[12, 1.5, 1]} position={[0, 4, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.9} color="#7a2430" scale={[14, 4, 1]} position={[0, 1, -5]} />
        <Lightformer form="ring" intensity={1.4} color="#ffd59a" scale={1.6} position={[-4, 2, 4]} />
      </Environment>

      <Rig progress={progress} store={store} />
      <Corridor />
      {Object.entries(RANGOLI_AT).map(([i, [petals, variant]]) => (
        <Rangoli key={i} x={X(+i)} petals={petals} variant={variant} />
      ))}
      {Array.from({ length: LAMPS }, (_, i) => (
        <group key={i}>
          <BrassDiya index={i} store={store} position={[X(i), 0, 0.05]} scale={MAJOR[i] ? 1.3 : 1.12} />
          <Plaque index={i} store={store} />
        </group>
      ))}
      <Dust store={store} count={quality === 'high' ? 260 : 120} />
    </>
  )
}

/**
 * @param progress  framer-motion MotionValue (0..1) of the pinned scroll track
 * @param still     render the closing view once, all lamps lit, nothing moving (reduced motion)
 * @param quality   'high' | 'low'
 */
export default function DiyaPathway({ progress, still = false, quality = 'high', className = '' }) {
  const ref = useRef(null)
  const [live, setLive] = useState(false)
  const store = useMemo(() => ({ still, lamps: Array.from({ length: LAMPS }, () => ({ start: null })) }), [still])

  // Render only while the corridor is on screen and the tab is visible.
  useEffect(() => {
    const el = ref.current
    let onScreen = false
    const update = () => setLive(onScreen && !document.hidden)
    const obs = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      update()
    })
    obs.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      obs.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return (
    <div ref={ref} className={className} aria-hidden>
      <Canvas
        frameloop={still ? 'demand' : live ? 'always' : 'never'}
        dpr={quality === 'high' ? [1, 1.6] : [1, 1.25]}
        gl={{ antialias: quality === 'high', powerPreference: 'high-performance' }}
        camera={{ position: [0, 1.4, 4], fov: 34, near: 0.05, far: 40 }}
        onCreated={({ gl }) => {
          // Chandransh : DiyaPathway WebGL context events trace karte hain.
          attachWebGLTracing(gl.domElement, 'DiyaPathway')
        }}
      >
        <Scene progress={progress} store={store} quality={quality} />
      </Canvas>
    </div>
  )
}
