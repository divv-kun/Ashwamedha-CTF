/**
 * Placeholder royal ratha: spoked wheels, carved railings, golden dome
 * canopy, pole and yoke. Origin on the ground beneath the axle, facing −Z.
 */
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3, Quaternion } from 'three'

const GOLD = { color: '#c9a45c', roughness: 0.25, metalness: 0.92 }
const WOOD = { color: '#4a2a17', roughness: 0.75, metalness: 0.05 }
const MAROON = { color: '#5b1322', roughness: 0.7, metalness: 0.05 }
const WHEEL_R = 0.92

function Wheel({ spinRef, x }) {
  return (
    <group position={[x, WHEEL_R, 0]} rotation={[0, Math.PI / 2, 0]}>
      <group ref={spinRef}>
        <mesh castShadow>
          <torusGeometry args={[WHEEL_R - 0.05, 0.07, 10, 40]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh>
          <torusGeometry args={[WHEEL_R - 0.17, 0.035, 6, 36]} />
          <meshStandardMaterial {...WOOD} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={i} rotation={[0, 0, (i / 12) * Math.PI * 2]} position={[0, 0, 0]}>
            <boxGeometry args={[0.045, WHEEL_R * 1.8, 0.045]} />
            <meshStandardMaterial {...WOOD} />
          </mesh>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.3, 14]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
      </group>
    </group>
  )
}

/** Cylinder spanning two points. */
function Beam({ from, to, r = 0.06, mat = WOOD }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new Vector3(...from)
    const b = new Vector3(...to)
    const dir = b.clone().sub(a)
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize())
    return { pos: a.add(b).multiplyScalar(0.5), quat: q, len: dir.length() }
  }, [from, to])
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[r, r, len, 10]} />
      <meshStandardMaterial {...mat} />
    </mesh>
  )
}

const POLE_FROM = [0, 1.05, -0.75]
const POLE_TO = [0, 1.78, -4.75]
const YOKE_FROM = [-1.75, 1.86, -4.8]
const YOKE_TO = [1.75, 1.86, -4.8]

export default function ProceduralChariot({ getSpeed, ...props }) {
  const left = useRef()
  const right = useRef()
  const flag = useRef()

  useFrame((state, dt) => {
    const v = getSpeed ? getSpeed() : 10
    const w = (v / WHEEL_R) * Math.min(dt, 0.05)
    if (left.current) left.current.rotation.z += w
    if (right.current) right.current.rotation.z += w
    if (flag.current) {
      const t = state.clock.elapsedTime
      flag.current.rotation.y = 0.25 * Math.sin(t * 6) + 0.15
      flag.current.scale.x = 1 + 0.05 * Math.sin(t * 9)
    }
  })

  return (
    <group {...props}>
      <Wheel spinRef={left} x={-1.18} />
      <Wheel spinRef={right} x={1.18} />
      <Beam from={[-1.3, WHEEL_R, 0]} to={[1.3, WHEEL_R, 0]} r={0.06} />

      {/* platform */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.18, 1.5]} />
        <meshStandardMaterial {...WOOD} />
      </mesh>
      <mesh position={[0, 1.06, 0]}>
        <boxGeometry args={[2.16, 0.05, 1.56]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>

      {/* carved railings */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 1.02, 1.55, 0.05]} castShadow>
            <boxGeometry args={[0.07, 0.65, 1.35]} />
            <meshStandardMaterial {...MAROON} />
          </mesh>
          <mesh position={[s * 1.05, 1.88, 0.05]}>
            <boxGeometry args={[0.1, 0.06, 1.42]} />
            <meshStandardMaterial {...GOLD} />
          </mesh>
          {[-0.45, 0, 0.45].map((z) => (
            <mesh key={z} position={[s * 1.065, 1.55, z]}>
              <sphereGeometry args={[0.07, 10, 8]} />
              <meshStandardMaterial {...GOLD} />
            </mesh>
          ))}
        </group>
      ))}
      {/* curved front shield */}
      <mesh position={[0, 1.62, -0.72]} rotation={[0.15, 0, 0]} castShadow>
        <cylinderGeometry args={[1.05, 1.05, 0.85, 24, 1, true, Math.PI * 0.72, Math.PI * 0.56]} />
        <meshStandardMaterial {...MAROON} side={2} />
      </mesh>
      <mesh position={[0, 2.03, -0.78]}>
        <boxGeometry args={[1.5, 0.07, 0.12]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>

      {/* canopy */}
      {[
        [-0.88, -0.58],
        [0.88, -0.58],
        [-0.88, 0.62],
        [0.88, 0.62],
      ].map(([x, z]) => (
        <Beam key={`${x}${z}`} from={[x, 1.25, z]} to={[x, 2.62, z]} r={0.04} mat={GOLD} />
      ))}
      <mesh position={[0, 2.62, 0.02]} scale={[1, 0.62, 0.8]} castShadow>
        <sphereGeometry args={[1.12, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial {...GOLD} side={2} />
      </mesh>
      <mesh position={[0, 2.6, 0.02]}>
        <cylinderGeometry args={[1.14, 1.14, 0.12, 28, 1, true]} />
        <meshStandardMaterial {...MAROON} side={2} />
      </mesh>
      <mesh position={[0, 3.38, 0.02]}>
        <coneGeometry args={[0.1, 0.4, 10]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 3.18, 0.02]}>
        <sphereGeometry args={[0.13, 12, 10]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>

      {/* rear standard + pennant */}
      <Beam from={[0.95, 1.2, 0.68]} to={[0.95, 3.4, 0.68]} r={0.025} mat={GOLD} />
      <group ref={flag} position={[0.95, 3.15, 0.68]}>
        <mesh position={[0, 0, 0.4]}>
          <planeGeometry args={[0.04, 0.4]} />
          <meshBasicMaterial visible={false} />
        </mesh>
        <mesh position={[0, 0, 0.42]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.85, 0.42]} />
          <meshStandardMaterial color="#d9852b" roughness={0.8} side={2} />
        </mesh>
      </group>

      {/* pole and yoke */}
      <Beam from={POLE_FROM} to={POLE_TO} r={0.07} />
      <Beam from={YOKE_FROM} to={YOKE_TO} r={0.07} mat={GOLD} />
      {[-1.3, 0, 1.3].map((x) => (
        <Beam key={x} from={[0, 2.0, -0.8]} to={[x, 2.35, -5.75]} r={0.012} mat={{ color: '#7a1d2b', roughness: 0.9 }} />
      ))}
    </group>
  )
}
