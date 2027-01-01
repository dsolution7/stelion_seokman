import type { Config } from 'tailwindcss'
import defaultTheme from 'tailwindcss/defaultTheme'

// oklch 토큰은 v3가 알파를 못 붙여 bg-destructive/10 같은 투명도 유틸이 생성되지 않는다.
// <alpha-value> 자리에 color-mix를 써서 모든 토큰이 /NN 투명도를 받게 한다
const c = (name: string) => `color-mix(in oklab, var(${name}) calc(<alpha-value> * 100%), transparent)`

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-noto-sans-kr)', ...defaultTheme.fontFamily.sans],
      },
      colors: {
        background: c('--background'),
        foreground: c('--foreground'),
        card: {
          DEFAULT: c('--card'),
          foreground: c('--card-foreground'),
        },
        popover: {
          DEFAULT: c('--popover'),
          foreground: c('--popover-foreground'),
        },
        primary: {
          DEFAULT: c('--primary'),
          foreground: c('--primary-foreground'),
        },
        secondary: {
          DEFAULT: c('--secondary'),
          foreground: c('--secondary-foreground'),
        },
        muted: {
          DEFAULT: c('--muted'),
          foreground: c('--muted-foreground'),
        },
        accent: {
          DEFAULT: c('--accent'),
          foreground: c('--accent-foreground'),
        },
        destructive: {
          DEFAULT: c('--destructive'),
        },
        border: c('--border'),
        input: c('--input'),
        ring: c('--ring'),
        chart: {
          '1': 'var(--chart-1)',
          '2': 'var(--chart-2)',
          '3': 'var(--chart-3)',
          '4': 'var(--chart-4)',
          '5': 'var(--chart-5)',
        },
        sidebar: {
          DEFAULT: c('--sidebar'),
          foreground: c('--sidebar-foreground'),
          primary: c('--sidebar-primary'),
          'primary-foreground': c('--sidebar-primary-foreground'),
          accent: c('--sidebar-accent'),
          'accent-foreground': c('--sidebar-accent-foreground'),
          border: c('--sidebar-border'),
          ring: c('--sidebar-ring'),
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        '4xl': '2rem',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
