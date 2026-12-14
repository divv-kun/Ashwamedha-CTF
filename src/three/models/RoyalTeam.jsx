// The rig and chariot share the director’s distance clock.
import { useEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { distanceAt } from '../animations/introTimeline'
import { Shadow } from '@react-three/drei'
import { useGLTF } from '@react-three/drei'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { useFrame } from '@react-three/fiber'
import { assetsConfig } from '../../config/assetsConfig'

import ProceduralChariot from './ProceduralChariot'

export function preloadTeam() {
  useGLTF.preload(assetsConfig.models.horse)
}
function GLBHorse({ url, phaseOffset, position, time, getSpeed }) {
  const { scene, animations } = useGLTF(url)
  const rig = useMemo(() => {
    const model = cloneSkinned(scene)
    const resources = []
    const gallop = animations.find((a) => a.name === assetsConfig.models.horseGallopClip)
    const mixer = new T.AnimationMixer(model)
    const run = mixer.clipAction(gallop).play(),
      walk = mixer.clipAction(animations.find((a) => a.name.endsWith('|Walk'))).play()
    model.traverse((o) => {
      if (!o.isMesh) return
      o.castShadow = true
      o.receiveShadow = true
      const source = o.geometry.clone()
      source.deleteAttribute('normal')
      source.deleteAttribute('uv')
      o.geometry = mergeVertices(source)
      source.dispose()
      o.geometry.computeVertexNormals()
      o.material = o.material.clone()
      o.material.roughness = 0.63
      if (o.material.name.startsWith('Main'))
        o.material.color
          .set(position[0] === 0 ? '#cbbaa4' : position[0] > 0 ? '#884529' : '#49271c')
          .multiplyScalar(
            o.material.name === 'Main_Dark' ? 0.54 : o.material.name === 'Main_Light' ? 1.23 : 1,
          )
      resources.push(o.geometry, o.material, o.skeleton)
    })
    model.updateMatrixWorld(true)
    const leather = new T.MeshStandardMaterial({ color: 0x461521, roughness: 0.5 })
    const brass = new T.MeshStandardMaterial({ color: 0xdba858, metalness: 0.56, roughness: 0.38 })
    resources.push(leather, brass)
    function strap(bone, pts, r, mat = leather) {
      const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 24, r, 7)
      const mesh = new T.Mesh(geo, mat)
      resources.push(geo)
      model.getObjectByName(bone).attach(mesh)
    }
    for (let s of [-1, 1]) {
      strap(
        'Head',
        [
          [0, 4.4, 2.43],
          [s * 0.34, 4.15, 2.53],
          [s * 0.34, 3.72, 2.94],
          [s * 0.24, 3.4, 3.12],
          [0, 3.38, 3.39],
        ],
        0.046,
      )
      strap(
        'Head',
        [
          [0, 4.32, 2.92],
          [s * 0.32, 4.25, 2.79],
          [s * 0.33, 4.1, 2.46],
        ],
        0.04,
        brass,
      )
      strap(
        'Torso3',
        [
          [0, 3.58, 0.72],
          [s * 0.62, 3.13, 1],
          [s * 0.69, 2.55, 1.31],
          [s * 0.46, 2.28, 1.67],
          [0, 2.24, 1.78],
        ],
        0.096,
      )
      strap(
        'Torso3',
        [
          [s * 0.765, 2.6, 1.31],
          [s * 0.53, 2.33, 1.72],
          [0, 2.29, 1.86],
        ],
        0.027,
        brass,
      )
    }
    return { model, mixer, run, walk, resources, bone: model.getObjectByName('Torso3') }
  }, [scene, animations, position[0]])
  useEffect(
    () => () => {
      rig.resources.forEach((r) => r.dispose())
    },
    [rig],
  )
  const traces = useRef([])
  const point = useMemo(() => new T.Vector3(), [])
  useFrame(() => {
    const d = distanceAt(time()),
      blend = T.MathUtils.smoothstep(getSpeed(), 2, 5)
    for (const [action, stride, weight] of [
      [rig.run, 4.55, blend],
      [rig.walk, 2, 1 - blend],
    ]) {
      action.time = ((d / stride + phaseOffset) % 1) * action.getClip().duration
      action.weight = weight
    }
    rig.mixer.update(0)
    const bone = rig.bone
    bone.getWorldPosition(point)
    traces.current[0].parent.worldToLocal(point)
    traces.current.forEach((m, i) => {
      const s = i ? 1 : -1
      const dy = point.y - 0.145 - 1.15,
        dz = point.z - 0.21 + 3.75 + position[2]
      m.position.set(s * 0.33, 1.15 + dy / 2, -3.75 - position[2] + dz / 2)
      m.scale.z = Math.hypot(dy, dz)
      m.rotation.x = -Math.atan(dy / dz)
    })
  })
  return (
    <group position={position}>
      <primitive object={rig.model} rotation-y={Math.PI} scale={assetsConfig.models.horseScale} />
      {[-1, 1].map((s, i) => (
        <mesh key={s} ref={(el) => (traces.current[i] = el)}>
          <boxGeometry args={[0.034, 0.057, 1]} />
          <meshStandardMaterial color="#411f13" />
        </mesh>
      ))}
      <Shadow position={[0, 0.014, 0]} scale={[1.65, 3.7, 1]} opacity={0.58} />
    </group>
  )
}
function GLBChariot({ url, ...props }) {
  const { scene } = useGLTF(url)
  const model = useMemo(() => {
    const m = scene.clone()
    m.traverse((o) => {
      if (o.isMesh) o.castShadow = true
    })
    return m
  }, [scene])
  return <primitive object={model} scale={assetsConfig.models.chariotScale} {...props} />
}

const HORSES = [
  { x: -1.3, z: -5.25, phase: 0.0 },
  { x: 0, z: -5.45, phase: 0.33 },
  { x: 1.3, z: -5.2, phase: 0.71 },
]

export default function RoyalTeam({ getSpeed, groupRef, time }) {
  const { horse, chariot } = assetsConfig.models
  return (
    <group ref={groupRef}>
      {HORSES.map((h) => (
        <GLBHorse
          key={h.x}
          url={horse}
          position={[h.x, 0, h.z]}
          phaseOffset={h.phase}
          time={time}
          getSpeed={getSpeed}
        />
      ))}
      {chariot ? <GLBChariot url={chariot} /> : <ProceduralChariot distance={() => distanceAt(time())} />}
      {[-1, 1].map((s) => (
        <Shadow key={s} position={[s * 1.41, 0.016, 0]} scale={[0.51, 1.24, 1]} opacity={0.73} />
      ))}
      <Shadow position={[0, 0.014, 0]} scale={[4.6, 4.2, 1]} opacity={0.68} />
    </group>
  )
}
