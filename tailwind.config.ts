import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        buy: {
          DEFAULT: "#16a34a",
          light: "#dcfce7",
        },
        warn: {
          DEFAULT: "#dc2626",
          light: "#fee2e2",
        },
      },
    },
  },
  plugins: [],
};

export default config;
