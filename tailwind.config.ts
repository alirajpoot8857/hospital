import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          deep: "#0B3C49",
          950: "#062129",
          900: "#0B3C49",
          800: "#105061",
          700: "#16687D",
        },
        mint: {
          DEFAULT: "#3DDBB5",
          light: "#7CEAD0",
          dark: "#24B391",
        },
        coral: {
          DEFAULT: "#FF7A6B",
          light: "#FFA196",
          dark: "#E55A4B",
        },
        sand: {
          DEFAULT: "#F6F1EA",
          50: "#FBF8F4",
          100: "#F6F1EA",
          200: "#EAE1D5",
          300: "#D9CBB9",
        },
        ink: {
          DEFAULT: "#0A1A1F",
          muted: "#445B63",
        },
        night: {
          DEFAULT: "#061920",
          card: "#0B2933",
          elevated: "#113744",
        },
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "3xl": "1.75rem",
        "4xl": "2.25rem",
      },
      backgroundImage: {
        "aura-gradient":
          "linear-gradient(135deg, #0B3C49 0%, #16687D 52%, #3DDBB5 100%)",
        "aura-soft":
          "radial-gradient(circle at 20% 20%, rgba(61, 219, 181, 0.22), transparent 50%), radial-gradient(circle at 80% 30%, rgba(255, 122, 107, 0.18), transparent 45%)",
      },
      animation: {
        "float-slow": "floatSlow 9s ease-in-out infinite",
        "float-slower": "floatSlower 13s ease-in-out infinite",
        "pulse-soft": "pulseSoft 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(18px, -22px, 0) scale(1.04)" },
        },
        floatSlower: {
          "0%, 100%": { transform: "translate3d(0, 0, 0) rotate(0deg)" },
          "50%": { transform: "translate3d(-20px, 16px, 0) rotate(4deg)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.7", transform: "scale(1.06)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
