// Streams a single Google Business photo through our own origin so the
// API key stays server-side and the browser only ever talks to /api/photo.

module.exports = async function handler(req, res) {
  var apiKey = process.env.GOOGLE_PLACES_API_KEY;
  var ref = req.query.ref;
  var maxWidth = Math.min(parseInt(req.query.w, 10) || 1600, 1600);

  if (!apiKey) {
    res.status(500).json({ error: 'GOOGLE_PLACES_API_KEY is not configured' });
    return;
  }
  if (!ref) {
    res.status(400).json({ error: 'Missing ref' });
    return;
  }

  var url = 'https://maps.googleapis.com/maps/api/place/photo'
    + '?maxwidth=' + maxWidth
    + '&photo_reference=' + encodeURIComponent(ref)
    + '&key=' + apiKey;

  var upstream = await fetch(url, { redirect: 'follow' });
  if (!upstream.ok) {
    res.status(upstream.status).end();
    return;
  }

  var buf = Buffer.from(await upstream.arrayBuffer());
  res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/jpeg');
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, immutable');
  res.status(200).send(buf);
};
