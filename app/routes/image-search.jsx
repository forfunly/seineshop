import {useEffect, useRef, useState} from 'react';
import {Link, data, useLoaderData, useLocation, useFetcher} from 'react-router';
import {useLocale} from '~/lib/i18n';
import {ImageSearchUpload} from '~/components/ImageSearchUpload';
import {CollectionCardsProvider, CollectionProductCard} from '~/components/BestSellerQuickView';
import {consumeSearchImage, describeImage, visualDistance} from '~/lib/visual-search';
import {categories} from '~/data/navigation';

const noindex = {'X-Robots-Tag': 'noindex, follow'};
export function headers() {return noindex;}
export async function loader({context, request}) {
  const params = new URL(request.url).searchParams;
  const handle = params.get('category');
  const category = categories.find((item) => item.handle === handle);
  const after = params.get('after');
  const identity = {category: category?.title, categoryHandle: handle || '', batchCursor: after || '', requestId: params.get('requestId') || ''};
  try {
    const variables = {...context.storefront.i18n, after};
    const result = category
      ? await context.storefront.query(IMAGE_CATEGORY_QUERY, {variables: {...variables, handle: category.handle}})
      : await context.storefront.query(IMAGE_CATALOG_QUERY, {variables});
    if (result.errors?.length) return data({...identity, items: [], error: true}, {headers: noindex});
    const connection = result.collection?.products || result.products;
    return data({...identity, pageInfo: connection?.pageInfo, items: (connection?.nodes || []).filter((item) => item.thumbnail?.url)}, {headers: noindex});
  } catch {
    return data({...identity, items: [], error: true}, {headers: noindex});
  }
}

export default function ImageSearch() {
  const initial = useLoaderData();
  const location = useLocation();
  // A new route/history scope must not retain another category's file/results.
  return <ImageSearchSession key={`${location.key}:${location.pathname}${location.search}`} initial={initial} />;
}

