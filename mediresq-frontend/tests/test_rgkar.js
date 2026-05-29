const https = require('https');

const query = `[out:json][timeout:50];area["name"="West Bengal"]->.searchArea;(nwr["name"~"RG Kar",i](area.searchArea););out center;`;

const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

https.get(url, { headers: { 'Accept': 'application/json', 'User-Agent': 'MediResQ-App/1.0' } }, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(body);
      console.log(`Received ${json.elements ? json.elements.length : 0} elements`);
      if (json.elements) {
        json.elements.forEach(el => console.log(el.tags.name));
      }
    } catch(e) {
      console.log('Error parsing JSON:', e.message);
    }
  });
}).on('error', (e) => console.error(e));
