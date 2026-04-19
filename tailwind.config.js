/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./index.tsx",
    "./App.tsx",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./utils/**/*.{js,ts,jsx,tsx}",
    "./hooks/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
        display: ['Syne', 'sans-serif'],
      },
      colors: (() => {
        const withAlpha = (variable) => `rgb(var(${variable}) / <alpha-value>)`;
        return {
          brand: {
            black: withAlpha('--color-brand-black'),
            gunmetal: withAlpha('--color-brand-gunmetal'),
            silver: withAlpha('--color-brand-silver'),
            white: withAlpha('--color-brand-white'),
            flame: withAlpha('--color-brand-flame'),
            teal: withAlpha('--color-brand-teal'),
            accent: withAlpha('--color-brand-accent'),
            dark: withAlpha('--color-brand-dark')
          },
          provider: {
            soundcloud: withAlpha('--color-provider-soundcloud'),
            bandcamp: withAlpha('--color-provider-bandcamp')
          }
        };
      })(),
      backgroundImage: {
        'noise': "url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22 opacity=%220.05%22/%3E%3C/svg%3E')",
      },
      animation: {
        'spin-slow': 'spin 12s linear infinite',
        'marquee': 'marquee 120s linear infinite',
        'marquee-reverse': 'marquee-reverse 120s linear infinite',
        'float': 'float 40s ease-in-out infinite',
        'float-delayed': 'float 50s ease-in-out infinite reverse',
        'float-subtle': 'float-subtle 30s ease-in-out infinite',
        'float-subtle-delayed': 'float-subtle 36s ease-in-out infinite reverse',
        'float-subtle-slow': 'float-subtle 44s ease-in-out infinite',
        'slide-up': 'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'zoom-in': 'zoomIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        float: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '33%': { transform: 'translate(5px, -8px)' },
          '66%': { transform: 'translate(-3px, 4px)' },
        },
        'float-subtle': {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '33%': { transform: 'translate(3px, -3px)' },
          '66%': { transform: 'translate(-2px, 2px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        zoomIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        }
      }
    }
  },
  plugins: [],
}



