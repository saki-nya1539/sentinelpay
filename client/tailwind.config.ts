import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#DC2626",
        ink: "#1C1E26",
        muted: "#8A8F98",
        high: "#DC2626",
        medium: "#D97706",
        low: "#65A30D",
      },
    },
  },
  plugins: [],
};
export default config;
