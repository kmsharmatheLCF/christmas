/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#071326',
          deep: '#061123',
          surface: '#0a192e',
          elevated: '#101f34',
        },
        gold: {
          DEFAULT: '#e2c58c',
          soft: '#f4dfb5',
          deep: '#b98b41',
        },
        crimson: {
          DEFAULT: '#a72832',
          bright: '#bb3740',
          deep: '#781927',
        },
        evergreen: {
          DEFAULT: '#103a37',
          light: '#1b5148',
          deep: '#0d302e',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
