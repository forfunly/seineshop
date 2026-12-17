import {MarketSelector} from '~/components/MarketSelector';
import {useLocale} from '~/lib/i18n';
import {Link} from 'react-router';
import {CookiePreferences} from '~/components/CookiePreferences';

export function Footer() {
  const {t, localize} = useLocale();
  const groups = [
    {title: 'Shop & discover', label: 'Footer shop', links: [
      ['All products', '/collections/all'], ['All collections', '/collections'],
      ['iPhone 18 Pro Max', '/collections/iphone-18-pro-max'], ['Charging edit', '/discover/b20a'],
      ['Search products', '/search'], ['Search by Image', '/image-search'], ['Wishlist', '/wishlist'],
    ]},
    {title: 'About & Services', links: [
      ['About Us', '/help/about-us'], ['Why Choose Us', '/help/why-choose-us'],
      ['Wholesale', '/wholesale'], ['Sourcing', '/help/sourcing'],
      ['Packaging & Labelling', '/labeling-and-packaging-service'],
    ]},
    {title: 'Support & Protection', label: 'Footer support', links: [
      ['Support center', '/support'], ['FAQs', '/help/faq'], ['Order tracking', '/page/order-tracking'],
      ['Product compatibility', '/support#compatibility'], ['Shipping & Taxes', '/support#orders'],
      ['Payment Methods', '/help/payment-methods'], ['Contact us', '/help/contact'], ['Give Feedback', '/help/feedback'],
    ]},
    {title: 'Information & resources', links: [
      ['Store policies', '/policies'], ['Returns & refunds', '/policies/refund-policy'],
      ['Intellectual Property', '/help/intellectual-property'], ['Images Download List', '/downloads'],
      ['Journal & guides', '/blog/'],
    ]},
  ];
  return <footer className="market-footer aligned-footer"><div className="aligned-footer-content">
    <div className="footer-columns">
      {groups.map((group) => <nav key={group.title} aria-label={t(group.label || group.title)}><h2>{t(group.title)}</h2>
        {group.links.map(([title, href]) => <Link key={href} to={localize(href)} {...(href === '/labeling-and-packaging-service' ? {target: '_blank', rel: 'noopener noreferrer'} : {})}>{t(title)}</Link>)}
        {group.title === 'Information & resources' && <CookiePreferences/>}
      </nav>)}
      <div className="footer-contact-column">
        <div className="footer-brand-summary"><Link className="brand" to={localize('/')}>{t('seine')}<span>{t('shop')}</span></Link><p>{t('Thoughtful tech.')}<br/>{t('Everyday possibilities.')}</p><a href="mailto:hello@seineshop.com">hello@seineshop.com</a></div>
        <div className="footer-subscription"><h2>{t('Email preferences')}</h2><p>{t('Sign in to manage your email subscription.')}</p><Link className="footer-subscribe" to={localize('/account/profile')}>{t('Manage subscription')} <span aria-hidden="true">›</span></Link></div>
      </div>
    </div>
    <div className="footer-shopping-info">
      <section><h2>{t('Secure checkout')}</h2><Link to={localize('/help/payment-methods')}>{t('Payment Methods')} <span aria-hidden="true">›</span></Link></section>
      <section><h2>{t('Shop on your mobile')}</h2><Link to={localize('/collections/all')}>{t('Browse all products')} <span aria-hidden="true">›</span></Link></section>
      <section><h2>{t('Shopping preferences')}</h2><MarketSelector/></section>
    </div>
    <div className="footer-bottom"><small>© {new Date().getFullYear()} {t('Seine Shop. All rights reserved.')}</small><span>{t('Everyday tech, thoughtfully chosen.')}</span></div>
  </div></footer>;
}
