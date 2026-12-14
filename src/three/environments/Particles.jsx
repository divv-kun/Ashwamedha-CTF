/**
 * GPU particle systems (single draw call each):
 *  - KickedDust: dust thrown up behind hooves and wheels
 *  - AirMotes:   golden motes hanging in the corridor air
 *  - LampGlows:  soft flickering halos for the oil lamps
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, NormalBlending } from 'three'

const softFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * vAlpha);
  }
`

function useGeometry(count, fill) {
  const geo = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) fill(i, pos, seed)
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 4))
    return g
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count])
  // Chandransh : Unmount par GPU BufferGeometry memory leak rokne ke liye dispose karte hain.
  useEffect(() => () => geo.dispose(), [geo])
  return geo
}

export function KickedDust({ count = 420, getOrigin, getLevel }) {
  const mat = useRef()
  const geo = useGeometry(count, (i, pos, s) => {
    s.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
  })
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOrigin: { value: [0, 0, 0] },
      uLevel: { value: 0 },
      uColor: { value: new Color('#c9a77a') },
      uScale: { value: 300 },
    }),
    [],
  )
  useFrame((state) => {
    const u = mat.current.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uOrigin.value = getOrigin()
    u.uLevel.value = getLevel()
    u.uScale.value = state.size.height * 0.5
  })
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={NormalBlending}
        vertexShader={/* glsl */ `
          uniform float uTime; uniform vec3 uOrigin; uniform float uLevel; uniform float uScale;
          attribute vec4 aSeed; varying float vAlpha;
          void main() {
            float age = fract(uTime * (0.55 + aSeed.w * 0.4) + aSeed.x);
            // Emit from a strip covering the hooves and the wheels.
            float zEmit = mix(-6.2, 0.4, aSeed.y);
            vec3 p = uOrigin + vec3((aSeed.z - 0.5) * 4.2, 0.05 + age * (0.6 + aSeed.w * 1.6), zEmit + age * 7.5);
            p.x += sin(age * 6.0 + aSeed.x * 20.0) * 0.4 * age;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (0.35 + age * 1.6) * uScale / -mv.z;
            vAlpha = uLevel * smoothstep(0.0, 0.15, age) * (1.0 - age) * 0.55;
          }`}
        fragmentShader={softFrag}
      />
    </points>
  )
}

export function AirMotes({ count = 700, zFrom, zTo, getLevel }) {
  const mat = useRef()
  const geo = useGeometry(count, (i, pos, s) => {
    pos.set([(Math.random() - 0.5) * 13, Math.random() * 8, zTo + Math.random() * (zFrom - zTo)], i * 3)
    s.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
  })
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uLevel: { value: 0 },
      uColor: { value: new Color('#ffd99a') },
      uScale: { value: 300 },
    }),
    [],
  )
  useFrame((state) => {
    const u = mat.current.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uLevel.value = getLevel()
    u.uScale.value = state.size.height * 0.5
  })
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        vertexShader={/* glsl */ `
          uniform float uTime; uniform float uLevel; uniform float uScale;
          attribute vec4 aSeed; varying float vAlpha;
          void main() {
            vec3 p = position;
            p.x += sin(uTime * 0.3 + aSeed.x * 30.0) * 0.4;
            p.y += sin(uTime * 0.2 + aSeed.y * 30.0) * 0.3;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (0.04 + aSeed.z * 0.07) * uScale / -mv.z;
            float tw = 0.5 + 0.5 * sin(uTime * (1.0 + aSeed.w * 2.0) + aSeed.x * 40.0);
            vAlpha = uLevel * (0.35 + 0.65 * tw) * smoothstep(40.0, 4.0, -mv.z);
          }`}
        fragmentShader={softFrag}
      />
    </points>
  )
}

export function LampGlows({ positions, getLevel, size = 2.4 }) {
  const mat = useRef()
  const geo = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(positions.length * 3)
    const seed = new Float32Array(positions.length * 4)
    positions.forEach((p, i) => {
      pos.set(p, i * 3)
      seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
    })
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 4))
    return g
  }, [positions])
  // Chandransh : LampGlows geometry unmount par dispose karte hain.
  useEffect(() => () => geo.dispose(), [geo])
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uLevel: { value: 0 },
      uSize: { value: size },
      uColor: { value: new Color('#ffb45a') },
      uScale: { value: 300 },
    }),
    [size],
  )
  useFrame((state) => {
    const u = mat.current.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uLevel.value = getLevel()
    u.uScale.value = state.size.height * 0.5
  })
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        vertexShader={/* glsl */ `
          uniform float uTime; uniform float uLevel; uniform float uSize; uniform float uScale;
          attribute vec4 aSeed; varying float vAlpha;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            float flick = 0.85 + 0.15 * sin(uTime * 13.0 + aSeed.x * 50.0) * sin(uTime * 7.3 + aSeed.y * 20.0);
            gl_PointSize = uSize * flick * uScale / -mv.z;
            vAlpha = uLevel * flick * 0.9;
          }`}
        fragmentShader={softFrag}
      />
    </points>
  )
}
