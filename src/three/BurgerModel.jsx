import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF, ContactShadows } from "@react-three/drei";
import {
  clamp01,
  easeOutBounce,
  easeOutCubic,
  layerProgress,
  lerp,
} from "../utils/scrollStages";

const MODEL_URL = "/models/burger.glb";

/* Destinos da dispersão decorativa pós-montagem (x, y, z, rotZ em
   unidades de mundo) — ciclam por índice de camada */
const SCATTER = [
  [-2.6, 1.1, -1.2, 0.5],
  [2.8, -0.4, -1.6, -0.45],
  [-2.2, -1.0, -0.8, 0.3],
  [2.4, 1.4, -1.0, -0.6],
  [-3.0, 0.2, -1.8, 0.4],
  [2.0, 0.6, -0.6, -0.3],
];

function containsMesh(node) {
  let found = false;
  node.traverse((o) => {
    if (o.isMesh) found = true;
  });
  return found;
}

/**
 * Normaliza o modelo (altura ~2.2, centrado na origem) e extrai as
 * camadas de ingrediente ordenadas de baixo para cima.
 * Funciona com qualquer GLB: os nós são detectados pela estrutura.
 */
export function buildLayers(root) {
  // Idempotência: useMemo pode rodar 2x no StrictMode sobre a MESMA cena
  // cacheada pelo useGLTF — zera a normalização antes de medir.
  root.scale.set(1, 1, 1);
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0);
  root.updateMatrixWorld(true);

  const bbox = new THREE.Box3().setFromObject(root);
  const size = bbox.getSize(new THREE.Vector3());
  const center = bbox.getCenter(new THREE.Vector3());
  const baseScale = 2.2 / (size.y || 1);
  root.scale.setScalar(baseScale);
  root.position.set(-center.x * baseScale, -center.y * baseScale, -center.z * baseScale);
  root.updateMatrixWorld(true);
  const basePos = root.position.clone();

  let nodes = root.children.filter(containsMesh);
  if (nodes.length === 1) {
    // alguns GLB têm um único wrapper; tenta um nível abaixo
    const inner = nodes[0].children.filter(containsMesh);
    if (inner.length > 1) nodes = inner;
  }

  const tmp = new THREE.Box3();
  const layers = nodes.map((node) => {
    // memoriza o estado original do nó na primeira passada (StrictMode-safe)
    if (!node.userData.restSaved) {
      node.userData.restSaved = true;
      node.userData.rest = node.position.clone();
      node.userData.restRot = node.rotation.clone();
    } else {
      node.position.copy(node.userData.rest);
      node.rotation.copy(node.userData.restRot);
    }
    tmp.setFromObject(node);
    return {
      node,
      worldY: (tmp.min.y + tmp.max.y) / 2,
      rest: node.userData.rest.clone(),
      restRot: node.userData.restRot.clone(),
    };
  });
  layers.sort((a, b) => a.worldY - b.worldY);

  // posições "explodidas": cada camada flutua mais alto que a anterior,
  // alternando o lado. Offsets de mundo divididos por baseScale porque
  // node.position vive no espaço local do root (que está escalado).
  layers.forEach((l, i) => {
    l.exploded = l.rest.clone();
    l.exploded.y += (0.6 + i * 0.32) / baseScale;
    l.exploded.x += ((i % 2 === 0 ? -1 : 1) * 0.35) / baseScale;
    l.tilt = (i % 2 === 0 ? 1 : -1) * 0.35;
  });

  return { layers, baseScale, basePos, normW: size.x * baseScale };
}

