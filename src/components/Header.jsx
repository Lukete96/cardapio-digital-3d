import { Search, Clock, Bike } from "lucide-react";
import { STORE } from "../data/menu";
import { formatBRL } from "../utils/whatsapp";

export default function Header({ search, onSearch }) {
  return (
    <header id="cardapio" className="relative scroll-mt-2 overflow-hidden">
      {/* Brasa ambiente atrás do cabeçalho */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[130%] -translate-x-1/2 animate-ember-drift rounded-full bg-brand-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-5 pb-6 pt-10 md:pb-8 md:pt-14">
        {/* Badges de status */}
        <div className="flex flex-wrap items-center gap-2 text-xs animate-fade-up md:justify-center">
          <span
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium tracking-wide ${
              STORE.isOpen
                ? "border border-green-400/20 bg-green-400/[0.08] text-green-300"
                : "border border-red-400/20 bg-red-400/[0.08] text-red-300"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${STORE.isOpen ? "animate-pulse bg-green-400" : "bg-red-400"}`} />
            {STORE.isOpen ? "Aberto agora" : "Fechado"}
          </span>
          <span className="hairline glass flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-light text-ink-300">
            <Clock size={12} className="text-ink-400" /> {STORE.avgTime}
          </span>
          <span className="hairline glass flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-light text-ink-300">
            <Bike size={12} className="text-ink-400" /> Entrega {formatBRL(STORE.deliveryFee)}
          </span>
        </div>

        {/* Busca */}
        <div
          className="hairline glass mt-5 flex items-center gap-3 rounded-2xl px-4 py-4 backdrop-blur-xl transition-all duration-300 focus-within:border-brand-500/40 focus-within:shadow-glow-sm animate-fade-up md:mx-auto md:mt-7 md:max-w-xl"
          style={{ animationDelay: "80ms" }}
        >
          <Search size={18} className="ml-1 shrink-0 text-ink-400" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            type="search"
            placeholder="O que você quer comer hoje?"
            className="w-full bg-transparent text-[15px] font-light outline-none placeholder:text-ink-400"
          />
        </div>
      </div>
    </header>
  );
}
