import {useLoaderData} from 'react-router';
import {loadHomepage} from '~/lib/homepage.server';
import {CollectionCardsProvider} from '~/components/BestSellerQuickView';
import {HomeBlog, HomeVideos, HomeReviewForm} from '~/components/HomepageContent';
import {
  HomeCategoryNavigation, HomeHero, HomeServicePanel, HomeBenefits,
  HomeShortcuts, HomeProductSections, HomeFeaturedCategories, HomeBrands,
  HomeCertified, HomeMobileCharging, HomeMobileNavigation,
} from '~/components/HomepageSections';
import homepageStyles from '~/styles/homepage.css?url';

export const links = () => [
  {rel: 'stylesheet', href: homepageStyles},
  ...['https://www.youtube.com', 'https://www.youtube-nocookie.com', 'https://i.ytimg.com'].map((href) => ({rel: 'preconnect', href})),
];

export async function loader({context, request}) {
  return loadHomepage(context, request);
}

export default function Homepage() {
  const data = useLoaderData();
  return <div className="home-alignment">
    <CollectionCardsProvider>
      <div className="home-content">
        <div className="home-intro"><HomeCategoryNavigation/><HomeHero categoryImages={data.categories.value || []} best={data.merchandising.value?.best || []}/><HomeServicePanel/></div>
        <HomeBenefits/>
        <HomeShortcuts/>
        <HomeProductSections merchandising={data.merchandising}/>
        <HomeFeaturedCategories data={data.categories}/>
        <HomeBrands data={data.brands}/>
        <HomeCertified data={data.certified}/>
        <HomeMobileCharging merchandising={data.merchandising} certified={data.certified}/>
        <HomeBlog data={data.articles}/>
        <HomeVideos/>
      </div>
      <HomeReviewForm/>
      <HomeMobileNavigation/>
    </CollectionCardsProvider>
  </div>;
}
