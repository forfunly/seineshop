// IndexNow ownership key (https://www.indexnow.org/documentation). The protocol
// requires this value to be publicly readable at /<key>.txt, so it is not a secret.
// Rotating it means renaming the route file below and updating this constant together.
export const INDEXNOW_KEY = 'cd24a8392d8e08284a48a406559ea7d2';
export const INDEXNOW_KEY_PATH = `/${INDEXNOW_KEY}.txt`;

export function indexNowKeyResponse() {
  return new Response(INDEXNOW_KEY, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
      'X-Robots-Tag': 'noindex',
    },
  });
}
