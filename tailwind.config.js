/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        seb: {
          canvas: '#f4f6f8',
          surface: '#ffffff',
          qbox: '#eef4f9',
          meta: '#f8f9fa',
          timerBg: '#fdf0ee',
          timerBorder: '#d97062',
          taskbar: '#f1f3f5',
          green: '#1b8a5a',
          greenHover: '#157347',
          crimson: '#b91c1c',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
