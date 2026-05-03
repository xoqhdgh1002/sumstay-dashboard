import type { Metadata } from 'next'
import '@/app/globals.css'

export const metadata: Metadata = {
  title: '섬숨쉼 대시보드',
  description: '숙박 예약 관리 대시보드',
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: '섬숨쉼' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#2E7D87" />
      </head>
      <body>{children}</body>
    </html>
  )
}
