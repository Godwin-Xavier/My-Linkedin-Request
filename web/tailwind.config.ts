import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1280px" }
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"]
      },
      colors: {
        bg: {
          base: "rgb(8 10 14)",
          surface: "rgb(13 16 22)",
          raised: "rgb(18 22 30)",
          overlay: "rgb(24 28 38)"
        },
        line: {
          subtle: "rgb(28 33 44)",
          DEFAULT: "rgb(38 44 58)",
          strong: "rgb(58 66 84)"
        },
        ink: {
          subtle: "rgb(120 130 150)",
          muted: "rgb(160 170 188)",
          DEFAULT: "rgb(225 230 240)",
          strong: "rgb(245 247 252)"
        },
        accent: {
          50: "#eef4ff",
          100: "#dbe6ff",
          200: "#bfd2ff",
          300: "#94b3ff",
          400: "#6388ff",
          500: "#3b63ff",
          600: "#2747f0",
          700: "#1f37cc",
          800: "#1f31a3",
          900: "#1f2f80",
          DEFAULT: "#3b63ff"
        },
        success: {
          DEFAULT: "#22c55e",
          soft: "rgba(34, 197, 94, 0.12)"
        },
        warn: {
          DEFAULT: "#f59e0b",
          soft: "rgba(245, 158, 11, 0.12)"
        },
        danger: {
          DEFAULT: "#ef4444",
          soft: "rgba(239, 68, 68, 0.12)"
        }
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 18px 48px -24px rgba(0,0,0,0.6)",
        glow: "0 0 0 1px rgba(59,99,255,0.35), 0 12px 40px -8px rgba(59,99,255,0.45)"
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(to bottom, rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.02) 1px, transparent 1px)",
        "radial-fade":
          "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(59,99,255,0.18), transparent 70%)"
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" }
        },
        pulseDot: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" }
        }
      },
      animation: {
        "fade-up": "fade-up 240ms ease-out both",
        shimmer: "shimmer 1.6s infinite",
        "pulse-dot": "pulseDot 1.6s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
