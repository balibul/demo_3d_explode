import { Canvas, useFrame } from "@react-three/fiber";
import { Group } from "three";
import { useRef, Suspense, useState, useEffect, type JSX } from "react";
import { useGLTF, OrbitControls, Environment, Billboard, Text } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";



const Model = (): JSX.Element => {
  const { scene } = useGLTF("/GreasePump.glb") as { scene: Group };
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
        scale={5}
        position={[0, -1, 0]}
      />
    </group>
  );
};

const Controls = () => {
  const [autoRotate, setAutoRotate] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);

  const onStart = () => {
    setAutoRotate(false);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const onEnd = () => {
    timerRef.current = setTimeout(() => {
      setAutoRotate(true);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <OrbitControls
      target={[0, 0, 0]}
      enableDamping
      dampingFactor={0.05}
      autoRotate={autoRotate}
      autoRotateSpeed={1}
      onStart={onStart}
      onEnd={onEnd}
    />
  );
};

// preload di luar component
useGLTF.preload("/GreasePump.glb");

export default function App(): JSX.Element {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", width: "100vw" }}>
      <Canvas
        camera={{ position: [2, 2, 6], fov: 50 }}
        style={{ width: "100%", height: "100%" }}
      >
        <ambientLight intensity={1} />
        <directionalLight position={[0, 5, 0]} intensity={5} />

        <Controls />

        <Environment preset="city" background blur={0} />
        <EffectComposer>
          <Bloom luminanceThreshold={1} mipmapBlur intensity={1} />
        </EffectComposer>

        <Suspense fallback={null}>
          <Billboard
            position={[0, 1.5, 0]}
            follow={true}
            lockX={false}
            lockY={false}
            lockZ={false}
          >
            <Text fontSize={0.3} color="white" anchorX="center" anchorY="middle">
              Grease Pump
            </Text>
            <mesh position={[0, 0, -0.01]}>
              <planeGeometry args={[2.5, 0.5]} />
              <meshBasicMaterial color="black" transparent opacity={0.5} />
            </mesh>
          </Billboard>
          <Model />
        </Suspense>
      </Canvas>
    </div>
  );
}
