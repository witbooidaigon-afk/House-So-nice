import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#FFFFFF",
        surface: "#FFFFFF",
        "surface-dim": "#F7FBFF",
        "surface-container-lowest": "#FFFFFF",
        "surface-container-low": "#F4F9FD",
        "surface-container": "#ECF5FB",
        "surface-container-high": "#E2EEF7",
        "surface-container-highest": "#D4E5F2",
        "surface-bright": "#C5D9EA",
        primary: "#00BFFF",
        "primary-container": "#D8F4FF",
        "primary-fixed": "#78E1FF",
        secondary: "#9DDBFF",
        outline: "#7D9EB9",
        "outline-variant": "#C7D9E8",
        "on-surface": "#082033",
        "on-surface-variant": "#4B6A82",
        "on-primary": "#031723",
        "on-primary-container": "#082033",
        "on-background": "#082033",
        error: "#FFB4AB",
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        headline: ["var(--font-dm-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-dm-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        label: ["var(--font-dm-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        ambient: "0 24px 80px rgba(0, 0, 0, 0.18)",
      },
      letterSpacing: {
        tightest: "-0.04em",
        display: "-0.03em",
      },
    },
  },
  plugins: [],
};

export default config;
