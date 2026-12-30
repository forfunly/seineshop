import {readFileSync, writeFileSync, existsSync, chmodSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import process from 'node:process';
import {createHash} from 'node:crypto';
import {checkSourcingListing} from './check-sourcing-listing.mjs';

// Append verified missing variants only. Never recreate products or replace variants.
const file = process.argv.find((v) => v.startsWith('--input='))?.slice(8);
if (!file) throw Error('Provide a private full-SKU manifest');
const p = JSON.parse(readFileSync(file, 'utf8'));
const gate = checkSourcingListing(p);
if (!gate.passed) throw Error('Listing validation failed: ' + gate.issues.join(', '));
if (!p.productId || !p.fullSource || !p.sharedTerms) throw Error('Missing extension evidence');
const base = `.cache/tooling/extension-${p.handle}`;
const save = (fileName, value) => {writeFileSync(fileName, JSON.stringify(value, null, 2), {mode:0o600});chmodSync(fileName,0o600);};
const readQuery = 'query($id:ID!,$after:String){shop{myshopifyDomain currencyCode} product(id:$id){id title handle status descriptionHtml seo{title description} options{id name values} variants(first:100,after:$after){pageInfo{hasNextPage endCursor} nodes{id sku price inventoryQuantity selectedOptions{name value} image{url} metafields(first:3){nodes{namespace key type value}}}} metafields(first:100){nodes{namespace key type value compareDigest}}}}';
const createQuery = 'mutation($id:ID!,$variants:[ProductVariantsBulkInput!]!){productVariantsBulkCreate(productId:$id,variants:$variants){productVariants{id sku} userErrors{field message code}}}';
const fieldsQuery = 'mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){metafields{key value} userErrors{field message code}}}';
const copyQuery = 'mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id handle} userErrors{field message}}}';
const translationReadQuery = 'query($id:ID!){translatableResource(resourceId:$id){translatableContent{key digest} ja:translations(locale:"ja"){key value} de:translations(locale:"de"){key value}}}';
const translationQuery = 'mutation($id:ID!,$t:[TranslationInput!]!){translationsRegister(resourceId:$id,translations:$t){translations{key locale} userErrors{field message}}}';
if (!process.argv.includes('--write')) {
  process.stdout.write(JSON.stringify({passed:true,product:p.productId,variants:p.variants.length,excluded:p.sourceSkuCoverage.excluded.length,operations:[readQuery,createQuery,fieldsQuery,copyQuery,translationReadQuery,translationQuery]})+'\n');
} else {
  const execute = (name, query, variables, mutation=false) => {
    const prefix=base+'-'+name;
    writeFileSync(prefix+'.graphql',query,{mode:0o600});save(prefix+'-vars.json',variables);
    const result=spawnSync(process.env.SHOPIFY_CLI_BIN||'shopify',['store','execute','--store',p.store,'--version','2026-10','--query-file',prefix+'.graphql','--variable-file',prefix+'-vars.json','--json','--no-input','--output-file',prefix+'-result.json',...(mutation?['--allow-mutations']:[])],{encoding:'utf8',maxBuffer:5e6});
    if(result.status!==0)throw Error('Shopify operation failed: '+name);
    chmodSync(prefix+'-result.json',0o600);
    const body=JSON.parse(readFileSync(prefix+'-result.json','utf8'));
    if(body.errors?.length||Object.values(body.data||{}).some(v=>v?.userErrors?.length))throw Error('Shopify rejected '+name+'. Inspect restricted result.');
    return body.data;
  };
  const read=()=>{
    let product,after=null;
    do {
      const r=execute('read-'+(after?'next':'first'),readQuery,{id:p.productId,after});
      if(r.shop.myshopifyDomain!==p.store||r.shop.currencyCode!=='USD'||r.product?.handle!==p.handle)throw Error('Identity mismatch');
      if(!product)product=r.product;else product.variants.nodes.push(...r.product.variants.nodes);
      after=r.product.variants.pageInfo.hasNextPage?r.product.variants.pageInfo.endCursor:null;
    }while(after);
    product.variants.pageInfo={hasNextPage:false};return product;
  };
  let live=read();
  const backupFile=base+'-before.json';
  if(!existsSync(backupFile))save(backupFile,live);
  const backup=JSON.parse(readFileSync(backupFile,'utf8'));
  if(!existsSync(base+'-translations-before.json'))save(base+'-translations-before.json',execute('translation-backup',translationReadQuery,{id:p.productId}));
  const mf=(product,key)=>product.metafields.nodes.find(m=>m.namespace==='custom'&&m.key===key);
  const source=JSON.parse(mf(live,'sourcing_record').value);
  if(source.supplier?.url && source.supplier.url!==p.source.url)throw Error('Source mismatch');
  const existing=new Map(live.variants.nodes.map(v=>[v.sku,v]));
  const expected=new Set(p.variants.map(v=>v.sku));
  if(live.variants.nodes.some(v=>!expected.has(v.sku)))throw Error('Unplanned existing variant');
  const missing=p.variants.filter(v=>!existing.has(v.sku));
  const journal=JSON.parse(readFileSync(`.cache/tooling/listing-${p.handle}-journal.json`,'utf8'));
  for(let i=0;i<missing.length;i+=200){
    const variants=missing.slice(i,i+200).map(v=>({optionValues:Object.entries(v.options).map(([optionName,name])=>({optionName,name})),price:v.price,inventoryPolicy:'DENY',inventoryItem:{sku:v.sku,tracked:true,requiresShipping:true},inventoryQuantities:[{locationId:p.locationId,availableQuantity:v.stock}],mediaId:journal.files[v.imageIndices[0]].id,metafields:[{namespace:'custom',key:'supplemental_gallery',type:'list.file_reference',value:JSON.stringify(v.imageIndices.map(n=>journal.files[n].id))},{namespace:'custom',key:'technical_specifications',type:'json',value:JSON.stringify({attributes:v.publicSpecifications,compatible_devices:[v.options.Model]})}]}));
    execute('create-'+i,createQuery,{id:p.productId,variants},true);
  }
  live=read();
  if(live.variants.nodes.length!==p.variants.length)throw Error('Incomplete variants after append');
  for(const v of p.variants){const a=live.variants.nodes.find(x=>x.sku===v.sku);if(!a||Number(a.price)!==Number(v.price)||a.inventoryQuantity!==v.stock||JSON.stringify(a.selectedOptions)!==JSON.stringify(Object.entries(v.options).map(([name,value])=>({name,value})))||a.image?.url!==journal.files[v.imageIndices[0]].image.url)throw Error('Variant readback mismatch: '+v.sku);}
  for(const old of backup.variants.nodes){const a=live.variants.nodes.find(v=>v.id===old.id);if(JSON.stringify(a)!==JSON.stringify(old))throw Error('Existing variant changed');}
  const record=JSON.parse(mf(live,'sourcing_record').value);
  const snapshot=JSON.parse(mf(live,'source_snapshot').value);
  record.history??=[];
  if(!record.full_sku_coverage)record.history.push({event:'initial_model_subset',by_sku:structuredClone(record.by_sku),business_date:'2026-12-22'});
  record.shared_terms=p.sharedTerms;
  record.full_sku_coverage=p.sourceSkuCoverage;
  const records={};
  for(const v of p.variants){
    const a=live.variants.nodes.find(x=>x.sku===v.sku);
    records[v.sku]={...p.sharedTerms,source_sku:v.sourceSku,source_spec_original:v.sourceSpecOriginal,source_spec_id:v.sourceSpecId,shopify_variant_id:a.id,model:v.options.Model,color:v.options.Color,stock_quantity:v.stock};
    if(!record.by_sku[v.sku])record.by_sku[v.sku]={source_sku:v.sourceSku,stock_quantity:v.stock,shopify_variant_id:a.id};
  }
  const parts=[];let group={};
  for(const [sku,r]of Object.entries(records)){if(Buffer.byteLength(JSON.stringify({...group,[sku]:r}),'utf8')>110000){parts.push(group);group={};}group[sku]=r;}if(Object.keys(group).length)parts.push(group);
  const updates=[];const partKeys=[];
  for(let i=0;i<parts.length;i++){
    const key='source_snapshot_part_'+String(i+1).padStart(2,'0');partKeys.push(key);
    const value=JSON.stringify({kind:'full_sku_sourcing_records',by_sku:parts[i]});
    const prior=mf(live,key);
    if(prior&&prior.value!==value)throw Error('Existing snapshot part requires explicit merge');
    updates.push({ownerId:p.productId,namespace:'custom',key,type:'json',value,compareDigest:prior?.compareDigest??null});
    for(const sku of Object.keys(parts[i]))record.by_sku[sku].details_part=key;
  }
  const raw=JSON.stringify(p.fullSource), rawKeys=[];
  const chunks=[];let chunk='',bytes=0;
  for(const char of raw){const n=Buffer.byteLength(char,'utf8');if(bytes+n>80000){chunks.push(chunk);chunk='';bytes=0;}chunk+=char;bytes+=n;}if(chunk)chunks.push(chunk);
  for(let i=0;i<chunks.length;i++){
    const key='source_snapshot_part_'+String(parts.length+i+1).padStart(2,'0');rawKeys.push(key);
    if(parts.length+i+1>16)throw Error('Snapshot exceeds verified existing part definitions');
    const value=JSON.stringify({kind:'raw_source_json_chunk',sequence:i+1,total:chunks.length,content:chunks[i]});
    const prior=mf(live,key);if(prior&&prior.value!==value)throw Error('Existing snapshot part requires explicit merge');
    updates.push({ownerId:p.productId,namespace:'custom',key,type:'json',value,compareDigest:prior?.compareDigest??null});
  }
  snapshot.full_sku_completion={source_parts:rawKeys,source_sha256:createHash('sha256').update(raw).digest('hex'),records_parts:partKeys,coverage:p.sourceSkuCoverage,business_date:'2026-12-22'};
  const values={sourcing_record:JSON.stringify(record),source_snapshot:JSON.stringify(snapshot),compatible_models:JSON.stringify([...new Set(p.variants.map(v=>v.options.Model))]),private_stock_and_tier_price_summary:`${p.variants.length} verified source SKUs. ${p.sourceSkuCoverage.excluded.length} excluded source SKUs with reasons. Fixed CNY/USD 7, multiplier 2.5 once, ceil cents. Source quantities are snapshots, not a live feed.`};
  for(const[key,value]of Object.entries(values)){if(Buffer.byteLength(value,'utf8')>120000)throw Error('Metafield needs more parts: '+key);const prior=mf(live,key);updates.push({ownerId:p.productId,namespace:'custom',key,type:prior.type,value,compareDigest:prior.compareDigest});}
  // All definitions were read as Storefront NONE before preparing this manifest.
  execute('fields',fieldsQuery,{m:updates},true);
  execute('public-copy',copyQuery,{p:{id:p.productId,descriptionHtml:p.shopify.descriptionHtml,seo:p.shopify.seo}},true);
  const content=execute('translation-content',translationReadQuery,{id:p.productId}).translatableResource.translatableContent;
  const t=Object.entries(p.translations).flatMap(([locale,fields])=>Object.entries(fields).map(([key,value])=>({locale,key,value,translatableContentDigest:content.find(c=>c.key===key).digest})));
  execute('translations',translationQuery,{id:p.productId,t},true);
  live=read();
  for(const [key,value]of Object.entries(values)){if(mf(live,key)?.value!==value)throw Error('Field readback mismatch: '+key);}
  for(const part of updates.filter(x=>x.key.startsWith('source_snapshot_part_'))){if(mf(live,part.key)?.value!==part.value)throw Error('Part readback mismatch');}
  save(base+'-final.json',live);
  process.stdout.write(JSON.stringify({id:live.id,status:live.status,variants:live.variants.nodes.length,added:missing.length,excluded:p.sourceSkuCoverage.excluded.length})+'\n');
}
