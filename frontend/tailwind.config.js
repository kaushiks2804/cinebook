/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cinema: {
          bg: 'rgb(var(--cinema-bg) / <alpha-value>)',
          surface: 'rgb(var(--cinema-surface) / <alpha-value>)',
          card: 'rgb(var(--cinema-card) / <alpha-value>)',
          elevated: 'rgb(var(--cinema-elevated) / <alpha-value>)',
          border: 'rgb(var(--cinema-border) / <alpha-value>)',
          text: 'rgb(var(--cinema-text) / <alpha-value>)',
          muted: 'rgb(var(--cinema-muted) / <alpha-value>)',
          red: 'rgb(var(--cinema-red) / <alpha-value>)',
          redHover: 'rgb(var(--cinema-red-hover) / <alpha-value>)',
          gold: 'rgb(var(--cinema-gold) / <alpha-value>)',
          goldSoft: 'rgb(var(--cinema-gold-soft) / <alpha-value>)',
          navy: 'rgb(var(--cinema-navy) / <alpha-value>)',
          indigo: 'rgb(var(--cinema-indigo) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        cinematic: '0 14px 36px rgba(15, 23, 42, 0.12)',
        glowRed: '0 6px 22px rgba(248, 68, 100, 0.35)',
        glowGold: '0 6px 20px rgba(245, 197, 24, 0.25)',
      },
    },
  },
  plugins: [],
};
