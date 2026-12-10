/**
 * A cast-brass diya on its own turned stand, with a cotton wick and a
 * living flame. Five stand designs, one per competition stage.
 *
 * The flame is a camera-facing teardrop drawn in a shader (rounded base,
 * pointed tip, blue root, white-hot core, turbulent edge), never a sphere.
 * Ignition is a short sequence, not a fade: the wick embers, a spark
 * catches, the flame flares past its size and settles, and its light
 * spreads outward over the stone a moment later.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  CircleGeometry,
  Color,
  CylinderGeometry,
  LatheGeometry,
  MeshStandardMaterial,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
} from 'three'

/* ───────────── stand designs ───────────── */

const v = (pts) => pts.map(([r, y]) => new Vector2(r, y))

/**
 * Each stand is a lathe profile (radius, height) from the floor up to the
 * seat of the bowl, plus beaded rings and lotus-petal collars.
 */
export const STANDS = [
  {
    // I · a low footed lamp with a single bead
    profile: v([[0, 0], [0.11, 0], [0.115, 0.012], [0.09, 0.024], [0.05, 0.036], [0.042, 0.06], [0.07, 0.078], [0, 0.082]]),
    rings: [{ y: 0.03, r: 0.075, tube: 0.006 }],
    collars: [],
    brass: '#c4924a',
    rough: 0.32,
  },
  {
    // II · a ringed baluster
    profile: v([[0, 0], [0.13, 0], [0.13, 0.016], [0.1, 0.026], [0.104, 0.036], [0.06, 0.05], [0.038, 0.1], [0.056, 0.112], [0.034, 0.13], [0.03, 0.16], [0.075, 0.176], [0, 0.18]]),
    rings: [{ y: 0.112, r: 0.052, tube: 0.008 }, { y: 0.02, r: 0.12, tube: 0.005 }],
    collars: [],
    brass: '#b98a3e',
    rough: 0.36,
  },
  {
    // III · lotus pedestal (Online Qualifier)
    profile: v([[0, 0], [0.15, 0], [0.15, 0.022], [0.12, 0.032], [0.07, 0.062], [0.042, 0.1], [0.036, 0.2], [0.052, 0.214], [0.036, 0.23], [0.032, 0.26], [0.09, 0.284], [0, 0.29]]),
    rings: [{ y: 0.214, r: 0.048, tube: 0.007 }],
    collars: [
      { y: 0.03, r: 0.105, count: 12, len: 0.055, tilt: 1.05, up: false },
      { y: 0.262, r: 0.045, count: 10, len: 0.04, tilt: 0.75, up: true },
    ],
    brass: '#d0a050',
    rough: 0.26,
  },
  {
    // IV · a stepped octagonal plinth
    segments: 8,
    profile: v([[0, 0], [0.13, 0], [0.13, 0.026], [0.1, 0.026], [0.1, 0.052], [0.07, 0.052], [0.07, 0.072], [0.036, 0.092], [0.036, 0.17], [0.08, 0.19], [0, 0.2]]),
    rings: [{ y: 0.13, r: 0.04, tube: 0.007 }],
    collars: [],
    brass: '#b07f3a',
    rough: 0.4,
  },
  {
    // V · a tall samai stand (Onsite Grand Finals)
    profile: v([[0, 0], [0.17, 0], [0.17, 0.022], [0.14, 0.036], [0.08, 0.062], [0.05, 0.092], [0.04, 0.14], [0.07, 0.16], [0.04, 0.182], [0.035, 0.28], [0.065, 0.3], [0.035, 0.322], [0.03, 0.36], [0.1, 0.386], [0, 0.39]]),
    rings: [{ y: 0.16, r: 0.066, tube: 0.008 }, { y: 0.3, r: 0.06, tube: 0.007 }, { y: 0.02, r: 0.16, tube: 0.006 }],
    collars: [
      { y: 0.034, r: 0.13, count: 16, len: 0.06, tilt: 1.1, up: false },
      { y: 0.362, r: 0.05, count: 12, len: 0.045, tilt: 0.7, up: true },
    ],
    brass: '#d6a957',
    rough: 0.24,
  },
]

