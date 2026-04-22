import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ["'JetBrains Mono'", "'IBM Plex Mono'", "ui-monospace", "monospace"],
        display: ["'Space Grotesk'", "'Inter'", "system-ui", "sans-serif"],
        han: ["'Noto Sans SC'", "system-ui"]
      },
      colors: {
        ink: {
          0: "#000000",
          50: "#05050a",
          100: "#0a0a12",
          200: "#10101c",
          300: "#17172a",
          400: "#22223a",
          500: "#2f2f4a"
        },
        acid: {
          DEFAULT: "#b8ff2b",
          50: "#f1ffd9",
          100: "#d9ff8f",
          500: "#b8ff2b",
          700: "#8fd100"
        },
        plasma: {
          DEFAULT: "#ff2bd6",
          500: "#ff2bd6",
          700: "#c100a3"
        },
        cyan: {
          DEFAULT: "#2bf0ff",
          500: "#2bf0ff"
        },
        blood: "#ff3355",
        bone: "#e8e6d3",
        caution: "#ffcc00"
      },
      animation: {
        scan: "scan 6s linear infinite",
        flicker: "flicker 3.6s infinite",
        spin_slow: "spin 24s linear infinite",
        pulse_soft: "pulseSoft 3s ease-in-out infinite",
        helix: "helix 4s linear infinite",
        marquee: "marquee 40s linear infinite"
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" }
        },
        flicker: {
          "0%,19%,21%,23%,25%,54%,56%,100%": { opacity: "1" },
          "20%,22%,24%,55%": { opacity: "0.4" }
        },
        pulseSoft: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.55" }
        },
        helix: {
          "0%": { transform: "rotateY(0deg)" },
          "100%": { transform: "rotateY(360deg)" }
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" }
        }
      }
    }
  },
  plugins: []
};
export default config;
