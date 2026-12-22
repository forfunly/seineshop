import {createServer} from 'node:http';
import process from 'node:process';
import {sharedModelName} from '../app/lib/variant-path.js';
import {
  phoneModels,
  phoneSelection,
  resolveVariantPath,
} from '../app/lib/variant-routes.server.js';
import {
  indexPhoneProduct,
  browsePhone,
} from '../app/lib/iphone-pro-collection.js';

let raw = '';
for await (const chunk of process.stdin.setEncoding('utf8')) raw += chunk;
const products = JSON.parse(raw).nodes.filter(
  (p) => p.status === 'DRAFT' && phoneModels(p.id).length,
);
raw = '';
const index = products.map((p) =>
  indexPhoneProduct({
    ...p,
    productType: 'Phone Case',
    options: [{name: 'Color', values: colors(p)}],
    routeModels: phoneModels(p.id),
    priceRange: {minVariantPrice: {amount: null}},
  }),
);
function colors(p) {
  return [
    ...new Set(
      p.variants.nodes.map(
        (v) => v.selectedOptions.find((o) => o.name === 'Color').value,
      ),
    ),
  ];
}
const models = [
  'iPhone 17 Pro',
  'iPhone 18 Pro',
  'iPhone 17 Pro Max',
  'iPhone 18 Pro Max',
];
function esc(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('"', '&quot;');
}
function link(p, model, color) {
  const s = phoneSelection(p.id, {Model: [model.split(' / ')[0]], Color: [color]});
  if (!s) return null;
  const v = p.variants.nodes.find((v) => v.id === s.id && v.sku === s.sku);
  if (
    !v ||
    s.handle !== p.handle ||
    !v.image?.url?.startsWith('https://cdn.shopify.com/')
  )
    return null;
  return {v, url: s.links[s.id]};
}
const list = (m, c) =>
  '/collections/iphone-cases?' +
  new URLSearchParams({'filter.Model': m, 'filter.Color': c});
const pills = (items, current, url) =>
  items
    .map(
      (item) =>
        '<a class="pill" aria-current="' +
        (item === current ? 'page' : 'false') +
        '" href="' +
        esc(url(item)) +
        '">' +
        esc(item) +
        '</a>',
    )
    .join('');
function card(p, m, c, detail) {
  const data = link(p, m, c);
  if (!data) return '';
  const {v, url} = data;
  const groupModels = [...new Set(p.variants.nodes.map((item) => item.selectedOptions.find((o) => o.name === 'Model').value))];
  const shared = Boolean(v.selectedOptions.find((o) => o.name === 'Model').value.includes(' / '));
  const choices = shared ? groupModels : models;
  const img = new URL(v.image.url);
  img.searchParams.set('width', '850');
  return `<article><a href="${url}"><img alt="${esc(c + ' ' + p.title)}" src="${esc(img)}"></a><section>
 <small>${esc(v.sku)}</small><h2><a href="${url}">${esc(p.title)}</a></h2>
 ${detail ? '<b>Model</b><nav>' + pills(choices, m, (x) => link(p, x, c)?.url ?? '#') + '</nav>' : ''}
 <b>Color · ${esc(c)}</b><nav>${pills(colors(p), c, (x) => link(p, m, x).url)}</nav>
 ${detail ? '<hr>Shopify Variant ID · ' + esc(v.id.split('/').at(-1)) + '<p>共用规格 · ' + esc(sharedModelName(v.selectedOptions.find((o) => o.name === 'Model').value)) + '</p><small>切换共用机型时，同色的 SKU 和变体 ID 保持不变。</small>' : '<a class="go" href="' + url + '">' + esc(m) + ' &nbsp; →</a>'}
 </section></article>`;
}
async function render(u) {
  if (u.pathname === '/' || u.pathname === '/collections/iphone-cases') {
    const m = u.searchParams.get('filter.Model') || models[0],
      c = u.searchParams.get('filter.Color') || 'Black';
    if (!models.includes(m)) return '';
    const result = browsePhone(
      index,
      null,
      new URLSearchParams(list(m, c).split('?')[1]),
    );
    return (
      '<h1>iPhone Cases</h1><nav>' +
      pills(models, m, (x) => list(x, c)) +
      '</nav><nav>' +
      pills([...new Set(products.flatMap(colors))], c, (x) => list(m, x)) +
      '</nav><div class="cards">' +
      products
        .filter((p) => result.ids.includes(p.id))
        .reverse()
        .map((p) => card(p, m, c, false))
        .join('') +
      '</div>'
    );
  }
  if (!/^\/products\/[a-z0-9-]+$/.test(u.pathname)) return '';
  const route = await resolveVariantPath(
    {
      query: async (_, {variables}) => {
        for (const p of products) {
          const v = p.variants.nodes.find((v) => v.id === variables.id);
          if (v) return {node: {...v, product: p}};
        }
        return {node: null};
      },
    },
    u.pathname.slice(10),
  );
  if (!route) return '';
  const group = route.selectedOptions.find((o) => o.name === 'Model')?.value;
  route.model ??= group;
  if (!route.model) return '';
  const p = products.find((p) => p.id === route.productId);
  return (
    '<a class="back" href="' +
    esc(list(route.model, route.color)) +
    '">← iPhone Cases</a><div class="detail">' +
    card(p, route.model, route.color, true) +
    '</div>'
  );
}
createServer(async (req, res) => {
  if (req.headers.host !== '127.0.0.1:3988') {
    res.writeHead(403).end();
    return;
  }
  let html = '';
  try {
    html = await render(new URL(req.url, 'http://127.0.0.1:3988'));
  } catch {
    html = '';
  }
  res.writeHead(html ? 200 : 404, {
    'Content-Type': 'text/html; charset=utf-8',
    'X-Robots-Tag': 'noindex, nofollow',
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy':
      "default-src 'none'; img-src https://cdn.shopify.com; style-src 'unsafe-inline'; frame-ancestors 'none'",
  });
  res.end(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Seine Shop · 机型联动预览</title><style>
 *{box-sizing:border-box}body{margin:0;background:#f4f6f5;color:#192f29;font:15px/1.5 system-ui}header{background:#10382e;color:white;padding:16px 5%;display:flex;align-items:center;gap:20px;flex-wrap:wrap}strong{font-size:22px}main{max-width:1090px;padding:30px 5%;margin:auto}h1{margin:0 0 16px}nav{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0 19px}a{text-decoration:none;color:inherit}.pill,.go{padding:8px 13px;border:1px solid #c8d6d0;border-radius:8px;font-size:14px}.pill:hover,.back:hover{color:#158662}.pill[aria-current=page],.go{background:#12664d;color:white;border-color:#12664d}.cards,.detail article{display:grid;grid-template-columns:1fr 1fr;gap:22px}article{background:white;border-radius:17px;overflow:hidden}img{width:100%;aspect-ratio:1;object-fit:contain;display:block}.cards img{height:clamp(220px,34vh,370px)}section{padding:24px;align-self:center}h2{font-size:21px;line-height:1.3;margin:8px 0 20px}small{color:#52756a}.go{display:inline-block}.detail{margin-top:22px}hr{border:none;border-top:1px solid #dde6e2;margin:24px 0}@media(max-width:720px){.cards,.detail article{grid-template-columns:1fr}.detail img{height:32vh}header{gap:5px}main{padding-top:18px}}
 </style><header><strong>Seine Shop</strong> 本机草稿预览 · 仅验证机型、颜色和链接 · 开孔待核实 · 不可购买</header><main>${html || '未找到该规格'}</main></html>`);
}).listen(3988, '127.0.0.1');
