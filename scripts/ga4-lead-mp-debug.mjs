#!/usr/bin/env node
// Validates generate_lead payloads against the GA4 Measurement Protocol validation server.
// It only calls /debug/mp/collect, which never ingests events into reports.
// The API secret is a placeholder: the validation server checks structure, not credentials.
// Usage: node scripts/ga4-lead-mp-debug.mjs
import {GA_MEASUREMENT_ID} from '../app/lib/google-analytics-consent.js';
import {leadEventParams} from '../app/lib/ga4-lead.js';

const cases = [
  [{formType: 'contact', formId: 'contact-form'}, {hostname: 'localhost', pathname: '/help/contact'}],
  [{formType: 'wholesale', formId: 'contact-form'}, {hostname: '127.0.0.1', pathname: '/jp/help/contact'}],
  [{formType: 'packaging', formId: 'packaging-inline-form'}, {hostname: 'localhost', pathname: '/de/labeling-and-packaging-service'}],
  [{formType: 'oem', formId: 'pdp-quote'}, {hostname: 'www.seineshop.com', pathname: '/products/internal-qa'}],
];
let failed = 0;
for (const [input, location] of cases) {
  const params = leadEventParams(input, location);
  const body = {client_id: '1234567890.1234567890', events: [{name: 'generate_lead', params: {...params, engagement_time_msec: 1}}]};
  const url = new URL('https://www.google-analytics.com/debug/mp/collect');
  url.searchParams.set('measurement_id', GA_MEASUREMENT_ID);
  url.searchParams.set('api_secret', 'internal-qa-placeholder');
  const response = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  const result = await response.json();
  const messages = result.validationMessages || [];
  if (!response.ok || messages.length) failed++;
  console.log(JSON.stringify({status: response.status, event: body.events[0], validationMessages: messages}));
}
if (failed) {
  console.error(`${failed} payload(s) failed validation`);
  process.exitCode = 1;
}
