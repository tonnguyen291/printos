/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#070a12",
          900: "#0c1020",
          800: "#141a2e",
          700: "#1e2640",
          600: "#273354",
        },
        accent: {
          DEFAULT: "#5eead4",
          dim: "#2dd4bf",
          glow: "rgba(94,234,212,0.15)",
        },
        success: {
          DEFAULT: "#4ade80",
          dim: "#16a34a",
          bg: "rgba(74,222,128,0.1)",
        },
        warning: {
          DEFAULT: "#fbbf24",
          dim: "#d97706",
          bg: "rgba(251,191,36,0.1)",
        },
        danger: {
          DEFAULT: "#f87171",
          dim: "#dc2626",
          bg: "rgba(248,113,113,0.1)",
        },
        info: {
          DEFAULT: "#60a5fa",
          dim: "#2563eb",
          bg: "rgba(96,165,250,0.1)",
        },
        violet: {
          DEFAULT: "#a78bfa",
          dim: "#7c3aed",
          bg: "rgba(167,139,250,0.1)",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-left": {
          "0%": { opacity: "0", transform: "translateX(-16px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        pulse_soft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.35s ease-out forwards",
        "slide-in-left": "slide-in-left 0.3s ease-out forwards",
        pulse_soft: "pulse_soft 2s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [],
};
