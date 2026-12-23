/* Kankotri sharing server (Cloudflare Worker).
   - Serves the editor from /public (static assets).
   - Stores published invitations: data in R2, status in D1.
   - Serves each invitation at /k/<slug> with WhatsApp preview tags (first photo).
   - Admin approves payments at /admin.
   The invitation page is built by the same renderer the editor uses (public/js/runtime.js). */
import KankotriRuntime from '../public/js/runtime.js';
import Designs from '../public/js/designs.js';
import I18N from '../public/js/i18n.js';
import L_hi from '../public/i18n/hi.js';
import L_en from '../public/i18n/en.js';
import L_mr from '../public/i18n/mr.js';
import L_bn from '../public/i18n/bn.js';
import L_ta from '../public/i18n/ta.js';
import L_te from '../public/i18n/te.js';
import L_kn from '../public/i18n/kn.js';
import L_ml from '../public/i18n/ml.js';
import L_pa from '../public/i18n/pa.js';
import L_or from '../public/i18n/or.js';
import L_ur from '../public/i18n/ur.js';
import L_as from '../public/i18n/as.js';
import L_ne from '../public/i18n/ne.js';
import L_kok from '../public/i18n/kok.js';
import L_mai from '../public/i18n/mai.js';
import L_sa from '../public/i18n/sa.js';
import L_doi from '../public/i18n/doi.js';
import L_brx from '../public/i18n/brx.js';
import L_sd from '../public/i18n/sd.js';
import L_ks from '../public/i18n/ks.js';
import L_mni from '../public/i18n/mni.js';
import L_sat from '../public/i18n/sat.js';

/* every language's words, for invitations and messages */
Object.entries({ hi: L_hi, en: L_en, mr: L_mr, bn: L_bn, ta: L_ta, te: L_te, kn: L_kn, ml: L_ml, pa: L_pa, or: L_or, ur: L_ur, as: L_as, ne: L_ne, kok: L_kok, mai: L_mai, sa: L_sa, doi: L_doi, brx: L_brx, sd: L_sd, ks: L_ks, mni: L_mni, sat: L_sat }).forEach(([l, t]) => I18N.add(l, t));
/* the language a visitor's phone asks for, if we have it */
function reqLang(req) {
  for (const part of String(req.headers.get('accept-language') || '').split(',')) {
    const l = part.split(';')[0].trim().toLowerCase().split('-')[0];
    if (l && I18N.valid(l)) return l;
  }
  return 'gu';
}

const RT = KankotriRuntime({ location: { protocol: 'https:', search: '', hash: '', href: '' } }, {});
const RUNTIME_SRC = KankotriRuntime.toString();

const MAX_IMAGE = 6 * 1024 * 1024;
const MAX_TOTAL = 30 * 1024 * 1024;
const MAX_VIDEO = 20 * 1024 * 1024;
const MAX_RSVP = 2000; /* replies kept per invitation */

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
  'access-control-allow-headers': 'content-type, authorization, x-edit-key',
  'access-control-max-age': '86400'
};
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, CORS)
});
const err = (msg, status = 400) => json({ error: msg }, status);

