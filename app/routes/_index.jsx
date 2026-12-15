import {useLoaderData} from 'react-router';
import {loadHomepage} from '~/lib/homepage.server';
import {CollectionCardsProvider} from '~/components/BestSellerQuickView';
import {
  HomeCategoryNavigation, HomeHero, HomeServicePanel, HomeBenefits,
  HomeShortcuts, HomeProductSections, HomeFeaturedCategories, HomeBrands,
  HomeCertified, HomeMobileTrends, HomeReviews, HomeMobileNavigation,
} from '~/components/HomepageSections';
import homepageStyles from '~/styles/homepage.css?url';

export const links = () => [{rel: 'stylesheet', href: homepageStyles}];

export async function loader({context}) {
  return loadHomepage(context);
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
        <HomeCertified merchandising={data.merchandising}/>
        <HomeMobileTrends merchandising={data.merchandising}/>
      </div>
      <HomeReviews/>
      <HomeMobileNavigation/>
    </CollectionCardsProvider>
  </div>;
}
