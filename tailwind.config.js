/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0A0807",
          900: "#13100E",
          800: "#1B1714",
          700: "#27211C",
          600: "#3C342C",
          400: "#908375",
          300: "#BCB0A3",
        },
        brand: {
          300: "#FFC096",
          400: "#FF9D54",
          500: "#FF6B1A",
          600: "#E85410",
        },
        gold: {
          300: "#F3DCA8",
          400: "#E5B964",
          500: "#C99B3F",
        },
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["Outfit", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 10px 40px -10px rgba(255, 107, 26, 0.55), 0 4px 14px -6px rgba(255, 107, 26, 0.4)",
        "glow-sm": "0 6px 20px -6px rgba(255, 107, 26, 0.5)",
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.8)",
        lift: "0 1px 0 0 rgba(255,255,255,0.06) inset, 0 24px 48px -16px rgba(0,0,0,0.9), 0 8px 24px -8px rgba(255,107,26,0.12)",
        sheet: "0 -24px 80px rgba(0, 0, 0, 0.7)",
      },
      transitionTimingFunction: {
        ios: "cubic-bezier(0.32, 0.72, 0, 1)",
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(0.5)" },
          "60%": { transform: "scale(1.2)" },
          "100%": { transform: "scale(1)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(-16px) scale(0.95)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "ember-drift": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)", opacity: "0.5" },
          "50%": { transform: "translate(-6%, 4%) scale(1.08)", opacity: "0.8" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        pop: "pop 0.35s ease-out",
        "fade-up": "fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both",
        "toast-in": "toast-in 0.3s ease-out both",
        "ember-drift": "ember-drift 9s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};
