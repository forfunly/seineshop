import {MarketSelector} from '~/components/MarketSelector';
import {useLocale} from '~/lib/i18n';
import {Link} from 'react-router';
export function Footer() {
  const {t, localize} = useLocale();
  return (
    <footer className="market-footer">
      <div className="footer-columns">
        <div>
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
        </div>
        <nav aria-label={t('Footer shop')}>
          <h2>{t('Shop & discover')}</h2>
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
          <h2>{t('Customer support')}</h2>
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
            <Link to={localize('/help/about-us')}>{t('About Us')}</Link>
            <Link to={localize('/help/why-choose-us')}>{t('Why Choose Us')}</Link>
            <Link to={localize('/help/intellectual-property')}>
              {t('Intellectual Property')}
            </Link>
            <Link to={localize('/policies')}>{t('Store policies')}</Link>
            <Link to={localize('/policies/refund-policy')}>
              {t('Returns & refunds')}
            </Link>
            <div className="footer-shopping-preferences"><MarketSelector /></div>
          </nav>
        </div>
      </div>
      <div className="footer-bottom">
        <small>
          © {new Date().getFullYear()}
          {t('SeineShop. All rights reserved.')}
        </small>
        <span>{t('Everyday tech, thoughtfully chosen.')}</span>
      </div>
    </footer>
  );
}
