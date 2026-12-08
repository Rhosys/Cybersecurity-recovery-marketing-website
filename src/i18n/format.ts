import type { Lang } from '../config/site';

const locale: Record<Lang, string> = { de: 'de-CH', en: 'en-GB' };

/** 64733 → "64’733" (de-CH) / "64,733" (en). */
export const num = (value: number, lang: Lang): string => new Intl.NumberFormat(locale[lang]).format(value);

/** Swiss style percent with a no-break space: "29 %" / "29%". */
export const pct = (value: number, lang: Lang): string =>
  lang === 'de' ? `${num(value, lang)}\u00A0%` : `${num(value, lang)}%`;

export const date = (value: Date, lang: Lang): string =>
  new Intl.DateTimeFormat(locale[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' }).format(value);

export const isoDate = (value: Date): string => value.toISOString().slice(0, 10);

/** Minutes → "30 Minuten" / "30 minutes". */
export const minutes = (value: number, lang: Lang): string => (lang === 'de' ? `${value} Minuten` : `${value} minutes`);
