/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: {
      xs: '320px',
      sm: '480px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
    },
    extend: {
      colors: {
        uno: {
          red: '#E63946',
          yellow: '#FFD166',
          green: '#06D6A0',
          blue: '#118AB2',
          black: '#0B0F19',
        },
        neon: {
          pink: '#FF2E97',
          cyan: '#00F0FF',
          purple: '#A855F7',
          lime: '#BFFF00',
        },
      },
      fontFamily: {
        display: ['"Orbitron"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        'neon-pink': '0 0 12px #FF2E97, 0 0 30px #FF2E97, 0 0 60px #FF2E97',
        'neon-cyan': '0 0 12px #00F0FF, 0 0 30px #00F0FF',
        'neon-lime': '0 0 12px #BFFF00, 0 0 30px #BFFF00',
        'card-3d': '0 10px 30px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.08)',
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
