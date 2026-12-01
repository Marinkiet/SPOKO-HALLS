/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#101014',
        charcoal: '#19191F',
        aubergine: '#29213D',
        gold: '#B99A65',
        ivory: '#E9E3D8',
        grey: '#85818B',
        alert: '#E07A6A',
        wax: '#7a1f2b',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        label: ['Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
