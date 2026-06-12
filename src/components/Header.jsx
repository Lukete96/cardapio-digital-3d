import { Search, Clock, Bike, Flame } from "lucide-react";
import { STORE } from "../data/menu";
import { formatBRL } from "../utils/whatsapp";

export default function Header({ search, onSearch }) {
  return (
    <header className="relative overflow-hidden">
      {/* Brasas ambiente flutuando atrás do hero */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[130%] -translate-x-1/2 animate-ember-drift rounded-full bg-brand-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -top-10 right-[-20%] h-48 w-64 rounded-full bg-gold-400/[0.07] blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-5 pb-6 pt-12 md:pb-10 md:pt-20">
        {/* Marca — centralizada no desktop, estilo landing */}
        <div className="flex items-center gap-4 animate-fade-up md:flex-col md:gap-5 md:text-center">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.4rem] bg-gradient-to-b from-brand-400 via-brand-500 to-brand-600 shadow-glow md:h-20 md:w-20">
            {/* brilho interno no topo do tile, efeito de luz física */}
            <div className="absolute inset-0 rounded-[1.4rem] bg-gradient-to-b from-white/30 via-transparent to-transparent opacity-60" />
            <Flame size={30} strokeWidth={2.2} className="relative text-white drop-shadow md:hidden" fill="rgba(255,255,255,0.25)" />
            <Flame size={38} strokeWidth={2.2} className="relative hidden text-white drop-shadow md:block" fill="rgba(255,255,255,0.25)" />
          </div>
          <div>
            <h1 className="font-display text-[2.1rem] font-semibold leading-none tracking-tight md:text-6xl">
              {STORE.name}
            </h1>
            <p className="mt-1.5 max-w-[16rem] text-[13px] leading-snug text-ink-300 md:mx-auto md:mt-3 md:max-w-md md:text-base md:font-light">
              {STORE.tagline}
            </p>
          </div>
        </div>

        {/* Badges de status */}
        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs animate-fade-up md:mt-6 md:justify-center" style={{ animationDelay: "80ms" }}>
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
          className="hairline glass mt-6 flex items-center gap-3 rounded-2xl px-4 py-4 backdrop-blur-xl transition-all duration-300 focus-within:border-brand-500/40 focus-within:shadow-glow-sm animate-fade-up md:mx-auto md:mt-8 md:max-w-xl"
          style={{ animationDelay: "160ms" }}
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
