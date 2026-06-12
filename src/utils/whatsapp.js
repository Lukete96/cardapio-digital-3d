/**
 * ============================================================
 *  ORDER-TO-WHATSAPP ENGINE
 *  Converte o estado completo do carrinho em uma mensagem
 *  perfeitamente formatada e abre o WhatsApp do restaurante.
 * ============================================================
 */

export const formatBRL = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** ID único para cada linha do carrinho */
export const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

const DIVIDER = "━".repeat(15);

/**
 * Emojis como escapes Unicode (ASCII puro no fonte) — imune a
 * corrupção de encoding em qualquer transferência de arquivo.
 */
const E = {
  bell: "\u{1F514}",      // 🔔
  item: "\u{1F7E0}",      // 🟠
  pizza: "\u{1F355}",     // 🍕
  plus: "\u2795",         // sinal de mais
  minus: "\u2796",        // sinal de menos
  note: "\u{1F4DD}",      // 📝
  money: "\u{1F4B0}",     // 💰
  person: "\u{1F464}",    // 👤
  pin: "\u{1F4CD}",       // 📍
  run: "\u{1F3C3}",       // 🏃
  card: "\u{1F4B3}",      // 💳
};

/**
 * Monta a string do pedido, com emojis e indentação
 * pensados para leitura rápida do atendente.
 */
export function buildOrderMessage({ store, items, customer, subtotal, deliveryFee, total }) {
  const L = [];

  L.push(`${E.bell} *NOVO PEDIDO — ${store.name.toUpperCase()}*`);
  L.push(DIVIDER);
  L.push("");

  items.forEach((line) => {
    const sizeTag = line.size ? ` — ${line.size.label}` : "";
    L.push(`${E.item} *${line.qty}x ${line.name}${sizeTag}*`);

    if (line.halfWith) {
      L.push(`   ${E.pizza} Meio a meio: ½ ${line.name} + ½ ${line.halfWith.name}`);
    }
    line.addons.forEach((a) => L.push(`   ${E.plus} ${a.label} (${formatBRL(a.price)})`));
    line.removed.forEach((r) => L.push(`   ${E.minus} Sem ${r}`));
    if (line.note) L.push(`   ${E.note} Obs: ${line.note}`);

    L.push(`   ${E.money} ${formatBRL(line.unitPrice * line.qty)}`);
    L.push("");
  });

  L.push(DIVIDER);
  L.push(`Subtotal: ${formatBRL(subtotal)}`);
  L.push(
    customer.mode === "delivery"
      ? `Taxa de entrega: ${formatBRL(deliveryFee)}`
      : "Retirada no balcão (sem taxa)"
  );
  L.push(`*TOTAL: ${formatBRL(total)}*`);
  L.push("");
  L.push(`${E.person} *Cliente:* ${customer.name}`);

  if (customer.mode === "delivery") {
    const compl = customer.complement ? ` (${customer.complement})` : "";
    L.push(`${E.pin} *Endereço:* ${customer.street}, ${customer.number} — ${customer.neighborhood}${compl}`);
  } else {
    L.push(`${E.run} *Retirada no local*`);
  }

  let payment = customer.payment;
  if (customer.payment === "Dinheiro" && customer.changeFor) {
    payment += ` (troco para ${customer.changeFor})`;
  }
  L.push(`${E.card} *Pagamento:* ${payment}`);

  return L.join("\n");
}

/** Gera o link wa.me e abre em nova aba/app */
export function sendOrderToWhatsApp(payload) {
  const text = encodeURIComponent(buildOrderMessage(payload));
  const url = `https://wa.me/${payload.store.whatsapp}?text=${text}`;
  window.open(url, "_blank", "noopener,noreferrer");
}
