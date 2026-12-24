/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dce5f2',
          200: '#c0d1e8',
          300: '#95b3d8',
          400: '#648cc5',
          500: '#416bb1',
          600: '#305394',
          700: '#274378',
          800: '#233a63',
          900: '#0f1f3d',
          950: '#0a152b',
        },
        lavender: {
          50: '#f6f5fd',
          100: '#eeecfb',
          200: '#ded9f7',
          300: '#c6bdf1',
          400: '#a998e8',
          500: '#8d74dd',
          600: '#7a55d1',
          700: '#6843b6',
          800: '#563894',
          900: '#3d2a68',
        },
      },
      boxShadow: {
        soft: '0 2px 16px -2px rgb(15 31 61 / 0.08), 0 4px 24px -4px rgb(15 31 61 / 0.06)',
        lifted: '0 8px 30px -6px rgb(15 31 61 / 0.16)',
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