function ImageSearchSession({initial}) {
  const {t, localize} = useLocale();
  const location = useLocation();
  const scope = new URLSearchParams(location.search).get('category') || '';
  const [file, setFile] = useState(null);
  const [uploadId, setUploadId] = useState(0);
  const fetcher = useFetcher({key: `image-candidates:${location.key}:${scope}:${uploadId}`});
  const [requested, setRequested] = useState(null);
  const requestSequence = useRef(0);
  const completed = useRef(new Set());
  const fresh = fetcher.state === 'idle' && requested && fetcher.data?.requestId === requested.id &&
    fetcher.data?.batchCursor === requested.cursor && fetcher.data?.categoryHandle === scope;
  // Pending/failed later requests never fall back to and rescan the first batch.
  const batch = requested ? (fresh ? fetcher.data : null) : initial;
  const [ranked, setRanked] = useState([]);
  const [checkedTotal, setCheckedTotal] = useState(0);
  const [scannedBatch, setScannedBatch] = useState(null);
  const [result, setResult] = useState(null);
  const [comparing, setComparing] = useState(false);
  const error = batch?.error;
  const pending = !!requested && !fresh;
  const chooseFile = (nextFile) => {
    setUploadId((id) => id + 1);
    completed.current = new Set();
    setRequested(null);
    setRanked([]);
    setCheckedTotal(0);
    setScannedBatch(null);
    setResult(null);
    setComparing(false);
    setFile(nextFile);
  };
  useEffect(() => {const uploaded = consumeSearchImage(); if (uploaded) chooseFile(uploaded);}, []);
  useEffect(() => {
    if (!file || !batch || batch.error || completed.current.has(batch.batchCursor)) return;
    const controller = new AbortController();
    const run = async () => {
      setComparing(true);
      try {
        const sample = await describeImage(file);
        let checked = 0;
        const candidates = batch.items.map((item) => ({item, distance: Infinity}));
        for (let offset = 0; offset < candidates.length && !controller.signal.aborted; offset += 8) {
          await Promise.all(candidates.slice(offset, offset + 8).map(async (candidate) => {
            const {item} = candidate;
            try {
              const imageUrl = new URL(item.thumbnail.url);
              if (imageUrl.origin !== 'https://cdn.shopify.com') return;
              const response = await fetch(imageUrl, {credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])});
              if (!response.ok) return;
              const distance = visualDistance(sample, await describeImage(await response.blob()));
              checked++;
              candidate.distance = distance;
            } catch { /* A failed CDN image does not spoil the other candidates. */ }
          }));
        }
        if (!controller.signal.aborted) {
          completed.current.add(batch.batchCursor);
          setRanked((previous) => [...previous.filter(({item}) => !batch.items.some((candidate) => candidate.id === item.id)), ...candidates.filter(({distance}) => distance < 0.095)].sort((a, b) => a.distance - b.distance));
          setCheckedTotal((previous) => previous + checked);
          setScannedBatch(batch);
          setResult({checked});
        }
      } catch {
        if (!controller.signal.aborted) setResult({error: true});
      } finally {
        if (!controller.signal.aborted) setComparing(false);
      }
    };
    void run();
    return () => controller.abort();
  }, [file, uploadId, batch]);

  const nextCursor = error ? (requested?.cursor ?? initial.batchCursor) :
    scannedBatch?.pageInfo?.hasNextPage ? scannedBatch.pageInfo.endCursor : null;
  function requestBatch(cursor) {
    const id = `${uploadId}:${++requestSequence.current}`;
    setRequested({cursor, id});
    const params = new URLSearchParams(location.search);
    if (cursor) params.set('after', cursor); else params.delete('after');
    params.set('requestId', id);
    void fetcher.load(`${localize('/image-search')}?${params}`);
  }
  return <div className="navigation-page">
    <header className="navigation-hero"><h1>{t('Search by Image')}</h1><p>{t('Compare your photo with product photos. Matches are based on visual similarity.')}</p>{initial.category && <p>{t(initial.category)}</p>}</header>
    <ImageSearchUpload onFile={chooseFile} />
    {error && <p role="alert">{t('Product images are temporarily unavailable.')}</p>}
    {file && comparing && <p role="status">{t('Comparing product images…')}</p>}
    {result?.error && <p role="alert">{t('This image could not be read. Try another file.')}</p>}
    {!pending && !error && !comparing && result && !result.error && !ranked.length && <div className="navigation-empty"><h2>{t(checkedTotal || !scannedBatch?.items.length ? 'No similar images found' : 'Product images are temporarily unavailable.')}</h2><Link to={localize('/search')}>{t('Search for Products')}</Link></div>}
    {file && scannedBatch && <p role="status">{t('Product photos compared')}: {checkedTotal}</p>}
    {!!ranked.length && <CollectionCardsProvider><div className="navigation-products collection-card-grid">{ranked.slice(0, 24).map(({item}) => <CollectionProductCard key={item.id} product={item} />)}</div></CollectionCardsProvider>}
    {file && nextCursor != null && <button type="button" className="navigation-button" disabled={fetcher.state !== 'idle' || pending || comparing}
      onClick={() => requestBatch(nextCursor)}>{t(fetcher.state !== 'idle' || pending ? 'Loading…' : error ? 'Try again' : 'Search more product photos')}</button>}
  </div>;
}

const IMAGE_ITEM = `#graphql
  fragment ImageSearchItem on Product {
    id handle title availableForSale vendor productType
    thumbnail: featuredImage { url(transform: {maxWidth: 96, maxHeight: 96}) }
    featuredImage { id altText url width height }
    priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
  }
`;
const IMAGE_CATALOG_QUERY = `#graphql
  ${IMAGE_ITEM}
  query ImageCatalog($after: String, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    products(first: 60, after: $after, sortKey: UPDATED_AT, reverse: true) { pageInfo { hasNextPage endCursor } nodes { ...ImageSearchItem } }
  }
`;
const IMAGE_CATEGORY_QUERY = `#graphql
  ${IMAGE_ITEM}
  query ImageCategory($handle: String!, $after: String, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    collection(handle: $handle) { products(first: 60, after: $after) { pageInfo { hasNextPage endCursor } nodes { ...ImageSearchItem } } }
  }
`;
