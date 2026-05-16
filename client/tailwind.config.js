/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#3C3489",
        secondary: "#1D9E75",
        accent: "#FAEEDA",
        canvas: "#F9F9F9",
        ink: "#1a1a1a",
      },
    },
  },
  plugins: [],
};
