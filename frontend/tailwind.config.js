/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        raise: 'var(--raise)',
        raise2: 'var(--raise2)',
        line: 'var(--line)',
        fg: 'var(--fg)',
        mute: 'var(--mute)',
        sign: 'var(--sign)',
        ink: 'var(--ink)',
        'accent-text': 'var(--accent-text)',
        late: 'var(--late)',
        ok: 'var(--ok)',
        water: 'var(--water)',
      },
      fontFamily: {
        sans: ['"Anek Latin"', 'system-ui', 'sans-serif'],
        hi: ['"Anek Devanagari"', '"Anek Latin"', 'system-ui', 'sans-serif'],
      },
      spacing: {
        s1: '4px',
        s2: '8px',
        s3: '12px',
        s4: '16px',
        s5: '24px',
        s6: '40px',
        s7: '64px',
      },
      borderRadius: {
        control: '10px',
        surface: '18px',
      },
      boxShadow: {
        panel: 'var(--shadow)',
      },
    },
  },
  plugins: [],
}
