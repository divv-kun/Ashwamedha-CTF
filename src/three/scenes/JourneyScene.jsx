/**
 * The cinematic opening: a royal chariot drawn by three horses races
 * through a processional hall to the palace gates.
 * Loaded lazily (dynamic import) so the main site never waits for Three.js.
 */
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { attachWebGLTracing } from '../../utils/telemetry'
import { FogExp2, Vector3 } from 'three'
import RoyalTeam from '../models/RoyalTeam'
import Corridor from '../environments/Corridor'
import PalaceGate from '../environments/PalaceGate'
import { AirMotes, KickedDust } from '../environments/Particles'
import {
  CORRIDOR_END,
  CORRIDOR_START,
  GATE_Z,
  INTRO_DURATION,
  cameraAt,
  chariotZ,
  dustLevel,
  gateGlow,
  gateOpen,
  lampLevel,
  range,
  speedAt,
} from '../animations/introTimeline'

/** Reads the shared clock: seconds since the intro started (0 before start). */
function useIntroTime(clock) {
  return () => (clock.start == null ? 0 : Math.min(INTRO_DURATION + 0.6, (performance.now() - clock.start) / 1000))
}

function Director({ clock, onStart, portrait, quality }) {
  const { camera, scene, size } = useThree()
  const time = useIntroTime(clock)
  const frames = useRef(0)
  const pos = useMemo(() => new Vector3(), [])
  const look = useMemo(() => new Vector3(), [])
  const team = useRef()
  const sun = useRef()
  const sunTarget = useRef()
  const follow = useRef()
  const ambient = useRef()
  const hemi = useRef()

  useEffect(() => {
    scene.fog = new FogExp2('#120a06', 0.06)
    return () => {
      scene.fog = null
    }
  }, [scene])

  useEffect(() => {
    camera.fov = portrait ? 68 : size.width / size.height > 2 ? 42 : 50
    camera.updateProjectionMatrix()
  }, [camera, portrait, size])

  useFrame(() => {
    // Start the shared clock after two rendered frames, so shader
    // compilation is finished and sound and picture begin together.
    if (clock.start == null) {
      frames.current++
      if (frames.current === 3) {
        clock.start = performance.now()
        onStart?.()
      }
    }
    const t = time()
    const z = chariotZ(t)
    if (team.current) team.current.position.z = z

    cameraAt(t, pos, look, portrait)
    // A whisper of handheld shake at full speed.
    const shake = 0.025 * range(t, 5, 7) * (1 - range(t, 8, 9))
    pos.x += Math.sin(t * 23) * shake
    pos.y += Math.sin(t * 31) * shake
    camera.position.copy(pos)
    camera.lookAt(look)

    const lamp = lampLevel(t)
    if (scene.fog) scene.fog.density = 0.06 - 0.034 * range(t, 0.2, 3.5) + 0.004 * range(t, 8, 10)
    if (ambient.current) ambient.current.intensity = 0.05 + 0.25 * lamp
    if (hemi.current) hemi.current.intensity = 0.1 + 0.6 * lamp
    if (sun.current) {
      sun.current.intensity = 2.6 * range(t, 1.4, 3.2)
      sun.current.position.set(-10, 18, z + 4)
      sunTarget.current.position.set(0, 0, z - 3)
      sun.current.target = sunTarget.current
    }
    if (follow.current) {
      follow.current.position.set(0, 5.2, z - 2)
      follow.current.intensity = 55 * lamp
    }
  })

  const getSpeed = () => speedAt(time())
  const shadows = quality === 'high'

  return (
    <>
      <color attach="background" args={['#0b0705']} />
      <ambientLight ref={ambient} intensity={0.05} color="#ffdcb0" />
      <hemisphereLight ref={hemi} args={['#ffd9a0', '#2a160b', 0.1]} />
      <directionalLight
        ref={sun}
        color="#ffd6a0"
        intensity={0}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
      />
      <object3D ref={sunTarget} />
      <pointLight ref={follow} color="#ffae5c" intensity={0} distance={26} decay={1.4} />

      <Corridor
        zStart={CORRIDOR_START}
        zEnd={CORRIDOR_END}
        quality={quality}
        getLampLevel={() => lampLevel(time())}
        getSunLevel={() => range(time(), 1.5, 3.5)}
      />
      <PalaceGate z={GATE_Z} quality={quality} getOpen={() => gateOpen(time())} getGlow={() => gateGlow(time())} />
      <RoyalTeam groupRef={team} getSpeed={getSpeed} />

      <KickedDust
        count={quality === 'high' ? 480 : 200}
        getOrigin={() => [0, 0, chariotZ(time())]}
        getLevel={() => dustLevel(time())}
      />
      <AirMotes
        count={quality === 'high' ? 900 : 350}
        zFrom={CORRIDOR_START}
        zTo={GATE_Z}
        getLevel={() => 0.3 + 0.7 * lampLevel(time())}
      />
    </>
  )
}

export default function JourneyScene({ clock, onStart, quality = 'high', portrait = false, onError }) {
  return (
    <Canvas
      shadows={quality === 'high' ? 'percentage' : false}
      dpr={quality === 'high' ? [1, 1.75] : [1, 1.25]}
      gl={{ antialias: quality === 'high', powerPreference: 'high-performance', alpha: false }}
      camera={{ fov: 50, near: 0.1, far: 220, position: [0, 2.4, -15] }}
      onCreated={({ gl }) => {
        // Chandransh : WebGL context loss/restore events ko central telemetry se jodte hain.
        attachWebGLTracing(gl.domElement, 'JourneyScene')
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onError?.(new Error('WebGL context lost'))
        })
      }}
      aria-hidden="true"
    >
      <Director clock={clock} onStart={onStart} portrait={portrait} quality={quality} />
    </Canvas>
  )
}
