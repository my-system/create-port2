import { PortfolioClient } from '@/src/components/PortfolioClient';
import type { Locale } from '@/src/types/portfolio';

type SearchParams = Promise<{
  autostart?: string | string[];
  lang?: string | string[];
}>;

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const autostartParam = Array.isArray(params.autostart) ? params.autostart[0] : params.autostart;
  const langParam = Array.isArray(params.lang) ? params.lang[0] : params.lang;

  const initialAutostart = autostartParam === '1';
  const normalizedLang = langParam?.toLowerCase();
  const initialLocale: Locale | undefined =
    normalizedLang === 'id' || normalizedLang === 'en' ? normalizedLang : undefined;

  return (
    <PortfolioClient
      initialAutostart={initialAutostart}
      initialLocale={initialLocale}
    />
  );
}
