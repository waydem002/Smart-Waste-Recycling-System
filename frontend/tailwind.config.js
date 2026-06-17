// tailwind.config.js

export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],

  theme: {
    extend: {
      colors: {
        surface: '#0B1120',
        panel: '#111827',
        neon: '#34d399',
        glow: '#6ee7b7',
      },

      boxShadow: {
        glow: '0 0 40px rgba(52,211,153,0.35)',
        glass: '0 8px 32px rgba(0,0,0,0.35)',
        neon: '0 0 30px rgba(52,211,153,0.45)',
      },

      backdropBlur: {
        xs: '2px',
      },

      animation: {
        float: 'float 6s ease-in-out infinite',
        pulseSlow: 'pulseSlow 4s ease-in-out infinite',
        scan: 'scan 3s linear infinite',
        shimmer: 'shimmer 2.5s infinite',
        orbit: 'orbit 12s linear infinite',
        fadeUp: 'fadeUp 0.7s ease forwards',
        glowPulse: 'glowPulse 2s ease-in-out infinite',
      },

      keyframes: {
        float: {
          '0%,100%': {
            transform: 'translateY(0px)',
          },
          '50%': {
            transform: 'translateY(-10px)',
          },
        },

        pulseSlow: {
          '0%,100%': {
            opacity: 0.5,
          },
          '50%': {
            opacity: 1,
          },
        },

        scan: {
          '0%': {
            transform: 'translateY(-100%)',
          },
          '100%': {
            transform: 'translateY(400%)',
          },
        },

        shimmer: {
          '0%': {
            backgroundPosition: '-200% 0',
          },
          '100%': {
            backgroundPosition: '200% 0',
          },
        },

        orbit: {
          from: {
            transform: 'rotate(0deg)',
          },
          to: {
            transform: 'rotate(360deg)',
          },
        },

        fadeUp: {
          from: {
            opacity: 0,
            transform: 'translateY(20px)',
          },
          to: {
            opacity: 1,
            transform: 'translateY(0)',
          },
        },

        glowPulse: {
          '0%,100%': {
            boxShadow:
              '0 0 20px rgba(52,211,153,0.3)',
          },
          '50%': {
            boxShadow:
              '0 0 50px rgba(52,211,153,0.7)',
          },
        },
      },
    },
  },

  plugins: [],
}