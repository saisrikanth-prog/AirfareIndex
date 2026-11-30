/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aviation: {
          950: '#060B18', // Deepest midnight void
          900: '#0B132B', // Deep navy hero background
          850: '#111C3D', // Elevated card navy
          800: '#1C2541', // Card border / dark surface
          700: '#2A3B66',
          600: '#3A4F82',
        },
        electric: {
          400: '#38BDF8',
          500: '#2563EB',
          600: '#1D4ED8',
        },
        tealAccent: {
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glow-blue': '0 0 25px -5px rgba(37, 99, 235, 0.25)',
        'glow-teal': '0 0 25px -5px rgba(20, 184, 166, 0.25)',
        'card-elevated': '0 10px 30px -10px rgba(0, 0, 0, 0.5)',
      }
    },
  },
  plugins: [],
}
