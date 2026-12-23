// The ONE CMS setup file for this app (server only).
import 'server-only';
import { createCmsClient } from './cms-client.mjs';

export const cms = createCmsClient({
  apiBase: process.env.CMS_API_URL,
  keyId: process.env.CMS_KEY_ID,
  secret: process.env.CMS_SECRET,
  fetchOptions: { next: { revalidate: 60 } }, // re-fetch at most every 60 s (ISR)
});

export const formatDate = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '');
