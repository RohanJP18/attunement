import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "hsl(var(--bg))",
        panel: "hsl(var(--panel))",
        panel2: "hsl(var(--panel-2))",
        border: "hsl(var(--border))",
        text: "hsl(var(--text))",
        muted: "hsl(var(--muted))",
        brand: {
          50: "#eef4ff",
          100: "#dce7ff",
          200: "#bdd0ff",
          300: "#93b2ff",
          400: "#6890ff",
          500: "#3c6bff",
          600: "#2955f0",
          700: "#2342c8",
          800: "#20389f",
          900: "#1f327e",
        },
        success: {
          500: "#16a34a",
          600: "#15803d",
        },
        warning: {
          500: "#d97706",
          600: "#b45309",
        },
        danger: {
          500: "#dc2626",
          600: "#b91c1c",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.06), 0 12px 40px rgba(15, 23, 42, 0.08)",
        glow: "0 0 0 1px rgba(99, 102, 241, 0.14), 0 20px 60px rgba(99, 102, 241, 0.16)",
      },
      backgroundImage: {
        "grid-fade":
          "radial-gradient(circle at top, rgba(59,130,246,0.10), transparent 40%), linear-gradient(to bottom, rgba(255,255,255,0.9), rgba(248,250,252,1))",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;

