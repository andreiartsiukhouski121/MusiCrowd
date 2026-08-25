import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', weight: ['400', '500', '600'] })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', weight: ['700', '800'] })

export const metadata: Metadata = {
  title: 'MusicCrawd',
  description: 'Crowd-voted background music for public venues.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`h-full antialiased ${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head></head>
      <body
        className="min-h-full flex flex-col bg-stone-50 text-zinc-900 dark:bg-stone-950 dark:text-zinc-100"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  )
}
