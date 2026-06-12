import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import BottomSheet from "./BottomSheet";
import { STORE } from "../data/menu";
import { useCart } from "../context/CartContext";
import { formatBRL } from "../utils/whatsapp";

export default function CartSheet({ open, onClose, onCheckout }) {
  const { items, subtotal, setQty, removeItem } = useCart();
  const belowMin = subtotal < STORE.minOrder;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Sua sacola"
      footer={
        items.length > 0 && (
          <div>
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-ink-300">Subtotal</span>
              <span className="font-display font-bold">{formatBRL(subtotal)}</span>
            </div>
            {belowMin && (
              <p className="mb-3 rounded-xl bg-yellow-500/10 px-3 py-2 text-xs font-semibold text-yellow-400">
                Pedido mínimo de {formatBRL(STORE.minOrder)} — faltam{" "}
                {formatBRL(STORE.minOrder - subtotal)}.
              </p>
            )}
            <button
              onClick={onCheckout}
              disabled={belowMin}
              className="press relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-b from-brand-400 to-brand-600 py-4 text-[15px] font-semibold tracking-wide text-white shadow-glow disabled:opacity-40 disabled:shadow-none"
            >
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-transparent opacity-50" />
              <span className="relative flex items-center gap-2">
                Continuar para entrega <ArrowRight size={16} />
              </span>
            </button>
          </div>
        )
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-14 text-center">
          <span className="text-4xl">🛒</span>
          <p className="font-display font-bold">Sua sacola está vazia</p>
          <p className="text-sm text-ink-400">
            Explore o cardápio e adicione suas delícias favoritas.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((line) => (
            <li
              key={line.lineId}
              className="rounded-2xl border border-white/5 bg-white/5 p-3.5"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/20 to-transparent text-2xl">
                  {line.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold leading-tight">
                    {line.name}
                    {line.size && (
                      <span className="font-sans font-medium text-ink-300">
                        {" "}· {line.size.label}
                      </span>
                    )}
                  </p>
                  <div className="mt-1 space-y-0.5 text-xs text-ink-400">
                    {line.halfWith && <p>🍕 ½ {line.name} + ½ {line.halfWith.name}</p>}
                    {line.addons.map((a, i) => (
                      <p key={i}>➕ {a.label}</p>
                    ))}
                    {line.removed.map((r, i) => (
                      <p key={i}>➖ Sem {r}</p>
                    ))}
                    {line.note && <p>📝 {line.note}</p>}
                  </div>
                </div>
                <button
                  onClick={() => removeItem(line.lineId)}
                  aria-label="Remover item"
                  className="press rounded-full p-2 text-ink-400 hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-ink-900 p-0.5">
                  <button
                    onClick={() => setQty(line.lineId, line.qty - 1)}
                    aria-label="Diminuir"
                    className="press flex h-8 w-8 items-center justify-center rounded-lg text-ink-300 hover:bg-white/10"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-6 text-center text-sm font-bold">{line.qty}</span>
                  <button
                    onClick={() => setQty(line.lineId, line.qty + 1)}
                    aria-label="Aumentar"
                    className="press flex h-8 w-8 items-center justify-center rounded-lg text-brand-400 hover:bg-white/10"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span className="font-display text-sm font-bold text-brand-400">
                  {formatBRL(line.unitPrice * line.qty)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </BottomSheet>
  );
}
