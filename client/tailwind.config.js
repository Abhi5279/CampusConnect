/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: 'var(--color-primary)',
          dark: 'var(--color-primary-dark)',
          light: '#8D2447',
        },
        burgundy: {
          DEFAULT: 'var(--color-primary-dark)',
        },
        royal: {
          DEFAULT: 'var(--color-accent)',
          soft: 'var(--color-accent-soft)',
        },
        charcoal: {
          DEFAULT: 'var(--color-text-main)',
        },
        purplegray: {
          DEFAULT: 'var(--color-text-muted)',
        },
        warmbg: {
          DEFAULT: 'var(--color-bg-warm)',
        },
        status: {
          success: 'var(--color-status-success)',
          warning: 'var(--color-status-warning)',
          error: 'var(--color-status-error)',
        },
      },
      boxShadow: {
        card: 'var(--shadow-sm)',
        hover: 'var(--shadow-md)',
        popover: 'var(--shadow-lg)',
      },
    },
  },
  plugins: [],
};
