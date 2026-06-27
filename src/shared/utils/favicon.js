import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FAVICONS_DIR = join(__dirname, '..', '..', '..', 'public', 'favicons');

const FETCH_TIMEOUT = 6000;
const MAX_BYTES = 512 * 1024;

function ensureDir() {
  try {
    mkdirSync(FAVICONS_DIR, { recursive: true });
  } catch {
    /* ya existe */
  }
}

function extFromContentType(ct) {
  if (!ct) return '';
  ct = ct.toLowerCase();
  if (ct.includes('png')) return '.png';
  if (ct.includes('jpeg') || ct.includes('jpg')) return '.jpg';
  if (ct.includes('webp')) return '.webp';
  if (ct.includes('gif')) return '.gif';
  if (ct.includes('svg')) return '.svg';
  if (ct.includes('ico')) return '.ico';
  if (ct.includes('bmp')) return '.bmp';
  return '';
}

function extFromUrl(u) {
  const m = /\.(png|jpe?g|webp|gif|svg|ico|bmp)$/i.exec(u);
  return m ? `.${m[1].toLowerCase().replace('jpeg', 'jpg')}` : '';
}

async function fetchWithTimeout(url, opts = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal, redirect: 'follow' });
  } finally {
    clearTimeout(timer);
  }
}

async function downloadIcon(iconUrl, baseUrl) {
  try {
    const absoluteUrl = new URL(iconUrl, baseUrl).toString();
    const res = await fetchWithTimeout(absoluteUrl, {
      headers: { 'User-Agent': 'mis-marcadores/1.0 (+local)' },
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!/image\//i.test(ct) && !/icon/i.test(ct)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0 || buf.length > MAX_BYTES) return null;
    const ext = extFromUrl(absoluteUrl) || extFromContentType(ct) || '.png';
    return { data: buf, ext };
  } catch {
    return null;
  }
}

async function tryFetchFaviconIco(origin) {
  try {
    const res = await fetchWithTimeout(`${origin}/favicon.ico`, {
      headers: { 'User-Agent': 'mis-marcadores/1.0 (+local)' },
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!/image\//i.test(ct) && !/icon/i.test(ct)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0 || buf.length > MAX_BYTES) return null;
    return { data: buf, ext: '.ico' };
  } catch {
    return null;
  }
}

async function parseIconFromHtml(html, baseUrl) {
  const re = /<link[^>]*rel=["'](?:shortcut\s+icon|icon|apple-touch-icon)["'][^>]*>/gi;
  const hrefRe = /href=["']([^"']+)["']/i;
  const matches = html.match(re);
  if (!matches) return null;
  for (const tag of matches) {
    const m = hrefRe.exec(tag);
    if (!m) continue;
    const dl = await downloadIcon(m[1], baseUrl);
    if (dl) return dl;
  }
  return null;
}

async function fetchHtmlHead(url) {
  try {
    const res = await fetchWithTimeout(url, {
      headers: { 'User-Agent': 'mis-marcadores/1.0 (+local)', Accept: 'text/html' },
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!/text\/html/i.test(ct)) return null;
    const text = await res.text();
    return text.slice(0, 20000);
  } catch {
    return null;
  }
}

/**
 * Obtiene el favicon de una URL y lo guarda en public/favicons.
 * Devuelve la ruta pública (/favicons/hash.ext) o null si falla.
 * @param {string} bookmarkUrl
 */
export async function fetchAndSaveFavicon(bookmarkUrl) {
  if (!bookmarkUrl) return null;
  let parsed;
  try {
    parsed = new URL(bookmarkUrl);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(parsed.protocol)) return null;
  const origin = parsed.origin;

  ensureDir();

  let icon = null;
  try {
    const html = await fetchHtmlHead(bookmarkUrl);
    if (html) icon = await parseIconFromHtml(html, bookmarkUrl);
    if (!icon) icon = await tryFetchFaviconIco(origin);
  } catch {
    /* seguir */
  }
  if (!icon) return null;

  const ext = icon.ext || '.png';
  const hash = createHash('sha1').update(bookmarkUrl).digest('hex').slice(0, 16);
  const filename = `${hash}${ext}`;
  const absPath = join(FAVICONS_DIR, filename);
  try {
    writeFileSync(absPath, icon.data);
  } catch (err) {
    console.warn('[favicon] No se pudo escribir', absPath, err.message);
    return null;
  }
  return `/favicons/${filename}`;
}

export async function refetchFaviconForBookmark(bookmark) {
  if (!bookmark || !bookmark.url) return null;
  return fetchAndSaveFavicon(bookmark.url);
}