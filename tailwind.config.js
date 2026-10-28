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
          bg: '#F8FAFC',
          surface: '#FFFFFF',
          card: '#FFFFFF',
          border: '#E2E8F0',
          borderStrong: '#CBD5E1',
          input: '#F1F5F9',
          muted: '#64748B'
        },
        brand: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
          950: '#172554',
        },
        dark: {
          bg: '#0A0E1A',
          surface: '#111827',
          card: '#192237',
          border: '#25324E',
          borderStrong: '#3B4D72',
          muted: '#8899B5'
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
        'glow': '0 0 20px -3px rgba(37, 99, 235, 0.35)',
        'glow-sm': '0 0 12px -2px rgba(37, 99, 235, 0.3)',
      }
    },
  },
  plugins: [],
}