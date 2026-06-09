import { useTranslation } from 'react-i18next';

const LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
  { code: 'uz', label: 'UZ' },
];

export default function LanguageSwitch() {
  const { i18n } = useTranslation();
  return (
    <div className="glass rounded-full p-1 flex gap-1 text-xs">
      {LANGS.map((l) => (
        <button
          key={l.code}
          onClick={() => {
            i18n.changeLanguage(l.code);
            localStorage.setItem('uno_lang', l.code);
          }}
          className={`px-3 py-1.5 rounded-full font-semibold transition ${
            i18n.language === l.code
              ? 'bg-white text-black'
              : 'text-white/70 hover:text-white'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
