const https = require('https');
// 22.5726, 88.3639 is Kolkata
const lat = 22.5726;
const lon = 88.3639;
const query = `[out:json][timeout:25];(nwr["amenity"~"hospital|clinic"]["name"~"kar|tagore|narayana",i](around:100000,${lat},${lon});nwr["healthcare"~"hospital|clinic|nursing_home"]["name"~"kar|tagore|narayana",i](around:100000,${lat},${lon}););out center;`;
const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
https.get(url, { headers: { 'Accept': 'application/json', 'User-Agent': 'MediResQ-App/1.0' } }, (res) => {
  let body = '';
  res.on('data', (c) => body += c);
  res.on('end', () => {
    try {
      const json = JSON.parse(body);
      if (json.elements) {
        json.elements.forEach(el => console.log(el.tags.name, el.tags.amenity || el.tags.healthcare));
      }
    } catch(e) { console.log(e); }
  });
});
