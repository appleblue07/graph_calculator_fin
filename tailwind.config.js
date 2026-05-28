/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        dark: { 800: '#1a1a2e', 900: '#0f0f1a', 700: '#252547' },
        accent: { blue: '#4f8ff7', purple: '#a855f7', green: '#22c55e', orange: '#f59e0b' }
      }
    },
  },
  plugins: [],
}
