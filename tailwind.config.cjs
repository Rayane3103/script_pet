/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'media',
  content: [
    './public/index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          light: '#ffffff',
          dark: '#0b0f17'
        },
        text: {
          light: '#0f172a',
          dark: '#e2e8f0'
        },
        brand: {
          DEFAULT: '#5b7eff',
          600: '#4c6aff',
          700: '#3d56e0'
        }
      },
      boxShadow: {
        soft: '0 10px 30px rgba(2, 6, 23, 0.08)'
      },
      borderRadius: {
        xl: '1rem'
      }
    }
  },
  plugins: []
}