/* ───────────── shared geometry ───────────── */

const RIM = 0.13
const DEPTH = 0.055
const SPOUT = 0.55
/** Bend a lathe-turned bowl into a diya: the rim draws out and pinches into a spout along +x. */
function spoutify(geo, lift = 0.02) {
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    const y = p.getY(i)
    const a = Math.atan2(z, x)
    const f = Math.pow(Math.max(0, Math.cos(a)), 5)
    p.setXYZ(i, x * (1 + SPOUT * f), y + lift * f * (y / DEPTH), z * (1 - 0.5 * f))
  }
  geo.computeVertexNormals()
  return geo
}

let shared = null
function sharedGeometry() {
  if (shared) return shared
  const t = 0.008
  const bowl = spoutify(
    new LatheGeometry(
      v([[0, 0], [RIM * 0.45, 0], [RIM * 0.8, DEPTH * 0.3], [RIM * 0.97, DEPTH * 0.75], [RIM, DEPTH], [RIM - t, DEPTH], [(RIM - t) * 0.95, DEPTH * 0.72], [RIM * 0.78 - t, DEPTH * 0.32 + t * 0.6], [RIM * 0.44, t], [0, t]]),
      48,
    ),
  )
  const oil = new CircleGeometry(RIM * 0.9, 40)
  oil.rotateX(-Math.PI / 2)
  oil.translate(0, DEPTH * 0.7, 0)
  spoutify(oil, 0.0)
  const flame = new PlaneGeometry(1, 1)
  flame.translate(0, 0.5, 0)
  shared = {
    bowl,
    oil,
    wick: new CylinderGeometry(0.0055, 0.0065, 0.075, 6),
    ember: new SphereGeometry(0.007, 8, 6),
    petal: new SphereGeometry(1, 10, 6),
    flame,
    glow: new PlaneGeometry(1, 1),
  }
  return shared
}

// Spout tip, in the diya's own frame (before yaw), where the flame stands.
const WICK_TILT = 0.44
const WICK_LEN = 0.075
const WICK_CX = RIM * 1.22
const WICK_CY = DEPTH + 0.004
const TIP_X = WICK_CX + Math.sin(Math.PI / 2 - WICK_TILT) * (WICK_LEN / 2)
const TIP_Y = WICK_CY + Math.cos(Math.PI / 2 - WICK_TILT) * (WICK_LEN / 2)

/* ───────────── the flame ───────────── */

const flameVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const flameFrag = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uIgnite;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  void main() {
    float t = uTime + uSeed * 17.0;
    float h = vUv.y;
    float x = vUv.x - 0.5;

    // the tip leans and sways in the still air; the root stays on the wick
    float sway = (noise(vec2(t * 0.8, uSeed)) - 0.5) * 0.24 + sin(t * 1.6 + uSeed) * 0.035;
    x -= sway * h * h;

    // the flame breathes: its length lifts and settles
    float len = 0.84 + 0.05 * sin(t * 5.1) + 0.07 * (noise(vec2(t * 2.7, 3.0 + uSeed)) - 0.5);
    float y = (h - 0.05) / len;

    // teardrop: round base (sqrt) narrowing to a point (power)
    float w = 0.8 * sqrt(max(y, 0.0)) * pow(max(1.0 - y, 0.0), 1.25);
    // licking edge turbulence, stronger toward the tip
    w *= 0.88 + 0.24 * noise(vec2(x * 9.0, y * 5.0 - t * 4.5)) * (0.3 + y);
    float d = abs(x) / max(w * 0.62, 1e-4);

    float inside = step(0.0, y) * step(y, 1.0);
    float body = smoothstep(1.0, 0.55, d) * inside;
    float core = smoothstep(0.7, 0.0, d) * smoothstep(0.85, 0.15, y) * inside;
    float root = smoothstep(0.24, 0.02, y) * smoothstep(1.0, 0.3, d) * inside;

    vec3 outer = vec3(1.0, 0.38, 0.07);
    vec3 mid = vec3(1.0, 0.70, 0.26);
    vec3 hot = vec3(1.0, 0.96, 0.84);
    vec3 col = mix(outer, mid, smoothstep(0.95, 0.35, d));
    col = mix(col, hot, core);
    col = mix(col, vec3(0.32, 0.42, 1.0), root * 0.6);

    float a = body * (1.0 - smoothstep(0.6, 1.0, y) * 0.55);
    a *= mix(1.0, 0.5, root);
    a *= uIgnite;
    gl_FragColor = vec4(col * (1.0 + core * 0.9), a);
  }
