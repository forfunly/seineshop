import {createServer} from 'node:http';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {build} from 'vite';

const page = `<!doctype html><html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seine Shop · 跨款询价内部预览</title>
<link rel="stylesheet" href="/preview.css"></head>
<body><div id="root"></div><script type="module" src="/preview.js"></script></body></html>`;

export function productEndpoint(url) {
  const {pathname, searchParams} = new URL(url, 'http://localhost');
  const preview = pathname.match(/^\/api\/collection-preview\/([a-z0-9-]{1,255})$/i);
  if (preview) return 'https://www.seineshop.com/api/collection-preview/' + preview[1];
  const handle = searchParams.get('handle') || '';
  const after = searchParams.get('after');
  if (pathname !== '/api/product-variants' || !/^[a-z0-9_-]{1,255}$/i.test(handle) || after?.length > 1024)
    return null;
  const query = new URLSearchParams({handle});
  if (after) query.set('after', after);
  return 'https://www.seineshop.com/api/product-variants?' + query;
}

export async function startPreview(port = 0) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const {output} = await build({
    root,
    configFile: false,
    envDir: false,
    publicDir: false,
    logLevel: 'error',
    resolve: {alias: {'~': root + 'app'}},
    plugins: [
      {
        name: 'isolate-purchase-actions',
        enforce: 'pre',
        resolveId(id) {
          if (/^\.\/(CheckoutForm|CommerceAnalytics|ProductShippingOptions)$/.test(id)) return '\0offline';
        },
        load(id) {
          if (id === '\0offline')
            return 'export const CheckoutForm = () => null, CartAnalyticsInput = () => null, ProductShippingOptions = () => null';
        },
      },
    ],
    build: {
      write: false,
      cssCodeSplit: false,
      rollupOptions: {
        input: 'scripts/inquiry-preview.jsx',
        output: {codeSplitting: false},
      },
    },
  });
  const script = output.find((file) => file.isEntry).code;
  if (/\/api\/(checkout-diagnostics|shipping-quote)|pdp-shipping-entry|gaClientId/.test(script))
    throw new Error('Preview includes production purchase integrations');
  const assets = new Map([
    ['/', ['text/html', page]],
    ['/preview.js', ['text/javascript', script]],
    ['/preview.css', ['text/css', output.find((file) => file.fileName.endsWith('.css')).source]],
  ]);
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; connect-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src https://cdn.shopify.com data:; form-action 'none'; frame-ancestors 'none'; base-uri 'none'",
    );
    if (
      req.headers.host !== '127.0.0.1:' + server.address().port ||
      req.headers['sec-fetch-site'] === 'cross-site'
    )
      return res.writeHead(403).end();
    if (req.method !== 'GET') return res.writeHead(405).end();
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (assets.has(path)) {
        const [type, content] = assets.get(path);
        res.setHeader('Content-Type', type + '; charset=utf-8');
        return res.end(content);
      }
      const url = productEndpoint(req.url);
      if (!url) return res.writeHead(404).end();
      // No client cookies, headers, credentials or redirects go upstream.
      const response = await fetch(url, {redirect: 'error', signal: AbortSignal.timeout(12000)});
      if (!response.ok) return res.writeHead(response.status).end();
      const json = await response.json();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(json));
    } catch {
      res.writeHead(502).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await startPreview();
  process.stdout.write(`http://127.0.0.1:${server.address().port}/\n`);
}
