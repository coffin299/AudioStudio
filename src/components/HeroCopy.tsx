import { useI18n } from '../i18n/useI18n'

export function HeroCopy() {
  const { t } = useI18n()

  return (
    <section className="hero">
      <p className="hero-kicker">{t('hero.kicker')}</p>
      <h1>{t('hero.sub')}</h1>
      <p className="hero-effects">{t('hero.effects')}</p>
      <p className="hero-pitch">{t('hero.pitch')}</p>

      <div className="privacy-card">
        <h2>{t('copy.title')}</h2>
        <p className="privacy-lead">{t('copy.lead')}</p>
        <p>{t('copy.note')}</p>
        <div className="badge-row">
          <span className="badge accent">{t('copy.badgeClient')}</span>
          <span className="badge">{t('copy.badgeFree')}</span>
          <span className="badge">{t('copy.badgeOss')}</span>
        </div>
      </div>

      <div className="privacy-detail">
        <h2>{t('hero.privacyTitle')}</h2>
        <p>{t('hero.privacyBody')}</p>
        <ul>
          <li>{t('hero.point1')}</li>
          <li>{t('hero.point2')}</li>
          <li>{t('hero.point3')}</li>
          <li>{t('hero.point4')}</li>
        </ul>
        <p className="note">{t('hero.networkNote')}</p>
      </div>
    </section>
  )
}
