/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./context/**/*.{js,jsx,ts,tsx}",
    "./utils/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#486A34",
          100: "#ECF0E9",
          200: "#C8D5BB",
          300: "#A3B78F",
          400: "#BED5A7",
          500: "#B9D1A2",
          600: "#CCE3B5",
          700: "#F7FFEF",
          800: "#D3E1C6",
          900: "#EFF4EB",
        },
        secondary: {
          DEFAULT: "#DBD5CD",
          100: "#FCF1E4",
          200: "#FFFCF8",
          300: "#FDF5EB",
        },
        black: {
          DEFAULT: "#000",
          100: "#1E1E2D",
          200: "#232533",
          300: "#2A2A3D",
        },
        white: {
          DEFAULT: "#FFF",
          100: "#F9F9F9",
          200: "#F0F0F0",
          300: "#E6E6E6",
        },
        gray: {
          DEFAULT: "#D3D3D3",
        },
        gold: {
          DEFAULT: "#D1B026",
        },
        tabbar: {
          DEFAULT: "#B9D1A2",
        },
        whatsapp: {
          DEFAULT: "#25D366",
        },
      },
      spacing: {
        container: "30px",
      },
      borderRadius: {
        input: "15px",
        button: "30px",
      },
      fontFamily: {
        jostRegular: "Jost-Regular", // 400
        jostMedium: "Jost-Medium", // 500
        jostBold: "Jost-Bold", // 700
        alfredinoSemirounded: "Alfredino-Semirounded",
      },
    },
  },
  plugins: [],
};