export default function BurgerModel({ progress, scrollY, onReady }) {
  const { scene } = useGLTF(MODEL_URL);
  const spinRef = useRef(0);
  const prevFadeRef = useRef(1);
  const readyFiredRef = useRef(false);
  const fitRef = useRef();
  const fitValue = useRef(1);

  const { layers, baseScale, basePos, normW, meshes } = useMemo(() => {
    const built = buildLayers(scene);
    const meshes = [];
    scene.traverse((o) => {
      if (o.isMesh && o.material) {
        o.material.transparent = true; // permite esmaecer na fase decorativa
        meshes.push(o);
      }
    });
    return { ...built, meshes };
  }, [scene]);

  /* < 3 camadas detectadas = Plano B: o hambúrguer inteiro cai e quica */
  const singlePiece = layers.length < 3;

  // garante um primeiro frame mesmo sem scroll (frameloop="demand")
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
  }, [invalidate]);

  useFrame((state, delta) => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onReady?.();
    }

    const t = state.clock.elapsedTime;
    const p = progress.get();
    const vh = window.innerHeight || 800;

    // dispersão decorativa: começa quando o sticky do hero solta (2*vh)
    const drift = (scrollY.get() - vh * 2) / 900;
    const scatter = easeOutCubic(clamp01(drift));
    const parallax = Math.max(0, drift - 1); // deriva contínua após dispersar

    // enquadramento responsivo: o hambúrguer ocupa no máx. 80% da largura
    // e 62% da altura visíveis, em qualquer aspect ratio
    const vp = state.viewport;
    const fit = Math.min(1, (vp.width * 0.8) / normW, (vp.height * 0.62) / 2.2);
    fitValue.current = fit;
    if (fitRef.current) fitRef.current.scale.setScalar(fit);

    // fração da meia-largura visível: SCATTER x≈±3 leva à borda da tela
    const ex = vp.width / 5.2;

    // mundo -> espaço local do root dentro do grupo de fit
    const wf = (v) => v / (baseScale * fit);

    if (singlePiece) {
      const drop = easeOutBounce(layerProgress(p, 0, 1));
      const sc = SCATTER[0];
      scene.position.set(
        basePos.x + (sc[0] * ex * scatter) / fit,
        basePos.y +
          (lerp(3.4, 0, drop) + Math.sin(t * 0.7) * 0.06 * (1 - drop) + sc[1] * scatter - parallax * 0.25) / fit,
        basePos.z + (sc[2] * scatter) / fit
      );
      spinRef.current = (spinRef.current + delta * (0.5 * (1 - drop) + 0.25 * clamp01((p - 0.85) / 0.15) * (1 - scatter))) % (Math.PI * 2);
      scene.rotation.y = spinRef.current;
      scene.scale.setScalar(baseScale * (1 - 0.4 * scatter));
    } else {
      layers.forEach((l, i) => {
        const local = easeOutCubic(layerProgress(p, i, layers.length));
        const float = (1 - local) * 0.07; // amplitude do flutuar (some ao assentar)
        const sc = SCATTER[i % SCATTER.length];
        l.node.position.set(
          lerp(l.exploded.x, l.rest.x, local) + wf(sc[0] * ex * scatter),
          lerp(l.exploded.y, l.rest.y, local) +
            wf(Math.sin(t * (0.7 + i * 0.17) + i * 2) * float + sc[1] * scatter - sc[1] * parallax * 0.2),
          l.rest.z + wf(sc[2] * scatter)
        );
        l.node.rotation.set(
          l.restRot.x,
          l.restRot.y + (1 - local) * 0.25 * Math.sin(t * 0.4 + i),
          l.restRot.z + l.tilt * (1 - local) + sc[3] * scatter
        );
      });

      // vitrine: hambúrguer montado gira devagar até começar a dispersar
      const spinAmount = clamp01((p - 0.9) / 0.1) * (1 - scatter);
      spinRef.current = (spinRef.current + delta * 0.25 * spinAmount) % (Math.PI * 2);
      scene.rotation.y = spinRef.current;
    }

    // esmaece na fase decorativa para não competir com o cardápio
    const fade = 1 - 0.55 * scatter;
    if (fade !== prevFadeRef.current) {
      prevFadeRef.current = fade;
      meshes.forEach((o) => {
        o.material.opacity = fade;
      });
    }
  });

  return (
    <group ref={fitRef}>
      <primitive object={scene} />
      <ContactShadows position={[0, -1.15, 0]} opacity={0.5} scale={9} blur={2.6} far={2.6} />
    </group>
  );
}

useGLTF.preload(MODEL_URL);
