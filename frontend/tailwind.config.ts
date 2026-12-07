import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F3F5F2',
        ink: '#17202A',
        moss: { DEFAULT: '#2F5D50', dark: '#22463C', light: '#E3ECE7' },
        marigold: { DEFAULT: '#E8A33D', light: '#FBEFD9' },
        line: '#D9DED8',
        muted: '#5E6A66',
        danger: '#B4413A',
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
