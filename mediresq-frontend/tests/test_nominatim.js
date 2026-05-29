const https = require('https');

const query = 'Apollo Hospital';
const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&extratags=1`;

https.get(url, { headers: { 'User-Agent': 'MediResQ-App/1.0' } }, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(body);
      console.log(json.map(x => x.display_name));
    } catch(e) {
      console.log('Error parsing JSON:', e.message);
    }
  });
}).on('error', (e) => console.error(e));
