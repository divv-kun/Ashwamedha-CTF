/**
 * Placeholder royal horse built from primitives, with a procedural
 * four-beat transverse gallop (legs, knees/hocks, body bob, neck nod,
 * mane and tail). It keeps the scene complete until a production rigged
 * GLB is configured in assetsConfig.models.horse (see HorseSlot).
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

const COAT = '#ebe3d4'
const COAT_SHADE = '#d8cdb9'
const HOOF = '#2b2118'
const MANE = '#f3ead8'
const GOLD = '#c9a45c'
const MAROON = '#5b1322'

function Coat({ children, color = COAT, ...p }) {
  return (
    <mesh castShadow {...p}>
      {children}
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.02} />
    </mesh>
  )
}

function Gold(props) {
  return <meshStandardMaterial color={GOLD} roughness={0.28} metalness={0.9} {...props} />
}

/** One leg: hip/shoulder pivot → upper segment → knee pivot → lower segment + hoof. */
function Leg({ legRef, kneeRef, position }) {
  return (
    <group ref={legRef} position={position}>
      <Coat position={[0, -0.28, 0]}>
        <cylinderGeometry args={[0.1, 0.07, 0.58, 10]} />
      </Coat>
      <group ref={kneeRef} position={[0, -0.56, 0]}>
        <Coat position={[0, -0.29, 0]} color={COAT_SHADE}>
          <cylinderGeometry args={[0.055, 0.048, 0.6, 8]} />
        </Coat>
        <mesh position={[0, -0.62, -0.015]} castShadow>
          <cylinderGeometry args={[0.06, 0.075, 0.1, 10]} />
          <meshStandardMaterial color={HOOF} roughness={0.7} />
        </mesh>
        {/* gold anklet */}
        <mesh position={[0, -0.52, 0]}>
          <torusGeometry args={[0.06, 0.015, 6, 14]} />
          <Gold />
        </mesh>
      </group>
    </group>
  )
}

// Transverse gallop footfall order (fraction of stride).
const LEG_PHASE = { lh: 0.0, rh: 0.1, lf: 0.5, rf: 0.6 }

