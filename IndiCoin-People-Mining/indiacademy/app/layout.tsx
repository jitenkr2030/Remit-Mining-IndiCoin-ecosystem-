import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Providers } from './providers'
import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'IndiAcademy - India\'s First Blockchain Education Platform',
  description: 'Learn blockchain, cryptocurrency, and IndiCoin mining through interactive courses in Hindi, English, and regional languages.',
  keywords: ['blockchain', 'cryptocurrency', 'education', 'IndiCoin', 'mining', 'Hindi', 'crypto education'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen bg-gray-50">
            <Navigation />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  )
}