/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F3EDE2',
        'paper-deep': '#E8E0D0',
        cream: '#FBF8F1',
        ink: '#1B1815',
        'ink-soft': '#3F3933',
        stone: '#6D645A',
        rule: '#D5CBB9',
        terracotta: '#C4452C',
        'terracotta-dark': '#9E331F',
        pine: '#233D31',
        'pine-light': '#315243',
        ochre: '#C98B22',
        'ochre-soft': '#F3E3C2',
        cobalt: '#26408B',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        press: '3px 3px 0px #1B1815',
        'press-sm': '2px 2px 0px #1B1815',
        'press-pine': '3px 3px 0px #233D31',
        'press-terra': '3px 3px 0px #C4452C',
        slip: '6px 8px 0px rgba(27, 24, 21, 0.08)',
      },
    },
  },
  plugins: [],
};
