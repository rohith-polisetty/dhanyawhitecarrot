import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        surface: "#f7f4ee",
        ink: "#1b1a18",
        brand: "#0f766e",
        accent: "#d97706"
      },
      boxShadow: {
        panel: "0 24px 50px -24px rgba(15, 23, 42, 0.3)"
      },
      borderRadius: {
        "4xl": "2rem"
      },
      fontFamily: {
        display: ["Georgia", "serif"],
        body: ["Arial", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;
