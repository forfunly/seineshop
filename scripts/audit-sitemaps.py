"""Credential-free, read-only public-product/sitemap reconciliation. No .env reads."""
import argparse
import collections
import concurrent.futures
import datetime
import json
from pathlib import Path
import urllib.error
import urllib.request
import xml.etree.ElementTree as E

BASE = 'https://www.seineshop.com'
ENDPOINT = 'https://ps83if-c4.myshopify.com/api/2026-04/graphql.json'
NS = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9',
      'i': 'http://www.google.com/schemas/sitemap-image/1.1',
      'x': 'http://www.w3.org/1999/xhtml'}
LOCALES = {'en': '', 'ja': '/jp', 'de': '/de'}
PRODUCTS_QUERY = '''query SitemapProductAudit($after: String) {
  products(first: 250, after: $after, sortKey: ID) {
    nodes { id handle updatedAt featuredImage { url } }
    pageInfo { hasNextPage endCursor }
  }
}'''


def fetch(url, body=None):
    for attempt in range(3):
        try:
            request = urllib.request.Request(url, data=body, headers={
                'Content-Type': 'application/json' if body else 'application/xml',
                'User-Agent': 'SeineShop-readonly-sitemap-audit'})
            with urllib.request.urlopen(request, timeout=40) as response:
                return response.read(), response.headers.get('Content-Type', '')
        except urllib.error.HTTPError:
            raise
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if attempt == 2:
                raise


def read_products():
    products, ids, handles, cursors = [], set(), set(), set()
    after = None
    while True:
        body = json.dumps({'query': PRODUCTS_QUERY, 'variables': {'after': after}}).encode()
        raw, _ = fetch(ENDPOINT, body)
        result = json.loads(raw)
        if result.get('errors'):
            raise ValueError('Public product query returned GraphQL errors')
        connection = result.get('data', {}).get('products')
        if not isinstance(connection, dict) or not isinstance(connection.get('nodes'), list):
            raise ValueError('Incomplete public product connection')
        for product in connection['nodes']:
            if not product.get('id') or not product.get('handle'):
                raise ValueError('Product identity missing')
            if product['id'] in ids or product['handle'] in handles:
                raise ValueError('Duplicate product identity during pagination')
            ids.add(product['id'])
            handles.add(product['handle'])
            products.append(product)
        info = connection.get('pageInfo', {})
        if not isinstance(info.get('hasNextPage'), bool):
            raise ValueError('Public product pageInfo missing')
        if not info['hasNextPage']:
            return products
        after = info.get('endCursor')
        if not connection['nodes'] or not after or after in cursors:
            raise ValueError('Public product pagination did not advance')
        cursors.add(after)
        print(f'PRODUCTS {len(products)}', flush=True)


def read_shard(url):
    raw, content_type = fetch(url)
    return parse_shard(raw, content_type, url)


def parse_shard(raw, content_type, url):
    root = E.fromstring(raw)
    if root.tag != '{' + NS['s'] + '}urlset':
        raise ValueError('Expected urlset: ' + url)
    entries = [{'loc': node.findtext('s:loc', namespaces=NS),
                'lastmod': node.findtext('s:lastmod', namespaces=NS),
                'alternates': [dict(link.attrib) for link in node.findall('x:link', NS)],
                'image': node.findtext('i:image/i:loc', namespaces=NS)} for node in root]
    if len(entries) > 50000 or len(raw) >= 52428800:
        raise ValueError('Sitemap size limit exceeded: ' + url)
    if 'charset=utf-8' not in content_type.lower():
        raise ValueError('UTF-8 response declaration missing: ' + url)
    if any(not entry['loc'] or len(entry['alternates']) != 4 for entry in entries):
        raise ValueError('Sitemap URL/alternate fields incomplete: ' + url)
    return {'url': url, 'contentType': content_type, 'bytes': len(raw), 'entries': entries}


