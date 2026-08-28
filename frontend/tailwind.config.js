/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ledger: {
          bg: '#12161C',
          panel: '#1B2129',
          panelDark: '#161B22',
          border: '#2A3038',
          borderLight: '#363D47',
          safe: '#3F7859',
          safeLight: '#5DA67D',
          safeBg: 'rgba(63, 120, 89, 0.12)',
          review: '#B8433A',
          reviewLight: '#DF6358',
          reviewBg: 'rgba(184, 67, 58, 0.14)',
          brass: '#C9A227',
          brassLight: '#D8B238',
          brassBg: 'rgba(201, 162, 39, 0.12)',
          text: '#E6E9EE',
          muted: '#9AA3AF',
          dim: '#677180',
        }
      },
      fontFamily: {
        serif: ['Fraunces', 'Roboto Slab', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', '"JetBrains Mono"', 'monospace'],
      }
    },
  },
  plugins: [],
}
