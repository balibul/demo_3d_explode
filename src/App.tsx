import { Canvas, useFrame } from "@react-three/fiber";
import { Group } from "three";
import { useRef, Suspense, type JSX } from "react";
import { useGLTF, OrbitControls, Environment } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";



const Model = (): JSX.Element => {
  const { scene } = useGLTF("/GreasePump.glb") as { scene: Group };
  const groupRef = useRef<Group>(null!);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.001; // Rotasi otomatis pada sumbu Y
    }
  });

  return (
    <group ref={groupRef}>
      <primitive
        object={scene}
        scale={5}
        position={[0, 0, 0]}
      />
    </group>
  );
};

// preload di luar component
useGLTF.preload("/GreasePump.glb");

export default function App(): JSX.Element {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", width: "100vw" }}>
      <Canvas
        camera={{ position: [5, 5, 2], fov: 80 }}
        style={{ width: "100%", height: "100%" }}
      >
        <ambientLight intensity={1} />
        <directionalLight position={[0, 5, 0]} intensity={5} />

        <OrbitControls target={[0, 0, 0]} enableDamping dampingFactor={0.05} />

        <Environment preset="city" background blur={0} />
        <EffectComposer>
          <Bloom luminanceThreshold={1} mipmapBlur intensity={1} />
        </EffectComposer>

        <Suspense fallback={null}>
          <Model />
        </Suspense>
      </Canvas>
    </div>
  );
}
