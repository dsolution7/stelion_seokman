'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'

// next-themes가 첫 페인트 전에 <html> class를 맞추는 스크립트를 주입해 테마 깜빡임을 막는다
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  )
}
