/**
 * The processional hall: carved sandstone pillars, lintels, jali walls,
 * oil lamps, swaying royal banners and slanting shafts of sunlight.
 * Repeated architecture is instanced to keep draw calls low.
 */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  DoubleSide,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
} from 'three'
import { carvedWall, royalBanner, sandstoneFloor } from './proceduralTextures'
import { LampGlows } from './Particles'

const BAY = 5
const PILLAR_X = 6.4
const WALL_X = 9.2
const HEIGHT = 8.2

function useInstances(ref, transforms) {
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new Object3D()
    transforms.forEach((t, i) => {
      o.position.set(...t.p)
      o.rotation.set(...(t.r || [0, 0, 0]))
      o.scale.set(...(t.s || [1, 1, 1]))
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    m.instanceMatrix.needsUpdate = true
    m.computeBoundingSphere()
  }, [ref, transforms])
}

function Instanced({ transforms, children, castShadow, receiveShadow }) {
  const ref = useRef()
  useInstances(ref, transforms)
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, transforms.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    >
      {children}
    </instancedMesh>
  )
}

/** Soft white alpha texture for light shafts: fades down the beam and toward both edges. */
function shaftTexture() {
  const W = 64
  const H = 256
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')
  const img = x.createImageData(W, H)
  for (let j = 0; j < H; j++) {
    const v = 1 - j / (H - 1)
    const fadeV = Math.pow(v, 1.6) * Math.min(1, (1 - v) * 8 + 0.2)
    for (let i = 0; i < W; i++) {
      const u = Math.abs(i / (W - 1) - 0.5) * 2
      const fadeH = Math.pow(Math.cos((u * Math.PI) / 2), 2)
      const k = (j * W + i) * 4
      img.data[k] = img.data[k + 1] = img.data[k + 2] = 255
      img.data[k + 3] = Math.round(255 * fadeV * fadeH)
    }
  }
  x.putImageData(img, 0, 0)
  return new CanvasTexture(c)
}

