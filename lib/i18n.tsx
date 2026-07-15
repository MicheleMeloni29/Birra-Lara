"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import enMessages from "@/messages/en.json";
import itMessages from "@/messages/it.json";

const STORAGE_KEY = "birra-lara-locale";

const dictionaries = {
  en: enMessages,
  it: itMessages,
} as const;

export type Locale = keyof typeof dictionaries;
export type Messages = typeof itMessages;
export const DEFAULT_LOCALE: Locale = "it";

type I18nContextValue = {
  locale: Locale;
  messages: Messages;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.cookie = `${STORAGE_KEY}=${locale}; path=/; max-age=31536000; samesite=lax`;
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      messages: dictionaries[locale],
      setLocale: setLocaleState,
      toggleLocale: () =>
        setLocaleState((currentLocale) =>
          currentLocale === "it" ? "en" : "it"
        ),
    }),
    [locale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }

  return context;
}