`

const glowFrag = /* glsl */ `
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = exp(-d * d * 5.0) * 0.45 + exp(-d * d * 38.0) * 0.5;
    gl_FragColor = vec4(vec3(1.0, 0.62, 0.28), a * uStrength);
  }
`

/* ───────────── ignition ───────────── */

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => x * x * (3 - 2 * x)

/** The shape of one lighting, `t` seconds after the match touches the wick. */
function ignition(t) {
  if (t <= 0) return { ember: 0, flame: 0, glow: 0 }
  const ember = clamp01(t / 0.28)
  const k = clamp01((t - 0.24) / 1.05)
  // catches small, flares past its size, then settles
  const flame = k <= 0 ? 0 : (1 - Math.pow(1 - k, 3)) * (1 + 0.34 * Math.sin(k * Math.PI))
  const glow = smooth(clamp01((t - 0.3) / 1.9))
  return { ember, flame, glow }
}

/** A lamp's own unsteadiness: a few incommensurate waves, never a loop. */
function flicker(t, s) {
  return 1 + 0.06 * Math.sin(t * 7.3 + s) + 0.045 * Math.sin(t * 12.9 + s * 2.1) + 0.03 * Math.sin(t * 23.7 + s * 3.7)
}

/* ───────────── the lamp ───────────── */

const EMBER_DARK = new Color('#1a110b')
const EMBER_HOT = new Color('#ff7a2a')

/**
 * @param {number} index    stage index, chooses the stand design
 * @param {object} store    shared scene state: lamps[i].start (clock time it was lit, or null while unlit) and `still`
 */
export default function BrassDiya({ index, store, position = [0, 0, 0], scale = 1, yaw = -0.7 }) {
  const g = sharedGeometry()
  const stand = STANDS[index]

  const brass = useMemo(
    () => new MeshStandardMaterial({ color: stand.brass, metalness: 1, roughness: stand.rough, envMapIntensity: 1.1 }),
    [stand],
  )
  const oilMat = useMemo(() => new MeshStandardMaterial({ color: '#2c1607', roughness: 0.12, metalness: 0.2 }), [])
  const wickMat = useMemo(() => new MeshStandardMaterial({ color: '#2a1c12', roughness: 1 }), [])
  const standGeo = useMemo(() => new LatheGeometry(stand.profile, stand.segments ?? 40), [stand])
  useEffect(
    () => () => {
      brass.dispose()
      oilMat.dispose()
      wickMat.dispose()
      standGeo.dispose()
    },
    [brass, oilMat, wickMat, standGeo],
  )

  const top = stand.profile[stand.profile.length - 1].y
  // flame root in the lamp's (unrotated, unscaled) frame, after yaw
  const tip = [TIP_X * Math.cos(yaw), top - 0.004 + TIP_Y, -TIP_X * Math.sin(yaw)]

  // Built here (not as JSX) so the uniforms updated each frame are the material's own.
  const flameMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: flameVert,
        fragmentShader: flameFrag,
        uniforms: { uTime: { value: 0 }, uSeed: { value: index * 0.37 + 0.11 }, uIgnite: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
    [index],
  )
  const glowMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: flameVert,
        fragmentShader: glowFrag,
        uniforms: { uStrength: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )
  useEffect(
    () => () => {
      flameMat.dispose()
      glowMat.dispose()
    },
    [flameMat, glowMat],
  )
  const flameUniforms = flameMat.uniforms
  const glowUniforms = glowMat.uniforms
  const flame = useRef()
  const glow = useRef()
  const light = useRef()
  const emberMat = useRef()
  const oilGlow = useRef(new Color('#000000'))

  useFrame((state) => {
    const lamp = store.lamps[index]
    const now = state.clock.elapsedTime
    const t = lamp.start === null ? 0 : now - lamp.start
    const { ember: e, flame: f, glow: gl } = ignition(t)
    const fl = store.still ? 1 : flicker(now, index * 1.7)

    flameUniforms.uTime.value = store.still ? 4.2 + index : now
    flameUniforms.uIgnite.value = clamp01(f * 1.4)
    const fs = Math.max(f, 0.0001)
    flame.current.scale.set(0.11 * (0.55 + 0.45 * fs), 0.24 * fs * (0.97 + (fl - 1) * 0.8), 1)
    flame.current.visible = f > 0.001

    // upright billboard: turn about the vertical only, so the flame never tilts with the camera
    const cam = state.camera
    const wx = position[0] + tip[0] * scale
    const wz = position[2] + tip[2] * scale
    flame.current.rotation.y = Math.atan2(cam.position.x - wx, cam.position.z - wz)
    glow.current.quaternion.copy(cam.quaternion)
    glowUniforms.uStrength.value = gl * fl
    glow.current.visible = gl > 0.001

    light.current.intensity = 2.6 * Math.min(f, 1.15) * (0.4 + 0.6 * gl) * fl

    emberMat.current.color.copy(EMBER_DARK).lerp(EMBER_HOT, e * (1 - 0.6 * clamp01(f)))
    brass.emissive.setRGB(0.09, 0.04, 0.01).multiplyScalar(gl * fl)
    oilMat.emissive.copy(oilGlow.current.setRGB(0.25, 0.1, 0.02)).multiplyScalar(gl * fl)
  })

  return (
    <group position={position} scale={scale}>
      <group rotation-y={yaw}>
        <mesh geometry={standGeo} material={brass} />
        {stand.rings.map((r, k) => (
          <mesh key={k} position-y={r.y} rotation-x={Math.PI / 2} material={brass}>
            <torusGeometry args={[r.r, r.tube, 8, 40]} />
          </mesh>
        ))}
        {stand.collars.map((c, k) =>
          Array.from({ length: c.count }, (_, j) => {
            const a = (j / c.count) * Math.PI * 2
            return (
              <group key={`${k}-${j}`} position={[Math.cos(a) * c.r, c.y, Math.sin(a) * c.r]} rotation={[0, -a, 0]}>
                <mesh
                  geometry={g.petal}
                  material={brass}
                  rotation-z={c.up ? c.tilt : -c.tilt}
                  position-x={c.len * 0.35}
                  scale={[c.len * 0.55, c.len * 0.14, c.len * 0.3]}
                />
              </group>
            )
          }),
        )}
        <group position-y={top - 0.004}>
          <mesh geometry={g.bowl} material={brass} />
          <mesh geometry={g.oil} material={oilMat} />
          <mesh geometry={g.wick} material={wickMat} position={[WICK_CX, WICK_CY, 0]} rotation-z={-(Math.PI / 2 - WICK_TILT)} />
          <mesh geometry={g.ember} position={[TIP_X, TIP_Y, 0]}>
            <meshBasicMaterial ref={emberMat} color="#1a110b" toneMapped={false} />
          </mesh>
        </group>
      </group>

      <group position={tip}>
        <mesh ref={flame} geometry={g.flame} material={flameMat} position-y={-0.012} visible={false} />
        <mesh ref={glow} geometry={g.glow} material={glowMat} position-y={0.06} scale={0.7} visible={false} />
        <pointLight ref={light} position-y={0.12} color="#ffae5c" intensity={0} distance={7} decay={2} />
      </group>
    </group>
  )
}
