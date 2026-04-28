/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#0b1020",
        panel: "#121a2e",
        accent: "#44d7b6"
      },
      boxShadow: {
        glow: "0 0 30px rgba(68, 215, 182, 0.15)"
      }
    }
  },
  plugins: []
};