function rand(n, abc = 'abcdefghijkmnpqrstuvwxyz23456789') {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(b, x => abc[x % abc.length]).join('');
}
function safeEq(a, b) {
  a = String(a || ''); b = String(b || '');
  if (!a || !b || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function decodeDataUrl(d, video) {
  const re = video ? /^data:(video\/(?:mp4|webm));base64,([A-Za-z0-9+/=]+)$/ : /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/;
  const m = re.exec(String(d || ''));
  if (!m) return null;
  const bin = atob(m[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { type: m[1], bytes };
}
const clean = (s, n) => String(s == null ? '' : s).trim().slice(0, n);

/* Checks a project and stores its photos in R2. Photo sources become /i/<slug>/<id> links. */
async function storeProject(env, slug, body) {
  const p = body && body.project;
  if (!p || typeof p !== 'object' || !Array.isArray(p.sections) || !p.theme) throw new Error('invalid project');
  const images = body.images || {};
  const v = Date.now().toString(36);
  let total = 0;
  const keep = new Set();
  p.images = p.images || {};
  for (const id of Object.keys(p.images)) {
    if (!/^[\w-]{1,60}$/.test(id)) { delete p.images[id]; continue; }
    const src = images[id];
    const key = `i/${slug}/${id}`;
    if (src) {
      const d = decodeDataUrl(src);
      if (!d) throw new Error('bad image ' + id);
      if (d.bytes.length > MAX_IMAGE) throw new Error('image too large');
      total += d.bytes.length;
      if (total > MAX_TOTAL) throw new Error('photos too large');
      await env.BUCKET.put(key, d.bytes, { httpMetadata: { contentType: d.type } });
    } else if (!(await env.BUCKET.head(key))) {
      delete p.images[id];
      continue;
    }
    keep.add(key);
    const im = { id, name: clean(p.images[id].name, 80), src: `/i/${slug}/${id}?v=${v}` };
    if (p.images[id].sample) im.sample = true;
    p.images[id] = im;
  }
  /* customer videos (used by designs that play a video) */
  const videos = body.videos || {};
  p.videos = p.videos && typeof p.videos === 'object' ? p.videos : {};
  for (const id of Object.keys(p.videos)) {
    if (!/^[\w-]{1,60}$/.test(id)) { delete p.videos[id]; continue; }
    const key = `i/${slug}/${id}`;
    const src = videos[id];
    if (src) {
      const d = decodeDataUrl(src, true);
      if (!d) throw new Error('bad video ' + id);
      if (d.bytes.length > MAX_VIDEO) throw new Error('video too large');
      await env.BUCKET.put(key, d.bytes, { httpMetadata: { contentType: d.type } });
    } else if (!(await env.BUCKET.head(key))) {
      delete p.videos[id];
      continue;
    }
    keep.add(key);
    p.videos[id] = { id, name: clean(p.videos[id].name, 80), src: `/i/${slug}/${id}?v=${v}` };
  }
  if (p.design && !(p.design === 'classic' || Designs.config[p.design])) p.design = 'classic';
  /* remove photos no longer used */
  const old = await env.BUCKET.list({ prefix: `i/${slug}/` });
  for (const o of old.objects) if (!keep.has(o.key)) await env.BUCKET.delete(o.key);
  delete p.publish;
  delete p.brand;
  const data = JSON.stringify(p);
  if (data.length > 2 * 1024 * 1024) throw new Error('project too large');
  await env.BUCKET.put(`p/${slug}.json`, data, { httpMetadata: { contentType: 'application/json' } });
  return p;
}

function ogImageId(p) {
  const hero = (p.sections || []).find(s => s.type === 'hero' && s.visible !== false && s.image && p.images[s.image.id]);
  if (hero) return hero.image.id;
  const c = (p.couples || []).find(c => c.image && p.images[c.image.id]);
  if (c) return c.image.id;
  return Object.keys(p.images || {})[0];
}

async function renderInvite(env, req, slug) {
  const obj = await env.BUCKET.get(`p/${slug}.json`);
  if (!obj) return null;
  const p = await obj.json();
  const url = new URL(req.url);
  const origin = url.origin;
  const builder = env.BUILDER_URL || origin + '/';
  p.brand = { url: builder, label: env.BRAND_LABEL || I18N.t('💌 Kisan Sarthi • મારી કંકોત્રી બનાવો', Designs.lang(p)) };
  p.share = p.share || {};
  p.share.publicUrl = `${origin}/k/${slug}`;
  for (const id of Object.keys(p.images || {})) if (p.images[id].src && p.images[id].src[0] === '/') p.images[id].src = origin + p.images[id].src;
  for (const id of Object.keys(p.videos || {})) if (p.videos[id].src && p.videos[id].src[0] === '/') p.videos[id].src = origin + p.videos[id].src;
  const og = ogImageId(p);
  const ogImage = og ? p.images[og].src : '';
  if (p.design && p.design !== 'classic' && Designs.config[p.design]) {
    const id = p.design;
    const tpl = await env.ASSETS.fetch(new Request(`${origin}/designs/${id}/`));
    if (!tpl.ok) return null;
    const guest = clean(url.searchParams.get('to'), 60);
    const cfg = Designs.config[id](p, { rsvpUrl: `${origin}/api/rsvp/${slug}`, builderUrl: builder, guest });
    const e = Designs.esc;
    const title = (p.meta && (p.meta.ogTitle || p.meta.title)) || '';
    const desc = (p.meta && p.meta.description) || '';
    const head = `<meta property="og:type" content="website"><meta property="og:url" content="${e(p.share.publicUrl)}">` +
      (title ? `<meta property="og:title" content="${e(title)}">` : '') +
      (desc ? `<meta property="og:description" content="${e(desc)}"><meta name="description" content="${e(desc)}">` : '') +
      (ogImage ? `<meta property="og:image" content="${e(ogImage)}"><meta name="twitter:card" content="summary_large_image">` : '');
    return { html: Designs.inject(await tpl.text(), cfg, `${origin}/designs/${id}/`, head), design: true };
  }
  return { html: RT.documentHTML(p, RUNTIME_SRC, { ogImage, url: p.share.publicUrl }), design: false };
}

const DESIGN_CSP = "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' data: blob:; connect-src 'self'; frame-src https://maps.google.com https://www.google.com; object-src 'none'; base-uri 'self'";
const PAGE_CSP = "default-src 'self' https: data: blob:; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; connect-src 'none'; frame-src https://maps.google.com https://www.google.com; object-src 'none'; base-uri 'none'";

function htmlResponse(html, extra = {}, csp = PAGE_CSP) {
  return new Response(html, { headers: Object.assign({ 'content-type': 'text/html; charset=utf-8', 'content-security-policy': csp, 'x-content-type-options': 'nosniff' }, extra) });
}
const inviteResponse = (r, extra) => htmlResponse(r.html, extra, r.design ? DESIGN_CSP : PAGE_CSP);

function infoPage(title, text, builder, lang = 'gu') {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  title = I18N.t(title, lang); text = I18N.t(text, lang);
  const make = I18N.t('💌 મારી કંકોત્રી બનાવો', lang);
  return htmlResponse(`<!DOCTYPE html><html lang="${lang}"${I18N.rtl(lang) ? ' dir="rtl"' : ''}><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:'Noto Sans Gujarati',system-ui,sans-serif;background:radial-gradient(circle at 50% 30%,#8a1620,#3a0509 75%);color:#f7e6b8;text-align:center;padding:24px}h1{color:#fff3cf}a{color:#f7e19a}</style></head>
<body><div><div style="font-size:3rem">💌</div><h1>${esc(title)}</h1><p>${esc(text)}</p><p><a href="${esc(builder || '/')}">${esc(make)}</a></p></div></body></html>`, { 'cache-control': 'no-store' });
}

async function row(env, slug) {
  return env.DB.prepare('SELECT * FROM invites WHERE slug = ?').bind(slug).first();
}
function isAdmin(req, env) {
  const h = req.headers.get('authorization') || '';
  return env.ADMIN_PASSWORD && safeEq(h.replace(/^Bearer\s+/i, ''), env.ADMIN_PASSWORD);
}

async function api(req, env, path) {
  const method = req.method;

  if (path === '/api/config' && method === 'GET') {
    return json({ enabled: true, upiId: env.UPI_ID || '', upiName: env.UPI_NAME || '', price: env.PRICE || '', adminWhatsApp: env.ADMIN_WHATSAPP || '' });
  }

  /* New invitation with payment details: saved as pending. */
  if (path === '/api/invites' && method === 'POST') {
    let body;
    try { body = await req.json(); } catch { return err('bad json'); }
    const name = clean(body.name, 80), phone = clean(body.phone, 20).replace(/[^\d+]/g, '');
    if (!name || phone.replace(/\D/g, '').length < 10) return err('નામ અને મોબાઇલ નંબર જરૂરી છે');
    const shot = decodeDataUrl(body.screenshot);
    if (!shot) return err('પેમેન્ટ સ્ક્રીનશોટ જરૂરી છે');
    if (shot.bytes.length > MAX_IMAGE) return err('screenshot too large');
    const slug = rand(8), editKey = rand(28);
    let p;
    try { p = await storeProject(env, slug, body); } catch (e) { return err(e.message); }
    await env.BUCKET.put(`s/${slug}`, shot.bytes, { httpMetadata: { contentType: shot.type } });
    const now = Date.now();
    await env.DB.prepare('INSERT INTO invites (slug, edit_key, name, phone, title, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(slug, editKey, name, phone, clean(p.meta && p.meta.title, 140), 'pending', now, now).run();
    return json({ slug, editKey, status: 'pending', url: new URL(req.url).origin + '/k/' + slug });
  }

  /* A guest's reply ("અમે આવીશું"). Only for approved invitations. */
  let m = /^\/api\/rsvp\/([a-z0-9]{8})$/.exec(path);
  if (m && method === 'POST') {
    const r = await row(env, m[1]);
    if (!r || r.status !== 'approved') return err('not found', 404);
    let b;
    try { b = await req.json(); } catch { return err('bad json'); }
    const name = clean(b.name, 80), phone = clean(b.phone, 20).replace(/[^\d+]/g, '');
    if (!name) return err('નામ લખો');
    const attending = b.attending === false || b.attending === 'no' || b.attending === 0 ? 0 : 1;
    const guests = Math.max(attending ? 1 : 0, Math.min(50, parseInt(b.guests, 10) || (attending ? 1 : 0)));
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM rsvps WHERE slug = ?').bind(r.slug).first();
    if (n && n.n >= MAX_RSVP) return err('too many replies', 429);
    await env.DB.prepare('INSERT INTO rsvps (slug, name, phone, attending, guests, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(r.slug, name, phone, attending, guests, clean(b.message, 500), Date.now()).run();
    return json({ ok: true });
  }

  /* The host's list of replies. */
  m = /^\/api\/invites\/([a-z0-9]{8})\/rsvps$/.exec(path);
  if (m && method === 'GET') {
    const r = await row(env, m[1]);
    if (!r) return err('not found', 404);
    if (!safeEq(req.headers.get('x-edit-key'), r.edit_key)) return err('forbidden', 403);
    const { results } = await env.DB.prepare('SELECT name,phone,attending,guests,message,created_at FROM rsvps WHERE slug = ? ORDER BY created_at DESC LIMIT 2000').bind(r.slug).all();
    return json({ rsvps: results });
  }

  m = /^\/api\/invites\/([a-z0-9]{8})(\/status)?$/.exec(path);
  if (m) {
    const r = await row(env, m[1]);
    if (!r) return err('not found', 404);
    if (m[2] && method === 'GET') return json({ status: r.status });
    if (!m[2] && method === 'PUT') {
      if (!safeEq(req.headers.get('x-edit-key'), r.edit_key)) return err('forbidden', 403);
      if (r.status === 'rejected') return err('rejected', 403);
      let body;
      try { body = await req.json(); } catch { return err('bad json'); }
      let p;
      try { p = await storeProject(env, r.slug, body); } catch (e) { return err(e.message); }
      await env.DB.prepare('UPDATE invites SET title = ?, updated_at = ? WHERE slug = ?').bind(clean(p.meta && p.meta.title, 140), Date.now(), r.slug).run();
      return json({ ok: true, status: r.status });
    }
    return err('method not allowed', 405);
  }

  /* ---- admin ---- */
  if (path.startsWith('/api/admin/')) {
    if (!isAdmin(req, env)) return err('પાસવર્ડ ખોટો છે', 401);
    if (path === '/api/admin/invites' && method === 'GET') {
      const st = new URL(req.url).searchParams.get('status');
      const q = st ? env.DB.prepare('SELECT slug,name,phone,title,status,created_at,updated_at,approved_at,note FROM invites WHERE status = ? ORDER BY created_at DESC LIMIT 500').bind(st)
        : env.DB.prepare('SELECT slug,name,phone,title,status,created_at,updated_at,approved_at,note FROM invites ORDER BY created_at DESC LIMIT 500');
      const { results } = await q.all();
      const { results: counts } = await env.DB.prepare("SELECT slug, COUNT(*) AS n, SUM(CASE WHEN attending = 1 THEN guests ELSE 0 END) AS people FROM rsvps GROUP BY slug").all();
      const by = Object.fromEntries(counts.map(c => [c.slug, c]));
      for (const r of results) { r.rsvps = by[r.slug] ? by[r.slug].n : 0; r.people = by[r.slug] ? by[r.slug].people || 0 : 0; }
      return json({ invites: results });
    }
    m = /^\/api\/admin\/invites\/([a-z0-9]{8})\/(screenshot|preview|rsvps|approve|reject|pending|delete)$/.exec(path);
    if (!m) return err('not found', 404);
    const slug = m[1], act = m[2];
    const r = await row(env, slug);
    if (!r) return err('not found', 404);
    if (act === 'screenshot') {
      const o = await env.BUCKET.get(`s/${slug}`);
      if (!o) return err('no screenshot', 404);
      return new Response(o.body, { headers: Object.assign({ 'content-type': o.httpMetadata.contentType || 'image/jpeg', 'cache-control': 'no-store' }, CORS) });
    }
    if (act === 'preview') {
      const r2 = await renderInvite(env, req, slug);
      return r2 ? inviteResponse(r2, Object.assign({ 'cache-control': 'no-store' }, CORS)) : err('no data', 404);
    }
    if (act === 'rsvps') {
      const { results } = await env.DB.prepare('SELECT name,phone,attending,guests,message,created_at FROM rsvps WHERE slug = ? ORDER BY created_at DESC LIMIT 2000').bind(slug).all();
      return json({ rsvps: results });
    }
    if (method !== 'POST') return err('method not allowed', 405);
    if (act === 'delete') {
      const list = await env.BUCKET.list({ prefix: `i/${slug}/` });
      for (const o of list.objects) await env.BUCKET.delete(o.key);
      await env.BUCKET.delete(`p/${slug}.json`);
      await env.BUCKET.delete(`s/${slug}`);
      await env.DB.prepare('DELETE FROM rsvps WHERE slug = ?').bind(slug).run();
      await env.DB.prepare('DELETE FROM invites WHERE slug = ?').bind(slug).run();
      return json({ ok: true });
    }
    const status = act === 'approve' ? 'approved' : act === 'reject' ? 'rejected' : 'pending';
    await env.DB.prepare('UPDATE invites SET status = ?, approved_at = ? WHERE slug = ?').bind(status, status === 'approved' ? Date.now() : null, slug).run();
    return json({ ok: true, status });
  }
  return err('not found', 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;
    try {
      if (path.startsWith('/api/')) {
        if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
        return await api(req, env, path);
      }

      let m = /^\/k\/([a-z0-9]{8})\/?$/.exec(path);
      if (m) {
        const r = await row(env, m[1]);
        const lang = reqLang(req);
        if (!r) return infoPage('કંકોત્રી મળી નહીં', 'આ લિંક ખોટી છે અથવા કાઢી નાખેલ છે.', env.BUILDER_URL, lang);
        if (r.status !== 'approved') return infoPage('કંકોત્રી જલ્દી ખૂલશે', 'આ કંકોત્રી મંજૂરીની રાહ જુએ છે. થોડી વારમાં ફરી ખોલો.', env.BUILDER_URL, lang);
        const page = await renderInvite(env, req, m[1]);
        if (!page) return infoPage('કંકોત્રી મળી નહીં', 'આ લિંક ખોટી છે.', env.BUILDER_URL, lang);
        return inviteResponse(page, { 'cache-control': 'no-cache' });
      }

      m = /^\/i\/([a-z0-9]{8})\/([\w-]{1,60})$/.exec(path);
      if (m) {
        const o = await env.BUCKET.get(`i/${m[1]}/${m[2]}`);
        if (!o) return new Response('not found', { status: 404 });
        return new Response(o.body, { headers: { 'content-type': o.httpMetadata.contentType || 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
      }

      if (env.ASSETS) return env.ASSETS.fetch(req);
      return new Response('not found', { status: 404 });
    } catch (e) {
      console.error(e);
      return err('server error', 500);
    }
  }
};
