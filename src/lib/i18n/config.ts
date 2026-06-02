export type Locale = 'en' | 'es';

export const LOCALES: { value: Locale; label: string; native: string; flag: string }[] = [
  { value: 'en', label: 'English', native: 'English', flag: 'EN' },
  { value: 'es', label: 'Spanish', native: 'Español', flag: 'ES' },
];

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_STORAGE_KEY = 'spliteasy:locale';