def reconcile(products, rows):
    entries = [entry for row in rows for entry in row['entries']]
    counts = collections.Counter(entry['loc'] for entry in entries)
    dates = {entry['loc']: entry['lastmod'] for entry in entries}
    languages = {}
    for language, prefix in LOCALES.items():
        expected = {BASE + prefix + '/products/' + p['handle']: p for p in products}
        actual = {loc for loc in counts if loc.startswith(BASE + prefix + '/products/')}
        languages[language] = {
            'expected': len(expected), 'actual': len(actual),
            'missing': sorted(expected.keys() - actual),
            'extra': sorted(actual - expected.keys()),
            'dateDifferences': [{'url': loc, 'productUpdatedAt': p['updatedAt'],
                                 'sitemapLastmod': dates[loc]}
                                for loc, p in expected.items()
                                if loc in actual and not same_modification(dates[loc], p.get('updatedAt'))]}
    return {'productCount': len(products), 'shards': len(rows), 'urls': len(entries),
            'uniqueUrls': len(counts), 'duplicates': [u for u, n in counts.items() if n > 1],
            'emptyShards': [row['url'] for row in rows if not row['entries']],
            'languages': languages}


def same_modification(left, right):
    if not left or not right:
        return False
    try:
        # Fractional seconds and explicit UTC offsets can represent the same instant.
        first = datetime.datetime.fromisoformat(left.replace('Z', '+00:00'))
        second = datetime.datetime.fromisoformat(right.replace('Z', '+00:00'))
        return first.tzinfo is not None and second.tzinfo is not None and first == second
    except (TypeError, ValueError):
        return False


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, help='New JSON file in an existing private directory')
    args = parser.parse_args()
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    output = args.output or Path('.cache/tooling') / f'sitemap-audit-{stamp}.json'
    if output.exists() or not output.parent.is_dir():
        parser.error('Output must be a new file in an existing directory; history is never overwritten')
    report = {'startedAt': stamp, 'complete': False,
              'scope': 'Public Storefront 2026-04 default context, not Admin inventory',
              'products': [], 'sitemaps': [], 'errors': []}
    try:
        # Both independent evidence reads finish before coverage is declared complete.
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            product_task = pool.submit(read_products)
            raw, content_type = fetch(BASE + '/sitemap.xml')
            root = E.fromstring(raw)
            if root.tag != '{' + NS['s'] + '}sitemapindex' or 'charset=utf-8' not in content_type.lower():
                raise ValueError('Sitemap index root/UTF-8 response declaration invalid')
            urls = [node.text for node in root.findall('s:sitemap/s:loc', NS)]
            if not urls or len(urls) != len(set(urls)) or any(not u.startswith(BASE + '/sitemap.') for u in urls):
                raise ValueError('Invalid sitemap index')
            with concurrent.futures.ThreadPoolExecutor(max_workers=4) as shard_pool:
                for i, row in enumerate(shard_pool.map(read_shard, urls), 1):
                    report['sitemaps'].append(row)
                    if i % 25 == 0:
                        print(f'SITEMAPS {i}/{len(urls)}', flush=True)
            report['products'] = product_task.result()
        report['summary'] = reconcile(report['products'], report['sitemaps'])
        report['complete'] = True
    except Exception as error:
        report['errors'].append(f'{type(error).__name__}: {error}')
    with output.open('x', encoding='utf-8') as file:
        json.dump(report, file, ensure_ascii=False, indent=2)
        file.write('\n')
    summary = report.get('summary', {})
    print(json.dumps({'report': str(output), 'complete': report['complete'],
                      'products': summary.get('productCount'), 'shards': summary.get('shards'),
                      'urls': summary.get('urls'), 'emptyShards': len(summary.get('emptyShards', [])),
                      'languages': {k: {n: len(v[n]) if isinstance(v[n], list) else v[n]
                                        for n in v} for k, v in summary.get('languages', {}).items()},
                      'errors': report['errors']}, ensure_ascii=False), flush=True)
    return 0 if report['complete'] and not summary['duplicates'] and not summary['emptyShards'] and all(
        not v['missing'] and not v['extra'] and not v['dateDifferences'] for v in summary['languages'].values()) else 1


if __name__ == '__main__':
    raise SystemExit(main())
