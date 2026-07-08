/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7fa',
          100: '#eaeef4',
          200: '#d0dae6',
          300: '#a7bbd1',
          400: '#7798b7',
          500: '#54789d',
          600: '#415e7f',
          700: '#354d68',
          800: '#2e4157',
          900: '#1b2633',
          DEFAULT: '#354d68',
        },
        enterprise: {
          slate: '#0f172a',
          dark: '#1e293b',
          border: '#334155',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
