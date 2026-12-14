import { useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const pi = Math.PI
function finishMap(cloth) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')
  ctx.fillStyle = cloth ? '#740e29' : '#662f19'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 1400; i++) {
    const y = Math.random() * 512
    ctx.strokeStyle = i % 2 ? '#ffb87524' : '#20031235'
    ctx.beginPath()
    for (let x = 0; x <= 512; x += 8)
      ctx.lineTo(x, y + (cloth ? 0 : Math.sin((x * pi) / 128 + y * 0.03) * 4 + Math.sin((x * pi) / 64) * 1.2))
    ctx.stroke()
  }
  if (cloth) {
    ctx.strokeStyle = '#daa353'
    ctx.lineWidth = 4
    for (let y of [18, 30, 482, 494]) ctx.strokeRect(0, y, 512, 1)
    for (let x = 32; x < 512; x += 64)
      for (let y of [70, 442]) {
        ctx.beginPath()
        ctx.moveTo(x - 30, y)
        ctx.lineTo(x, y - 32)
        ctx.lineTo(x + 30, y)
        ctx.lineTo(x, y + 32)
        ctx.closePath()
        ctx.stroke()
      }
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
// Batch the joinery, turned profiles and relief work once per material.
function carriage() {
  const wood = finishMap(false),
    silk = finishMap(true)
  const mats = [
    { map: wood, roughness: 0.46, bumpMap: wood, bumpScale: 0.008 },
    { color: 0xd5a253, metalness: 0.67, roughness: 0.36 },
    { map: silk, roughness: 0.82, side: T.DoubleSide },
    { color: 0x34190f, roughness: 0.62 },
  ].map((m) => new T.MeshStandardMaterial(m))
  let parts = mats.map(() => [])
  function add(i, g, x = 0, y = 0, z = 0) {
    parts[i].push((g.index ? g.toNonIndexed() : g).translate(x, y, z))
  }
  function batch() {
    const result = parts.map((gs) => (gs.length ? mergeGeometries(gs) : null))
    parts = mats.map(() => [])
    return result
  }
  const turn = (pts, n = 32) =>
    new T.LatheGeometry(
      pts.map((p) => new T.Vector2(...p)),
      n,
    )
  const rail = (points, r) =>
    new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), 24, r, 7)
  const box = (w, h, d) => new RoundedBoxGeometry(w, h, d, 2, 0.045)
  // Wheel is built in the YZ plane, around the axle.
  add(
    0,
    turn(
      [
        [0.81, -0.075],
        [0.9, -0.095],
        [0.94, -0.07],
        [0.94, 0.07],
        [0.9, 0.095],
        [0.81, 0.075],
        [0.81, -0.075],
      ],
      64,
    ).rotateZ(pi / 2),
  )
  for (const r of [0.82, 0.915]) add(1, new T.TorusGeometry(r, 0.021, 8, 64).rotateY(pi / 2), 0.085)
  add(1, new T.CylinderGeometry(0.952, 0.952, 0.14, 64, 1, true).rotateZ(pi / 2))
  add(
    0,
    turn([
      [0, -0.18],
      [0.15, -0.18],
      [0.19, 0],
      [0.15, 0.2],
      [0, 0.2],
    ]).rotateZ(-pi / 2),
  )
  add(
    1,
    turn([
      [0.16, 0.1],
      [0.18, 0.15],
      [0.15, 0.21],
      [0.09, 0.23],
      [0.07, 0.28],
      [0, 0.3],
    ]).rotateZ(-pi / 2),
  )
  for (let i = 0; i < 14; i++) {
    const a = (i * pi) / 7
    add(
      0,
      turn(
        [
          [0.048, 0.13],
          [0.06, 0.24],
          [0.036, 0.32],
          [0.031, 0.7],
          [0.05, 0.83],
        ],
        10,
      ).rotateX(a),
    )
    add(
      1,
      turn(
        [
          [0.061, 0.23],
          [0.063, 0.25],
          [0.05, 0.29],
        ],
        10,
      ).rotateX(a),
    )
    add(1, new T.SphereGeometry(0.025, 8, 5), 0.095, 0.87 * Math.cos(a), 0.87 * Math.sin(a))
  }
  const wheel = batch()
  add(3, new T.CylinderGeometry(0.105, 0.105, 2.95, 24).rotateZ(pi / 2), 0, 0.952)
  add(0, box(2.45, 0.24, 2.55), 0, 1.14)
  add(2, box(1.96, 0.24, 0.89), 0, 1.56, 0.55)
  add(0, box(1.95, 0.27, 0.86), 0, 1.36, 0.55)
  add(2, box(1.95, 0.93, 0.2).rotateX(0.14), 0, 1.99, 1)
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      add(
        0,
        turn(
          [
            [0.13, 1.2],
            [0.115, 1.85],
            [0.145, 1.94],
            [0.08, 2.11],
            [0.055, 2.9],
            [0.09, 3.03],
            [0.17, 3.2],
          ],
          12,
        ),
        x,
        0,
        z,
      )
      for (let y of [1.92, 2.08, 2.94, 3.08])
        add(
          1,
          turn(
            [
              [0.09, y - 0.04],
              [0.135, y],
              [0.09, y + 0.04],
            ],
            16,
          ),
          x,
          0,
          z,
        )
    }
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 2
    function face(m, g) {
      add(m, g.rotateY(a))
    }
    const panel = new T.Shape()
    panel.moveTo(-1.1, 1.22)
    panel.lineTo(-1.1, 2.05)
    panel.bezierCurveTo(-0.6, 1.66, -0.44, 2.18, 0, 2.18)
    panel.bezierCurveTo(0.44, 2.18, 0.6, 1.66, 1.1, 2.05)
    panel.lineTo(1.1, 1.22)
    panel.closePath()
    face(
      0,
      new T.ExtrudeGeometry(panel, {
        depth: 0.09,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 2,
      }).translate(0, 0, 1.04),
    )
    face(
      1,
      rail(
        panel
          .getPoints(14)
          .slice(1, -2)
          .map((p) => [p.x, p.y, 1.15]),
        0.028,
      ),
    )
    for (let y of [1.16, 1.32, 3.16]) face(1, box(2.47, 0.049, 0.065).translate(0, y, 1.21))
    for (let j = -2; j <= 2; j++) {
      const x = j * 0.421,
        y = 1.63,
        r = j === 0 ? 0.247 : 0.166
      face(1, new T.TorusGeometry(r, 0.014, 6, 32).translate(x, y, 1.16))
      for (let k = 0; k < 8; k++)
        face(
          1,
          new T.SphereGeometry(1, 8, 5)
            .scale(r * 0.14, r * 0.41, 0.025)
            .translate(0, r * 0.49, 0)
            .rotateZ((k * pi) / 4)
            .translate(x, y, 1.16),
        )
    }
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.36
      face(2, new T.CircleGeometry(0.185, 18, pi, pi).translate(x, 3.18, 1.255))
      face(1, new T.TorusGeometry(0.18, 0.012, 6, 18, pi).rotateZ(pi).translate(x, 3.18, 1.26))
      face(1, new T.SphereGeometry(0.032, 8, 6).translate(x, 2.975, 1.26))
    }
  }
  add(0, box(2.55, 0.115, 2.55), 0, 3.2)
  // Square eaves rising into a ribbed, rounded chhatri.
  const roof = turn(
    [
      [1.31, 3.23],
      [1.34, 3.3],
      [1.21, 3.36],
      [1.06, 3.48],
      [0.97, 3.65],
      [0.81, 3.82],
      [0.57, 3.94],
      [0.25, 4],
      [0, 4.08],
    ],
    96,
  )
  const v = roof.attributes.position
  for (let i = 0; i < v.count; i++) {
    const a = Math.atan2(v.getZ(i), v.getX(i)),
      f = (Math.cos(a) ** 8 + Math.sin(a) ** 8) ** (-1 / 8) * (1 + 0.015 * Math.cos(24 * a))
    v.setXYZ(i, v.getX(i) * f, v.getY(i), v.getZ(i) * f)
  }
  roof.computeVertexNormals()
  add(2, roof)
  for (let i = 0; i < 96; i += 6) {
    let points = []
    for (let k = 0; k < 9; k++) {
      let n = i * 9 + k
      points.push([v.getX(n), v.getY(n) + 0.012, v.getZ(n)])
    }
    add(1, rail(points, 0.018))
  }
  add(
    1,
    turn([
      [0.29, 4],
      [0.25, 4.08],
      [0.1, 4.11],
      [0.15, 4.2],
      [0.13, 4.3],
      [0.055, 4.38],
      [0, 4.62],
    ]),
  )
  for (let s of [-1, 1])
    add(
      0,
      rail(
        [
          [s * 0.8, 1.1, -1],
          [s * 0.69, 0.95, -2],
          [s * 0.65, 1.15, -3.75],
        ],
        0.052,
      ),
    )
  add(1, box(3.4, 0.09, 0.09), 0, 1.15, -3.75)
  const body = batch()
  return {
    wheel,
    body,
    mats,
    dispose() {
      for (const o of [...wheel, ...body, ...mats, wood, silk]) o?.dispose()
    },
  }
}
export default function ProceduralChariot({ distance }) {
  const craft = useMemo(carriage, []),
    wheels = useRef([])
  useEffect(() => () => craft.dispose(), [craft])
  useFrame(() => {
    const angle = -distance() / 0.952
    for (let w of wheels.current) if (w) w.rotation.x = angle
  })
  const meshes = (arr) =>
    arr.map((g, i) => g && <mesh key={i} geometry={g} material={craft.mats[i]} castShadow receiveShadow />)
  return (
    <group dispose={null}>
      {meshes(craft.body)}
      {[-1, 1].map((s, i) => (
        <group
          key={s}
          ref={(el) => (wheels.current[i] = el)}
          position={[1.41 * s, 0.952, 0]}
          scale={[s, 1, 1]}
        >
          {meshes(craft.wheel)}
        </group>
      ))}
    </group>
  )
}
