import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display, Great_Vibes } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import { CartProvider } from '@/lib/cart-context'
import { AuthProvider } from '@/lib/auth-context'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
})

const playfair = Playfair_Display({ 
  subsets: ['latin', 'cyrillic'],
  variable: '--font-playfair',
})

// ✨ Добавляем рукописный шрифт для логотипа
const greatVibes = Great_Vibes({ 
  weight: '400',
  subsets: ['latin'],
  variable: '--font-yarn',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ThreadHub — Курсы по вязанию и изделия ручной работы',
  description: 'Уютная платформа для продажи курсов по вязанию и готовых изделий ручной работы. Создавай с теплом и любовью!',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#8B6F47',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html 
      lang="ru" 
      className={`${inter.variable} ${playfair.variable} ${greatVibes.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        <AuthProvider>
          <CartProvider>
            {children}
            <Toaster 
              position="top-right" 
              toastOptions={{
                duration: 5000,
                style: {
                  background: '#FFFBF5',
                  border: '1px solid #E8D5C4',
                  color: '#3D3229',
                },
              }}
            />
          </CartProvider>
        </AuthProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}