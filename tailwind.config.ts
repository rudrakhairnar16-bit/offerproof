/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "media",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14213D",
        paper: "#F7F9FC",
        brand: "#2457D6",
        danger: "#C62828",
        warn: "#A86200",
        ok: "#1F7A4D",
      },
      fontFamily: {
        display: ["Bricolage Grotesque", "system-ui", "sans-serif"],
        body: ["Anek Latin", "Anek Devanagari", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};