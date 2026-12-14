/**
 * The processional hall: carved sandstone pillars, lintels, jali walls,
 * oil lamps, swaying royal banners and slanting shafts of sunlight.
 * Repeated architecture is instanced to keep draw calls low.
 */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  DataTexture,
  Shape,
  Vector2,
  Vector3,
  CatmullRomCurve3,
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
const PILLAR_X = 8.85
const WALL_X = 11.3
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
      m.setColorAt(i, new Color().setScalar(0.86 + 0.14 * Math.sin(i * 18.47)))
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

function archway(width, height, lobes) {
  const path = new Shape()
  for (let i = 0; i <= lobes * 10; i++) {
    const a = (Math.PI * i) / (lobes * 10),
      relief = 0.057 * Math.sin((Math.PI * (i % 10)) / 10) ** 0.65
    const x = width * Math.cos(a) * (1 + relief * 0.42),
      y = height * Math.sin(a) + relief * height
    if (!i) path.moveTo(x, y)
    else path.lineTo(x, y)
  }
  const trim = new CatmullRomCurve3(path.getPoints().map((p) => new Vector3(p.x, p.y, 0.02)))
  path.lineTo(-width, height + 0.5)
  path.lineTo(width, height + 0.5)
  path.closePath()
  return { path, trim }
}
const gallery = archway(2.5, 2.8, 7),
  hall = archway(PILLAR_X, 2.4, 11)
