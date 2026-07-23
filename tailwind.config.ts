import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // 岩倉パレット：石・霧・木漏れ日をイメージした落ち着いた色
        iwakura: {
          stone: "#5b6670",   // 石
          moss: "#7c8b73",    // 苔
          mist: "#eef1f0",    // 霧
          sun: "#d8c39a",     // 木漏れ日
          ink: "#2b3138",     // 墨
        },
      },
      fontFamily: {
        sans: ['"Hiragino Sans"', '"Noto Sans JP"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
