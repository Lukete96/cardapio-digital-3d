import { SearchX } from "lucide-react";
import { motion } from "framer-motion";
import { CATEGORIES } from "../data/menu";
import ProductCard from "./ProductCard";

export default function Menu({ products, onSelect }) {
  if (products.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-3 px-5 py-24 text-center">
        <SearchX size={36} className="text-ink-600" strokeWidth={1.5} />
        <p className="font-display text-xl font-semibold">Nada encontrado</p>
        <p className="max-w-[15rem] text-sm font-light text-ink-400">
          Tente buscar por outro nome ou limpar os filtros.
        </p>
      </div>
    );
  }

  const sections = CATEGORIES.map((cat) => ({
    ...cat,
    items: products.filter((p) => p.categoryId === cat.id),
  })).filter((s) => s.items.length > 0);

  return (
    <main className="mx-auto max-w-5xl px-5 pb-28">
      {sections.map((section) => (
        <section key={section.id} className="pt-9 md:pt-12">
          {/* Cabeçalho editorial: revela ao entrar na tela */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 flex items-baseline gap-3"
          >
            <h2 className="font-display text-[1.45rem] font-semibold tracking-tight">
              {section.label}
            </h2>
            <span className="text-xs font-light tabular-nums text-ink-400">
              {section.items.length} {section.items.length === 1 ? "item" : "itens"}
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
          </motion.div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {section.items.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelect}
                index={i}
              />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
