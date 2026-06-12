import { CATEGORIES } from "../data/menu";

export default function CategoryNav({ active, onSelect }) {
  const all = [{ id: "all", label: "Tudo" }, ...CATEGORIES.map(({ id, label }) => ({ id, label }))];

  return (
    <nav className="sticky top-0 z-30 border-b border-white/[0.06] bg-ink-950/75 backdrop-blur-2xl">
      <div className="no-scrollbar mx-auto flex max-w-5xl gap-1.5 overflow-x-auto px-5 py-3 md:justify-center">
        {all.map((cat) => {
          const isActive = active === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.id)}
              className={`press shrink-0 rounded-full px-5 py-2 text-[13px] tracking-wide transition-all duration-300 ${
                isActive
                  ? "bg-gradient-to-b from-brand-400 to-brand-600 font-semibold text-white shadow-glow-sm"
                  : "hairline glass font-light text-ink-300 hover:text-stone-100"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
