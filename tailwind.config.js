/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        emerald: {
          DEFAULT: '#0F6B4C',
          dark: '#0A4E38',
          light: '#E1F5EE',
        },
        gold: {
          DEFAULT: '#B8860B',
          light: '#FAEEDA',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          soft: '#F7FAF8',
          dark: '#0E1712',
          'dark-soft': '#152019',
        },
      },
      fontFamily: {
        sans: ['var(--font-cairo)', 'sans-serif'],
      },
      borderRadius: {
        xl: '14px',
        '2xl': '18px',
      },
    },
  },
  darkMode: 'class',
  plugins: [],
};
