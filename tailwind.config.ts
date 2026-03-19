import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        yo: {
          bg: "#0a0f0d",
          surface: "#111a14",
          border: "rgba(61,220,132,0.12)",
          green: "#3ddc84",
          amber: "#f0a030"
        }
      },
      fontFamily: {
        sans: ["system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "monospace"]
      }
    }
  },
  plugins: []
};

export default config;

