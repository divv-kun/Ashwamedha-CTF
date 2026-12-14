/**
 * THE PALACE COURTYARD: the hero of the site, seen from the portico of a
 * Rajput palace at golden hour.
 *
 *   foreground   a great cusped entrance arch on two carved pillars, brass
 *                lanterns hanging from it
 *   courtyard    inlaid marble paving, a red sandstone runner with brass
 *                borders leading to the gate
 *   wings        two-storey arcades: cusped arches below, jharokhas and
 *                banners above
 *   palace       the main facade: grand gateway, the engraved brass seal,
 *                a row of jharokhas, parapet, chhatris, the great dome and
 *                corner towers
 *   distance     further towers and domes, hazed by the evening air
 *
 * A low sun from the left pours through the west arcade: its arches throw
 * bars of gold across the floor, with shafts of lit dust in the air. The
 * shadow map is drawn once (nothing that moves casts a shadow).
 *
 * `reveal` is a plain object animated by the page: { arch, seal } 0..1.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { attachWebGLTracing } from '../../utils/telemetry'
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  FogExp2,
  Mesh,
  ShaderMaterial,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {
  arcadeOpenings,
  archedWallGeometry,
  Banner,
  Block,
  Chhajja,
  Chhatri,
  createPalaceMaterials,
  disposeBlocks,
  Dome,
  HangingLamp,
  Jharokha,
  Parapet,
  Pillar,
  RoyalSeal,
} from '../models/PalaceParts'

/** Where the sun stands: low in the west (left), a little toward the viewer. */
const SUN = new Vector3(-1, 0.5, 0.3).normalize()
const HAZE = '#c98d5c'

const WING_X = 8
const WING_Z0 = 5 // near end of the wings
const WING_Z1 = -21 // far end, against the palace
const WING_LEN = WING_Z0 - WING_Z1
const WING_BAYS = 6
const FACADE_Z = -22

/* ───────────── sky ───────────── */

const skyVert = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const skyFrag = /* glsl */ `
  uniform vec3 uSun;
  varying vec3 vDir;
  void main() {
    float h = clamp(vDir.y, -0.1, 1.0);
    vec3 horizon = vec3(1.25, 0.92, 0.6);
    vec3 mid = vec3(1.1, 0.68, 0.42);
    vec3 zenith = vec3(0.55, 0.33, 0.34);
    vec3 col = mix(horizon, mid, smoothstep(0.0, 0.22, h));
    col = mix(col, zenith, smoothstep(0.2, 0.85, h));
    float s = max(dot(normalize(vDir), uSun), 0.0);
    col += vec3(1.0, 0.78, 0.48) * (pow(s, 8.0) * 0.55 + pow(s, 180.0) * 2.5);
    gl_FragColor = vec4(col, 1.0);
  }
`

function Sky() {
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        uniforms: { uSun: { value: SUN } },
        side: BackSide,
        depthWrite: false,
        fog: false,
      }),
    [],
  )
  useEffect(() => () => mat.dispose(), [mat])
  return (
    <mesh material={mat} renderOrder={-1}>
      <sphereGeometry args={[180, 32, 16]} />
    </mesh>
  )
}

/* ───────────── shafts of sunlight ───────────── */

const beamVert = /* glsl */ `
  varying float vAlong;
  varying float vEdge;
  varying vec3 vWorld;
  void main() {
    vAlong = uv.y;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vec3 n = normalize(mat3(modelMatrix) * normal);
    vec3 v = normalize(cameraPosition - w.xyz);
    vEdge = abs(dot(n, v));
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
const beamFrag = /* glsl */ `
  uniform float uTime;
  uniform float uStrength;
  varying float vAlong;
  varying float vEdge;
  varying vec3 vWorld;
  void main() {
    // soft at the edges of the shaft, fading as it nears the floor and at its source
    float edge = pow(vEdge, 2.2);
    float along = smoothstep(0.0, 0.25, vAlong) * smoothstep(1.0, 0.55, vAlong);
    // slow drifting density, as dust turns in the light
    float drift = 0.75 + 0.25 * sin(vWorld.x * 0.7 + vWorld.y * 1.3 + uTime * 0.35)
                       * sin(vWorld.z * 0.9 - uTime * 0.22);
    // distant shafts line up one behind another along the view: let them thin out with depth
    float depth = smoothstep(30.0, 12.0, distance(cameraPosition, vWorld));
    float a = edge * along * drift * depth * uStrength;
    gl_FragColor = vec4(vec3(1.0, 0.8, 0.52) * a, a);
  }
