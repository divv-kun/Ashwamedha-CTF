/**
 * The courtyard air: warm dust motes hanging in depth between the palace
 * and the viewer, catching the low sun behind the facade. Motes nearer
 * the sun's axis glow brighter; the camera drifts slowly and leans toward
 * the pointer for a little parallax. One draw call, no lights, no shadows.
 *
 * Rendering stops entirely (frameloop 'never') whenever the hero is off
 * screen or the tab is hidden. Loaded lazily, desktop only.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry } from 'three'

const COUNT = 320

const vert = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uPixel;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    // slow settling drift with a gentle sway, wrapped inside the volume
    p.y = mod(p.y - uTime * (0.03 + aSeed.x * 0.05) + 4.0, 8.0) - 4.0;
    p.x += sin(uTime * 0.18 + aSeed.y * 6.2831) * 0.35;
    p.z += cos(uTime * 0.13 + aSeed.z * 6.2831) * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // brighter on the sun's axis (behind the facade, slightly above centre)
    float axis = exp(-pow(p.x * 0.32, 2.0)) * (0.55 + 0.45 * smoothstep(-3.5, 2.0, p.y));
    float twinkle = 0.65 + 0.35 * sin(uTime * (0.8 + aSeed.w * 1.6) + aSeed.y * 40.0);
    vAlpha = (0.18 + 0.82 * axis) * twinkle * (0.45 + aSeed.w * 0.55);
    gl_PointSize = (2.0 + aSeed.x * 5.0) * uPixel / -mv.z;
  }
`

const frag = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(1.0, 0.86, 0.62, a * a * vAlpha);
  }
`

function Motes() {
  const mat = useRef()
  const { size, viewport } = useThree()
  const geo = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(COUNT * 3)
    const seed = new Float32Array(COUNT * 4)
    for (let i = 0; i < COUNT; i++) {
      pos.set([(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 8, -7 + Math.random() * 9], i * 3)
      seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
    }
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 4))
    return g
  }, [])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixel: { value: 1 } }), [])
  useEffect(() => () => geo.dispose(), [geo])

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uPixel.value = size.height * viewport.dpr * 0.5
    // slow drift, leaning toward the pointer
    const cam = state.camera
    const t = state.clock.elapsedTime
    cam.position.x += (Math.sin(t * 0.05) * 0.35 + state.pointer.x * 0.45 - cam.position.x) * 0.03
    cam.position.y += (Math.cos(t * 0.04) * 0.15 + state.pointer.y * 0.25 - cam.position.y) * 0.03
    cam.lookAt(0, 0, -6)
  })

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}

export default function HeroAtmosphere({ className = '' }) {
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
    <div ref={ref} className={`pointer-events-none ${className}`} aria-hidden>
      <Canvas
        frameloop={live ? 'always' : 'never'}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
        camera={{ position: [0, 0, 4], fov: 50, near: 0.1, far: 30 }}
        eventSource={typeof document !== 'undefined' ? document.body : undefined}
        eventPrefix="client"
      >
        <Motes />
      </Canvas>
    </div>
  )
}
