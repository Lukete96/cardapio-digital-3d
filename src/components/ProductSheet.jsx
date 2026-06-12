import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, MessageSquareText } from "lucide-react";
import BottomSheet from "./BottomSheet";
import { PRODUCTS } from "../data/menu";
import { useCart } from "../context/CartContext";
import { formatBRL, uid } from "../utils/whatsapp";

/**
 * Bottom sheet de customização profunda:
 * tamanhos, meio a meio, adicionais pagos, remoção de
 * ingredientes, observações e quantidade.
 */
export default function ProductSheet({ product, open, onClose, onAdded }) {
  const { addItem } = useCart();

  const [sizeId, setSizeId] = useState(null);
  const [halfId, setHalfId] = useState(null);
  const [addonIds, setAddonIds] = useState([]);
  const [removed, setRemoved] = useState([]);
  const [note, setNote] = useState("");
  const [qty, setQty] = useState(1);

  // Reseta o estado sempre que um novo produto é aberto
  useEffect(() => {
    setSizeId(product?.sizes?.[0]?.id ?? null);
    setHalfId(null);
    setAddonIds([]);
    setRemoved([]);
    setNote("");
    setQty(1);
  }, [product?.id]);

  const halfOptions = useMemo(
    () =>
      product?.allowHalf
        ? PRODUCTS.filter(
            (p) => p.categoryId === product.categoryId && p.id !== product.id
          )
        : [],
    [product]
  );

  if (!product) return null;

  const selectedSize = product.sizes
    ? product.sizes.find((s) => s.id === sizeId) ?? product.sizes[0]
    : null;
  const halfProduct = halfOptions.find((f) => f.id === halfId) ?? null;

  // Regra "meio a meio": cobra-se o valor do sabor mais caro
  let basePrice = selectedSize ? selectedSize.price : product.basePrice;
  if (halfProduct) {
    const otherPrice = halfProduct.sizes
      ? halfProduct.sizes.find((s) => s.id === selectedSize?.id)?.price ??
        Math.min(...halfProduct.sizes.map((s) => s.price))
      : halfProduct.basePrice;
    basePrice = Math.max(basePrice, otherPrice);
  }

  const selectedAddons = product.addons.filter((a) => addonIds.includes(a.id));
  const addonsTotal = selectedAddons.reduce((acc, a) => acc + a.price, 0);
  const unitPrice = basePrice + addonsTotal;
  const total = unitPrice * qty;

  const toggleAddon = (id) =>
    setAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const toggleRemoved = (ing) =>
    setRemoved((prev) =>
      prev.includes(ing) ? prev.filter((x) => x !== ing) : [...prev, ing]
    );

  const handleAdd = () => {
    addItem({
      lineId: uid(),
      name: product.name,
      emoji: product.emoji,
      size: selectedSize ? { id: selectedSize.id, label: selectedSize.label } : null,
      halfWith: halfProduct ? { id: halfProduct.id, name: halfProduct.name } : null,
      addons: selectedAddons.map((a) => ({ label: a.label, price: a.price })),
      removed: [...removed],
      note: note.trim(),
      qty,
      unitPrice,
    });
    onAdded(product.name);
  };

  const sectionTitle = "mb-2.5 mt-7 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400";

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={product.name}
      footer={
        <div className="flex items-center gap-3">
          {/* Stepper de quantidade */}
          <div className="flex items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Diminuir quantidade"
              className="press flex h-10 w-10 items-center justify-center rounded-xl text-ink-300 hover:bg-white/10"
            >
              <Minus size={16} />
            </button>
            <span className="w-7 text-center font-display font-bold">{qty}</span>
            <button
              onClick={() => setQty((q) => q + 1)}
              aria-label="Aumentar quantidade"
              className="press flex h-10 w-10 items-center justify-center rounded-xl text-brand-400 hover:bg-white/10"
            >
              <Plus size={16} />
            </button>
          </div>

          {/* CTA Adicionar */}
          <button
            onClick={handleAdd}
            className="press relative flex flex-1 items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-brand-400 to-brand-600 px-5 py-3.5 text-[15px] font-semibold tracking-wide text-white shadow-glow"
          >
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-transparent opacity-50" />
            <span className="relative">Adicionar</span>
            <span className="relative tabular-nums">{formatBRL(total)}</span>
          </button>
        </div>
      }
    >
      {/* Hero do produto */}
      <div className="flex items-start gap-4">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-4xl"
          style={{
            background: "radial-gradient(circle at 50% 40%, rgba(255,140,50,0.22), transparent 72%)",
            filter: "drop-shadow(0 8px 16px rgba(255,107,26,0.35))",
          }}
        >
          {product.emoji}
        </div>
        <p className="text-sm font-light leading-relaxed text-ink-300">{product.description}</p>
      </div>

      {/* Tamanhos */}
      {product.sizes && (
        <>
          <h3 className={sectionTitle}>Escolha o tamanho</h3>
          <div className="flex flex-col gap-2">
            {product.sizes.map((size) => {
              const active = selectedSize?.id === size.id;
              return (
                <button
                  key={size.id}
                  onClick={() => setSizeId(size.id)}
                  className={`press flex items-center justify-between rounded-2xl border px-4 py-3.5 text-sm transition-colors ${
                    active
                      ? "border-brand-500 bg-brand-500/10"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span className="flex items-center gap-3 font-semibold">
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                        active ? "border-brand-500" : "border-ink-400"
                      }`}
                    >
                      {active && <span className="h-2 w-2 rounded-full bg-brand-500" />}
                    </span>
                    {size.label}
                  </span>
                  <span className="font-display font-bold text-brand-400">
                    {formatBRL(size.price)}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Meio a meio */}
      {product.allowHalf && halfOptions.length > 0 && (
        <>
          <h3 className={sectionTitle}>Meio a meio? 🍕</h3>
          <p className="-mt-1 mb-2.5 text-xs text-ink-400">
            Combine com outro sabor — cobramos o valor do sabor mais caro.
          </p>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setHalfId(null)}
              className={`press shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                halfId === null
                  ? "border-brand-500 bg-brand-500/10 text-brand-300"
                  : "border-white/10 bg-white/5 text-ink-300"
              }`}
            >
              Inteira
            </button>
            {halfOptions.map((flavor) => (
              <button
                key={flavor.id}
                onClick={() => setHalfId(flavor.id)}
                className={`press shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  halfId === flavor.id
                    ? "border-brand-500 bg-brand-500/10 text-brand-300"
                    : "border-white/10 bg-white/5 text-ink-300"
                }`}
              >
                ½ {flavor.name}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Adicionais pagos */}
      {product.addons.length > 0 && (
        <>
          <h3 className={sectionTitle}>Turbine seu pedido</h3>
          <div className="flex flex-col gap-2">
            {product.addons.map((addon) => {
              const active = addonIds.includes(addon.id);
              return (
                <button
                  key={addon.id}
                  onClick={() => toggleAddon(addon.id)}
                  className={`press flex items-center justify-between rounded-2xl border px-4 py-3.5 text-sm transition-colors ${
                    active
                      ? "border-brand-500 bg-brand-500/10"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span className="flex items-center gap-3 font-semibold">
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded border-2 text-[10px] font-black ${
                        active
                          ? "border-brand-500 bg-brand-500 text-white"
                          : "border-ink-400"
                      }`}
                    >
                      {active && "✓"}
                    </span>
                    {addon.label}
                  </span>
                  <span className="font-display font-bold text-brand-400">
                    +{formatBRL(addon.price)}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Remoção de ingredientes */}
      {product.removable.length > 0 && (
        <>
          <h3 className={sectionTitle}>Quer tirar algo?</h3>
          <div className="flex flex-wrap gap-2">
            {product.removable.map((ing) => {
              const isRemoved = removed.includes(ing);
              return (
                <button
                  key={ing}
                  onClick={() => toggleRemoved(ing)}
                  className={`press rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                    isRemoved
                      ? "border-red-500/50 bg-red-500/10 text-red-400 line-through"
                      : "border-white/10 bg-white/5 text-ink-300"
                  }`}
                >
                  {ing}
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Observações */}
      <h3 className={sectionTitle}>
        <span className="flex items-center gap-2">
          <MessageSquareText size={14} /> Observações
        </span>
      </h3>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={140}
        rows={2}
        placeholder="Ex: ponto da carne, capricha no molho..."
        className="w-full resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink-400 focus:border-brand-500/50"
      />
      <div className="h-2" />
    </BottomSheet>
  );
}
