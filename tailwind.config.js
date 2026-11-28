/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './index.tsx', './{app,presentation,domain,data}/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        rule: 'rgb(var(--c-rule) / <alpha-value>)',
        brand: { DEFAULT: 'rgb(var(--c-brand) / <alpha-value>)', deep: 'rgb(var(--c-brand-deep) / <alpha-value>)' },
        leaf: { DEFAULT: 'rgb(var(--c-leaf) / <alpha-value>)', deep: 'rgb(var(--c-leaf-deep) / <alpha-value>)' },
        night: 'rgb(var(--c-night) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'sans-serif'],
        sans: ['"Public Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
