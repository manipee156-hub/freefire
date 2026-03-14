/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        body: ['Syne', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        flame: {
          DEFAULT: '#FF4500',
          light: '#FF6B35',
          dark: '#CC3700',
        },
        gold: {
          DEFAULT: '#FFD700',
          light: '#FFE44D',
          dark: '#CCA800',
        },
        void: {
          950: '#050507',
          900: '#08090F',
          800: '#0D0F1A',
          700: '#131525',
          600: '#1A1D30',
        },
      },
      animation: {
        'flicker': 'flicker 3s linear infinite',
        'ember': 'ember 4s ease-in-out infinite',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'float': 'float 5s ease-in-out infinite',
      },
      keyframes: {
        flicker: {
          '0%,19%,21%,23%,25%,54%,56%,100%': { opacity: '1', textShadow: '0 0 10px #FF4500, 0 0 20px #FF4500, 0 0 40px #FF4500' },
          '20%,24%,55%': { opacity: '0.6', textShadow: 'none' },
        },
        ember: {
          '0%,100%': { boxShadow: '0 0 10px #FF4500, 0 0 20px #FF4500' },
          '50%': { boxShadow: '0 0 20px #FF6B35, 0 0 40px #FF4500, 0 0 60px #FF4500' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%,100%': { boxShadow: '0 0 5px #FFD700, 0 0 15px #FFD700' },
          '50%': { boxShadow: '0 0 15px #FFD700, 0 0 30px #FFD700, 0 0 60px rgba(255,215,0,0.3)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      backgroundImage: {
        'fire-gradient': 'linear-gradient(135deg, #FF4500 0%, #FF6B35 50%, #FFD700 100%)',
        'dark-mesh': 'radial-gradient(ellipse at 20% 50%, rgba(255,69,0,0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(255,215,0,0.05) 0%, transparent 50%)',
      },
    },
  },
  plugins: [],
}