`

/**
 * One shaft of light per arch of the west arcade, cast along the sun from
 * the opening to the floor.
 */
function SunShafts({ reveal, still }) {
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: beamVert,
        fragmentShader: beamFrag,
        uniforms: { uTime: { value: 0 }, uStrength: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        fog: false,
      }),
    [],
  )
  // a cylinder along y, re-aimed along the light
  const geo = useMemo(() => {
    const g = new CylinderGeometry(1, 1, 1, 14, 1, true)
    g.translate(0, -0.5, 0)
    return g
  }, [])
  useEffect(
    () => () => {
      mat.dispose()
      geo.dispose()
    },
    [mat, geo],
  )
  const beams = useMemo(() => {
    const dir = SUN.clone().negate()
    return arcadeOpenings(WING_LEN, WING_BAYS, { pier: 1.0 }).map((o) => {
      // the opening's centre on the west wing, in world space
      const z = WING_Z0 - WING_LEN / 2 - o.x
      return { start: [-WING_X, 2.6, z], dir, len: 9, width: o.w * 0.42 }
    })
  }, [])
  useFrame((s) => {
    mat.uniforms.uTime.value = still ? 3 : s.clock.elapsedTime
    mat.uniforms.uStrength.value = 0.7 * reveal.arch
  })
  return (
    <group>
      {beams.map((b, i) => (
        <Beam key={i} {...b} geo={geo} mat={mat} />
      ))}
    </group>
  )
}

function Beam({ start, dir, len, width, geo, mat }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const m = ref.current
    m.position.set(...start)
    // point local -y along the light's travel
    m.quaternion.setFromUnitVectors(new Vector3(0, -1, 0), dir)
    m.scale.set(width, len, 1.9)
  }, [start, dir, len, width])
  return <mesh ref={ref} geometry={geo} material={mat} frustumCulled={false} />
}

/* ───────────── dust in the light ───────────── */

const dustVert = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uPixel;
  uniform vec3 uSun;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.03 + aSeed.x * 0.05), 7.0);
    p.x += sin(uTime * 0.15 + aSeed.y * 6.28) * 0.5;
    p.z += cos(uTime * 0.11 + aSeed.z * 6.28) * 0.4;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // brighter in the band of light below the arcade line, toward the west
    float lit = smoothstep(6.5, 1.0, p.y + (p.x + 8.0) * 0.48) * smoothstep(-9.0, -2.0, p.x - p.y * 1.5);
    float tw = 0.6 + 0.4 * sin(uTime * (0.8 + aSeed.w) + aSeed.y * 30.0);
    vAlpha = (0.12 + 0.88 * lit) * tw * (0.35 + aSeed.w * 0.65);
    gl_PointSize = (0.02 + aSeed.x * 0.045) * uPixel / -mv.z;
  }
`
const dustFrag = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(1.0, 0.86, 0.62, a * a * vAlpha);
  }
