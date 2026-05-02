/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        pin: {
          red: '#e60023',
          green: '#103c25',
          'green-hover': '#0b2819',
          plum: '#211922',
          olive: '#62625b',
          sand: '#e5e5e0',
          light: '#e0e0d9',
          wash: 'hsla(60, 20%, 98%, 0.5)',
          fog: '#f6f6f3',
          focus: '#435ee5',
          border: '#91918c',
          surface: '#33332e',
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'system-ui', 'Segoe UI', 'Roboto', 'Oxygen-Sans', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        'pin': '16px',
        'pin-card': '20px',
        'pin-large': '32px',
      }
    },
  },
  plugins: [],
};
