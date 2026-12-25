"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { GarmentAsset } from "./GarmentAsset";
import { designs } from "@/lib/experience";
import * as THREE from "three";
import type { Size } from "@/lib/catalog";

type Props = {
  color: string; size: Size; fit: string;
  progress?: RefObject<{ value: number }>;
  angle?: RefObject<number>;
  lineup?: boolean;
  playing?: boolean;
  solo?: boolean;
  monogram?: string;
  design?: string;
  looks?: { id: string; color: string; fit: string; size: Size }[];
  selectedLook?: string;
  onSelectLook?: (id: string) => void;
};
const scales: Record<Size, [number, number]> = {
  XS: [.86, .92], S: [.93, .96], M: [1, 1], L: [1.08, 1.04], XL: [1.16, 1.08], XXL: [1.24, 1.12], XXXL: [1.32, 1.16],
};
function Ellipsoid({ pos, scale, color }: { pos: [number, number, number]; scale: [number, number, number]; color: string }) {
  return <mesh position={pos} scale={scale} castShadow><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color={color} roughness={.62} /></mesh>;
}
function Limb({ a, b, r1, r2, color }: { a: [number,number,number]; b: [number,number,number]; r1: number; r2: number; color: string }) {
  const { mid, rotation, length } = useMemo(() => {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const direction = end.clone().sub(start);
    return { mid: start.clone().add(end).multiplyScalar(.5), length: direction.length(),
      rotation: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize()) };
  }, [a, b]);
  return <mesh position={mid} quaternion={rotation} castShadow><cylinderGeometry args={[r2, r1, length, 24]} /><meshStandardMaterial color={color} roughness={.65} /></mesh>;
}
function makeTorso(fit: string) {
  const rings = [
    [-.05, .43, .25], [.04, .435, .255], [.22, .40, .24],
    [.48, .405, .245], [.76, .47, .265], [.98, .54, .25],
    [1.09, .48, .22], [1.16, .22, .17],
  ];
  const vertices: number[] = [], uv: number[] = [], indices: number[] = [];
  const n = 64;
  rings.forEach(([y, rx, rz], j) => {
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2;
      const fold = 1 + .006 * Math.sin(a * 9 + y * 8) + .003 * Math.sin(a * 15 - y * 5);
      const width = fit === "oversize" ? 1.12 : 1;
      vertices.push(Math.sin(a) * rx * fold * width, y, Math.cos(a) * rz * fold * width);
      uv.push(i / n, j / (rings.length - 1));
      if (j && i) {
        const k = j * (n + 1) + i;
        indices.push(k, k - 1, k - n - 2, k, k - n - 2, k - n - 1);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indices); g.computeVertexNormals();
  return g;
}
function Garment({ color, size, fit }: Pick<Props, "color" | "size" | "fit">) {
  const geometry = useMemo(() => makeTorso(fit), [fit]);
  const fabric = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: .86, side: THREE.DoubleSide }), []); // updated in the frame loop
  const target = useMemo(() => new THREE.Color(color), [color]);
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    fabric.color.lerp(target, 1 - Math.exp(-dt * 9));
    if (group.current) {
      const [x, y] = scales[size];
      group.current.scale.x = THREE.MathUtils.damp(group.current.scale.x, x, 7, dt);
      group.current.scale.y = THREE.MathUtils.damp(group.current.scale.y, y, 7, dt);
      group.current.scale.z = THREE.MathUtils.damp(group.current.scale.z, x, 7, dt);
    }
  });
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => fabric.dispose(), [fabric]);
  return <group ref={group} position={[0, 0, 0]}>
    <mesh geometry={geometry} material={fabric} castShadow receiveShadow />
    {[-1, 1].map(side => <group key={side} position={[side * .51, .88, 0]} rotation={[0, 0, side * .45]}>
      <mesh position={[-side * .045, .13, 0]} scale={[.19, .15, .23]} material={fabric} castShadow><sphereGeometry args={[1, 32, 24]} /></mesh>
      <mesh material={fabric} castShadow><cylinderGeometry args={[.185, .205, .49, 32, 1, true]} /></mesh>
    </group>)}
    <mesh position={[0, 1.16, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.15, .87, 1]} material={fabric}>
      <torusGeometry args={[.19, .022, 12, 48]} />
    </mesh>
    {fit === "polo" && <group position={[0, 1.09, .17]}>
      {[-1, 1].map(side => <mesh key={side} position={[side * .10, -.055, .025]} rotation={[.25, 0, side * .45]} material={fabric}><boxGeometry args={[.14, .18, .025]} /></mesh>)}
      <mesh position={[0, -.15, .05]} material={fabric}><boxGeometry args={[.045, .25, .015]} /></mesh>
    </group>}
  </group>;
}
function DressedArm({ side, fit, skin }: { side: number; fit: string; skin: string }) {
  const longSleeve = fit === "hoodie" || fit === "jacket";
  const sleeveless = fit === "dress";
  return <group>
    {!longSleeve && <>
      {sleeveless && <Ellipsoid pos={[side * .46,.94,0]} scale={[.12,.14,.15]} color={skin} />}
      <Limb a={sleeveless ? [side*.46,.94,0] : [side*.60,.64,0]}
        b={[side*.64,.40,0]} r1={sleeveless ? .13 : .108} r2={.105} color={skin} />
      <Ellipsoid pos={[side*.64,.40,0]} scale={[.106,.106,.106]} color={skin} />
      <Limb a={[side*.64,.40,0]} b={[side*.70,-.14,.045]} r1={.105} r2={.075} color={skin} />
    </>}
    <Ellipsoid pos={[side*.70,-.22,.045]} scale={[.08,.15,.065]} color={skin} />
  </group>;
}

