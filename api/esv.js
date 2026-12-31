// Keeps the ESV API key on the server.
export default async function handler(req, res) {
  const q = String(req.query.q || '');
  if (!/^(Psalm \d{1,3}|([12] )?[A-Z][a-z]+ \d{1,2}:\d{1,2}-\d{1,2})$/.test(q))
    return res.status(400).send('Bad reference');
  const audio = req.query.type === 'audio';
  const params = new URLSearchParams(audio ? { q } : {
    q, 'include-footnotes': 'false', 'include-audio-link': 'false',
    'include-passage-references': 'false', 'include-short-copyright': 'false'
  });
  const r = await fetch(`https://api.esv.org/v3/passage/${audio ? 'audio' : 'html'}/?${params}`, {
    headers: { Authorization: `Token ${process.env.ESV_API_KEY}` }, redirect: 'manual'
  });
  if (audio) {
    const url = r.headers.get('location');
    return url ? res.redirect(302, url) : res.status(502).send('Audio unavailable');
  }
  if (!r.ok) return res.status(502).send('Text unavailable');
  const data = await r.json();
  res.status(200).json({ html: data.passages.join('') });
}
