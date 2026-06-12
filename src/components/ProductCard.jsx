import { Plus, Star } from "lucide-react";
import { motion } from "framer-motion";
import { formatBRL } from "../utils/whatsapp";

/**
 * Spotlight radial por categoria — luz de palco atrás do produto,
 * como fotografia de comida em fundo escuro.
 */
const SPOTLIGHTS = {
  burgers: "radial-gradient(circle at 50% 42%, rgba(255,140,50,0.28), rgba(255,107,26,0.07) 55%, transparent 75%)",
  pizzas: "radial-gradient(circle at 50% 42%, rgba(255,90,70,0.26), rgba(229,62,46,0.07) 55%, transparent 75%)",
  porcoes: "radial-gradient(circle at 50% 42%, rgba(240,180,60,0.26), rgba(229,185,100,0.07) 55%, transparent 75%)",
  bebidas: "radial-gradient(circle at 50% 42%, rgba(80,170,255,0.22), rgba(56,140,255,0.06) 55%, transparent 75%)",
  sobremesas: "radial-gradient(circle at 50% 42%, rgba(240,120,190,0.24), rgba(219,80,160,0.06) 55%, transparent 75%)",
};

const GLOWS = {
  burgers: "drop-shadow(0 12px 24px rgba(255,107,26,0.45))",
  pizzas: "drop-shadow(0 12px 24px rgba(229,62,46,0.45))",
  porcoes: "drop-shadow(0 12px 24px rgba(229,185,100,0.4))",
  bebidas: "drop-shadow(0 12px 24px rgba(56,140,255,0.4))",
  sobremesas: "drop-shadow(0 12px 24px rgba(219,80,160,0.4))",
};

export default function ProductCard({ product, onSelect, index = 0 }) {
  const fromPrice = product.sizes
    ? Math.min(...product.sizes.map((s) => s.price))
    : product.basePrice;

  return (
    <motion.button
      onClick={() => onSelect(product)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.55,
        ease: [0.22, 1, 0.36, 1],
        // alterna por coluna: coerente no grid 2-col (mobile) e sutil nos maiores
        delay: (index % 2) * 0.07,
      }}
      className="press group flex flex-col overflow-hidden rounded-[1.6rem] border border-white/[0.06] bg-gradient-to-b from-ink-800/80 to-ink-900 text-left shadow-card transition-shadow duration-300 ease-ios hover:border-brand-500/25 hover:shadow-lift"
    >
      {/* Palco do produto: spotlight + emoji com glow colorido */}
      <div className="relative flex h-32 items-center justify-center overflow-hidden md:h-40">
        <div
          className="absolute inset-0 opacity-80 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: SPOTLIGHTS[product.categoryId] ?? SPOTLIGHTS.burgers }}
        />
        {/* linha de luz no topo do card */}
        <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <span
          className="relative text-[3.4rem] leading-none transition-transform duration-500 ease-ios group-hover:-translate-y-1 group-hover:scale-110"
          style={{ filter: GLOWS[product.categoryId] ?? GLOWS.burgers }}
        >
          {product.emoji}
        </span>

        {product.popular && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full border border-gold-400/25 bg-ink-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-gold-300 backdrop-blur">
            <Star size={9} fill="currentColor" strokeWidth={0} />
            Mais pedido
          </span>
        )}
      </div>

      {/* Infos */}
      <div className="flex flex-1 flex-col gap-1 px-4 pb-4 pt-1">
        <h3 className="font-display text-[15px] font-semibold leading-tight tracking-tight">
          {product.name}
        </h3>
        <p className="line-clamp-2 text-xs font-light leading-snug text-ink-400">
          {product.description}
        </p>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            {product.sizes && (
              <span className="block text-[10px] font-light uppercase tracking-[0.08em] text-ink-400">
                a partir de
              </span>
            )}
            <span className="text-[15px] font-semibold tabular-nums tracking-tight text-stone-50">
              {formatBRL(fromPrice)}
            </span>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-brand-400 to-brand-600 text-white shadow-glow-sm transition-transform duration-300 ease-ios group-hover:rotate-90 group-hover:scale-110">
            <Plus size={16} strokeWidth={2.6} />
          </span>
        </div>
      </div>
    </motion.button>
  );
}
