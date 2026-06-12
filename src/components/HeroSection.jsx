import { lazy, Suspense, useCallback, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { STORE, HERO_STAGES } from "../data/menu";
import { stageOpacity, stageIn } from "../utils/scrollStages";
import HeroFallback from "./HeroFallback";
import ThreeErrorBoundary from "../three/ThreeErrorBoundary";

/* O mundo 3D inteiro (three + fiber + drei + GLB) só baixa depois que o
   cardápio já está utilizável — carregamento progressivo */
const SceneCanvas = lazy(() => import("../three/SceneCanvas"));

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function scrollToMenu() {
  document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
}

/* Texto que entra e sai numa janela do percurso de scroll */
function Stage({ progress, start, end, fade = 0.08, className, children }) {
  const opacity = useTransform(progress, (p) => stageOpacity(p, start, end, fade));
  const y = useTransform(opacity, (o) => (1 - o) * 28);
  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

/* Estágio final: só entra, não sai */
function FinalStage({ progress, start, fade = 0.12, className, children }) {
  const opacity = useTransform(progress, (p) => stageIn(p, start, fade));
  const y = useTransform(opacity, (o) => (1 - o) * 28);
  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

function CtaButton() {
  return (
    <button
      onClick={scrollToMenu}
      className="press pointer-events-auto mt-2 flex items-center gap-2 rounded-full bg-gradient-to-b from-brand-400 to-brand-600 px-7 py-3.5 font-semibold text-white shadow-glow"
    >
      Ver cardápio <ChevronDown size={18} aria-hidden="true" />
    </button>
  );
}

export default function HeroSection() {
  const trackRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [webgl] = useState(supportsWebGL);
  const show3D = webgl && !prefersReduced;

  const handleReady = useCallback(() => setReady(true), []);

  const { scrollYProgress, scrollY } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // o estágio final entra logo após o último estágio de texto terminar
  const finalStart = HERO_STAGES[HERO_STAGES.length - 1].at[1] + 0.02;

  /* Acessibilidade: sem scroll-telling para quem prefere menos movimento */
  if (prefersReduced) {
    return (
      <section aria-label="Apresentação" className="relative h-svh">
        <HeroFallback />
        <div className="relative z-10 flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="font-display text-5xl font-semibold tracking-tight md:text-7xl">
            {STORE.name}
          </h1>
          <p className="max-w-md text-base font-light text-ink-300">{STORE.tagline}</p>
          <CtaButton />
        </div>
      </section>
    );
  }

  return (
    <section ref={trackRef} aria-label="Apresentação" className="relative h-[300vh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Fallback estático: cobre o canvas até o 3D ficar pronto;
            permanece para sempre se não houver WebGL */}
        <motion.div
          className="pointer-events-none absolute inset-0 z-[1]"
          animate={{ opacity: ready ? 0 : 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <HeroFallback />
        </motion.div>

        {show3D && (
          <ThreeErrorBoundary>
            <Suspense fallback={null}>
              <SceneCanvas
                progress={scrollYProgress}
                scrollY={scrollY}
                onReady={handleReady}
              />
            </Suspense>
          </ThreeErrorBoundary>
        )}

        {/* Textos por cima do palco (e do canvas 3D, quando existir) */}
        <div className="pointer-events-none relative z-10 h-full">
          <Stage
            progress={scrollYProgress}
            start={-0.01}
            end={0.08}
            fade={0.03}
            className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-1.5 text-ink-300"
          >
            <span className="text-xs font-light uppercase tracking-[0.2em]">
              Role para montar
            </span>
            <ChevronDown size={18} aria-hidden="true" className="animate-bounce text-brand-400" />
          </Stage>

          {HERO_STAGES.map((s, i) => (
            <Stage
              key={i}
              progress={scrollYProgress}
              start={s.at[0]}
              end={s.at[1]}
              className={`absolute inset-x-0 px-6 text-center ${
                i % 2 === 0 ? "top-[12%]" : "bottom-[14%]"
              }`}
            >
              <h2 className="font-display text-3xl font-semibold tracking-tight md:text-5xl">
                {s.title}
              </h2>
              <p className="mt-2 text-sm font-light text-ink-300 md:text-base">{s.sub}</p>
            </Stage>
          ))}

          <FinalStage
            progress={scrollYProgress}
            start={finalStart}
            className="absolute inset-x-0 bottom-[10%] flex flex-col items-center gap-3 px-6 text-center"
          >
            <h1 className="font-display text-4xl font-semibold tracking-tight md:text-6xl">
              {STORE.name}
            </h1>
            <p className="max-w-md text-sm font-light text-ink-300 md:text-base">
              {STORE.tagline}
            </p>
            <CtaButton />
          </FinalStage>
        </div>
      </div>
    </section>
  );
}
