/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,tsx,ts}'],
  theme: {
    extend: {
      colors: {
        surface: '#1a1a1a',
        border: '#2a2a2a',
        accent: '#7c3aed',
        'accent-hover': '#6d28d9',
        muted: '#888888'
      }
    }
  },
  plugins: []
}
