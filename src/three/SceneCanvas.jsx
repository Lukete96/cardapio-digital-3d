import { Suspense, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import BurgerModel from "./BurgerModel";

/* Renderização sob demanda: desenha quando o scroll muda e, enquanto a
   cena ainda está "viva" (montagem/dispersão), num tique de ~30fps para
   o flutuar dos ingredientes. Parado e disperso = zero frames. */
function Invalidator({ progress, scrollY }) {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const unsubs = [
      progress.on("change", () => invalidate()),
      scrollY.on("change", () => invalidate()),
    ];
    return () => unsubs.forEach((u) => u());
  }, [progress, scrollY, invalidate]);

  useEffect(() => {
    const id = setInterval(() => {
      const vh = window.innerHeight || 800;
      const sceneAlive = progress.get() < 0.999 || scrollY.get() < vh * 2 + 900;
      if (sceneAlive) invalidate();
    }, 33);
    return () => clearInterval(id);
  }, [progress, scrollY, invalidate]);

  return null;
}

export default function SceneCanvas({ progress, scrollY, onReady }) {
  return (
    <Canvas
      style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}
      camera={{ position: [0, 0.7, 4.6], fov: 35 }}
      dpr={[1, 2]}
      frameloop="demand"
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      {/* luz de estúdio quente, coerente com a paleta "brasa" */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 6, 4]} intensity={1.6} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#ffd9b3" />
      <pointLight position={[0, -2, 3]} intensity={0.4} color="#ff6b1a" />

      <Suspense fallback={null}>
        <BurgerModel progress={progress} scrollY={scrollY} onReady={onReady} />
        <ContactShadows position={[0, -1.2, 0]} opacity={0.5} scale={9} blur={2.6} far={2.6} />
      </Suspense>

      <Invalidator progress={progress} scrollY={scrollY} />
    </Canvas>
  );
}
