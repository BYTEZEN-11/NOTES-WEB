import { useI18n } from '../../shared/i18n.js';

export default function LanguagePicker() {
  const { lang, setLang, supported } = useI18n();
  return (
    <select className="lang-picker" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language">
      {supported.map((l) => (
        <option key={l} value={l}>{l.toUpperCase()}</option>
      ))}
    </select>
  );
}