import { useEffect, useState } from "react";
import { X } from "lucide-react";

/**
 * Bottom Sheet com a curva de animação dos sheets nativos do iOS
 * (cubic-bezier(0.32, 0.72, 0, 1)), backdrop com blur e trava de scroll.
 */
export default function BottomSheet({ open, onClose, title, children, footer }) {
  const [mounted, setMounted] = useState(open);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      document.body.style.overflow = "hidden";
      // dois rAF garantem que a transição de entrada sempre rode
      const raf = requestAnimationFrame(() =>
        requestAnimationFrame(() => setShow(true))
      );
      return () => cancelAnimationFrame(raf);
    }
    setShow(false);
    document.body.style.overflow = "";
    const timer = setTimeout(() => setMounted(false), 450);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => () => { document.body.style.overflow = ""; }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/75 backdrop-blur-md transition-opacity duration-300 ${
          show ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Sheet */}
      <div
        className={`absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] border-t border-white/[0.08] bg-ink-900 shadow-sheet transition-transform duration-[450ms] ease-ios ${
          show ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* linha de luz no topo do sheet */}
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

        {/* Alça de arraste */}
        <div className="flex justify-center pt-3">
          <div className="h-1 w-10 rounded-full bg-white/20" />
        </div>

        {/* Cabeçalho */}
        <div className="flex items-center justify-between px-6 pb-3 pt-3">
          <h2 className="font-display text-[1.35rem] font-semibold tracking-tight">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="press hairline glass rounded-full p-2 text-ink-300 hover:text-stone-100"
          >
            <X size={17} strokeWidth={2.2} />
          </button>
        </div>

        {/* Conteúdo rolável */}
        <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-4">{children}</div>

        {/* Rodapé fixo (CTA) */}
        {footer && (
          <div className="safe-bottom border-t border-white/[0.06] bg-ink-900/95 px-6 pt-4 backdrop-blur">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
