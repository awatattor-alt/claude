import { useTranslation } from 'react-i18next'

const LANGS = [
  { code: 'en', label: '🇺🇸 English' },
  { code: 'ar', label: '🇮🇶 العربية' },
  { code: 'ckb', label: '🇮🇶 کوردی' },
]

export function LanguageSwitcher() {
  const { i18n } = useTranslation()

  return (
    <div className="flex gap-2 justify-center">
      {LANGS.map((l) => (
        <button
          key={l.code}
          className="px-3 py-1 text-sm border rounded hover:bg-gray-50"
          onClick={() => {
            i18n.changeLanguage(l.code)
            const html = document.documentElement
            const dir = l.code === 'ar' ? 'rtl' : 'ltr'
            html.setAttribute('lang', l.code)
            html.setAttribute('dir', dir)
          }}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}

