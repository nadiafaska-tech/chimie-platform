import React, { createContext, useContext, useState } from 'react';
import translations from '../translations';

const LanguageContext = createContext();

// Discipline FR names → translation key suffix
const DISC_KEY = {
  'Chimie Générale':    'Chimie_Générale',
  'Chimie Organique':   'Chimie_Organique',
  'Chimie Inorganique': 'Chimie_Inorganique',
  'Chimie Analytique':  'Chimie_Analytique',
  'Chimie Physique':    'Chimie_Physique',
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('chemLang') || 'fr');

  const toggle = () => {
    setLang(prev => {
      const next = prev === 'fr' ? 'en' : 'fr';
      localStorage.setItem('chemLang', next);
      return next;
    });
  };

  // Main translation function
  const t = (key) => translations[lang]?.[key] ?? translations.fr[key] ?? key;

  // Translate a French discipline name to display label
  const tDisc = (frName) => {
    const suffix = DISC_KEY[frName];
    return suffix ? t(`disc_${suffix}`) : frName;
  };

  // Translate the short description of a discipline
  const tDiscDesc = (frName) => {
    const suffix = DISC_KEY[frName];
    return suffix ? t(`disc_desc_${suffix}`) : '';
  };

  // Translate resource type (cours / exercice / examen / qcm)
  const tType = (type) => t(`rtype_${type}`);

  // Date locale string for toLocaleDateString
  const dateLocale = t('date_locale');

  return (
    <LanguageContext.Provider value={{ lang, toggle, t, tDisc, tDiscDesc, tType, dateLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