function DesignPrint({ id, solo = false }: { id: string; solo?: boolean }) {
  const texture = useMemo(() => {
    const d = designs.find(x => x.id === id);
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 512;
    const c = canvas.getContext("2d");
    if (c && d) {
      c.translate(256,256); c.strokeStyle = d.ink; c.fillStyle = d.ink; c.lineWidth = 13; c.lineCap = "round";
      const circle = (r: number) => { c.beginPath(); c.arc(0,0,r,0,Math.PI*2); c.stroke(); };
      const line = (x: number,y: number,u: number,v: number) => { c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke(); };
      if (d.shape === 0) { circle(76); for(let i=0;i<12;i++){ c.save();c.rotate(i*Math.PI/6);line(0,-104,0,-146);c.restore(); } }
      if (d.shape === 1) { for(let i=0;i<5;i++){c.beginPath();c.moveTo(-145,i*56-112);c.bezierCurveTo(-55,i*56-175,55,i*56-50,145,i*56-112);c.stroke();} }
      if (d.shape === 2) { for(let i=0;i<6;i++) line(-130+i*50,-135,-165+i*50,135); }
      if (d.shape === 3) { circle(105);c.save();c.rotate(-Math.PI/6);c.beginPath();c.ellipse(0,0,160,45,0,0,Math.PI*2);c.stroke();c.restore();circle(22); }
      if (d.shape === 4) { for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);c.beginPath();c.ellipse(0,-70,38,80,0,0,Math.PI*2);c.stroke();c.restore();} }
      if (d.shape === 5) { for(let i=0;i<5;i++){line(-120+i*60,-120,-120+i*60,120);line(-120,-120+i*60,120,-120+i*60);} }
    }
    const result = new THREE.CanvasTexture(canvas); result.colorSpace = THREE.SRGBColorSpace; return result;
  }, [id]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={solo ? [0,.30,.55] : [0,.73,.35]}>
    <planeGeometry args={solo ? [.55,.55] : [.36,.36]} />
    <meshBasicMaterial map={texture} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
  </mesh>;
}

