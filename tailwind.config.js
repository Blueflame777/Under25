/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: '#FFD400',
          dark: '#0B0B0F',
          card: '#15151C',
        },
      },
    },
  },
  plugins: [],
};
