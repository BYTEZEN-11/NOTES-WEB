import { useState, useEffect, useCallback } from 'react';
import { tryImport } from './optional.js';

const messages = {
  en: { common: { save: 'Save', cancel: 'Cancel', delete: 'Delete', create: 'Create', edit: 'Edit', search: 'Search' } },
  es: { common: { save: 'Guardar', cancel: 'Cancelar', delete: 'Eliminar', create: 'Crear', edit: 'Editar', search: 'Buscar' } },
  fr: { common: { save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', create: 'Créer', edit: 'Modifier', search: 'Rechercher' } },
  hi: { common: { save: 'सहेजें', cancel: 'रद्द करें', delete: 'हटाएं', create: 'बनाएं', edit: 'संपादित करें', search: 'खोजें' } },
};

function tSync(lang, key) {
  const [cat, sub] = String(key).split('.');
  return (messages[lang]?.[cat]?.[sub]) || messages.en[cat][sub] || key;
}

export function useI18n() {
  const [lang, setLangState] = useState(() => {
    try { return window.localStorage.getItem('notes_lang') || 'en'; } catch { return 'en'; }
  });

  const setLang = useCallback((l) => {
    setLangState(l);
    try { window.localStorage.setItem('notes_lang', l); } catch {}
  }, []);

  const t = useCallback((key) => tSync(lang, key), [lang]);

  useEffect(() => {
    (async () => {
      const i18next = await tryImport('i18next');
      const reactI18next = await tryImport('react-i18next');
      if (i18next && reactI18next) {
        try {
          if (!i18next.default?.isInitialized) {
            await i18next.default.init({
              lng: lang,
              fallbackLng: 'en',
              resources: Object.fromEntries(
                Object.entries(messages).map(([k, v]) => [k, { translation: v }])
              ),
              interpolation: { escapeValue: false },
            });
          }
        } catch {}
      }
    })();
  }, [lang]);

  return { lang, setLang, t, supported: Object.keys(messages) };
}

export default useI18n;