"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "~/i18n/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { regionApi } from "~/apis/region-api/region-api";

interface Language {
  code: string;
  name: string;
  flagCode: string;
}

const defaultLanguage: Language = { code: "en", name: "English", flagCode: "US" };

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [languages, setLanguages] = useState<Language[]>([defaultLanguage]);

  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const response = await regionApi.getAll();
        if (response.data) {
          const apiLanguages = response.data.map((region) => ({
            code: region.languageCode,
            name: region.name,
            flagCode: region.code.toUpperCase(),
          }));
          
          // Filter out duplicates if any, and ensure EN is present
          const uniqueLanguages = [defaultLanguage, ...apiLanguages].filter(
            (lang, index, self) =>
              index === self.findIndex((t) => t.code === lang.code)
          );
          
          setLanguages(uniqueLanguages);
        }
      } catch (error) {
        console.error("Failed to fetch regions:", error);
      }
    };

    fetchRegions();
  }, []);

  const handleLanguageChange = (newLocale: string) => {
    // Use next-intl aware router to avoid duplicating locale segments
    router.replace(pathname, { locale: newLocale });
    setIsOpen(false);
  };

  const currentLanguage = languages.find((lang) => lang.code === locale) || defaultLanguage;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-all duration-200 backdrop-blur-sm"
        aria-label="Select language"
      >
        <Image 
          src={`https://flagsapi.com/${currentLanguage?.flagCode}/flat/32.png`}
          alt={currentLanguage?.name || ''}
          width={20}
          height={15}
          className="rounded-sm"
        />
        <span className="text-sm font-medium hidden sm:block">
          {currentLanguage?.name}
        </span>
        <svg
          className={`w-4 h-4 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="m19 9-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          ></div>
          <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-md rounded-xl shadow-xl border-0 z-20 overflow-hidden">
            {languages.map((language) => (
              <button
                key={language.code}
                onClick={() => handleLanguageChange(language.code)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 ${
                  locale === language.code
                    ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md"
                    : "text-gray-700 hover:text-gray-900"
                }`}
              >
                <Image 
                  src={`https://flagsapi.com/${language.flagCode}/flat/32.png`}
                  alt={language.name}
                  width={24}
                  height={18}
                  className="rounded-sm"
                />
                <span>{language.name}</span>
                {locale === language.code && (
                  <svg
                    className="w-4 h-4 ml-auto text-white"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}