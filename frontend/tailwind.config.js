/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'forensic-dark': '#050508',
        'forensic-darker': '#000000',
        'forensic-subtle': '#0a0709',
        'forensic-card': '#0a080c',
        'forensic-card-hover': '#140c10',
        'forensic-border': '#2a0c12',
        'forensic-border-light': '#451019',
        'cyber-cyan': '#FF1E2D',    // Mapped to intense crimson red
        'cyber-green': '#10b981',
        'cyber-purple': '#8B0000',   // Dark blood red
        'cyber-yellow': '#f59e0b',
        'cyber-red': '#FF1E2D',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'Menlo', 'Monaco', 'Courier New', 'monospace'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px -3px rgba(255, 30, 45, 0.45)',
        'glow-green': '0 0 20px -3px rgba(16, 185, 129, 0.35)',
        'glow-red': '0 0 25px -3px rgba(255, 30, 45, 0.6)',
        'glow-purple': '0 0 20px -3px rgba(139, 0, 0, 0.4)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanner': 'scanner 2.5s ease-in-out infinite',
      },
      keyframes: {
        scanner: {
          '0%, 100%': { transform: 'translateY(0%)', opacity: '0.2' },
          '50%': { transform: 'translateY(100%)', opacity: '0.8' },
        }
      }
    },
  },
  plugins: [],
}