`

function Dust({ count, reveal, still }) {
  const { size, viewport } = useThree()
  const geo = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      pos.set([(Math.random() * 2 - 1) * 7.5, Math.random() * 7, 8 - Math.random() * 22], i * 3)
      seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
    }
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 4))
    return g
  }, [count])
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: dustVert,
        fragmentShader: dustFrag,
        uniforms: { uTime: { value: 0 }, uPixel: { value: 1 }, uSun: { value: SUN } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [],
  )
  useEffect(
    () => () => {
      geo.dispose()
      mat.dispose()
    },
    [geo, mat],
  )
  useFrame((s) => {
    mat.uniforms.uTime.value = still ? 12 : s.clock.elapsedTime
    mat.uniforms.uPixel.value = size.height * viewport.dpr * 0.5 * reveal.arch
  })
  return <points geometry={geo} material={mat} frustumCulled={false} />
}

/* ───────────── the architecture ───────────── */

/** The courtyard floor, the runner to the gate and its brass borders. */
function Courtyard({ m }) {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -10]} material={m.floor} receiveShadow>
        <planeGeometry args={[40, 60]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, -4.5]} material={m.runner} receiveShadow>
        <planeGeometry args={[3, 36]} />
      </mesh>
      {[-1.56, 1.56, -5.2, 5.2].map((x) => (
        <mesh key={x} position={[x, 0.006, -4.5]} material={m.brass} receiveShadow>
          <boxGeometry args={[0.07, 0.012, 36]} />
        </mesh>
      ))}
      {/* brass cross-bands every bay, tying the paving to the arcades */}
      {Array.from({ length: WING_BAYS + 1 }, (_, i) => (
        <mesh key={i} position={[0, 0.006, WING_Z0 - (WING_LEN / WING_BAYS) * i]} material={m.brass} receiveShadow>
          <boxGeometry args={[10.4, 0.012, 0.06]} />
        </mesh>
      ))}
      {/* the step up to the palace */}
      <Block size={[26, 0.25, 1.4]} position={[0, 0.125, FACADE_Z + 0.9]} material={m.pale} />
    </group>
  )
}

/**
 * A wing of the courtyard: an open arcade below, a wall of jharokhas
 * above, banners between them, a parapet on top. `side` -1 = west, 1 = east.
 */
function Wing({ side, m, motion }) {
  const groundH = 6
  const upperH = 6.2
  const openings = useMemo(() => arcadeOpenings(WING_LEN, WING_BAYS, { pier: 1.0, spring: 3.3, rise: 1.7, lobes: 7 }), [])
  const arcade = useMemo(() => archedWallGeometry({ width: WING_LEN, height: groundH, depth: 0.9, openings }), [openings])
  useEffect(() => () => arcade.dispose(), [arcade])
  const bay = WING_LEN / WING_BAYS
  // Local frame: +z faces into the courtyard, x runs along the wing.
  return (
    <group position={[side * WING_X, 0, WING_Z0 - WING_LEN / 2]} rotation-y={side < 0 ? Math.PI / 2 : -Math.PI / 2}>
      <mesh geometry={arcade} material={m.stone} />
      {/* engaged pillars in front of each pier */}
      {Array.from({ length: WING_BAYS + 1 }, (_, i) => (
        <Pillar key={i} h={groundH - 0.3} r={0.3} position={[-WING_LEN / 2 + bay * i, 0, 0.35]} m={m} />
      ))}
      <Block size={[WING_LEN, 0.45, 1.0]} position={[0, groundH + 0.22, -0.4]} material={m.frieze} />
      <Chhajja length={WING_LEN} depth={1.3} position={[0, groundH + 0.6, 0.05]} m={m} />
      {/* upper storey */}
      <Block size={[WING_LEN, upperH, 0.8]} position={[0, groundH + 0.45 + upperH / 2, -0.5]} material={m.stone} />
      {Array.from({ length: WING_BAYS }, (_, i) => (
        <Jharokha key={i} w={2.1} position={[-WING_LEN / 2 + bay * (i + 0.5), groundH + 2.2, -0.1]} m={m} />
      ))}
      {Array.from({ length: WING_BAYS - 1 }, (_, i) => (
        <Banner
          key={i}
          position={[-WING_LEN / 2 + bay * (i + 1), groundH + upperH - 0.2, 0.08]}
          m={m}
          phase={i * 1.7 + (side > 0 ? 0.9 : 0)}
          motion={motion}
          userData={{ dynamic: true }}
        />
      ))}
      <Block size={[WING_LEN, 0.4, 1.1]} position={[0, groundH + upperH + 0.65, -0.4]} material={m.frieze} />
      <Parapet length={WING_LEN} position={[0, groundH + upperH + 0.85, -0.2]} m={m} />
    </group>
  )
}

/** The palace face across the courtyard, with the seal above its gateway. */
function Facade({ m, reveal }) {
  const W = 26
  const groundH = 8.6
  const upperH = 5.8
  const gate = { x: 0, w: 5.2, spring: 4.6, rise: 2.7, lobes: 9 }
  const side = [-9.6, -5.2, 5.2, 9.6].map((x) => ({ x, w: 2.8, spring: 3.0, rise: 1.5, lobes: 7 }))
  const ground = useMemo(() => archedWallGeometry({ width: W, height: groundH, depth: 1.4, openings: [gate, ...side] }), []) // eslint-disable-line react-hooks/exhaustive-deps
  const frame = useMemo(
    () => archedWallGeometry({ width: gate.w + 1.4, height: gate.spring + gate.rise + 1.6, depth: 0.25, openings: [gate] }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  )
  useEffect(
    () => () => {
      ground.dispose()
      frame.dispose()
    },
    [ground, frame],
  )
  const topY = groundH + upperH + 0.9
  return (
    <group position={[0, 0.25, FACADE_Z]}>
      <mesh geometry={ground} material={m.stone} />
      {/* a pale carved frame proud of the gateway */}
      <mesh geometry={frame} position-z={0.25} material={m.pale} />
      {/* the gateway's deep passage, its doors, and the recesses behind the side arches */}
      <Block size={[gate.w, gate.spring + gate.rise + 0.4, 0.2]} position={[0, (gate.spring + gate.rise) / 2, -4.2]} material={m.recess} />
      <Block size={[0.3, gate.spring + gate.rise, 3]} position={[-gate.w / 2 - 0.1, (gate.spring + gate.rise) / 2, -2.8]} material={m.stone} />
      <Block size={[0.3, gate.spring + gate.rise, 3]} position={[gate.w / 2 + 0.1, (gate.spring + gate.rise) / 2, -2.8]} material={m.stone} />
      <Block size={[3.4, 5.4, 0.15]} position={[0, 2.7, -4.0]} material={m.wood} />
      {side.map((o) => (
        <Block key={o.x} size={[o.w, o.spring + o.rise + 0.3, 0.2]} position={[o.x, (o.spring + o.rise) / 2, -1.6]} material={m.recess} />
      ))}
      {/* engaged pillars flanking every opening */}
      {[-11.6, -7.4, -3.2, 3.2, 7.4, 11.6].map((x) => (
        <Pillar key={x} h={groundH - 0.6} r={0.34} position={[x, 0, 0.4]} m={m} />
      ))}
      <Block size={[W, 0.55, 1.4]} position={[0, groundH + 0.27, -0.2]} material={m.frieze} />
      <Chhajja length={W + 0.4} depth={1.5} position={[0, groundH + 0.75, 0.3]} m={m} />

      {/* upper storey */}
      <Block size={[W, upperH, 1]} position={[0, groundH + 0.6 + upperH / 2, -0.6]} material={m.stone} />
      {[-8.8, -4.6, 4.6, 8.8].map((x) => (
        <Jharokha key={x} w={2.6} position={[x, groundH + 2.0, -0.1]} m={m} />
      ))}
      {/* jaali screens between the jharokhas */}
      {[-11.4, -6.7, 6.7, 11.4].map((x) => (
        <group key={x} position={[x, groundH + 3.0, -0.08]}>
          <mesh position-z={-0.05} material={m.recess}>
            <planeGeometry args={[1.2, 2.6]} />
          </mesh>
          <mesh material={m.jaali}>
            <planeGeometry args={[1.2, 2.6]} />
          </mesh>
        </group>
      ))}
      {/* the Royal Seal, set above the gateway as the palace's insignia */}
      <group userData={{ dynamic: true }}>
        <RoyalSeal position={[0, groundH + 2.9, -0.05]} r={1.45} m={m} state={reveal} />
      </group>

      <Block size={[W, 0.45, 1.2]} position={[0, groundH + upperH + 0.75, -0.5]} material={m.frieze} />
      <Parapet length={W} position={[0, topY + 0.1, -0.4]} m={m} />
      {/* rooftop: chhatris, the great dome on its drum, corner towers */}
      {[-11, -6.4, 6.4, 11].map((x) => (
        <Chhatri key={x} size={1.9} position={[x, topY, -1.4]} m={m} />
      ))}
      <group position={[0, topY, -3.2]}>
        <mesh material={m.pale}>
          <cylinderGeometry args={[3.3, 3.5, 2.2, 16]} />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8
          return (
            <mesh key={i} position={[Math.cos(a) * 3.42, 0.1, Math.sin(a) * 3.42]} rotation-y={-a + Math.PI / 2} material={m.recess}>
              <planeGeometry args={[0.7, 1.2]} />
            </mesh>
          )
        })}
        <Block size={[7.6, 0.25, 7.6]} position={[0, 1.2, 0]} material={m.pale} />
        <Dome r={3.2} position={[0, 1.3, 0]} m={m} />
      </group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 13.8, 0, -0.6]}>
          <mesh position-y={9.2} material={m.stone}>
            <cylinderGeometry args={[1.7, 1.9, 18.4, 8]} />
          </mesh>
          {[5, 8.6, 13.2].map((y) => (
            <mesh key={y} position-y={y} material={m.frieze}>
              <cylinderGeometry args={[1.95, 1.95, 0.45, 8]} />
            </mesh>
          ))}
          <Chhatri size={2.6} position={[0, 18.4, 0]} m={m} />
        </group>
      ))}
    </group>
  )
}

/** The portico the viewer stands in: two enormous carved pillars at the edges of the view, lanterns hanging between. */
function Portico({ m }) {
  return (
    <group position={[0, 0, 7.4]}>
      {[-1, 1].map((s) => (
        <Pillar key={s} h={11} r={0.6} position={[s * 4.15, 0, 0]} m={m} sides={24} />
      ))}
    </group>
  )
}

/**
 * Brass lanterns hung on long chains in the courtyard, at about the height
 * of the subtitle, outside the column of words.
 */
function Lanterns({ m, motion, lights }) {
  return (
    <group>
      {[
        [-4.9, 2],
        [4.9, 2],
        [-4.9, -8],
        [4.9, -8],
      ].map(([x, z], i) => (
        <HangingLamp key={i} position={[x, 12, z]} chain={8.6} m={m} phase={i * 1.9} motion={motion} light={lights && i < 2} />
      ))}
    </group>
  )
}

/** Towers and domes beyond the palace, softened by distance. */
function Distance({ m }) {
  return (
    <group>
      {[
        [-26, -48, 2.4, 22],
        [24, -52, 2.2, 26],
        [-38, -60, 1.8, 18],
        [36, -62, 2, 20],
      ].map(([x, z, r, h]) => (
        <group key={x} position={[x, 0, z]}>
          <mesh position-y={h / 2} material={m.pale}>
            <cylinderGeometry args={[r, r * 1.1, h, 8]} />
          </mesh>
          <Dome r={r * 1.1} position={[0, h, 0]} m={m} />
        </group>
      ))}
      <Block size={[70, 10, 4]} position={[0, 5, -46]} material={m.stone} />
      <Parapet length={70} position={[0, 10, -45]} m={m} size={0.8} />
      <Dome r={5} position={[8, 10.4, -50]} m={m} />
      <Dome r={4} position={[-12, 10.4, -48]} m={m} />
    </group>
  )
}

/* ───────────── lighting, camera ───────────── */

function Lighting({ quality }) {
  const sun = useRef()
  const { gl } = useThree()
  useLayoutEffect(() => {
    const l = sun.current
    l.position.copy(SUN).multiplyScalar(60).add(new Vector3(0, 0, -8))
    l.target.position.set(0, 0, -8)
    l.target.updateMatrixWorld()
    const c = l.shadow.camera
    c.left = -30
    c.right = 30
    c.top = 30
    c.bottom = -30
    c.near = 10
    c.far = 120
    c.updateProjectionMatrix()
    l.shadow.bias = -0.0004
    l.shadow.normalBias = 0.04
    // Nothing that casts a shadow ever moves, so the shadow map is drawn
    // for the first frames only (see useFrame below), then kept.
    gl.shadowMap.autoUpdate = false
    return () => {
      gl.shadowMap.autoUpdate = true
    }
  }, [gl])
  const frames = useRef(0)
  useFrame(() => {
    if (frames.current < 30) {
      frames.current++
      gl.shadowMap.needsUpdate = true
    }
  })
  const size = quality === 'high' ? 2048 : 1024
  return (
    <>
      <directionalLight ref={sun} color="#ffc483" intensity={5.2} castShadow shadow-mapSize={[size, size]} />
      {/* warm bounce off the sunlit floor and walls; burgundy in the deep shade */}
      <hemisphereLight args={['#f0b07c', '#4a1219', 0.42]} />
      <ambientLight color="#6a2228" intensity={0.12} />
    </>
  )
}

const base = { pos: new Vector3(), look: new Vector3() }
const tmp = new Vector3()

function Rig({ reveal, scroll, motion }) {
  const pos = useRef(new Vector3())
  const pointer = useRef({ x: 0, y: 0 })
  const first = useRef(true)
  useFrame((state, dt) => {
    const cam = state.camera
    const aspect = state.size.width / state.size.height
    const portrait = aspect < 0.9
    const fov = portrait ? 66 : aspect < 1.3 ? 58 : 50
    if (cam.fov !== fov) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    const p = scroll?.get() ?? 0
    const a = reveal.arch
    // stand under the portico; walk in a little as the page scrolls
    base.pos.set(0, portrait ? 2.1 : 1.75, (portrait ? 15.5 : 12.6) - p * 4.5)
    base.look.set(0, portrait ? 7.6 : 6.4, FACADE_Z)
    // the reveal: start further back and lower, in deep shade, and settle
    base.pos.z += (1 - a) * 3.2
    base.pos.y -= (1 - a) * 0.5
    // pointer parallax, eased
    const k = 1 - Math.exp(-dt * 2)
    pointer.current.x += ((motion ? state.pointer.x : 0) - pointer.current.x) * k
    pointer.current.y += ((motion ? state.pointer.y : 0) - pointer.current.y) * k
    tmp.copy(base.pos)
    tmp.x += pointer.current.x * 0.7
    tmp.y += pointer.current.y * 0.3
    if (first.current) {
      pos.current.copy(tmp)
      first.current = false
    } else pos.current.lerp(tmp, 1 - Math.exp(-dt * 4))
    cam.position.copy(pos.current)
    cam.lookAt(base.look)
    state.gl.toneMappingExposure = 0.15 + 0.95 * a
  })
  return null
}

/**
 * The stone architecture. Built from several hundred parts, but none of it
 * moves: once mounted, it is baked into one mesh per material (a dozen or
 * so draw calls instead of over a thousand), each casting and receiving
 * the sun's shadow. Anything marked `userData.dynamic` (the seal, the
 * banners) is left as it is.
 */
function StaticArchitecture({ children }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const root = ref.current
    root.updateMatrixWorld(true)
    const inverse = root.matrixWorld.clone().invert()
    const buckets = new Map()
    const keep = []
    root.traverse((o) => {
      if (o.userData.dynamic) {
        o.traverse((d) => {
          if (d.isMesh) {
            d.castShadow = true
            d.receiveShadow = true
          }
        })
        keep.push(o)
        return
      }
      if (!o.isMesh || Array.isArray(o.material) || keep.some((k) => isInside(o, k))) return
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
      g.clearGroups()
      g.applyMatrix4(inverse.clone().multiply(o.matrixWorld))
      const list = buckets.get(o.material) ?? []
      list.push(g)
      buckets.set(o.material, list)
      o.visible = false
    })
    const merged = []
    buckets.forEach((geos, material) => {
      const geo = mergeGeometries(geos, false)
      geos.forEach((g) => g.dispose())
      if (!geo) return
      const mesh = new Mesh(geo, material)
      mesh.castShadow = true
      mesh.receiveShadow = true
      mesh.matrixAutoUpdate = false
      root.add(mesh)
      merged.push(mesh)
    })
    return () => {
      merged.forEach((mesh) => {
        root.remove(mesh)
        mesh.geometry.dispose()
      })
    }
  }, [])
  return <group ref={ref}>{children}</group>
}

function isInside(o, ancestor) {
  for (let p = o.parent; p; p = p.parent) if (p === ancestor) return true
  return false
}

function Scene({ reveal, scroll, quality, still }) {
  // Chandransh : Production mein window.__heroGL debug global hata diya hai.
  const m = useMemo(() => createPalaceMaterials(quality), [quality])
  useEffect(
    () => () => {
      m.dispose()
      disposeBlocks()
    },
    [m],
  )
  const { scene } = useThree()
  useLayoutEffect(() => {
    scene.fog = new FogExp2(HAZE, 0.0105)
    return () => {
      scene.fog = null
    }
  }, [scene])
  const motion = still ? 0 : 1
  return (
    <>
      <Sky />
      <Lighting quality={quality} />
      <Rig reveal={reveal} scroll={scroll} motion={!still} />
      <StaticArchitecture>
        <Courtyard m={m} />
        <Wing side={-1} m={m} motion={motion} />
        <Wing side={1} m={m} motion={motion} />
        <Facade m={m} reveal={reveal} />
        <Portico m={m} />
        <Distance m={m} />
      </StaticArchitecture>
      <Lanterns m={m} motion={motion} lights={quality === 'high'} />
      <SunShafts reveal={reveal} still={still} />
      <Dust count={quality === 'high' ? 420 : 160} reveal={reveal} still={still} />
    </>
  )
}

/**
 * @param reveal   { arch, seal } 0..1, animated by the page's entrance timeline
 * @param scroll   framer-motion MotionValue, 0..1 over the hero's scroll-out
 * @param quality  'high' | 'low'
 * @param still    reduced motion: render the settled view, nothing moves
 * @param onReady  called after the first frame has been drawn
 */
export default function PalaceCourtyard({ reveal, scroll, quality = 'high', still = false, onReady, className = '' }) {
  const ref = useRef(null)
  const [live, setLive] = useState(true)

  // Render only while the hero is on screen and the tab is visible.
  useEffect(() => {
    const el = ref.current
    let onScreen = true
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
        shadows
        frameloop={still ? 'demand' : live ? 'always' : 'never'}
        dpr={quality === 'high' ? [1, 1.5] : [1, 1.15]}
        gl={{ antialias: quality === 'high', powerPreference: 'high-performance' }}
        camera={{ position: [0, 1.75, 12.6], fov: 50, near: 0.1, far: 400 }}
        eventSource={typeof document !== 'undefined' ? document.body : undefined}
        eventPrefix="client"
        onCreated={({ gl }) => {
          // Chandransh : PalaceCourtyard WebGL context events trace karte hain.
          attachWebGLTracing(gl.domElement, 'PalaceCourtyard')
          requestAnimationFrame(() => onReady?.())
        }}
      >
        <Scene reveal={reveal} scroll={scroll} quality={quality} still={still} />
      </Canvas>
    </div>
  )
}
