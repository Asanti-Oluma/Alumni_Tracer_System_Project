/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        aau: {
          navy: '#0D233D',
          navyLight: '#13283fff',
          blue: '#052659',
          blueDark: '#0d243dff',
        },
      },
    },
  },
  plugins: [],
};
