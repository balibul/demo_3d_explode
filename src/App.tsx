import { Canvas, useFrame } from "@react-three/fiber";
import { Group, PointLight, Vector3 } from "three";
import { useRef, Suspense, useState, useEffect, type JSX } from "react";
import { useGLTF, OrbitControls, Billboard, Text } from "@react-three/drei";
import { EffectComposer, Bloom, Selection, Select, Outline } from "@react-three/postprocessing";



const Model = ({ onClick, autoRotate }: { onClick: () => void, autoRotate: boolean }): JSX.Element => {
  const { scene } = useGLTF("/Accu.glb") as { scene: Group };
  const groupRef = useRef<Group>(null!);

  useFrame(() => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  return (
    <group ref={groupRef} onClick={onClick}>
      <primitive
        object={scene}
        scale={5}
        position={[0, 0, 0]}
      />
    </group>
  );
};

const Controls = ({ onStart, onEnd }: { onStart: () => void, onEnd: () => void }) => {
  return (
    <OrbitControls
      target={[0, 0, 0]}
      enableDamping
      dampingFactor={0.05}
      autoRotate={false}
      onStart={onStart}
      onEnd={onEnd}
    />
  );
};

const CameraLight = () => {
  const lightRef = useRef<PointLight>(null!);
  useFrame((state) => {
    if (lightRef.current) {
      lightRef.current.position.copy(state.camera.position);
    }
  });

  return <pointLight ref={lightRef} intensity={5} distance={100} decay={1} />;
};

const CameraAnimation = ({ selected, isDragging }: { selected: boolean, isDragging: boolean }) => {
  const shouldAnimate = useRef(false);
  const prevSelected = useRef(selected);

  useEffect(() => {
    if (prevSelected.current !== selected) {
      shouldAnimate.current = true;
      prevSelected.current = selected;
    }
  }, [selected]);

  useFrame((state) => {
    if (isDragging) {
      shouldAnimate.current = false;
      return;
    }
    if (!shouldAnimate.current) return;

    const targetPos = selected ? new Vector3(1, 1, 2) : new Vector3(2, 2, 6);
    state.camera.position.lerp(targetPos, 0.05);

    if (state.camera.position.distanceTo(targetPos) < 0.01) {
      shouldAnimate.current = false;
    }
  });
  return null;
};

// preload di luar component
useGLTF.preload("/Accu.glb");

export default function App(): JSX.Element {
  const [selected, setSelected] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);

  const onInteractStart = () => {
    setAutoRotate(false);
    setIsDragging(true);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const onInteractEnd = () => {
    setIsDragging(false);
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
    <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", width: "100vw" }}>
      <Canvas
        camera={{ position: [2, 2, 6], fov: 50 }}
        style={{ width: "100%", height: "100%" }}
      >
        <Selection>
          <ambientLight intensity={1} />
          <CameraLight />
          <Controls onStart={onInteractStart} onEnd={onInteractEnd} />
          <CameraAnimation selected={selected} isDragging={isDragging} />
          <EffectComposer autoClear={false}>
            <Bloom luminanceThreshold={1} mipmapBlur intensity={1} />
            <Outline visibleEdgeColor={0xffffff} hiddenEdgeColor={0xffffff} blur edgeStrength={10} width={1000} />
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
                Accu
              </Text>
              <mesh position={[0, 0, -0.01]}>
                <planeGeometry args={[1.5, 0.5]} />
                <meshBasicMaterial color="black" transparent opacity={0.5} />
              </mesh>
            </Billboard>
            <Select enabled={selected}>
              <Model onClick={() => setSelected(!selected)} autoRotate={autoRotate} />
            </Select>
          </Suspense>
        </Selection>
      </Canvas>
    </div>
  );
}
