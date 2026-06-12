import { ShoppingBag, ChevronRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatBRL } from "../utils/whatsapp";

/**
 * Dock flutuante do carrinho — vidro + brasa, estilo iOS dock.
 * Aparece apenas quando há itens e "pulsa" quando a contagem muda.
 */
export default function FloatingCart({ onOpen }) {
  const { count, subtotal } = useCart();

  if (count === 0) return null;

  return (
    <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 px-5 pb-2">
      <button
        onClick={onOpen}
        className="press relative mx-auto flex w-full max-w-lg items-center justify-between overflow-hidden rounded-[1.4rem] bg-gradient-to-b from-brand-400 via-brand-500 to-brand-600 px-5 py-4 text-white shadow-glow animate-fade-up"
      >
        {/* brilho físico no topo do botão */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-transparent opacity-50" />

        <span className="relative flex items-center gap-3.5">
          <span className="relative">
            <ShoppingBag size={22} strokeWidth={2.2} />
            <span
              key={count}
              className="absolute -right-2.5 -top-2.5 flex h-5 min-w-5 animate-pop items-center justify-center rounded-full bg-white px-1 text-[11px] font-extrabold tabular-nums text-brand-600 shadow"
            >
              {count}
            </span>
          </span>
          <span className="text-[15px] font-semibold tracking-wide">Ver sacola</span>
        </span>

        <span className="relative flex items-center gap-1 text-[15px] font-semibold tabular-nums tracking-tight">
          {formatBRL(subtotal)}
          <ChevronRight size={18} strokeWidth={2.4} className="transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </button>
    </div>
  );
}
