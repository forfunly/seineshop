import {hydrogenPreset} from '@shopify/hydrogen/react-router-preset';

/**
 * React Router 7.9.x Configuration for Hydrogen
 *
 * This configuration uses the official Hydrogen preset to provide optimal
 * React Router settings for Shopify Oxygen deployment. The preset enables
 * validated performance optimizations while ensuring compatibility.
 */
export default {
  presets: [hydrogenPreset()],
  // Keep canonical listing slashes intact in client-side loader requests.
  future: {v8_trailingSlashAwareDataRequests: true},
};

/** @typedef {import('@react-router/dev/config').Config} Config */
