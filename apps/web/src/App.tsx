import './App.css'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from './components/LanguageSwitcher'

function App() {
  const { t } = useTranslation()
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-xl w-full p-6 space-y-4">
        <h1 className="text-2xl font-semibold text-center">{t('appName')}</h1>
        <LanguageSwitcher />
        <p className="text-center text-sm text-gray-600">
          {t('nav.browse')}
        </p>
      </div>
    </div>
  )
}

export default App
