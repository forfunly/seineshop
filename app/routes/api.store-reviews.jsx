import {storeReviewsLoader, storeReviewsAction} from '~/lib/business-tools.server';
import {STORE_REVIEW_SUBMISSIONS_ENABLED} from '~/lib/homepage-content';

const unavailable = () => Response.json({success: false, code: 'unavailable'}, {
  status: 503,
  headers: {'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow'},
});

export const loader = (args) => STORE_REVIEW_SUBMISSIONS_ENABLED ? storeReviewsLoader(args) : unavailable();
export const action = (args) => STORE_REVIEW_SUBMISSIONS_ENABLED ? storeReviewsAction(args) : unavailable();
