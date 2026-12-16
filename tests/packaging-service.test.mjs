import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider, Outlet} from 'react-router';
const root = fileURLToPath(new URL('..', import.meta.url));
const output = new URL('../.cache/packaging-service-test.mjs', import.meta.url);
await build({stdin:{contents:`export {default as Page, loader, links} from './app/routes/labeling-and-packaging-service.jsx'; export {SiteSeo} from './app/components/SiteSeo.jsx'; export {Footer} from './app/components/Footer.jsx';`,resolveDir:root},outfile:fileURLToPath(output),bundle:true,platform:'node',format:'esm',packages:'external',jsx:'automatic',alias:{'~':`${root}/app`},loader:{'.css':'text'}});
const {Page, loader, links, SiteSeo, Footer} = await import(output.href);
const origin = 'https://www.seineshop.com';
for (const [prefix,title] of [['','Packaging &amp; Labelling'],['/jp','パッケージ・ラベルサービス'],['/de','Verpackung &amp; Etikettierung']]) {
 test(`${prefix || 'en'} packaging service has SSR structure, real inquiry, metadata and discoverable links`,async()=>{
  const country={isoCode:'US',name:'United States',currency:{isoCode:'USD',symbol:'$'}};
  const handler=createStaticHandler([{id:'root',path:'/',loader:()=>({seoSettings:{origin,indexable:true},localization:{country,availableCountries:[country]}}),element:React.createElement(React.Fragment,null,React.createElement(SiteSeo),React.createElement(Outlet),React.createElement(Footer)),children:[{path:':locale?/labeling-and-packaging-service',loader,element:React.createElement(Page)}]}]);
  const context=await handler.query(new Request(origin+prefix+'/labeling-and-packaging-service'));
  assert.equal(context.statusCode,200);
  const html=renderToStaticMarkup(React.createElement(StaticRouterProvider,{router:createStaticRouter(handler.dataRoutes,context),context,hydrate:false}));
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.ok(html.includes(`<h1>${title}</h1>`));
  assert.ok(html.includes(`rel="canonical" href="${origin}${prefix}/labeling-and-packaging-service"`));
  for(const languagePrefix of ['','/jp','/de']) assert.ok(html.includes(`href="${origin}${languagePrefix}/labeling-and-packaging-service"`));
  for(const section of ['packaging-options','labelling-solutions','packaging-process','packaging-inquiry','packaging-faq']) assert.ok(html.includes(`id="${section}"`));
  assert.ok((html.match(/<details\b/g)||[]).length>=7);
  assert.ok(html.includes('aria-labelledby="packaging-dialog-title"'));
  assert.ok(html.includes(`action="${prefix}/api/contact"`));
  assert.ok(html.includes(`href="${prefix}/help/contact?topic=wholesale#contact-form"`));
  const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
  const packagingLink = footer?.match(new RegExp(`<a\\b[^>]*href="${prefix}/labeling-and-packaging-service"[^>]*>`))?.[0];
  assert.ok(packagingLink, 'packaging service remains discoverable in the footer');
  assert.match(packagingLink, /target="_blank"/);
  assert.match(packagingLink, /rel="noopener noreferrer"/);
  assert.match(html,/href="mailto:hello@seineshop.com"/);
  assert.doesNotMatch(html, /type="file"|1,000|19 packaging|automated label|free samples/i);
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,'IDs must stay unique across inline form and dialog');
 });
}
test('packaging explicitly links its SSR stylesheet and scopes mobile layout',async()=>{
 assert.ok(links().some(link=>link.rel==='stylesheet' && link.href));
 const css=await readFile(`${root}/app/styles/packaging-service.css`,'utf8');
 assert.match(css,/@media[^\{]*max-width:\s*760px/);
 assert.match(css,/\.packaging-service/);
 assert.match(css,/prefers-reduced-motion/);
 const source=await readFile(`${root}/app/routes/labeling-and-packaging-service.jsx`,'utf8');
 assert.match(source,/useModalDialog/);
 assert.match(source,/triggerRef\.current = event\.currentTarget/);
});

test('packaging mobile process avoids fractured titles',async()=>{
 const css=await readFile(`${root}/app/styles/packaging-service.css`,'utf8');
 assert.match(css,/#main-content:has\(> \.packaging-service\)/);
 assert.match(css,/\.packaging-mode button\s*\{[^}]*flex:\s*1[^}]*min-width:\s*0/s);
 assert.match(css,/\.packaging-steps h3\s*\{[^}]*overflow-wrap:\s*normal[^}]*hyphens:\s*auto/s);
 const source=await readFile(`${root}/app/routes/labeling-and-packaging-service.jsx`,'utf8');
 assert.match(source,/onToggle=\{onPackagingToggle\}/);
 assert.match(source,/matchMedia\('\(min-width: 761px\)'\)/);
});
