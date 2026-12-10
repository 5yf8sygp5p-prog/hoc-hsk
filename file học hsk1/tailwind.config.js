/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        hanzi: ['"Noto Serif SC"', '"Noto Sans SC"', 'serif'],
      },
      colors: {
        ink: {
          950: '#090b10',
          900: '#10141f',
          850: '#161b2a',
          800: '#1d2436',
        },
        gold: {
          300: '#fde68a',
          400: '#f5c451',
          500: '#d99b26',
          600: '#b47814',
        },
        crimson: {
          500: '#dc2626',
          600: '#b91c1c',
          700: '#991b1b',
        },
        jade: {
          400: '#34d399',
          500: '#10b981',
        },
      },
      boxShadow: {
        gold: '0 0 24px -4px rgba(245, 196, 81, 0.35)',
        crimson: '0 0 28px -4px rgba(220, 38, 38, 0.45)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0.75' },
          '70%': { transform: 'scale(1.18)', opacity: '0' },
          '100%': { transform: 'scale(1.18)', opacity: '0' },
        },
      },
      animation: {
        float: 'float 3.2s ease-in-out infinite',
        'pulse-ring': 'pulseRing 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