export default function ProceduralHorse({ getRate, phaseOffset = 0, ...props }) {
  const body = useRef()
  const neck = useRef()
  const head = useRef()
  const tail = useRef()
  const mane = useRef()
  const legs = { lf: useRef(), rf: useRef(), lh: useRef(), rh: useRef() }
  const knees = { lf: useRef(), rf: useRef(), lh: useRef(), rh: useRef() }
  const phase = useRef(phaseOffset)

  useFrame((_, dt) => {
    const rate = getRate ? getRate() : 2.5
    phase.current += Math.min(dt, 0.05) * rate * Math.PI * 2
    const p = phase.current
    for (const k of Object.keys(LEG_PHASE)) {
      const a = p + LEG_PHASE[k] * Math.PI * 2
      const fore = k.endsWith('f')
      const swing = Math.sin(a)
      if (legs[k].current) legs[k].current.rotation.x = (fore ? 0.62 : 0.5) * swing + (fore ? 0.05 : -0.08)
      // Knees fold during the forward swing; hocks fold the other way.
      const fold = Math.max(0, Math.cos(a))
      if (knees[k].current) knees[k].current.rotation.x = fore ? -1.35 * fold : 0.9 * Math.max(0, -Math.cos(a))
    }
    if (body.current) {
      body.current.position.y = 0.07 * Math.sin(p * 2)
      body.current.rotation.x = 0.07 * Math.sin(p + 0.6)
    }
    if (neck.current) neck.current.rotation.x = -0.62 + 0.11 * Math.sin(p + 1.2)
    if (head.current) head.current.rotation.x = -1.75 - 0.08 * Math.sin(p + 1.8)
    if (tail.current) {
      tail.current.rotation.x = -0.95 + 0.18 * Math.sin(p * 1.0 + 2)
      tail.current.rotation.z = 0.12 * Math.sin(p * 0.5)
    }
    if (mane.current) mane.current.rotation.z = 0.08 * Math.sin(p * 2 + 0.5)
  })

  return (
    <group {...props}>
      <group ref={body}>
        {/* torso */}
        <Coat position={[0, 1.47, 0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1.12]}>
          <capsuleGeometry args={[0.38, 1.2, 8, 16]} />
        </Coat>
        <Coat position={[0, 1.5, -0.6]} scale={[0.95, 1.05, 1]}>
          <sphereGeometry args={[0.41, 18, 14]} />
        </Coat>
        <Coat position={[0, 1.52, 0.62]}>
          <sphereGeometry args={[0.42, 18, 14]} />
        </Coat>

        {/* royal caparison */}
        <mesh position={[0, 1.88, 0.05]} castShadow>
          <boxGeometry args={[0.7, 0.05, 0.78]} />
          <meshStandardMaterial color={MAROON} roughness={0.8} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.4, 1.58, 0.05]} rotation={[0, 0, s * 0.18]}>
              <boxGeometry args={[0.03, 0.55, 0.78]} />
              <meshStandardMaterial color={MAROON} roughness={0.8} />
            </mesh>
            <mesh position={[s * 0.36, 1.31, 0.05]} rotation={[0, 0, s * 0.18]}>
              <boxGeometry args={[0.035, 0.05, 0.8]} />
              <Gold />
            </mesh>
          </group>
        ))}
        {/* breast collar */}
        <mesh position={[0, 1.45, -0.62]} scale={[1, 1.05, 1]}>
          <torusGeometry args={[0.41, 0.035, 8, 28]} />
          <Gold />
        </mesh>

        {/* neck + head */}
        <group ref={neck} position={[0, 1.66, -0.78]} rotation={[-0.62, 0, 0]}>
          <Coat position={[0, 0.42, 0]} scale={[0.85, 1, 1.15]}>
            <capsuleGeometry args={[0.2, 0.62, 8, 12]} />
          </Coat>
          <group ref={mane} position={[0, 0.45, 0.17]}>
            <mesh castShadow>
              <boxGeometry args={[0.07, 0.86, 0.13]} />
              <meshStandardMaterial color={MANE} roughness={0.9} />
            </mesh>
          </group>
          <group ref={head} position={[0, 0.92, 0]} rotation={[-1.75, 0, 0]}>
            <Coat position={[0, 0.28, 0]} scale={[0.82, 1, 1]}>
              <capsuleGeometry args={[0.135, 0.42, 6, 12]} />
            </Coat>
            {/* bridle */}
            <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.13, 0.016, 6, 18]} />
              <Gold />
            </mesh>
          </group>
          {/* ears */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.07, 1.08, 0.08]} rotation={[0.3, 0, s * 0.15]}>
              <coneGeometry args={[0.04, 0.16, 6]} />
              <meshStandardMaterial color={COAT_SHADE} roughness={0.6} />
            </mesh>
          ))}
          {/* plume */}
          <mesh position={[0, 1.18, 0.02]}>
            <coneGeometry args={[0.05, 0.3, 8]} />
            <meshStandardMaterial color="#9e2433" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.02, 0.02]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <Gold />
          </mesh>
        </group>

        {/* tail */}
        <group ref={tail} position={[0, 1.66, 1.0]} rotation={[-0.95, 0, 0]}>
          <mesh position={[0, -0.0, 0.42]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <coneGeometry args={[0.1, 0.9, 8]} />
            <meshStandardMaterial color={MANE} roughness={0.9} />
          </mesh>
        </group>

        {/* legs: positions are shoulder / hip pivots */}
        <Leg legRef={legs.lf} kneeRef={knees.lf} position={[-0.2, 1.28, -0.58]} />
        <Leg legRef={legs.rf} kneeRef={knees.rf} position={[0.2, 1.28, -0.58]} />
        <Leg legRef={legs.lh} kneeRef={knees.lh} position={[-0.21, 1.32, 0.62]} />
        <Leg legRef={legs.rh} kneeRef={knees.rh} position={[0.21, 1.32, 0.62]} />
      </group>
    </group>
  )
}
