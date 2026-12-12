/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        ink: { 950: '#07080b', 900: '#0d0f14', 800: '#14171e', 700: '#1d212b' },
        volt: { DEFAULT: '#c6ff3d', dark: '#9fd11f' },
        flame: '#ff5a36',
        ice: '#38d4ff',
        gold: '#ffc83d',
      },
    },
  },
  plugins: [],
}
