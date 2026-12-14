/**
 * The cinematic opening: a royal chariot drawn by three horses races
 * through a processional hall to the palace gates.
 * Loaded lazily (dynamic import) so the main site never waits for Three.js.
 */
import React, { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { attachWebGLTracing } from '../../utils/telemetry'
import { FogExp2, Vector3 } from 'three'
export { preloadTeam } from '../models/RoyalTeam'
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
  return () =>
    clock.start == null ? 0 : Math.min(INTRO_DURATION + 0.6, (performance.now() - clock.start) / 1000)
}

function Director({ clock, onStart, quality }) {
  const { camera, scene, size, setFrameloop } = useThree()
  const time = useIntroTime(clock)
  const frames = useRef(0)
  const pos = useMemo(() => new Vector3(), [])
  const look = useMemo(() => new Vector3(), [])
  const team = useRef()
  const sun = useRef()
  const sunTarget = useRef()
  const follow = useRef()
  const practical = useRef()
  const ambient = useRef()
  const hemi = useRef()

  useEffect(() => {
    const visibility = () => setFrameloop(document.hidden ? 'never' : 'always')
    document.addEventListener('visibilitychange', visibility)
    scene.fog = new FogExp2('#695251', 0.06)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      scene.fog = null
    }
  }, [scene, setFrameloop])

  useEffect(() => {
    camera.fov =
      size.height > size.width
        ? Math.max(64, (2 * Math.atan((0.355 * size.height) / size.width) * 180) / Math.PI)
        : Math.max(49, (2 * Math.atan((0.88 * size.height) / size.width) * 180) / Math.PI)
    camera.updateProjectionMatrix()
  }, [camera, size])

  useFrame(() => {
    // Start the shared clock after two rendered frames, so shader
    // compilation is finished and sound and picture begin together.
    if (clock.start == null && !document.hidden) {
      frames.current++
      if (frames.current === 3) {
        clock.start = performance.now()
        onStart?.()
      }
    }
    const t = time()
    const z = chariotZ(t)
    if (team.current) team.current.position.z = z

    cameraAt(t, pos, look, size.height > size.width)
    camera.position.copy(pos)
    camera.lookAt(look)

    const lamp = lampLevel(t)
    if (scene.fog) scene.fog.density = 0.05 - 0.017 * range(t, 0.2, 3.5) + 0.004 * range(t, 8, 10)
    if (ambient.current) ambient.current.intensity = 0.32 + 0.32 * lamp
    if (hemi.current) hemi.current.intensity = 1.1 + 0.85 * lamp
    if (sun.current) {
      sun.current.intensity = 3.35 + 1.05 * range(t, 0, 2)
      sun.current.position.set(-17, 9, z - 9)
      sunTarget.current.position.set(0, 0, z - 3)
      sun.current.target = sunTarget.current
    }
    if (practical.current) {
      const nearBay = Math.round((z - 2) / 5) * 5
      practical.current.position.set(-7.78, 3.7, nearBay)
      practical.current.intensity =
        lamp * (14 + Math.sin(16 * t)) * Math.cos(((z - 2 - nearBay) * Math.PI) / 5) ** 2
    }
    if (follow.current) {
      follow.current.position.set(0, 5.2, z - 2)
      follow.current.intensity = 35 * lamp
    }
  })

  const getSpeed = () => speedAt(time())
  const shadows = quality === 'high'

  return (
    <>
      <color attach="background" args={['#806050']} />
      <ambientLight ref={ambient} intensity={0.05} color="#ffdcb0" />
      <hemisphereLight ref={hemi} args={['#dfebff', '#966052', 0.1]} />
      <directionalLight
        ref={sun}
        color="#ffd6a0"
        intensity={0}
        castShadow={shadows}
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-far={60}
        shadow-normalBias={0.025}
        shadow-bias={-0.00012}
      />
      <object3D ref={sunTarget} />
      <directionalLight position={[5, 4, 4]} color="#c9dfff" intensity={0.75} />
      {shadows && <pointLight ref={practical} color="#ff9d46" distance={6} />}
      <pointLight ref={follow} color="#ffe1bd" intensity={0} distance={26} decay={1.4} />

      <Corridor
        zStart={CORRIDOR_START}
        zEnd={CORRIDOR_END}
        quality={quality}
        getLampLevel={() => lampLevel(time())}
        getSunLevel={() => range(time(), 1.5, 3.5)}
      />
      <PalaceGate
        z={GATE_Z}
        quality={quality}
        getOpen={() => gateOpen(time())}
        getGlow={() => gateGlow(time())}
      />
      <RoyalTeam time={time} groupRef={team} getSpeed={getSpeed} />

      <KickedDust
        count={quality === 'high' ? 120 : 40}
        getOrigin={() => [0, 0, chariotZ(time())]}
        getLevel={() => dustLevel(time())}
      />
      <AirMotes
        count={quality === 'high' ? 460 : 130}
        zFrom={CORRIDOR_START}
        zTo={GATE_Z}
        getLevel={() => 0.3 + 0.7 * lampLevel(time())}
      />
    </>
  )
}

export default function JourneyScene({ clock, onStart, quality = 'high', onError }) {
  return (
    <Canvas
      shadows={quality === 'high' ? 'percentage' : false}
      dpr={quality === 'high' ? [1, 1.5] : [1, 1]}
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
      <React.Suspense fallback={null}>
        <Director clock={clock} onStart={onStart} quality={quality} />
      </React.Suspense>
    </Canvas>
  )
}
