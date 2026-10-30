/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFCF9',
          100: '#F7F5F0',
          200: '#F2EFE8',
          300: '#E5E2D8',
          400: '#D2CEC0',
          500: '#B2ABA0',
          600: '#8A8275',
          700: '#665F54',
          800: '#464138',
          900: '#28251F'
        },
        light: {
          bg: '#F7F5F0',
          surface: '#FAF8F3',
          card: '#FFFFFF',
          border: '#E5E2D8',
          borderStrong: '#D2CEC0',
          input: '#F2EFE8',
          muted: '#787265'
        },
        brand: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
          950: '#451A03',
        },
        dark: {
          bg: '#0B0D13',
          surface: '#12151E',
          card: '#181C28',
          border: '#242B3B',
          borderStrong: '#3B4D72',
          muted: '#7E8B9F'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Menlo', 'Monaco', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.2), 0 1px 2px -1px rgba(0, 0, 0, 0.2)',
        'elevated': '0 8px 24px -4px rgba(0, 0, 0, 0.4), 0 2px 6px -1px rgba(0, 0, 0, 0.2)',
        'glow': '0 0 20px -3px rgba(245, 158, 11, 0.35)',
        'glow-sm': '0 0 12px -2px rgba(245, 158, 11, 0.3)',
      }
    },
  },
  plugins: [],
}