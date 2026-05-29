const https = require('https');
const query = `[out:json][timeout:25];area["name"="West Bengal"]->.searchArea;(nwr["amenity"~"hospital|clinic"]["name"~"tagore",i](area.searchArea);nwr["healthcare"~"hospital|clinic|nursing_home"]["name"~"tagore",i](area.searchArea););out center;`;
const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
https.get(url, { headers: { 'Accept': 'application/json', 'User-Agent': 'MediResQ-App/1.0' } }, (res) => {
  let body = '';
  res.on('data', (c) => body += c);
  res.on('end', () => {
    try {
      const json = JSON.parse(body);
      if (json.elements) {
        json.elements.forEach(el => console.log(el.tags.name));
      } else { console.log(json); }
    } catch(e) { console.log(e); }
  });
});
