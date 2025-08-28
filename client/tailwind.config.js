/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        teal: {
          400: '#2dd4bf',
          600: '#0d9488',
        },
        wisdom: {
          400: '#8b5cf6',
        },
        midnight: {
          400: '#64748b',
          500: '#475569',
          800: '#1e293b',
        }
      }
    },
  },
  plugins: [],
}