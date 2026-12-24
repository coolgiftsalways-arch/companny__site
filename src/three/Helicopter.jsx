import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { reflective, uTime } from "./atmosphere.js";

const std = (c, r, m, e = 1) => reflective(new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide }), e);
const light = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const flat = (g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute("uv"); return n; };
const slab = (pts, t) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: t, bevelEnabled: false });
const Blink = ({ position, color, rate = 1, offset = 0, size = .6 }) => {
  const ref = useRef(), mat = useMemo(() => light(...color), []);
  useFrame(() => { ref.current.visible = (uTime.value * rate + offset) % 1 < .14; });
  return <mesh ref={ref} position={position} material={mat}><sphereGeometry args={[size, 8, 6]} /></mesh>;
};

/* A helicopter circling the headquarters, nose along +x. */
export default function Helicopter() {
  const ref = useRef(), main = useRef(), tail = useRef();
  const d = useMemo(() => {
    const body = [], dark = [], orange = [];
    body.push(flat(new THREE.SphereGeometry(1.5, 20, 14).scale(1.75, 1, .92)), flat(new THREE.CylinderGeometry(.5, .2, 6.2, 12).rotateZ(Math.PI / 2).translate(-4.9, .35, 0)));
    body.push(flat(slab([[-7.3, .2], [-8.3, .2], [-9.1, 2.3], [-8.3, 2.3]], .14).translate(0, 0, -.07)), flat(new THREE.BoxGeometry(2, .75, 1).translate(-.4, 1.5, 0)));
    dark.push(flat(new THREE.SphereGeometry(1.42, 18, 12, Math.PI * .5, Math.PI, .55, 1.15).rotateY(0).scale(-1.55, .98, .95).translate(.58, .12, 0)), flat(new THREE.CylinderGeometry(.12, .12, .9, 8).translate(-.2, 2.1, 0)));
    for (const s of [-1, 1]) { dark.push(flat(new THREE.CylinderGeometry(.06, .06, 4.4, 6).rotateZ(Math.PI / 2).translate(.1, -2.05, s * 1.15)));
      for (const x of [-.9, 1]) dark.push(flat(new THREE.CylinderGeometry(.05, .05, 1.15, 6).rotateX(-s * .35).translate(x, -1.55, s * .95)));
      orange.push(flat(new THREE.BoxGeometry(4.6, .13, .05).translate(-4.8, .35, s * .44))); }
    const blades = mergeGeometries([0, 1, 2, 3].map((i) => flat(new THREE.BoxGeometry(5.8, .05, .3).translate(3, 0, 0).rotateY(i * Math.PI / 2))));
    return { parts: [[mergeGeometries(body), std(0x39414d, .3, .6, 1.4)], [mergeGeometries(dark), std(0x0c0f14, .15, .7, 1.4)], [mergeGeometries(orange), light(1.8, .1, 0)]], blades,
      blade: std(0x15181d, .5, .4), disc: new THREE.MeshBasicMaterial({ color: 0x8a94a3, transparent: true, opacity: .09, depthWrite: false, side: THREE.DoubleSide }), beam: light(8, 8, 9) };
  }, []);
  useFrame(() => {
    const t = uTime.value, a = 5 + t * .115, R = 112, g = ref.current;
    g.position.set(Math.cos(a) * R, 202 + Math.sin(t * .23) * 9, -8 + Math.sin(a) * R);
    g.rotation.set(.16, -a - Math.PI / 2, -.07, "YXZ");                                          // banked into the turn
    main.current.rotation.y = t * 31; tail.current.rotation.z = t * 47;
  });
  return <group ref={ref} scale={1.55}>
    {d.parts.map(([g, m], i) => <mesh key={i} geometry={g} material={m} />)}
    <group ref={main} position={[-.2, 2.55, 0]}><mesh geometry={d.blades} material={d.blade} /><mesh rotation-x={Math.PI / 2} material={d.disc}><circleGeometry args={[5.9, 40]} /></mesh></group>
    <group ref={tail} position={[-8.5, 1.6, .25]} scale={.17}><mesh geometry={d.blades} rotation-x={Math.PI / 2} material={d.blade} /></group>
    <mesh position={[2.2, -1.1, 0]} material={d.beam}><sphereGeometry args={[.2, 8, 6]} /></mesh>
    <Blink position={[-.4, -1.6, 0]} color={[10, .5, .3]} rate={1.2} size={.28} /><Blink position={[-9, 2.4, 0]} color={[9, 9, 9]} rate={1.2} offset={.5} size={.22} />
  </group>;
}
