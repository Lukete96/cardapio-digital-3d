import { useMemo, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { CartProvider } from "./context/CartContext";
import { PRODUCTS } from "./data/menu";
import Scene from "./components/Scene";
import HeroSection from "./components/HeroSection";
import Header from "./components/Header";
import CategoryNav from "./components/CategoryNav";
import Menu from "./components/Menu";
import Footer from "./components/Footer";
import FloatingCart from "./components/FloatingCart";
import ProductSheet from "./components/ProductSheet";
import CartSheet from "./components/CartSheet";
import CheckoutSheet from "./components/CheckoutSheet";
import Toast from "./components/Toast";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <Shell />
      </CartProvider>
    </MotionConfig>
  );
}

function Shell() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  // Controle dos sheets
  const [activeProduct, setActiveProduct] = useState(null);
  const [productOpen, setProductOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Toast de feedback
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  };

  const openProduct = (product) => {
    setActiveProduct(product);
    setProductOpen(true);
  };

  const closeProduct = () => {
    setProductOpen(false);
    // aguarda a animação de saída antes de desmontar o conteúdo
    setTimeout(() => setActiveProduct(null), 360);
  };

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchCategory = category === "all" || p.categoryId === category;
      const matchSearch =
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term);
      return matchCategory && matchSearch;
    });
  }, [search, category]);

  return (
    <div className="min-h-dvh text-stone-100">
      <Scene />
      <HeroSection />
      <Header search={search} onSearch={setSearch} />
      <CategoryNav active={category} onSelect={setCategory} />
      <Menu products={filteredProducts} onSelect={openProduct} />
      <Footer />

      <FloatingCart onOpen={() => setCartOpen(true)} />

      <ProductSheet
        product={activeProduct}
        open={productOpen}
        onClose={closeProduct}
        onAdded={(name) => {
          closeProduct();
          showToast(`${name} na sacola!`);
        }}
      />

      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onSent={() => {
          setCheckoutOpen(false);
          showToast("Pedido enviado no WhatsApp ✅");
        }}
      />

      <Toast message={toast} />
    </div>
  );
}
