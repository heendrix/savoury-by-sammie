/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./lib/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        magenta: "#A51662",
        pink: "#C43B83",
        blush: "#FFF0F7",
        plum: "#6E0F42",
        ink: "#2E1A26",
        muted: "#7A6672",
        line: "#F0D9E6",
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ["Montserrat", "system-ui", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};
