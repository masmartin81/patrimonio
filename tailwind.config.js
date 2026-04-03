/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0a0b0f',
        s1: '#12131a',
        s2: '#1a1b25',
        s3: '#222335',
        brd: '#2a2b3d',
        tx: '#e8eaf0',
        tx2: '#8b8fa3',
        tx3: '#555770',
        ac: '#6c5ce7',
        ac2: '#a29bfe',
        tl: '#00cec9',
        cr: '#fd79a8',
        am: '#fdcb6e',
        sk: '#74b9ff',
        lm: '#55efc4',
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
