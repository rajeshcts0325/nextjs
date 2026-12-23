/**
 * Universal CMS - JavaScript client for Node 18+, Next.js, Nuxt, Remix, Astro, SvelteKit, React/Vue/Angular apps.
 *
 * Browser / client components (public key only):
 *   const cms = createCmsClient({ apiBase: 'https://cms.example.com/api/v1', key: 'pk_...' });
 *
 * Server side (Next.js server components, route handlers, Express...), signed with a server key:
 *   const cms = createCmsClient({ apiBase: process.env.CMS_API, keyId: process.env.CMS_KEY_ID, secret: process.env.CMS_SECRET });
 *
 *   const { data, meta } = await cms.collection('notices', { per_page: 5, sort: '-notice_date', filter: { is_important: 'true' } });
 *
 * Next.js: pass { next: { revalidate: 60 } } as fetchOptions to get static generation with revalidation.
 */
export class CmsError extends Error {
  constructor(message, status, code) { super(message); this.status = status; this.code = code; }
}

function toQuery(params) {
  const out = [];
  (function walk(prefix, v) {
    if (v === undefined || v === null || v === '') return;
    if (typeof v === 'object' && !Array.isArray(v)) { for (const k of Object.keys(v)) walk(prefix ? `${prefix}[${k}]` : k, v[k]); return; }
    out.push(`${encodeURIComponent(prefix)}=${encodeURIComponent(Array.isArray(v) ? v.join(',') : v)}`);
  })('', params || {});
  return out.length ? `?${out.join('&')}` : '';
}

async function hmacHex(secret, message) {
  const enc = new TextEncoder();
  const subtle = globalThis.crypto && globalThis.crypto.subtle;
  if (!subtle) throw new Error('WebCrypto is required (Node 18+).');
  const key = await subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const EMPTY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

export function createCmsClient({ apiBase, key, keyId, secret, fetchOptions = {}, fetch: fetchImpl } = {}) {
  const base = String(apiBase || '').replace(/\/+$/, '');
  const id = keyId || key;
  if (!base || !id) throw new Error('createCmsClient needs apiBase and key/keyId');
  if (secret && typeof window !== 'undefined' && typeof window.document !== 'undefined') {
    throw new Error('Never use a server secret in browser code. Use a public key (pk_...) there.');
  }
  const doFetch = fetchImpl || globalThis.fetch;
  const basePath = (() => { const p = new URL(base).pathname; const i = p.indexOf('/api/v1'); return i < 0 ? '/api/v1' : p.slice(i, i + 7); })();

  async function get(path, params, extra = {}) {
    const query = toQuery(params);
    const headers = { Accept: 'application/json', 'X-CMS-Key': id };
    if (secret) {
      const ts = String(Math.floor(Date.now() / 1000));
      headers['X-CMS-Timestamp'] = ts;
      headers['X-CMS-Signature'] = await hmacHex(secret, `GET\n${basePath}${path}${query}\n${ts}\n${EMPTY_SHA256}`);
    }
    const res = await doFetch(base + path + query, { ...fetchOptions, ...extra, headers: { ...(fetchOptions.headers || {}), ...headers } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new CmsError(body?.error?.message || `CMS request failed (${res.status})`, res.status, body?.error?.code);
    return body;
  }

  return {
    get,
    collection: (k, p, o) => get(`/collections/${encodeURIComponent(k)}`, p, o),
    item: (k, slug, p, o) => get(`/collections/${encodeURIComponent(k)}/${encodeURIComponent(slug)}`, p, o).then((r) => r.data),
    singleton: (k, p, o) => get(`/singletons/${encodeURIComponent(k)}`, p, o).then((r) => r.data),
    section: (k, p, o) => get(`/sections/${encodeURIComponent(k)}`, p, o),
    globals: (o) => get('/globals', undefined, o).then((r) => r.data),
    manifest: (o) => get('/manifest', undefined, o).then((r) => r.data),
  };
}

/** Helpers for building <head> tags from a record's SEO block (React: map to <meta> elements). */
export function seoMeta(record, fallbackTitle = '') {
  const s = (record && record.seo) || {};
  return {
    title: s.meta_title || fallbackTitle,
    description: s.meta_description || undefined,
    alternates: s.canonical_url ? { canonical: s.canonical_url } : undefined,
    robots: s.robots || undefined,
    openGraph: s.og_image ? { images: [s.og_image.url] } : undefined,
  };
}