const profile = [
  [0.74, 1.1],
  [0.76, 1.35],
  [0.6, 1.43],
  [0.67, 1.52],
  [0.56, 1.68],
  [0.49, 2],
  [0.55, 2.18],
  [0.49, 2.38],
  [0.44, 5.3],
  [0.55, 5.55],
  [0.51, 5.75],
  [0.68, 6.05],
  [0.52, 6.25],
  [0.63, 6.55],
  [0.84, 7.1],
].map((p) => new Vector2(...p))
// Central differences on the same repeating stone bed keep relief aligned with grout.
function stoneNormal(floor) {
  const c = floor.image,
    n = c.width
  const pixels = c.getContext('2d').getImageData(0, 0, n, n).data
  const data = new Uint8Array(n * n * 4)
  const height = (x, y) => pixels[4 * (((y + n) % n) * n + ((x + n) % n))]
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = 4 * (y * n + x)
      data[i] = 128 + (height(x - 1, y) - height(x + 1, y)) * 0.45
      data[i + 1] = 128 + (height(x, y + 1) - height(x, y - 1)) * 0.45
      data[i + 2] = 255
      data[i + 3] = 255
    }
  const normal = new DataTexture(data, n, n)
  normal.flipY = true
  normal.wrapS = normal.wrapT = floor.wrapS
  normal.repeat.copy(floor.repeat)
  normal.generateMipmaps = true
  normal.minFilter = floor.minFilter
  normal.magFilter = floor.magFilter
  normal.needsUpdate = true
  return normal
}
function screen() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')
  x.fillStyle = '#fff'
  x.fillRect(0, 0, 256, 256)
  x.globalCompositeOperation = 'destination-out'
  for (let i = 0; i <= 4; i++)
    for (let j = 0; j <= 4; j++) {
      x.save()
      x.translate(i * 64, j * 64)
      x.fillRect(-17, -17, 34, 34)
      x.rotate(Math.PI / 4)
      x.fillRect(-17, -17, 34, 34)
      x.restore()
      x.beginPath()
      x.arc(i * 64 + 32, j * 64 + 32, 13, 0, Math.PI * 2)
      x.fill()
    }
  return new CanvasTexture(c)
}
export default function Corridor({ zStart, zEnd, quality, getLampLevel, getSunLevel }) {
  const length = zStart - zEnd
  const bays = Math.floor(length / BAY)

  const tex = useMemo(() => {
    const floor = sandstoneFloor()
    floor.repeat.set(7, length / 3.3)
    const wall = carvedWall()
    wall.repeat.set(length / BAY, 1)
    return {
      normal: stoneNormal(floor),
      lattice: screen(),
      floor,
      wall,
      banner: royalBanner(),
      shaft: shaftTexture(),
    }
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
        for (const s of [-1, 1]) banners.push({ p: [s * (WALL_X - 1.82), HEIGHT - 3.4, z + BAY / 2], s })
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
      bracket: pillars.map(({ x, z }) => ({
        p: [x - Math.sign(x) * 0.9, 7.65, z],
        r: [0, 0, Math.sign(x) * 0.25],
      })),
      lintel: lintels.map((z) => ({ p: [0, HEIGHT, z] })),
      lampBowl: layout.lamps.map((p) => ({ p: [p[0], p[1] - 0.15, p[2]] })),
      banner: banners.map((b) => ({ p: b.p, r: [0, b.s > 0 ? -Math.PI / 2 : Math.PI / 2, 0] })),
      rays: shafts.map((z) => ({ p: [-5.5, 4, z], r: [0, 0.35, 1.04], s: [1, 1, 1] })),
    }
  }, [layout])

  // Shared materials
  const mats = useMemo(() => {
    const stone = new MeshStandardMaterial({
      color: '#dfae8e',
      bumpMap: tex.floor,
      bumpScale: 0.014,
      roughness: 0.8,
      metalness: 0,
    })
    const stoneDark = new MeshStandardMaterial({ color: '#99644b', roughness: 0.95 })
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
    mats.flame.emissiveIntensity = (3.5 + 0.35 * Math.sin(state.clock.elapsedTime * 15)) * lamp
    mats.bannerUniforms.uTime.value = state.clock.elapsedTime
    mats.shaft.opacity = 0.085 * getSunLevel()
  })

  const shadows = quality === 'high'
  const lampGlowPositions = useMemo(() => layout.lamps, [layout])

  return (
    <group>
      <mesh position={[0, 4.25, zStart]} rotation-y={Math.PI}>
        <planeGeometry args={[23, 8.5]} />
        <meshStandardMaterial map={tex.wall} />
      </mesh>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (zStart + zEnd) / 2]} receiveShadow={shadows}>
        <planeGeometry args={[WALL_X * 2, length]} />
        <meshStandardMaterial
          map={tex.floor}
          roughness={0.79}
          normalMap={tex.normal}
          normalScale={[0.45, 0.45]}
        />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          {[2.6, 2.74, 5.5].map((x) => (
            <mesh
              key={x}
              rotation-x={-Math.PI / 2}
              position={[s * x, 0.006, (zStart + zEnd) / 2]}
              receiveShadow
            >
              <planeGeometry args={[x === 2.6 ? 0.131 : 0.043, length]} />
              <meshStandardMaterial color="#522e23" />
            </mesh>
          ))}
        </group>
      ))}
      {[gallery, hall].map((arch, k) => {
        const rows = k
          ? layout.lintels.filter((_, i) => i % 2 === 0).map((z) => ({ p: [0, 5.28, z - 0.23] }))
          : layout.pillars.map(({ x, z }) => ({
              p: [x, 4.75, z - 2.5],
              r: [0, (-Math.sign(x) * Math.PI) / 2, 0],
            }))
        return (
          <group key={k}>
            <Instanced transforms={rows} castShadow={shadows} receiveShadow>
              <extrudeGeometry
                args={[arch.path, { depth: 0.46, bevelSegments: 1, bevelThickness: 0.045, bevelSize: 0.045 }]}
              />
              <primitive object={mats.stone} attach="material" />
            </Instanced>
            {[0, 0.46].map((offset) => (
              <Instanced
                key={offset}
                transforms={rows.map(({ p: [x, y, z], r }) => ({
                  p: [x + (k ? 0 : -Math.sign(x) * offset), y + 0.055, z + (k ? offset : 0)],
                  r,
                }))}
              >
                <tubeGeometry args={[arch.trim, k ? 88 : 49, 0.098, 5]} />
                <meshStandardMaterial color="#e3b692" />
              </Instanced>
            ))}
          </group>
        )
      })}
      <Instanced
        transforms={layout.pillars.map(({ x, z }, i) => ({
          p: [Math.sign(x) * 10.65, 3.95, z - 2.5],
          r: [0, (-Math.sign(x) * Math.PI) / 2, 0],
          s: [1, i % 6 < 2 ? 0.72 : 1, 1],
        }))}
        castShadow={shadows}
      >
        <planeGeometry args={[4.28, 6.3]} />
        <meshStandardMaterial map={tex.lattice} alphaTest={0.45} side={DoubleSide} color="#b07758" />
      </Instanced>
      {[1, 5.25, 7.62].map((y) => (
        <Instanced
          key={y}
          transforms={layout.pillars.map(({ x, z }, i) => ({
            p: [Math.sign(x) * (i % 6 < 2 ? 9.93 : 10.46), y, z - 2.5],
          }))}
        >
          <boxGeometry args={[1.58, 0.24, 5]} />
          <primitive object={mats.stone} attach="material" />
        </Instanced>
      ))}
      <Instanced
        transforms={layout.pillars.map(({ x, z }) => ({ p: [Math.sign(x) * 10.46, 0.51, z - 2.5] }))}
      >
        <boxGeometry args={[1.58, 1.02, 5]} />
        <primitive object={mats.stoneDark} attach="material" />
      </Instanced>
      <Instanced
        transforms={layout.pillars.flatMap(({ x, z }, i) =>
          Array.from({ length: 8 }, (_, j) => ({
            p: [Math.sign(x) * (i % 6 < 2 ? 9.27 : 9.8), 1.16, z - 0.3125 - j * 0.625],
          })),
        )}
      >
        <latheGeometry
          args={[
            [
              [0.12, 0],
              [0.075, 0.12],
              [0.11, 0.23],
              [0.052, 0.45],
              [0.11, 0.64],
            ].map((p) => new Vector2(...p)),
            6,
          ]}
        />
        <primitive object={mats.stone} attach="material" />
      </Instanced>
      <Instanced
        transforms={layout.pillars.map(({ x, z }, i) => ({
          p: [Math.sign(x) * (i % 6 < 2 ? 9.27 : 9.8), 1.84, z - 2.5],
        }))}
      >
        <boxGeometry args={[0.3, 0.14, 5]} />
        <primitive object={mats.stone} attach="material" />
      </Instanced>
      <Instanced transforms={layout.pillars.map(({ x, z }) => ({ p: [Math.sign(x) * 10.46, 4, z] }))}>
        <boxGeometry args={[1.58, 8, 0.83]} />
        <primitive object={mats.stoneDark} attach="material" />
      </Instanced>
      <Instanced transforms={layout.pillars.map(({ x, z }) => ({ p: [x * 0.955, 3.47, z] }))}>
        <boxGeometry args={[0.95, 0.09, 0.28]} />
        <primitive object={mats.gold} attach="material" />
      </Instanced>
      {[-6, -3, 0, 3, 6].map((x) => (
        <mesh key={x} position={[x, 8.34, (zStart + zEnd) / 2]}>
          <boxGeometry args={[0.42, 0.62, length]} />
          <meshStandardMaterial color="#583221" />
        </mesh>
      ))}

      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * WALL_X, HEIGHT / 2, (zStart + zEnd) / 2]}
          rotation={[0, -s * (Math.PI / 2), 0]}
        >
          <planeGeometry args={[length, HEIGHT]} />
          <meshStandardMaterial
            color={s < 0 ? '#ffebc0' : '#5d433c'}
            emissive={s < 0 ? '#ffdeb6' : '#573d36'}
            emissiveIntensity={s < 0 ? 1.8 : 0.32}
          />
        </mesh>
      ))}
      {/* coffered ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HEIGHT + 0.45, (zStart + zEnd) / 2]}>
        <planeGeometry args={[WALL_X * 2, length]} />
        <meshStandardMaterial color="#2a1b10" roughness={1} />
      </mesh>

      {/* pillars */}
      <Instanced
        transforms={layout.pillars.map(({ x, z }) => ({ p: [x, 0.004, z], r: [-Math.PI / 2, 0, 0] }))}
      >
        <circleGeometry args={[1.34, 24]} />
        <meshBasicMaterial color="#321f18" transparent opacity={0.22} depthWrite={false} />
      </Instanced>
      <Instanced transforms={T.base} castShadow={shadows} receiveShadow={shadows}>
        <boxGeometry args={[1.5, 0.9, 1.5]} />
        <primitive object={mats.stoneDark} attach="material" />
      </Instanced>
      <Instanced transforms={T.plinth}>
        <cylinderGeometry args={[0.66, 0.74, 0.3, 8]} />
        <primitive object={mats.stone} attach="material" />
      </Instanced>
      <Instanced transforms={T.shaft} castShadow={shadows}>
        <latheGeometry args={[profile, 12]} />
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
      <Instanced transforms={layout.lamps.map((p) => ({ p, s: [0.8, 1.88, 0.8] }))}>
        <sphereGeometry args={[0.092, 8, 6]} />
        <primitive object={mats.flame} attach="material" />
      </Instanced>
      <LampGlows
        positions={lampGlowPositions}
        getLevel={getLampLevel}
        size={quality === 'high' ? 2.6 : 2.2}
      />

      {/* banners */}
      <Instanced transforms={T.banner}>
        <planeGeometry args={[1.3, 5, 2, 12]} />
        <primitive object={mats.banner} attach="material" />
      </Instanced>

      {/* sun shafts from the clerestory */}
      <Instanced transforms={T.rays}>
        <planeGeometry args={[3.5, 13]} />
        <primitive object={mats.shaft} attach="material" />
      </Instanced>
    </group>
  )
}
