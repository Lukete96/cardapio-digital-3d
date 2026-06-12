import { Flame, Instagram, MessageCircle, Clock, MapPin } from "lucide-react";
import { STORE, MODEL_CREDIT } from "../data/menu";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-20 overflow-hidden border-t border-white/[0.06]">
      {/* Brasa ambiente do footer */}
      <div className="pointer-events-none absolute -bottom-32 left-1/2 h-64 w-[120%] -translate-x-1/2 rounded-full bg-brand-500/[0.07] blur-3xl" />

      <div className="relative mx-auto grid max-w-5xl gap-10 px-5 py-12 md:grid-cols-3 md:py-16">
        {/* Marca */}
        <div>
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-b from-brand-400 to-brand-600 shadow-glow-sm">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-white/30 via-transparent to-transparent opacity-60" />
              <Flame size={22} strokeWidth={2.2} className="relative text-white" fill="rgba(255,255,255,0.25)" />
            </div>
            <span className="font-display text-2xl font-semibold tracking-tight">
              {STORE.name}
            </span>
          </div>
          <p className="mt-3 max-w-[16rem] text-sm font-light leading-relaxed text-ink-400">
            {STORE.tagline}
          </p>
        </div>

        {/* Horários e endereço */}
        <div className="space-y-5 text-sm">
          <div>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              Horários
            </h3>
            <p className="flex items-center gap-2 font-light text-ink-300">
              <Clock size={14} className="shrink-0 text-brand-400" />
              {STORE.hours}
            </p>
          </div>
          <div>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              Endereço
            </h3>
            <p className="flex items-start gap-2 font-light leading-relaxed text-ink-300">
              <MapPin size={14} className="mt-0.5 shrink-0 text-brand-400" />
              {STORE.address}
            </p>
          </div>
        </div>

        {/* Contato */}
        <div>
          <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
            Fale com a gente
          </h3>
          <div className="flex flex-col gap-2.5">
            <a
              href={`https://wa.me/${STORE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="press hairline glass group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ink-300 transition-colors duration-300 hover:border-green-400/30 hover:text-green-300"
            >
              <MessageCircle size={16} className="text-green-400 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
              WhatsApp
            </a>
            <a
              href={`https://instagram.com/${STORE.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="press hairline glass group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ink-300 transition-colors duration-300 hover:border-brand-500/30 hover:text-brand-300"
            >
              <Instagram size={16} className="text-brand-400 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
              @{STORE.instagram}
            </a>
          </div>
        </div>
      </div>

      {/* Marca d'água gigante — assinatura editorial */}
      <div
        aria-hidden
        className="pointer-events-none select-none text-center font-display text-[22vw] font-bold leading-[0.72] tracking-tight text-white/[0.025] md:text-[12rem]"
      >
        {STORE.name.toUpperCase()}
      </div>

      {/* Linha final */}
      <div className="relative border-t border-white/[0.04] py-5 text-center text-xs font-light text-ink-400">
        © {year} {STORE.name} · Cardápio digital próprio, sem taxas de marketplace
        <Flame size={11} className="ml-1.5 inline-block text-brand-500" fill="currentColor" />
        {MODEL_CREDIT.name && (
          <span className="mt-1 block">
            Modelo 3D "{MODEL_CREDIT.name}" por{" "}
            <a
              href={MODEL_CREDIT.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-ink-600 underline-offset-2 transition-colors hover:text-ink-300"
            >
              {MODEL_CREDIT.author}
            </a>{" "}
            ({MODEL_CREDIT.license})
          </span>
        )}
      </div>
    </footer>
  );
}
