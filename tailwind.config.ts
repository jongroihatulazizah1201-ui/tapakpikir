import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        primary: "var(--primary)",
        "primary-pressed": "var(--primary-pressed)",
        "primary-soft": "var(--primary-soft)",
        secondary: "var(--secondary)",
        accent: "var(--accent)",
        "accent-soft": "var(--accent-soft)",
        ink: "var(--ink)",
        "ink-muted": "var(--ink-muted)",
        surface: "var(--surface)",
        "disabled-bg": "var(--disabled-bg)",
        "disabled-text": "var(--disabled-text)",
        "disabled-border": "var(--disabled-border)",
      },
      fontFamily: {
        display: ["var(--font-display)", '"Baloo 2"', "sans-serif"],
        body: ["var(--font-body)", "Nunito", "sans-serif"],
        sans: ["var(--font-body)", "Nunito", "sans-serif"],
      },
      borderRadius: {
        sm: "12px",
        md: "20px",
        lg: "28px",
        pill: "999px",
        full: "9999px",
      },
      boxShadow: {
        card: "0 5px 0 var(--secondary)",
        "card-hero": "0 5px 0 var(--accent)",
        "btn-primary": "0 4px 0 var(--primary-pressed)",
        "btn-secondary": "0 4px 0 var(--ink)",
        "btn-tertiary": "0 4px 0 var(--secondary)",
        option: "0 4px 0 var(--secondary)",
      },
    },
  },
  plugins: [],
};

export default config;
