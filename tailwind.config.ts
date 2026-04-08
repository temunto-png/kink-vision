import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#130f0f",
        dusk: "#251b1d",
        flare: "#ff775b",
        sand: "#f4ede6",
        blush: "#ffe5db",
      },
      boxShadow: {
        glow: "0 24px 60px rgba(255, 119, 91, 0.18)",
      },
      backgroundImage: {
        "hero-grid":
          "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};

export default config;
