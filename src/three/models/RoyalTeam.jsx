/**
 * Three horses + chariot. Each uses a production GLB when configured in
 * assetsConfig, otherwise (or if loading fails) the procedural model.
 */
import { Component, Suspense, useEffect, useMemo } from 'react'
import { useGLTF, useAnimations } from '@react-three/drei'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { useFrame } from '@react-three/fiber'
import { assetsConfig } from '../../config/assetsConfig'
import ProceduralHorse from './ProceduralHorse'
import ProceduralChariot from './ProceduralChariot'

class ModelBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err) {
    console.warn('[Ashwamedha] Model failed to load, using placeholder.', err)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function GLBHorse({ url, getRate, phaseOffset, ...props }) {
  const { scene, animations } = useGLTF(url)
  const model = useMemo(() => {
    const m = cloneSkinned(scene)
    m.traverse((o) => {
      if (o.isMesh) o.castShadow = true
    })
    return m
  }, [scene])
  const { actions, names } = useAnimations(animations, model)
  const clipName = assetsConfig.models.horseGallopClip || names[0]

  useEffect(() => {
    const a = actions[clipName]
    if (!a) return
    a.reset().play()
    a.time = phaseOffset * a.getClip().duration
    return () => a.stop()
  }, [actions, clipName, phaseOffset])

  useFrame(() => {
    const a = actions[clipName]
    if (a) a.timeScale = getRate() / 2.5
  })

  return <primitive object={model} scale={assetsConfig.models.horseScale} {...props} />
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

function Slot({ url, glb, fallback }) {
  if (!url) return fallback
  return (
    <ModelBoundary fallback={fallback}>
      <Suspense fallback={fallback}>{glb}</Suspense>
    </ModelBoundary>
  )
}

const HORSES = [
  { x: -1.3, z: -5.25, phase: 0.0 },
  { x: 0, z: -5.45, phase: 0.33 },
  { x: 1.3, z: -5.2, phase: 0.71 },
]

export default function RoyalTeam({ getSpeed, groupRef }) {
  const { horse, chariot } = assetsConfig.models
  // Stride rate (strides per second) rises with speed; shared with the audio.
  const getRate = () => 1.6 + getSpeed() / 10

  return (
    <group ref={groupRef}>
      {HORSES.map((h) => {
        const fallback = (
          <ProceduralHorse position={[h.x, 0, h.z]} getRate={getRate} phaseOffset={h.phase * Math.PI * 2} />
        )
        return (
          <Slot
            key={h.x}
            url={horse}
            fallback={fallback}
            glb={<GLBHorse url={horse} position={[h.x, 0, h.z]} getRate={getRate} phaseOffset={h.phase} />}
          />
        )
      })}
      <Slot
        url={chariot}
        fallback={<ProceduralChariot getSpeed={getSpeed} />}
        glb={<GLBChariot url={chariot} />}
      />
    </group>
  )
}
