import {Suspense} from 'react';
import {Await, useLoaderData} from 'react-router';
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

const LOADING = {status: 'loading', value: null};
const UNAVAILABLE = {status: 'unavailable', value: null};

// Lower homepage sections stream in; each keeps its own loading and failure state.
function Deferred({resolve, children}) {
  return <Suspense fallback={children(LOADING)}>
    <Await resolve={resolve} errorElement={children(UNAVAILABLE)}>{(value) => children(value)}</Await>
  </Suspense>;
}

export default function Homepage() {
  const data = useLoaderData();
  return <div className="home-alignment">
    <CollectionCardsProvider>
      <div className="home-content">
        <div className="home-intro"><HomeCategoryNavigation/><HomeHero categoryImages={data.hero?.value || []} best={data.merchandising.value?.best || []}/><HomeServicePanel/></div>
        <HomeBenefits/>
        <HomeShortcuts/>
        <HomeProductSections merchandising={data.merchandising}/>
        <Deferred resolve={data.categories}>{(categories) => <HomeFeaturedCategories data={categories}/>}</Deferred>
        <Deferred resolve={data.brands}>{(brands) => <HomeBrands data={brands}/>}</Deferred>
        <Deferred resolve={data.certified}>{(certified) => <><HomeCertified data={certified}/><HomeMobileCharging merchandising={data.merchandising} certified={certified}/></>}</Deferred>
        <Deferred resolve={data.articles}>{(articles) => <HomeBlog data={articles}/>}</Deferred>
        <HomeVideos/>
      </div>
      <HomeReviewForm/>
      <HomeMobileNavigation/>
    </CollectionCardsProvider>
  </div>;
}