function Monogram({ text }: { text: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#fff5df"; ctx.font = "bold 52px Arial";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(text.toUpperCase().slice(0,12), 256, 64, 490);
    }
    const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [text]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={[.18,.81,.37]} rotation={[0,.14,0]}>
    <planeGeometry args={[.29,.073]} /><meshBasicMaterial map={texture} transparent depthWrite={false} />
  </mesh>;
}
function Mannequin({ color, size, fit, progress, angle, monogram, design, walk = false, skin = "#9b6144" }: Props & { walk?: boolean; skin?: string }) {
  const root = useRef<THREE.Group>(null), legL = useRef<THREE.Group>(null), legR = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    if (!root.current) return;
    const p = progress?.current.value ?? 0;
    const target = (angle?.current ?? 0) + Math.min(p / .65, 1) * Math.PI * 2;
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, target, 8, dt);
    const zoom = progress ? 1 + .5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (p - .35) / .5))) ** 2 : 1;
    root.current.scale.setScalar(THREE.MathUtils.damp(root.current.scale.x, zoom, 7, dt));
    root.current.position.y = THREE.MathUtils.damp(root.current.position.y, -(zoom - 1) * .48 + (walk ? Math.abs(Math.sin(clock.elapsedTime * 3)) * .025 : 0), 7, dt);
    if (walk) {
      const step = Math.sin(clock.elapsedTime * 3) * .24;
      if (legL.current) legL.current.rotation.x = step;
      if (legR.current) legR.current.rotation.x = -step;
    }
  });
  return <group ref={root}>
    <mesh position={[0,1.27,0]} castShadow><cylinderGeometry args={[.12,.14,.30,32]} /><meshStandardMaterial color={skin} roughness={.65} /></mesh>
    {fit === "dress" && <Ellipsoid pos={[0,.99,0]} scale={[.40,.14,.13]} color={skin} />}
    <Ellipsoid pos={[0, 1.61, .005]} scale={[.225, .29, .225]} color={skin} />
    <Ellipsoid pos={[0, 1.82, -.035]} scale={[.231, .165, .235]} color="#2b211b" />
    {[-1, 1].map(side => <group key={side}>
      <Ellipsoid pos={[side * .219, 1.60, 0]} scale={[.04, .078, .049]} color={skin} />
      <Ellipsoid pos={[side * .085, 1.65, .202]} scale={[.034, .017, .015]} color="#38251d" />
      <DressedArm side={side} fit={fit} skin={skin} />
    </group>)}
    <Ellipsoid pos={[0, 1.60, .214]} scale={[.043, .068, .046]} color={skin} />
    <Ellipsoid pos={[0, 1.49, .202]} scale={[.073, .017, .016]} color="#754332" />
    <mesh position={[0,-.17,0]} scale={[1,1,.59]} castShadow><cylinderGeometry args={[.38,.37,.27,48]} /><meshStandardMaterial color={fit === "dress" ? skin : "#3b332b"} roughness={.8} /></mesh>
    {[-1, 1].map(side => <group key={side} ref={side < 0 ? legL : legR} position={[side * .205, -.22, 0]}>
      <Limb a={[0, 0, 0]} b={[side * .025, -.68, 0]} r1={.19} r2={.145} color={fit === "dress" ? skin : "#3b332b"} />
      <Ellipsoid pos={[side * .025, -.68, 0]} scale={[.146, .145, .146]} color={fit === "dress" ? skin : "#3b332b"} />
      <Limb a={[side * .025, -.68, 0]} b={[side * .035, -1.32, 0]} r1={.145} r2={.095} color={fit === "dress" ? skin : "#3b332b"} />
      <Ellipsoid pos={[side * .035, -1.36, .085]} scale={[.115, .085, .24]} color="#49392d" />
    </group>)}
    <Suspense fallback={<Garment color={color} size={size} fit={fit} />}><GarmentAsset color={color} size={size} fit={fit} /></Suspense>
    {design && <DesignPrint id={design} />}
    {monogram && <Monogram text={monogram} />}
  </group>;
}
function RunwayLook({ look, slot, playing, onSelect }: {
  look: { id: string; color: string; fit: string; size: Size };
  slot: number; playing: boolean; onSelect?: (id: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const initial = useRef<[number,number,number]>([slot * 1.7, slot ? -.27 : 0, slot ? -.6 : 0]);
  const initialScale = useRef(slot ? .83 : 1);
  useFrame((_, dt) => {
    if (!group.current) return;
    const target = [slot * 1.7, slot ? -.27 : 0, slot ? -.6 : 0];
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, target[0], 6, dt);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, target[1], 6, dt);
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, target[2], 6, dt);
    const scale = THREE.MathUtils.damp(group.current.scale.x, slot ? .83 : 1, 6, dt);
    group.current.scale.setScalar(scale);
  });
  useEffect(() => () => { document.body.style.cursor = ""; }, []);
  return <group ref={group} position={initial.current} scale={initialScale.current}
    onClick={e => { e.stopPropagation(); onSelect?.(look.id); }}
    onPointerOver={e => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
    onPointerOut={() => { document.body.style.cursor = ""; }}>
    <Mannequin color={look.color} size={look.size} fit={look.fit} walk={playing} />
    {slot === 0 && <mesh rotation={[-Math.PI / 2,0,0]} position={[0,-1.67,0]}>
      <ringGeometry args={[.48,.50,64]} /><meshBasicMaterial color="#713449" transparent opacity={.55} />
    </mesh>}
  </group>;
}
function RunwayScene(props: Props) {
  const looks = props.looks ?? [];
  const index = Math.max(0, looks.findIndex(l => l.id === props.selectedLook));
  const slots = [-1,0,1].filter((_,i) => i === 1 || looks.length > 1);
  const used = new Set<string>();
  return <>{slots.map(slot => {
    const look = looks[(index + slot + looks.length) % looks.length];
    if (!look || used.has(look.id)) return null;
    used.add(look.id);
    return <RunwayLook key={look.id} look={look} slot={slot} playing={props.playing !== false} onSelect={props.onSelectLook} />;
  })}</>;
}
function Scene(props: Props) {
  const { camera } = useThree();
  useEffect(() => { camera.position.set(0, .18, props.lineup ? 8.4 : 6.5); camera.lookAt(0, .12, 0); }, [camera, props.lineup]);
  return <>
    <ambientLight intensity={1.5} />
    <directionalLight position={[3, 5, 4]} intensity={3.1} castShadow shadow-mapSize={[1024, 1024]} />
    <directionalLight position={[-4, 2, -2]} intensity={2} color="#ffe1bd" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.69, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} /><shadowMaterial transparent opacity={.22} />
    </mesh>
    {props.solo ? <><Suspense fallback={null}><GarmentAsset color={props.color} size={props.size} fit={props.fit} solo angle={props.angle} /></Suspense>{props.design && <DesignPrint id={props.design} solo />}</>
      : props.lineup ? <RunwayScene {...props} /> : <Mannequin {...props} />}
  </>;
}
export default function ModelCanvas(props: Props) {
  const pointer = useRef<{ x: number; start: number } | null>(null);
  return <div className="model-canvas" aria-label="Aperçu 3D du mannequin"
    onPointerDown={e => { if (!props.angle) return; pointer.current = { x: e.clientX, start: props.angle.current }; e.currentTarget.setPointerCapture(e.pointerId); }}
    onPointerMove={e => { if (pointer.current && props.angle) props.angle.current = pointer.current.start + (e.clientX - pointer.current.x) * .012; }}
    onPointerUp={() => { pointer.current = null; }} onPointerCancel={() => { pointer.current = null; }}>
    <Canvas fallback={<div className="canvas-fallback"><svg viewBox="0 0 240 210" aria-label="Aperçu 2D du vêtement"><path d="M70 20 L99 12 Q120 36 141 12 L170 20 226 65 199 104 170 85 177 193 Q120 204 63 193 L70 85 41 104 14 65Z" fill={props.color} stroke="#30251f66" strokeWidth="2"/></svg><span>Aperçu 2D · 3D indisponible sur cet appareil</span></div>} shadows dpr={[1, 1.75]} camera={{ position: [0, .18, 6.5], fov: 37 }} gl={{ antialias: true, alpha: true }}>
      <Scene {...props} />
    </Canvas>
  </div>;
}
