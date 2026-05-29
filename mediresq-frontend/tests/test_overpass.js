const https = require('https');

const lat = 37.77825;
const lon = -122.4124;

const query = `[out:json][timeout:25];(node["amenity"="hospital"](around:10000,${lat},${lon});node["amenity"="clinic"](around:10000,${lat},${lon});node["healthcare"="nursing_home"](around:10000,${lat},${lon}););out center;`;

const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

https.get(url, { headers: { 'User-Agent': 'MediResQ-App/1.0', 'Accept': '*/*' } }, (res) => {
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
