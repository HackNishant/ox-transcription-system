/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        ox: {
          navy: "#0f172a",
          slate: "#1e293b",
          accent: "#38bdf8",
          muted: "#94a3b8"
        }
      }
    }
  },
  plugins: []
};
