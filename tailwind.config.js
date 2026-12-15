/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vet: {
          green: '#059669',
          mint: '#D1FAE5',
          blue: '#0EA5E9',
          red: '#EF4444',
          yellow: '#F59E0B',
          bg: '#F8FAFC',
          dark: '#1E293B',
          gray: '#64748B',
          white: '#FFFFFF'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}