export default function Corridor({ zStart, zEnd, quality, getLampLevel, getSunLevel }) {
  const length = zStart - zEnd
  const bays = Math.floor(length / BAY)

  const tex = useMemo(() => {
    const floor = sandstoneFloor()
    floor.repeat.set(3, length / 4)
    const wall = carvedWall()
    wall.repeat.set(length / BAY, 1)
    return { floor, wall, banner: royalBanner(), shaft: shaftTexture() }
  }, [length])
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex])

  const layout = useMemo(() => {
    const pillars = []
    const lamps = []
    const lintels = []
    const banners = []
    const shafts = []
    for (let i = 0; i <= bays; i++) {
      const z = zStart - i * BAY
      for (const s of [-1, 1]) {
        pillars.push({ x: s * PILLAR_X, z })
        lamps.push([s * (PILLAR_X - 0.75), 3.7, z])
      }
      lintels.push(z)
      if (i % 2 === 1 && (quality === 'high' || i % 4 === 1)) {
        for (const s of [-1, 1]) banners.push({ p: [s * (WALL_X - 0.35), HEIGHT - 3.4, z + BAY / 2], s })
      }
      if (i % 3 === 0) shafts.push(z - 1.5)
    }
    return { pillars, lamps, lintels, banners, shafts }
  }, [bays, zStart, quality])

  const T = useMemo(() => {
    const at = (arr, y, s, r) => arr.map(({ x, z }) => ({ p: [x, y, z], s, r }))
    const { pillars, lintels, banners, shafts } = layout
    return {
      base: at(pillars, 0.45, [1, 1, 1]),
      plinth: at(pillars, 1.05, [1, 1, 1]),
      shaft: at(pillars, 4.1, [1, 1, 1]),
      ring: [...at(pillars, 2.3, [1, 1, 1]), ...at(pillars, 5.6, [1, 1, 1])],
      kalasha: at(pillars, 6.55, [1, 0.75, 1]),
      capital: at(pillars, 7.25, [1, 1, 1]),
      bracket: pillars.map(({ x, z }) => ({ p: [x - Math.sign(x) * 0.9, 7.65, z], r: [0, 0, Math.sign(x) * 0.25] })),
      lintel: lintels.map((z) => ({ p: [0, HEIGHT, z] })),
      lampBowl: layout.lamps.map((p) => ({ p: [p[0], p[1] - 0.15, p[2]] })),
      banner: banners.map((b) => ({ p: b.p, r: [0, b.s > 0 ? -Math.PI / 2 : Math.PI / 2, 0] })),
      shaft: shafts.map((z) => ({ p: [-1.5, 4, z], r: [0, 0.35, -0.55], s: [1, 1, 1] })),
    }
  }, [layout])

  // Shared materials
  const mats = useMemo(() => {
    const stone = new MeshStandardMaterial({ color: '#b08a5e', roughness: 0.92, metalness: 0 })
    const stoneDark = new MeshStandardMaterial({ color: '#8a6845', roughness: 0.95 })
    const gold = new MeshStandardMaterial({ color: '#c9a45c', roughness: 0.3, metalness: 0.85 })
    const flame = new MeshStandardMaterial({
      color: '#2a1606',
      emissive: new Color('#ff9a3c'),
      emissiveIntensity: 0,
    })
    const banner = new MeshStandardMaterial({
      map: tex.banner,
      roughness: 0.85,
      side: DoubleSide,
      transparent: true,
      alphaTest: 0.5,
    })
    const bannerUniforms = { uTime: { value: 0 } }
    banner.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = bannerUniforms.uTime
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           float ph = 0.0;
           #ifdef USE_INSTANCING
             ph = instanceMatrix[3][2] * 0.41;
           #endif
           float hang = 1.0 - uv.y;
           transformed.z += sin(position.y * 1.6 + uTime * 2.6 + ph) * 0.22 * hang;
           transformed.x += sin(position.y * 2.4 + uTime * 1.9 + ph) * 0.06 * hang;`,
        )
    }
    const shaft = new MeshBasicMaterial({
      map: tex.shaft,
      color: new Color('#ffd9a0'),
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
      fog: false,
      toneMapped: false,
    })
    return { stone, stoneDark, gold, flame, banner, bannerUniforms, shaft }
  }, [tex])
  useEffect(
    () => () =>
      Object.values(mats).forEach((m) => {
        if (m.dispose) m.dispose()
      }),
    [mats],
  )

  useFrame((state) => {
    const lamp = getLampLevel()
    mats.flame.emissiveIntensity = 3.5 * lamp
    mats.bannerUniforms.uTime.value = state.clock.elapsedTime
    mats.shaft.opacity = 0.22 * getSunLevel()
  })

  const shadows = quality === 'high'
  const lampGlowPositions = useMemo(() => layout.lamps, [layout])

  return (
    <group>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (zStart + zEnd) / 2]} receiveShadow={shadows}>
        <planeGeometry args={[WALL_X * 2, length]} />
        <meshStandardMaterial map={tex.floor} roughness={0.85} color="#c9ab84" />
      </mesh>
      {/* processional runner carpet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, (zStart + zEnd) / 2]} receiveShadow={shadows}>
        <planeGeometry args={[3.4, length]} />
        <meshStandardMaterial color="#4a101b" roughness={0.95} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[s * 1.78, 0.012, (zStart + zEnd) / 2]}>
          <planeGeometry args={[0.14, length]} />
          <meshStandardMaterial color="#c9a45c" roughness={0.4} metalness={0.7} />
        </mesh>
      ))}

      {/* carved walls */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * WALL_X, HEIGHT / 2, (zStart + zEnd) / 2]} rotation={[0, -s * (Math.PI / 2), 0]}>
          <planeGeometry args={[length, HEIGHT]} />
          <meshStandardMaterial map={tex.wall} roughness={0.95} color="#d2b38a" />
        </mesh>
      ))}
      {/* coffered ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HEIGHT + 0.45, (zStart + zEnd) / 2]}>
        <planeGeometry args={[WALL_X * 2, length]} />
        <meshStandardMaterial color="#2a1b10" roughness={1} />
      </mesh>

      {/* pillars */}
      <Instanced transforms={T.base} castShadow={shadows} receiveShadow={shadows}>
        <boxGeometry args={[1.5, 0.9, 1.5]} />
        <primitive object={mats.stoneDark} attach="material" />
      </Instanced>
      <Instanced transforms={T.plinth}>
        <cylinderGeometry args={[0.66, 0.74, 0.3, 8]} />
        <primitive object={mats.stone} attach="material" />
      </Instanced>
      <Instanced transforms={T.shaft} castShadow={shadows}>
        <cylinderGeometry args={[0.44, 0.52, 6.1, 8]} />
        <primitive object={mats.stone} attach="material" />
      </Instanced>
      <Instanced transforms={T.ring}>
        <cylinderGeometry args={[0.6, 0.6, 0.26, 16]} />
        <primitive object={mats.stoneDark} attach="material" />
      </Instanced>
      <Instanced transforms={T.kalasha}>
        <sphereGeometry args={[0.66, 14, 10]} />
        <primitive object={mats.stone} attach="material" />
      </Instanced>
      <Instanced transforms={T.capital}>
        <boxGeometry args={[1.5, 0.55, 1.5]} />
        <primitive object={mats.stoneDark} attach="material" />
      </Instanced>
      <Instanced transforms={T.bracket}>
        <boxGeometry args={[2.1, 0.32, 0.9]} />
        <primitive object={mats.stone} attach="material" />
      </Instanced>
      <Instanced transforms={T.lintel}>
        <boxGeometry args={[WALL_X * 2, 0.9, 1.1]} />
        <primitive object={mats.stoneDark} attach="material" />
      </Instanced>

      {/* oil lamps */}
      <Instanced transforms={T.lampBowl}>
        <sphereGeometry args={[0.18, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <primitive object={mats.gold} attach="material" />
      </Instanced>
      <Instanced transforms={layout.lamps.map((p) => ({ p }))}>
        <sphereGeometry args={[0.09, 8, 6]} />
        <primitive object={mats.flame} attach="material" />
      </Instanced>
      <LampGlows positions={lampGlowPositions} getLevel={getLampLevel} size={quality === 'high' ? 2.6 : 2.2} />

      {/* banners */}
      <Instanced transforms={T.banner}>
        <planeGeometry args={[1.3, 5, 2, 12]} />
        <primitive object={mats.banner} attach="material" />
      </Instanced>

      {/* sun shafts from the clerestory */}
      <Instanced transforms={T.shaft}>
        <planeGeometry args={[3.5, 13]} />
        <primitive object={mats.shaft} attach="material" />
      </Instanced>
    </group>
  )
}
