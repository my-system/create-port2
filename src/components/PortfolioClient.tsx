'use client';

import { LanguageProvider } from '../i18n/LanguageContext';
import type { Locale } from '../types/portfolio';
import { App } from '../App';

interface PortfolioClientProps {
  initialAutostart?: boolean;
  initialLocale?: Locale;
}

export function PortfolioClient({
  initialAutostart = false,
  initialLocale,
}: PortfolioClientProps) {
  return (
    <LanguageProvider initialLocale={initialLocale}>
      <App initialAutostart={initialAutostart} />
    </LanguageProvider>
  );
}
