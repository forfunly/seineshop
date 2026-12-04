import {categories} from '../data/navigation.js';
import {publishedNavigationSeries} from '../data/collection-navigation.js';
import {phoneCollection} from './iphone-pro-collection.js';

function categoryChain(handle, nodes = categories) {
  for (const node of nodes) {
    if (node.handle === handle) return [node];
    const children = categoryChain(handle, node.children || []);
    if (children.length) return [node, ...children];
  }
  return [];
}

// Navigation ancestry only: this does not imply collection membership or create routes.
export function collectionBreadcrumbs(collection) {
  const {handle, title} = collection;
  const phone = phoneCollection(handle);
  const series = publishedNavigationSeries().find((item) => item.handle === (phone?.series.handle || handle));
  const chain = series
    ? [...categoryChain(series.family), {handle: series.handle, title: series.label}]
    : categoryChain(handle);
  if (chain.at(-1)?.handle !== handle) chain.push({handle, title});
  return [
    {title: 'Home', path: '/'},
    ...chain.map((node) => ({
      title: node.handle === handle ? title || node.title : node.title,
      path: `/collections/${node.handle}`,
    })),
  ];
}
