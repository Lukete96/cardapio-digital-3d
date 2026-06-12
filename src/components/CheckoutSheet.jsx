import { useState } from "react";
import { Bike, Store as StoreIcon, Send } from "lucide-react";
import BottomSheet from "./BottomSheet";
import { STORE } from "../data/menu";
import { useCart } from "../context/CartContext";
import { formatBRL, sendOrderToWhatsApp } from "../utils/whatsapp";

const PAYMENTS = ["Pix", "Cartão na entrega", "Dinheiro"];

const inputClass =
  "w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink-400 focus:border-brand-500/50";

export default function CheckoutSheet({ open, onClose, onSent }) {
  const { items, subtotal, clearCart } = useCart();

  const [name, setName] = useState("");
  const [mode, setMode] = useState("delivery");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [complement, setComplement] = useState("");
  const [payment, setPayment] = useState(null);
  const [changeFor, setChangeFor] = useState("");

  const deliveryFee = mode === "delivery" ? STORE.deliveryFee : 0;
  const total = subtotal + deliveryFee;

  const isValid =
    name.trim().length >= 2 &&
    payment !== null &&
    (mode === "pickup" ||
      (street.trim() && number.trim() && neighborhood.trim()));

  const handleSubmit = () => {
    if (!isValid || items.length === 0) return;
    sendOrderToWhatsApp({
      store: STORE,
      items,
      customer: {
        name: name.trim(),
        mode,
        street: street.trim(),
        number: number.trim(),
        neighborhood: neighborhood.trim(),
        complement: complement.trim(),
        payment,
        changeFor: changeFor.trim(),
      },
      subtotal,
      deliveryFee,
      total,
    });
    clearCart();
    onSent();
  };

  const sectionTitle =
    "mb-2.5 mt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400";

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Quase lá"
      footer={
        <div>
          <div className="mb-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-ink-300">
              <span>Subtotal</span>
              <span>{formatBRL(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-300">
              <span>{mode === "delivery" ? "Taxa de entrega" : "Retirada"}</span>
              <span>{mode === "delivery" ? formatBRL(deliveryFee) : "Grátis"}</span>
            </div>
            <div className="flex justify-between font-display text-base font-bold">
              <span>Total</span>
              <span className="text-brand-400">{formatBRL(total)}</span>
            </div>
          </div>
          <button
            onClick={handleSubmit}
            disabled={!isValid}
            className="press relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-b from-green-400 to-green-600 py-4 text-[15px] font-semibold tracking-wide text-white shadow-[0_10px_40px_-10px_rgba(34,197,94,0.55)] disabled:opacity-40 disabled:shadow-none"
          >
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-transparent opacity-50" />
            <span className="relative flex items-center gap-2">
              <Send size={16} /> Enviar pedido no WhatsApp
            </span>
          </button>
        </div>
      }
    >
      {/* Nome */}
      <h3 className={sectionTitle}>Seu nome</h3>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Como podemos te chamar?"
        className={inputClass}
        autoComplete="name"
      />

      {/* Entrega ou retirada */}
      <h3 className={sectionTitle}>Como você quer receber?</h3>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setMode("delivery")}
          className={`press flex flex-col items-center gap-1.5 rounded-2xl border px-4 py-4 text-sm font-semibold transition-colors ${
            mode === "delivery"
              ? "border-brand-500 bg-brand-500/10 text-brand-300"
              : "border-white/10 bg-white/5 text-ink-300"
          }`}
        >
          <Bike size={20} />
          Entrega
          <span className="text-xs font-medium opacity-70">
            {formatBRL(STORE.deliveryFee)}
          </span>
        </button>
        <button
          onClick={() => setMode("pickup")}
          className={`press flex flex-col items-center gap-1.5 rounded-2xl border px-4 py-4 text-sm font-semibold transition-colors ${
            mode === "pickup"
              ? "border-brand-500 bg-brand-500/10 text-brand-300"
              : "border-white/10 bg-white/5 text-ink-300"
          }`}
        >
          <StoreIcon size={20} />
          Retirada
          <span className="text-xs font-medium opacity-70">Grátis</span>
        </button>
      </div>

      {/* Endereço (apenas para entrega) */}
      {mode === "delivery" && (
        <>
          <h3 className={sectionTitle}>Endereço de entrega</h3>
          <div className="flex flex-col gap-2">
            <input
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="Rua / Avenida"
              className={inputClass}
              autoComplete="street-address"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="Número"
                className={inputClass}
              />
              <input
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Bairro"
                className={inputClass}
              />
            </div>
            <input
              value={complement}
              onChange={(e) => setComplement(e.target.value)}
              placeholder="Complemento (opcional)"
              className={inputClass}
            />
          </div>
        </>
      )}

      {/* Pagamento */}
      <h3 className={sectionTitle}>Forma de pagamento</h3>
      <div className="flex flex-col gap-2">
        {PAYMENTS.map((option) => {
          const active = payment === option;
          return (
            <button
              key={option}
              onClick={() => setPayment(option)}
              className={`press flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-sm font-semibold transition-colors ${
                active
                  ? "border-brand-500 bg-brand-500/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                  active ? "border-brand-500" : "border-ink-400"
                }`}
              >
                {active && <span className="h-2 w-2 rounded-full bg-brand-500" />}
              </span>
              {option === "Pix" && "💸 "}
              {option === "Cartão na entrega" && "💳 "}
              {option === "Dinheiro" && "💵 "}
              {option}
            </button>
          );
        })}
        {payment === "Dinheiro" && (
          <input
            value={changeFor}
            onChange={(e) => setChangeFor(e.target.value)}
            placeholder="Troco para quanto? (ex: R$ 100)"
            className={inputClass}
            inputMode="decimal"
          />
        )}
      </div>
      <div className="h-2" />
    </BottomSheet>
  );
}
