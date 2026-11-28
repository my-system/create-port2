import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#0A0A0B',
};

export const metadata: Metadata = {
  title: 'YUSUF — Creative Developer, UI/UX Designer & Statistician (B.Stat)',
  description:
    "35mm Anamorphic Cinema & Director's Studio portfolio of Yusuf (B.Stat) — UI/UX Designer, Creative Frontend Developer & Data Architect based in Palu, Indonesia serving global & B2B clients.",
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    title: 'YUSUF — Creative Developer, UI/UX Designer & Statistician (B.Stat)',
    description:
      "35mm Anamorphic Cinema & Director's Studio portfolio of Yusuf (B.Stat) — UI/UX Designer, Creative Frontend Developer & Data Architect based in Palu, Indonesia serving global & B2B clients.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'YUSUF — Creative Developer, UI/UX Designer & Statistician (B.Stat)',
    description:
      "35mm Anamorphic Cinema & Director's Studio portfolio of Yusuf (B.Stat) — UI/UX Designer, Creative Frontend Developer & Data Architect based in Palu, Indonesia serving global & B2B clients.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${instrumentSerif.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#0A0A0B] text-[#F4F1EA] antialiased selection:bg-[#D98A3C]/30 selection:text-[#F4F1EA]"
      >
        {children}
      </body>
    </html>
  );
}
