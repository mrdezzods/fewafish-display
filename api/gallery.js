// Resolves the shop's Google Business listing and returns its photo
// references. Kept server-side so GOOGLE_PLACES_API_KEY never reaches
// the browser. Response is cached hard (see Cache-Control below) since
// the photo set on a Business Profile changes rarely and this avoids
// burning API quota on every screen refresh.

var BUSINESS_QUERY = 'Fewafish Viswinkel, Brusselsestraat 126, 3000 Leuven';
var MAX_PHOTOS = 8;

var cachedPlaceId = null;

async function resolvePlaceId(apiKey) {
  if (process.env.GOOGLE_PLACE_ID) return process.env.GOOGLE_PLACE_ID;
  if (cachedPlaceId) return cachedPlaceId;

  var url = 'https://maps.googleapis.com/maps/api/place/findplacefromtext/json'
    + '?input=' + encodeURIComponent(BUSINESS_QUERY)
    + '&inputtype=textquery&fields=place_id&key=' + apiKey;

  var r = await fetch(url);
  var data = await r.json();
  if (!data.candidates || !data.candidates[0]) {
    throw new Error('Place not found (status: ' + data.status + ')');
  }
  cachedPlaceId = data.candidates[0].place_id;
  return cachedPlaceId;
}

module.exports = async function handler(req, res) {
  var apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'GOOGLE_PLACES_API_KEY is not configured' });
    return;
  }

  try {
    var placeId = await resolvePlaceId(apiKey);

    var detailsUrl = 'https://maps.googleapis.com/maps/api/place/details/json'
      + '?place_id=' + encodeURIComponent(placeId)
      + '&fields=photos&key=' + apiKey;

    var r = await fetch(detailsUrl);
    var data = await r.json();

    if (data.status !== 'OK') {
      res.status(502).json({ error: 'Places API error: ' + data.status });
      return;
    }

    var photos = (data.result.photos || []).slice(0, MAX_PHOTOS).map(function (p) {
      return {
        ref: p.photo_reference,
        width: p.width,
        height: p.height,
        attribution: (p.html_attributions && p.html_attributions[0]) || ''
      };
    });

    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json({ photos: photos });
  } catch (err) {
    res.status(500).json({ error: String((err && err.message) || err) });
  }
};
