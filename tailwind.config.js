/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['Unbounded','system-ui','sans-serif'],
        body: ['Onest','system-ui','sans-serif'],
      },
      colors: {
        green: { DEFAULT:'#1A9E34', dark:'#0D7A26' },
        teal:  { DEFAULT:'#0DB89A', dark:'#0A9280' },
        dark:  '#0D1F12',
        muted: '#5A7363',
      },
    },
  },
  plugins: [],
}
