/**
 * Format currency based on locale
 *
 * @param amount - Amount to format
 * @param locale - Locale (en, id, ms)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number, locale: string = "en"): string {
  // Configuration for each locale
  const currencyConfig: Record<string, { currency: string; locale: string }> = {
    en: { currency: "MYR", locale: "en-MY" },
    id: { currency: "IDR", locale: "id-ID" },
    ms: { currency: "MYR", locale: "ms-MY" },
  };

  const config = currencyConfig[locale] || currencyConfig.en;

  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format currency without symbol (for display with custom symbol)
 *
 * @param amount - Amount to format
 * @param locale - Locale (en, id, ms)
 * @returns Formatted number string without currency symbol
 */
export function formatNumber(amount: number, locale: string = "en"): string {
  const localeMap: Record<string, string> = {
    en: "en-MY",
    id: "id-ID",
    ms: "ms-MY",
  };

  return new Intl.NumberFormat(localeMap[locale] || localeMap.en, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
