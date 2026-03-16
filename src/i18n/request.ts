import { getRequestConfig } from "next-intl/server";
import { routing } from "~/i18n/routing";

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  // Ensure locale is valid string
  if (!locale) {
    locale = routing.defaultLocale;
  }

  let messages;
  try {
    messages = (await import(`../../messages/${locale}.json`)).default;
  } catch (error) {
    // Fallback to default locale if message file doesn't exist
    locale = routing.defaultLocale;
    messages = (await import(`../../messages/${locale}.json`)).default;
  }

  return {
    locale,
    messages,
  };
});