import { createContext, useContext, useMemo, useReducer } from "react";

/**
 * Estado global do carrinho.
 * Cada "line" é uma configuração única de produto:
 * { lineId, name, emoji, size, halfWith, addons, removed, note, qty, unitPrice }
 */
const CartContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD":
      return [...state, action.line];
    case "REMOVE":
      return state.filter((l) => l.lineId !== action.lineId);
    case "SET_QTY":
      return state.map((l) =>
        l.lineId === action.lineId ? { ...l, qty: Math.max(1, action.qty) } : l
      );
    case "CLEAR":
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  const value = useMemo(() => {
    const count = items.reduce((acc, l) => acc + l.qty, 0);
    const subtotal = items.reduce((acc, l) => acc + l.unitPrice * l.qty, 0);
    return {
      items,
      count,
      subtotal,
      addItem: (line) => dispatch({ type: "ADD", line }),
      removeItem: (lineId) => dispatch({ type: "REMOVE", lineId }),
      setQty: (lineId, qty) => dispatch({ type: "SET_QTY", lineId, qty }),
      clearCart: () => dispatch({ type: "CLEAR" }),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart deve ser usado dentro de <CartProvider>");
  return ctx;
}
