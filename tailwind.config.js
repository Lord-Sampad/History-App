/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-background)',
        surface: 'var(--color-surface)',
        'surface-container': 'var(--color-surface-container)',
        'surface-container-low': 'var(--color-surface-container-low)',
        'surface-container-high': 'var(--color-surface-container-high)',
        'surface-container-lowest': 'var(--color-surface-container-lowest)',
        primary: 'var(--color-primary)',
        'on-primary': 'var(--color-on-primary)',
        'primary-container': 'var(--color-primary-container)',
        'on-primary-container': 'var(--color-on-primary-container)',
        'secondary-container': 'var(--color-secondary-container)',
        'on-surface': 'var(--color-on-surface)',
        'on-surface-variant': 'var(--color-on-surface-variant)',
        'on-surface-subtle': 'var(--color-on-surface-subtle)',
        outline: 'var(--color-outline)',
        'outline-variant': 'var(--color-outline-variant)',
        
        'surface-container-low-border': 'var(--color-surface-container-low-border)',
        'badge-container-bg': 'var(--color-badge-container-bg)',
        'badge-border': 'var(--color-badge-border)',
        'button-border': 'var(--color-button-border)',
        'appbar-bg': 'var(--color-appbar-bg)',
        'appbar-border': 'var(--color-appbar-border)',
        'bottombar-bg': 'var(--color-bottombar-bg)',
        'bottombar-border': 'var(--color-bottombar-border)',
      },
      fontFamily: {
        sans: 'var(--font-sans)',
        serif: 'var(--font-serif)',
      }
    },
  },
  plugins: [],
};
