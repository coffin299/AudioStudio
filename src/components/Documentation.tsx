import { useI18n } from '../i18n/useI18n'

export function Documentation() {
  const { t } = useI18n()

  return (
    <section className="panel docs">
      <h1>{t('docs.title')}</h1>
      <h2>{t('docs.usageTitle')}</h2>
      <p>{t('docs.usage')}</p>
      <h2>{t('docs.formatTitle')}</h2>
      <p>{t('docs.format')}</p>
      <h2>{t('docs.privacyTitle')}</h2>
      <p>{t('docs.privacy')}</p>
      <h2>{t('docs.browserTitle')}</h2>
      <p>{t('docs.browser')}</p>
      <h2>{t('docs.mobileTitle')}</h2>
      <p>{t('docs.mobile')}</p>
      <h2>{t('docs.seoTitle')}</h2>
      <p>{t('docs.seo')}</p>
    </section>
  )
}
