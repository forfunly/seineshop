import {Link} from 'react-router';
import {wholesaleContactPath} from '~/lib/contact';
import {useLocale} from '~/lib/i18n';

const title = 'Wholesale Mobile Accessories';
const description = 'Ask Seine Shop about buying mobile accessories in bulk or request a quote for a specific product and variant.';

export function loader() {
  return {page: {title, description}};
}

export default function Wholesale() {
  const {t, localize} = useLocale();
  return (
    <div className="navigation-page">
      <nav className="navigation-breadcrumb" aria-label={t('Breadcrumb')}>
        <Link to={localize('/')}>{t('Home')}</Link> / <span aria-current="page">{t('Wholesale')}</span>
      </nav>
      <header className="navigation-hero">
        <h1>{t(title)}</h1>
        <p>{t(description)}</p>
      </header>
      <section aria-labelledby="wholesale-start">
        <h2 id="wholesale-start">{t('Get Started')}</h2>
        <div className="help-contact-cards">
          <article>
            <h3>{t('Still choosing products?')}</h3>
            <p>{t('Tell us what you are looking for, the estimated quantity, and where the order would ship. You do not need a SKU to inquire.')}</p>
            <Link className="navigation-button" to={localize(wholesaleContactPath)}>{t('Send a wholesale inquiry')}</Link>
          </article>
          <article>
            <h3>{t('Know which item you need?')}</h3>
            <p>{t('Open the product page, select a variant, and use Request a quote in the wholesale and customization section.')}</p>
            <Link className="navigation-button" to={localize('/collections')}>{t('Browse collections')}</Link>
          </article>
        </div>
      </section>
      <section className="help-content" aria-labelledby="wholesale-packaging"><h2 id="wholesale-packaging">{t('Packaging & Labelling')}</h2><p>{t('Discuss branded packaging samples, production or customer-specified label printing and application.')}</p><Link className="navigation-button" to={localize('/labeling-and-packaging-service')}>{t('Explore packaging and labelling')}</Link></section>
    </div>
  );
}
