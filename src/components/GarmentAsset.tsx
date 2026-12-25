"use client";
import { useFrame, useLoader } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import { assetForFit, type Size } from "@/lib/catalog";

const scales: Record<Size, [number, number]> = {
  XS: [.86,.92], S: [.93,.96], M: [1,1], L: [1.08,1.04], XL: [1.16,1.08], XXL: [1.24,1.12], XXXL: [1.32,1.16],
};
const dimensions: Record<string, [number,number,number,number]> = {
  classic: [1.46,1.22,.62,.55], oversize: [1.58,1.32,.70,.50],
  polo: [1.43,1.22,.62,.55], hoodie: [1.66,1.38,.76,.51],
  jacket: [1.63,1.42,.72,.49], dress: [1.30,2.05,.70,.12],
};
type Props = { fit: string; color: string; size: Size; solo?: boolean; angle?: RefObject<number> };
export function GarmentAsset({ fit, color, size, solo = false, angle }: Props) {
  const gltf = useLoader(GLTFLoader, "/models/" + assetForFit(fit) + ".glb");
  const root = useRef<THREE.Group>(null);
  const garment = useRef<THREE.Group>(null);
  const target = useMemo(() => new THREE.Color(color), [color]);
  const { scene, center, extent, materials } = useMemo(() => {
    const scene = gltf.scene.clone(true);
    const materials: THREE.MeshStandardMaterial[] = [];
    scene.traverse(obj => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true; obj.receiveShadow = true;
      const copy = (original: THREE.Material) => {
        const material = original.clone() as THREE.MeshStandardMaterial;
        if (material.isMeshStandardMaterial) {
          material.map = null;
          material.color.set(color);
          material.roughness = .88;
          materials.push(material);
        }
        return material;
      };
      obj.material = Array.isArray(obj.material) ? obj.material.map(copy) : copy(obj.material);
    });
    const box = new THREE.Box3().setFromObject(scene);
    return { scene, center: box.getCenter(new THREE.Vector3()), extent: box.getSize(new THREE.Vector3()), materials };
  // The loaded mesh is cloned per viewer. Tint changes are animated below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gltf]);
  useEffect(() => () => materials.forEach(m => m.dispose()), [materials]);
  useFrame((_, dt) => {
    materials.forEach(m => m.color.lerp(target, 1 - Math.exp(-dt * 8)));
    if (root.current && solo) root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, angle?.current ?? 0, 8, dt);
    if (garment.current) {
      const [x,y] = scales[size];
      garment.current.scale.x = THREE.MathUtils.damp(garment.current.scale.x, x, 7, dt);
      garment.current.scale.y = THREE.MathUtils.damp(garment.current.scale.y, y, 7, dt);
      garment.current.scale.z = THREE.MathUtils.damp(garment.current.scale.z, x, 7, dt);
    }
  });
  const [w,h,d,cy] = dimensions[fit] ?? dimensions.classic;
  const targetSize = solo ? [1.85, 2.45, 1.05] : [w,h,d];
  const anchor = solo ? 0 : 1.15;
  return <group ref={root} position={[0, anchor, 0]}>
    <group ref={garment}>
      <group position={[0, (solo ? 0 : cy) - anchor, 0]} scale={[targetSize[0]/Math.max(extent.x,.001), targetSize[1]/Math.max(extent.y,.001), targetSize[2]/Math.max(extent.z,.001)]}>
        <primitive object={scene} position={[-center.x,-center.y,-center.z]} />
      </group>
    </group>
  </group>;
}
