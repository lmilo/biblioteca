/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Lora', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        paper: token('paper'),
        ink: token('ink'),
        shelf: token('shelf'),
        'shelf-dark': token('shelf-dark'),
        accent: token('accent'),
        muted: token('muted'),
        card: token('card'),
        field: token('field'),
      },
      boxShadow: {
        book: '0 1px 3px rgba(43, 33, 24, 0.12), 0 1px 2px rgba(43, 33, 24, 0.08)',
        'book-hover': '0 8px 24px rgba(43, 33, 24, 0.18)',
      },
    },
  },
  plugins: [],
}
