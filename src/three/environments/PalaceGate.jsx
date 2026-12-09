/**
 * The palace façade: a carved wall pierced by a pointed arch, flanking
 * towers with domes, chhatris along the parapet, and two enormous studded
 * doors that swing inward to release a flood of golden light.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  ExtrudeGeometry,
  Path,
  Shape,
  Vector3,
} from 'three'
import { carvedWall, gateWood } from './proceduralTextures'

const OPEN_W = 4.2 // half width of the opening
const SPRING = 8.6 // arch springing height
const APEX = 13

function archPath() {
  const p = new Path()
  p.moveTo(-OPEN_W, 0)
  p.lineTo(-OPEN_W, SPRING)
  p.quadraticCurveTo(-OPEN_W, APEX - 1.4, 0, APEX)
  p.quadraticCurveTo(OPEN_W, APEX - 1.4, OPEN_W, SPRING)
  p.lineTo(OPEN_W, 0)
  p.lineTo(-OPEN_W, 0)
  return p
}

function Dome({ position, r = 1.4, posts = true }) {
  return (
    <group position={position}>
      {posts &&
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x * r * 0.7, r * 0.6, z * r * 0.7]}>
            <cylinderGeometry args={[0.12, 0.12, r * 1.2, 8]} />
            <meshStandardMaterial color="#a8865c" roughness={0.9} />
          </mesh>
        ))}
      <mesh position={[0, posts ? r * 1.25 : 0, 0]}>
        <cylinderGeometry args={[r * 1.05, r * 1.05, 0.25, 16]} />
        <meshStandardMaterial color="#8a6845" roughness={0.9} />
      </mesh>
      <mesh position={[0, posts ? r * 1.35 : 0.1, 0]} scale={[1, 1.1, 1]}>
        <sphereGeometry args={[r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#c2a073" roughness={0.85} />
      </mesh>
      <mesh position={[0, (posts ? r * 1.35 : 0.1) + r * 1.2, 0]}>
        <coneGeometry args={[0.12, 0.7, 8]} />
        <meshStandardMaterial color="#c9a45c" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  )
}

export default function PalaceGate({ z, getOpen, getGlow, quality }) {
  const leftDoor = useRef()
  const rightDoor = useRef()
  const glowMat = useRef()
  const light = useRef()
  const rays = useRef()

  const { wallGeo, trimGeo, tex } = useMemo(() => {
    const shape = new Shape()
    shape.moveTo(-17, 0)
    shape.lineTo(17, 0)
    shape.lineTo(17, 19)
    shape.lineTo(-17, 19)
    shape.lineTo(-17, 0)
    shape.holes.push(archPath())
    const wallGeo = new ExtrudeGeometry(shape, { depth: 2.6, bevelEnabled: false })
    const pts = archPath()
      .getPoints(24)
      .slice(0, -1)
      .map((p) => new Vector3(p.x, p.y, 0))
    const tex = { wall: carvedWall(), wood: gateWood() }
    tex.wall.repeat.set(1 / 6, 1 / 8)
    return { wallGeo, trimGeo: new CatmullRomCurve3(pts, false), tex }
  }, [])
  useEffect(
    () => () => {
      wallGeo.dispose()
      tex.wall.dispose()
      tex.wood.dispose()
    },
    [wallGeo, tex],
  )

  useFrame(() => {
    const o = getOpen()
    const g = getGlow()
    const ang = o * 1.35
    if (leftDoor.current) leftDoor.current.rotation.y = ang
    if (rightDoor.current) rightDoor.current.rotation.y = -ang
    if (glowMat.current) glowMat.current.color.setRGB(0.25 + 3.2 * g, 0.16 + 2.5 * g, 0.06 + 1.4 * g)
    if (light.current) light.current.intensity = 400 * g * g
    if (rays.current) rays.current.material.opacity = 0.5 * g * o
  })

  return (
    <group position={[0, 0, z]}>
      {/* façade wall (front face at z, extends backward) */}
      <mesh geometry={wallGeo} position={[0, 0, -2.6]} castShadow={quality === 'high'}>
        <meshStandardMaterial map={tex.wall} color="#cfae82" roughness={0.92} />
      </mesh>
      {/* gilded arch moulding */}
      <mesh position={[0, 0, 0.12]}>
        <tubeGeometry args={[trimGeo, 80, 0.22, 8, false]} />
        <meshStandardMaterial color="#c9a45c" metalness={0.9} roughness={0.3} emissive="#3a2408" />
      </mesh>
      {/* parapet band + chhatris */}
      <mesh position={[0, 19.3, -1.3]}>
        <boxGeometry args={[34.5, 0.7, 3]} />
        <meshStandardMaterial color="#8a6845" roughness={0.9} />
      </mesh>
      {[-10, -4.5, 4.5, 10].map((x) => (
        <Dome key={x} position={[x, 19.6, -1.3]} r={1.1} />
      ))}
      <Dome position={[0, 19.6, -1.3]} r={1.8} />
      {/* flanking towers */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 15.5, 0, -1]}>
          <mesh>
            <cylinderGeometry args={[2.6, 3, 24, 8]} />
            <meshStandardMaterial color="#b8956a" roughness={0.92} />
          </mesh>
          {[6, 12, 18].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[3.05, 3.05, 0.5, 8]} />
              <meshStandardMaterial color="#8a6845" roughness={0.9} />
            </mesh>
          ))}
          <Dome position={[0, 24, 0]} r={2.6} posts={false} />
        </group>
      ))}

      {/* doors, hinged at the edges of the opening */}
      <group ref={leftDoor} position={[-OPEN_W, 0, -1.3]}>
        <mesh position={[OPEN_W / 2, 6.3, 0]} castShadow={quality === 'high'}>
          <boxGeometry args={[OPEN_W, 12.6, 0.35]} />
          <meshStandardMaterial map={tex.wood} roughness={0.7} metalness={0.15} />
        </mesh>
      </group>
      <group ref={rightDoor} position={[OPEN_W, 0, -1.3]}>
        <mesh position={[-OPEN_W / 2, 6.3, 0]} castShadow={quality === 'high'}>
          <boxGeometry args={[OPEN_W, 12.6, 0.35]} />
          <meshStandardMaterial map={tex.wood} roughness={0.7} metalness={0.15} />
        </mesh>
      </group>

      {/* the light within */}
      <mesh position={[0, 9, -9]}>
        <planeGeometry args={[40, 30]} />
        <meshBasicMaterial ref={glowMat} color="#3a2410" toneMapped={false} fog={false} />
      </mesh>
      <pointLight ref={light} position={[0, 7, -3]} color={new Color('#ffcc80')} intensity={0} distance={70} decay={1.6} />
      {/* god rays spilling out through the arch */}
      <mesh ref={rays} position={[0, 6.5, 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[9, 16, 32, 1, true]} />
        <meshBasicMaterial
          color="#ffd590"
          transparent
          opacity={0}
          blending={AdditiveBlending}
          depthWrite={false}
          side={2}
          fog={false}
        />
      </mesh>
    </group>
  )
}
