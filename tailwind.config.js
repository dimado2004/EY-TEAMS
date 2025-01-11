/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        eyone: {
          blue: '#0066CC',
          orange: '#FF6600',
          gray: {
            dark: '#333333',
            light: '#F5F5F5'
          }
        }
      }
    },
  },
  plugins: [],
};