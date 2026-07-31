/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        forest: {
          50: '#f1f7f1',
          100: '#ddeedd',
          200: '#bcddbc',
          300: '#93c393',
          400: '#67a267',
          500: '#468246',
          600: '#346734',
          700: '#2a522a',
          800: '#234123',
          900: '#1c351c',
          950: '#0f1f0f',
        },
        sand: {
          50: '#faf8f3',
          100: '#f3eee0',
          200: '#e6dcc2',
          300: '#d4c49d',
          400: '#bfa977',
          500: '#ae955c',
          600: '#9a7f4e',
          700: '#7f6641',
          800: '#695338',
          900: '#57452f',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
      },
    },
  },
  plugins: [],
};
