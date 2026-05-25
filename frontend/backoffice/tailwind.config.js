/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#111827',
        paper: '#f8fafc',
        line: '#d9e2ec',
        accent: '#0f766e',
        warning: '#b45309',
        danger: '#b91c1c',
      },
      boxShadow: {
        panel: '0 1px 2px rgba(15, 23, 42, 0.07)',
      },
    },
  },
  plugins: [],
};
