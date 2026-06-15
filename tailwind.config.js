/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Lora', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        paper: '#f5efe6',
        ink: '#2b2118',
        shelf: '#7c4a2d',
        'shelf-dark': '#5c3520',
        accent: '#b08243',
        muted: '#9b8c79',
        card: '#fffaf2',
      },
      boxShadow: {
        book: '0 1px 3px rgba(43, 33, 24, 0.12), 0 1px 2px rgba(43, 33, 24, 0.08)',
        'book-hover': '0 8px 24px rgba(43, 33, 24, 0.18)',
      },
    },
  },
  plugins: [],
}
