import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { STORE, HERO_STAGES } from "../data/menu";
import { stageOpacity, stageIn } from "../utils/scrollStages";
import HeroFallback from "./HeroFallback";

function scrollToMenu() {
  document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
}

/* Texto que entra e sai numa janela do percurso de scroll */
function Stage({ progress, start, end, className, children }) {
  const opacity = useTransform(progress, (p) => stageOpacity(p, start, end));
  const y = useTransform(progress, (p) => (1 - stageOpacity(p, start, end)) * 28);
  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

/* Estágio final: só entra, não sai */
function FinalStage({ progress, className, children }) {
  const opacity = useTransform(progress, (p) => stageIn(p, 0.8, 0.12));
  const y = useTransform(progress, (p) => (1 - stageIn(p, 0.8, 0.12)) * 28);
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
      Ver cardápio <ChevronDown size={18} />
    </button>
  );
}

export default function HeroSection() {
  const trackRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  /* Acessibilidade: sem scroll-telling para quem prefere menos movimento */
  if (prefersReduced) {
    return (
      <section className="relative h-svh">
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
    <section ref={trackRef} className="relative h-[300vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <HeroFallback />
        </div>

        {/* Textos por cima do palco (e do canvas 3D, quando existir) */}
        <div className="pointer-events-none relative z-10 h-full">
          <Stage
            progress={scrollYProgress}
            start={-0.01}
            end={0.08}
            className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-1.5 text-ink-300"
          >
            <span className="text-xs font-light uppercase tracking-[0.2em]">
              Role para montar
            </span>
            <ChevronDown size={18} className="animate-bounce text-brand-400" />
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
