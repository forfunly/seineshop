import {MarketSelector} from '~/components/MarketSelector';
import {useLocale} from '~/lib/i18n';
import {Link} from 'react-router';
export function Footer() {
  const {t, localize} = useLocale();
  return (
    <footer className="market-footer aligned-footer">
      <div className="aligned-footer-content">
      <div className="footer-columns">
        <div className="footer-contact-column">
          <Link className="brand" to={localize('/')}>
            {t('seine')}
            <span>{t('shop')}</span>
          </Link>
          <p>
            {t('Thoughtful tech.')}
            <br />
            {t('Everyday possibilities.')}
          </p>
          <a href={localize('mailto:hello@seineshop.com')}>
            {t('hello@seineshop.com')}
          </a>
          <h2>{t('Email preferences')}</h2>
          <p>{t('Sign in to manage your email subscription.')}</p>
          <Link className="footer-subscribe" to={localize('/account/profile')}>{t('Manage subscription')} <span aria-hidden="true">›</span></Link>
        </div>
        <nav aria-label={t('Footer shop')}>
          <h2>{t('About & Partnerships')}</h2>
          <Link to={localize('/help/about-us')}>{t('About Us')}</Link>
          <Link to={localize('/help/why-choose-us')}>{t('Why Choose Us')}</Link>
          <Link to={localize('/collections')}>{t('All collections')}</Link>
          <Link to={localize('/collections/all')}>{t('All products')}</Link>
          <Link to={localize('/collections/iphone-18-pro-max')}>
            {t('iPhone 18 Pro Max')}
          </Link>
          <Link to={localize('/discover/b20a')}>{t('Charging edit')}</Link>
          <Link to={localize('/search')}>{t('Search products')}</Link>
          <Link to={localize('/image-search')}>{t('Search by Image')}</Link>
          <Link to={localize('/wishlist')}>{t('Wishlist')}</Link>
          <Link to={localize('/downloads')}>{t('Images Download List')}</Link>
          <Link to={localize('/blog/')}>{t('Journal & guides')}</Link>
        </nav>
        <nav aria-label={t('Footer support')}>
          <h2>{t('Support & Protection')}</h2>
          <Link to={localize('/support')}>{t('Support center')}</Link>
          <Link to={localize('/help/faq')}>{t('FAQs')}</Link>
          <Link to={localize('/page/order-tracking')}>{t('Order tracking')}</Link>
          <Link to={localize('/support#compatibility')}>
            {t('Product compatibility')}
          </Link>
          <Link to={localize('/support#orders')}>{t('Shipping & Taxes')}</Link>
          <Link to={localize('/help/payment-methods')}>{t('Payment Methods')}</Link>
          <Link to={localize('/help/contact')}>{t('Contact us')}</Link>
          <Link to={localize('/help/feedback')}>{t('Give Feedback')}</Link>
        </nav>
        <div className="footer-service-column">
          <nav aria-label={t('Services')}>
            <h2>{t('Services')}</h2>
            <Link to={localize('/wholesale')}>{t('Wholesale')}</Link>
            <Link to={localize('/help/sourcing')}>{t('Sourcing')}</Link>
            <Link to={localize('/labeling-and-packaging-service')} target="_blank" rel="noopener noreferrer">{t('Packaging & Labelling')}</Link>
          </nav>
          <nav aria-label={t('Footer policies')}>
            <h2>{t('Store information')}</h2>
            <Link to={localize('/help/intellectual-property')}>
              {t('Intellectual Property')}
            </Link>
            <Link to={localize('/policies')}>{t('Store policies')}</Link>
            <Link to={localize('/policies/refund-policy')}>
              {t('Returns & refunds')}
            </Link>
          </nav>
        </div>
      </div>
      <div className="footer-shopping-info">
        <section><h2>{t('Secure checkout')}</h2><p>{t('Continue to Shopify-hosted checkout to complete your order.')}</p><Link to={localize('/help/payment-methods')}>{t('Payment Methods')} <span aria-hidden="true">›</span></Link></section>
        <section><h2>{t('Shop on your mobile')}</h2><p>{t('Browse Seine Shop in your mobile browser. No app download required.')}</p><Link to={localize('/collections/all')}>{t('Browse all products')} <span aria-hidden="true">›</span></Link></section>
        <section><h2>{t('Shopping preferences')}</h2><p>{t('Choose your destination and currency.')}</p><MarketSelector /></section>
      </div>
      <section className="footer-store-introduction"><h2>{t('Seine Shop — Mobile accessories and wholesale')}</h2><p>{t('Shop phone cases, screen protectors, charging accessories and everyday products at Seine Shop. Compare product details, request a wholesale quote, or contact us to discuss sourcing, packaging and labelling requirements.')}</p></section>
      <div className="footer-bottom">
        <small>
          © {new Date().getFullYear()}
          {t('Seine Shop. All rights reserved.')}
        </small>
        <span>{t('Everyday tech, thoughtfully chosen.')}</span>
      </div>
      </div>
    </footer>
  );
}
