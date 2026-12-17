import {indexNowKeyResponse} from '~/lib/indexnow';

// Public IndexNow key file; keep this file name equal to INDEXNOW_KEY.
export function loader() {
  return indexNowKeyResponse();
}
