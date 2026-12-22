import { useContext } from 'react';
import { LanguageContext, type LanguageContextValue } from './LanguageContext';

export function useTranslation(): LanguageContextValue {
  return useContext(LanguageContext);
}
