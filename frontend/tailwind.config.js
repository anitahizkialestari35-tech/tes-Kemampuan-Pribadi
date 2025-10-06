// tailwind.config.js (ESM)
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2563eb",      // biru
        secondary: "#f97316",    // oranye
        success: "#10b981",      // hijau
        danger: "#ef4444",       // merah
        warning: "#facc15",      // kuning
        grayDark: "#1f2937"      // abu gelap
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      spacing: {
        '128': '32rem',
        '144': '36rem',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
      }
    },
  },
  plugins: [
    forms,
  ],
};
