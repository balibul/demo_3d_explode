import { Canvas, useFrame } from "@react-three/fiber";
import { Mesh, Group } from "three";
import { useRef, Suspense, type JSX } from "react";
import { useGLTF, OrbitControls, Environment } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";

const Box = (): JSX.Element => {
  const meshRef = useRef<Mesh>(null!);

  useFrame(() => {
    meshRef.current.rotation.x += 0.00;
    meshRef.current.rotation.y += 0.00;
  });

  return (
    <mesh ref={meshRef} position={[0, -1.2, 0]}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="#008521" />
    </mesh>
  );
};

const Model = (): JSX.Element => {
  const { scene } = useGLTF("/dozerrrrrnew.glb") as { scene: Group };
  const groupRef = useRef<Group>(null!);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.00; // Rotasi otomatis pada sumbu Y
    }
  });

  return (
    <group ref={groupRef}>
      <primitive
        object={scene}
        scale={0.5}
        position={[0, 0, 0]}
      />
    </group>
  );
};

// preload di luar component
useGLTF.preload("/dozerrrrrnew.glb");

export default function App(): JSX.Element {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", width: "100vw" }}>
      <Canvas
        camera={{ position: [0, 1.5, 3], fov: 80 }}
        style={{ width: "100%", height: "100%", border: "1px solid #ccc" }}
      >
        <ambientLight intensity={1} />
        <directionalLight position={[0, 5, 0]} intensity={5} />

        <OrbitControls target={[0, 0, 0]} enableDamping dampingFactor={0.05} />

        <Environment preset="city" background blur={0} />
        <EffectComposer>
          <Bloom luminanceThreshold={1} mipmapBlur intensity={0.3} />
        </EffectComposer>

        <Suspense fallback={null}>
          <Box />
          <Model />
        </Suspense>
      </Canvas>
    </div>
  );
}
