import {readFileSync, writeFileSync, chmodSync, existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import process from 'node:process';
import {checkSourcingListing} from './check-sourcing-listing.mjs';
import {missingVariantBatches, reviewedImageFilename} from './sourcing-variant-batches.mjs';

// Internal CLI only. Inputs and operation results stay in the ignored private cache.
const file = process.argv.find((arg) => arg.startsWith('--input='))?.slice(8);
if (!file) throw Error('Provide a private manifest with --input=FILE');
const p = JSON.parse(readFileSync(file, 'utf8'));
const gate = checkSourcingListing(p);
if (!gate.passed) throw Error('Listing validation failed: ' + gate.issues.join(', '));
for (const v of p.variants) {
  if (!v.imageIndices?.length || v.imageIndices.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= p.images.length)) throw Error('Invalid image mapping');
}
if (!process.argv.includes('--write')) {
  process.stdout.write(JSON.stringify(gate) + '\n');
} else {
  const base = `.cache/tooling/listing-${p.handle}`;
  const journalFile = base + '-journal.json';
  const journal = existsSync(journalFile) ? JSON.parse(readFileSync(journalFile, 'utf8')) : {};
  if (journal.sourceUrl && journal.sourceUrl !== p.source.url) throw Error('Journal source mismatch');
  journal.sourceUrl = p.source.url;
  const save = (name, data) => {
    writeFileSync(name, JSON.stringify(data, null, 2), {mode: 0o600});
    chmodSync(name, 0o600);
  };
  const checkpoint = () => save(journalFile, journal);
  const execute = (name, query, variables = {}, mutation = false) => {
    const prefix = base + '-' + name;
    writeFileSync(prefix + '.graphql', query, {mode: 0o600});
    save(prefix + '-vars.json', variables);
    const result = spawnSync(process.env.SHOPIFY_CLI_BIN || 'shopify', [
      'store', 'execute', '--store', p.store, '--version', '2026-10',
      '--query-file', prefix + '.graphql', '--variable-file', prefix + '-vars.json',
      '--json', '--no-input', '--output-file', prefix + '-result.json',
      ...(mutation ? ['--allow-mutations'] : []),
    ], {encoding: 'utf8', maxBuffer: 10 * 1024 * 1024});
    if (result.status !== 0) throw Error('Shopify operation failed: ' + name);
    chmodSync(prefix + '-result.json', 0o600);
    const body = JSON.parse(readFileSync(prefix + '-result.json', 'utf8'));
    if (body.errors?.length) throw Error('GraphQL errors in ' + name);
    for (const field of Object.values(body.data || {})) {
      if (field?.userErrors?.length) throw Error('Shopify rejected ' + name + '. Inspect private result.');
    }
    return body.data;
  };
  const live = execute('store-check', '{ shop { myshopifyDomain currencyCode } }').shop;
  if (live.myshopifyDomain !== p.store || live.currencyCode !== 'USD') throw Error('Store identity mismatch');
  if (!journal.productId) {
    const duplicate = execute('handle-check', 'query($q:String!){products(first:5,query:$q){nodes{id handle}}}', {q: 'handle:' + p.handle});
    if (duplicate.products.nodes.length) throw Error('Existing handle requires manual identity review');
  }
  if (!journal.files) {
    const created = execute('files', 'mutation($files:[FileCreateInput!]!){fileCreate(files:$files){files{id fileStatus} userErrors{field message code}}}', {
      files: p.images.map((image, i) => ({originalSource: image.sourceUrl, contentType: 'IMAGE', filename: reviewedImageFilename(p.handle, i, image.sourceUrl), alt: image.alt})),
    }, true).fileCreate.files;
    if (created.length !== p.images.length || created.some((f) => !f.id)) throw Error('Incomplete file creation');
    journal.files = created;
    checkpoint();
  }
  const ids = journal.files.map((f) => f.id);
  let mediaReady = false;
  for (let attempt = 0; attempt < 12; attempt++) {
    const data = execute('file-status', 'query($ids:[ID!]!){nodes(ids:$ids){... on MediaImage{id fileStatus image{id url}}}}', {ids});
    if (data.nodes.length !== ids.length || data.nodes.some((n) => !n || n.fileStatus === 'FAILED')) throw Error('File processing failed');
    if (data.nodes.every((n) => n.fileStatus === 'READY' && n.image?.id)) {journal.files = data.nodes; checkpoint(); mediaReady = true; break;}
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  if (!mediaReady) throw Error('Files are still processing. Retry using the saved journal.');
  if (!journal.productId) {
    const input = structuredClone(p.shopify);
    input.status = 'DRAFT';
    input.files = ids.map((id) => ({id}));
    input.variants = p.variants.slice(0, 100).map((v) => ({
      optionValues: Object.entries(v.options).map(([optionName, name]) => ({optionName, name})),
      sku: v.sku, price: v.price, inventoryPolicy: 'DENY',
      inventoryItem: {tracked: true, requiresShipping: true},
      inventoryQuantities: [{locationId: p.locationId, name: 'available', quantity: v.stock}],
      file: {id: ids[v.imageIndices[0]]},
      metafields: [
        {namespace: 'custom', key: 'supplemental_gallery', type: 'list.file_reference', value: JSON.stringify(v.imageIndices.map((i) => ids[i]))},
        {namespace: 'custom', key: 'technical_specifications', type: 'json', value: JSON.stringify({attributes: v.publicSpecifications, compatible_devices: v.options.Model ? [v.options.Model] : []})},
      ],
    }));
    const result = execute('create', 'mutation($input:ProductSetInput!){productSet(input:$input,synchronous:true){product{id handle} userErrors{field message code}}}', {input}, true);
    journal.productId = result.productSet.product?.id;
    if (!journal.productId) throw Error('Product creation returned no ID');
    checkpoint();
  }
  const read = () => {
    let product, after = null;
    const cursors = new Set();
    do {
      const page = execute('readback', 'query($id:ID!,$after:String){product(id:$id){id title handle status descriptionHtml publishedAt variants(first:100,after:$after){pageInfo{hasNextPage endCursor} nodes{id sku price inventoryQuantity selectedOptions{name value} image{id url} metafields(first:3){nodes{namespace key type value}}}} media(first:100){nodes{id status}} metafields(first:100){nodes{namespace key type value compareDigest}}}}', {id: journal.productId, after}).product;
      if (!page || page.handle !== p.handle) throw Error('Product identity mismatch');
      if (!product) product = page;
      else product.variants.nodes.push(...page.variants.nodes);
      after = page.variants.pageInfo.hasNextPage ? page.variants.pageInfo.endCursor : null;
      if (page.variants.pageInfo.hasNextPage && !after) throw Error('Missing variant cursor');
      if (after && cursors.has(after)) throw Error('Repeated variant cursor');
      if (after) cursors.add(after);
    } while (after);
    product.variants.pageInfo = {hasNextPage: false};
    return product;
  };
  let product = read();
  const batches = missingVariantBatches(p.variants, product.variants.nodes);
  for (const [batchIndex, batch] of batches.entries()) {
    const variants = batch.map((v) => ({
      optionValues: Object.entries(v.options).map(([optionName, name]) => ({optionName, name})),
      price: v.price, inventoryPolicy: 'DENY',
      inventoryItem: {sku: v.sku, tracked: true, requiresShipping: true},
      inventoryQuantities: [{locationId: p.locationId, availableQuantity: v.stock}],
      mediaId: ids[v.imageIndices[0]],
      metafields: [
        {namespace: 'custom', key: 'supplemental_gallery', type: 'list.file_reference', value: JSON.stringify(v.imageIndices.map((i) => ids[i]))},
        {namespace: 'custom', key: 'technical_specifications', type: 'json', value: JSON.stringify({attributes: v.publicSpecifications, compatible_devices: v.options.Model ? [v.options.Model] : []})},
      ],
    }));
    execute('append-' + batchIndex, 'mutation($id:ID!,$variants:[ProductVariantsBulkInput!]!){productVariantsBulkCreate(productId:$id,variants:$variants){productVariants{id sku} userErrors{field message code}}}', {id: journal.productId, variants}, true);
  }
  if (batches.length) product = read();
  if (product.handle !== p.handle || product.variants.pageInfo.hasNextPage || product.variants.nodes.length !== p.variants.length) throw Error('Product readback mismatch');
  for (const v of p.variants) {
    const actual = product.variants.nodes.find((n) => n.sku === v.sku);
    if (!actual || Number(actual.price) !== Number(v.price) || actual.inventoryQuantity !== v.stock || actual.image?.url !== journal.files[v.imageIndices[0]].image.url) throw Error('Variant readback mismatch');
    if (JSON.stringify(Object.fromEntries(actual.selectedOptions.map((o) => [o.name, o.value]))) !== JSON.stringify(v.options)) throw Error('Option readback mismatch');
    const gallery = actual.metafields.nodes.find((m) => m.namespace === 'custom' && m.key === 'supplemental_gallery');
    if (gallery?.type !== 'list.file_reference' || JSON.stringify(JSON.parse(gallery.value)) !== JSON.stringify(v.imageIndices.map((i) => ids[i]))) throw Error('Gallery readback mismatch');
  }
  if (product.media.nodes.length !== ids.length || product.media.nodes.some((m) => m.status !== 'READY')) throw Error('Product media readback mismatch');
  for (const expected of p.shopify.metafields) {
    const actual = product.metafields.nodes.find((m) => m.namespace === expected.namespace && m.key === expected.key);
    const value = expected.key === 'sourcing_record' && journal.finalSourcingRecord ? journal.finalSourcingRecord : expected.value;
    const normalize = (input) => {try {return JSON.stringify(JSON.parse(input));} catch {return input;}};
    if (!actual || actual.type !== expected.type || normalize(actual.value) !== normalize(value)) throw Error('Private field readback mismatch');
  }
  if (!journal.finalSourcingRecord) {
    const current = product.metafields.nodes.find((m) => m.namespace === 'custom' && m.key === 'sourcing_record');
    const value = JSON.parse(current.value);
    value.shopify_product_id = product.id;
    for (const variant of product.variants.nodes) {
      if (!value.by_sku?.[variant.sku]) throw Error('Missing sourcing SKU mapping');
      value.by_sku[variant.sku].shopify_variant_id = variant.id;
    }
    const mapped = JSON.stringify(value);
    execute('map-identities', 'mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){metafields{key} userErrors{field message code}}}', {m: [{ownerId: product.id, namespace: 'custom', key: 'sourcing_record', type: 'json', value: mapped, compareDigest: current.compareDigest}]}, true);
    journal.finalSourcingRecord = mapped;
    checkpoint();
  }
  journal.adminReadbackVerified = true;
  checkpoint();
  if (p.translations && !journal.translationsWritten) {
    const resource = execute('translation-content', 'query($id:ID!){translatableResource(resourceId:$id){translatableContent{key digest}}}', {id: journal.productId}).translatableResource;
    const translations = Object.entries(p.translations).flatMap(([locale, fields]) => Object.entries(fields).map(([key, value]) => {
      const content = resource.translatableContent.find((c) => c.key === key);
      if (!content) throw Error('Translation key missing: ' + key);
      return {locale, key, value, translatableContentDigest: content.digest};
    }));
    execute('translations', 'mutation($id:ID!,$translations:[TranslationInput!]!){translationsRegister(resourceId:$id,translations:$translations){translations{key locale} userErrors{field message}}}', {id: journal.productId, translations}, true);
    journal.translationsWritten = true;
    checkpoint();
  }
  if (process.argv.includes('--publish') && !journal.published) {
    const data = execute('publish', 'mutation($product:ProductUpdateInput!,$id:ID!,$pub:[PublicationInput!]!){productUpdate(product:$product){product{id status} userErrors{field message}} publishablePublish(id:$id,input:$pub){publishable{... on Product{id resourcePublicationsV2(first:20){nodes{isPublished publishDate publication{id}}}}} userErrors{field message}}}', {product: {id: journal.productId, status: 'ACTIVE'}, id: journal.productId, pub: [{publicationId: p.publicationId}]}, true);
    const event = data.publishablePublish.publishable.resourcePublicationsV2.nodes.find((r) => r.publication.id === p.publicationId && r.isPublished);
    if (!event?.publishDate) throw Error('Channel publication readback missing');
    journal.published = true;
    journal.firstPublishedAt = event.publishDate;
    checkpoint();
  }
  if (journal.published && !journal.firstPublishedAtWritten) {
    execute('first-published', 'mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){metafields{key value} userErrors{field message code}}}', {m: [{ownerId: journal.productId, namespace: 'custom', key: 'replacement_first_published_at', type: 'date_time', value: journal.firstPublishedAt, compareDigest: null}]}, true);
    journal.firstPublishedAtWritten = true;
    checkpoint();
  }
  product = read();
  save(base + '-complete-readback.json', product);
  process.stdout.write(JSON.stringify({id: product.id, handle: product.handle, status: product.status, variants: product.variants.nodes.length, media: product.media.nodes.length, published: journal.published === true}) + '\n');
}
