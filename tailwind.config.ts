import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: 'rgb(var(--wedding-bg) / <alpha-value>)',
        surface: 'rgb(var(--wedding-surface) / <alpha-value>)',
        'surface-alt': 'rgb(var(--wedding-surface-alt) / <alpha-value>)',
        gold: {
          DEFAULT: 'rgb(var(--wedding-gold) / <alpha-value>)',
          light: 'rgb(var(--wedding-gold-light) / <alpha-value>)',
          dark: 'rgb(var(--wedding-gold-dark) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--wedding-accent) / <alpha-value>)',
          dark: 'rgb(var(--wedding-accent-dark) / <alpha-value>)',
          soft: 'rgb(var(--wedding-accent-soft) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--wedding-text) / <alpha-value>)',
          muted: 'rgb(var(--wedding-text-muted) / <alpha-value>)',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        script: ['var(--font-script)', 'Great Vibes', 'Cormorant Garamond', 'cursive'],
        arabic: ['var(--font-arabic)', 'Amiri', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 12px 36px -16px rgba(30, 38, 33, 0.14)',
        gold: '0 10px 30px -12px rgba(197, 160, 89, 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;
