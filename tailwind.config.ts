import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        display: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      colors: {
        ink: {
          950: "#090D16",
          900: "#0F172A",
          800: "#1E293B",
          600: "#475569",
          400: "#94A3B8",
        },
        mint: {
          400: "#34D399",
          500: "#10B981",
          600: "#059669",
        },
        electric: {
          400: "#818CF8",
          500: "#6366F1",
          600: "#4F46E5",
        },
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(16, 185, 129, 0.35)",
        card: "0 12px 32px -12px rgba(15, 23, 42, 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
