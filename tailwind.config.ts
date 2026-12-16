import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#090D14",
        panel: "#101722",
        line: "#202B39",
        muted: "#8B98A9",
        cyan: "#6CE5E8",
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 50px rgba(108, 229, 232, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
