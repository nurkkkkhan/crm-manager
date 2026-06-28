/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#F5F6F7",
        surface: "#FFFFFF",
        ink: "#15171A",
        slate: "#6A7077",
        hairline: "#E4E6E8",
        accent: "#F0531C",
        "accent-soft": "#FDEAE2",
        green: "#2F6F4F",
        "green-soft": "#E6F0EA",
        navy: "#34434E",
        sidebar: "#FBFBFC",
      },
      fontFamily: {
        sans: ["Geist", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "monospace"],
      },
      borderRadius: {
        sm: "6px",
        md: "10px",
        lg: "14px",
        xl: "18px",
      },
    },
  },
  plugins: [],
}
