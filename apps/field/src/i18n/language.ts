import { create } from 'zustand';

import { en } from './messages/en';
import { ha } from './messages/ha';
import { Translator, type Language, type Messages } from './Translator';

const catalogs: Record<Language, Messages> = { en, ha };

export const languages: { value: Language; name: string }[] = [
  { value: 'en', name: 'English' },
  { value: 'ha', name: 'Hausa' },
];

export function translatorFor(language: Language): Translator {
  return new Translator(language, catalogs[language], en);
}

/** The phone's own language when the app has one for it, else English. */
export function deviceLanguage(): Language {
  const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? 'en';

  return locale.toLowerCase().startsWith('ha') ? 'ha' : 'en';
}

type LanguageState = {
  translator: Translator;
  setLanguage: (language: Language) => void;
};

export const useLanguageStore = create<LanguageState>((set) => ({
  translator: translatorFor(deviceLanguage()),
  setLanguage: (language) => set({ translator: translatorFor(language) }),
}));

/** The active translator; components re-render when the language changes. */
export function useT(): Translator {
  return useLanguageStore((state) => state.translator);
}

/** The active translator outside React, for formatting helpers. */
export function currentTranslator(): Translator {
  return useLanguageStore.getState().translator;
}
