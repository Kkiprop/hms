import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        mist: "#f4f7f1",
        ink: "#0d1b1e",
        teal: "#0f766e",
        sand: "#f1e5c9",
        coral: "#c46a3f",
      },
      fontFamily: {
        sans: ["IBM Plex Sans", "sans-serif"],
        display: ["Fraunces", "serif"],
      },
      boxShadow: {
        panel: "0 18px 45px rgba(13, 27, 30, 0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
