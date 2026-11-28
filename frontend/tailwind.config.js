/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        infra: {
          bg: '#0A0F1D',
          charcoal: '#070B14',
          surface: '#0E1626',
          card: '#111C2F',
          elevated: '#172338',
          electric: '#00F0FF',
          blue: '#38BDF8',
          deepblue: '#2563EB',
          teal: '#14B8A6',
          cyan: '#06B6D4',
          orange: '#F97316',
          warning: '#FB923C',
          success: '#10B981',
          danger: '#EF4444',
          text: '#F8FAFC',
          muted: '#94A3B8',
          border: '#1E2D4A',
          'border-bright': 'rgba(0, 240, 255, 0.3)',
          'card-hover': '#16233B',
        }
      },
      boxShadow: {
        'glow-electric': '0 0 25px -5px rgba(0, 240, 255, 0.4)',
        'glow-blue': '0 0 25px -5px rgba(56, 189, 248, 0.35)',
        'glow-orange': '0 0 25px -5px rgba(249, 115, 22, 0.35)',
        'glow-emerald': '0 0 25px -5px rgba(16, 185, 129, 0.35)',
        'glow-card': '0 10px 30px -10px rgba(0, 0, 0, 0.7), 0 0 1px 1px rgba(30, 45, 74, 0.6)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      }
    },
  },
  plugins: [],
}
