// One published Results photo as a plain image file, so the home page's before and after slider loads a small,
// CDN-cached picture instead of the whole gallery (whose photos are stored inline). Only listed photos are served.
const PROJECT = 'vfitness-bbdb4';
const ALLOWED = new Set(['48JdcptNZOeb4OjfBBWd']);

module.exports = async function handler(req, res) {
  const id = String((req.query && req.query.id) || '');
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.setHeader('Allow', 'GET, HEAD'); return res.status(405).end(); }
  if (!ALLOWED.has(id)) return res.status(404).end();
  try {
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/gallery/${id}`, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) return res.status(502).end();
    const doc = await r.json();
    const f = doc.fields || {};
    const status = f.status && f.status.stringValue;
    if (status === 'draft' || status === 'archived') return res.status(404).end();
    const url = (f.imageUrl && f.imageUrl.stringValue) || '';
    const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/s.exec(url);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800');
    if (!m) {
      if (/^https:\/\//.test(url)) { res.setHeader('Location', url); return res.status(302).end(); }
      return res.status(404).end();
    }
    const buf = Buffer.from(m[2], 'base64');
    res.setHeader('Content-Type', m[1]);
    res.setHeader('Content-Length', String(buf.length));
    return res.status(200).end(req.method === 'HEAD' ? undefined : buf);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).end();
  }
};
