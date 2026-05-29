const https = require('https');

const stateName = "Maharashtra";

// Use area query
const query = `[out:json][timeout:50];area["name"="${stateName}"]->.searchArea;(nwr["amenity"="hospital"](area.searchArea););out center;`;

const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

https.get(url, { headers: { 'Accept': 'application/json', 'User-Agent': 'MediResQ-App/1.0' } }, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(body);
      console.log(`Received ${json.elements ? json.elements.length : 0} elements`);
    } catch(e) {
      console.log('Error parsing JSON:', e.message);
      console.log('Body:', body.substring(0, 100));
    }
  });
}).on('error', (e) => console.error(e));
