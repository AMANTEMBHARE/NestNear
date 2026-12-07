/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14221f',
        forest: {
          50: '#eef7f4',
          100: '#d5ebe4',
          500: '#1f7a66',
          600: '#0f6b5c',
          700: '#0b5348',
          800: '#0a3f38',
        },
        clay: {
          500: '#e07a3d',
          600: '#c9652c',
        },
        sand: {
          50: '#fbf7f2',
          100: '#f3ebe1',
          200: '#e6d5c3',
        },
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 12px 40px -18px rgba(20, 34, 31, 0.28)',
      },
    },
  },
  plugins: [],
};
