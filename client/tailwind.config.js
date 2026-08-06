/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        bg: {
          primary:   '#0a0a0f',
          secondary: '#111118',
          tertiary:  '#16161f',
          card:      '#1a1a26',
          hover:     '#1e1e2e',
        },
        border: {
          subtle: '#ffffff0d',
          muted:  '#ffffff18',
          strong: '#ffffff2e',
        },
        accent: {
          DEFAULT: '#7c3aed',
          light:   '#8b5cf6',
          lighter: '#a78bfa',
          glow:    '#7c3aed33',
        },
        indigo: {
          500: '#6366f1',
          400: '#818cf8',
        },
        emerald: {
          500: '#10b981',
          400: '#34d399',
        },
        amber: {
          500: '#f59e0b',
          400: '#fbbf24',
        },
        violet: {
          500: '#8b5cf6',
          400: '#a78bfa',
        },
        text: {
          primary:   '#f1f0ff',
          secondary: '#a09dc8',
          muted:     '#6b6898',
          dimmed:    '#4a4870',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-card':   'linear-gradient(135deg, #1a1a26, #111118)',
        'gradient-accent': 'linear-gradient(135deg, #7c3aed, #6366f1)',
      },
      boxShadow: {
        'card':       '0 0 0 1px rgba(255,255,255,0.05), 0 4px 24px rgba(0,0,0,0.4)',
        'card-hover': '0 0 0 1px rgba(139,92,246,0.3), 0 8px 40px rgba(124,58,237,0.2)',
        'glow':       '0 0 20px rgba(124,58,237,0.3)',
        'glow-sm':    '0 0 10px rgba(124,58,237,0.2)',
      },
      animation: {
        'fade-in':    'fadeIn 0.3s ease-out',
        'slide-up':   'slideUp 0.4s ease-out',
        'slide-in':   'slideIn 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer':    'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: '0' },                    to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideIn: { from: { opacity: '0', transform: 'translateX(-12px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        shimmer: { from: { backgroundPosition: '-200% 0' },   to: { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [],
};
