const https = require('https');

// E.g., State: Maharashtra
const stateName = "Maharashtra";

// We use area bounding to fetch all hospitals. We limit to 500 to prevent crashing.
const query = `
[out:json][timeout:25];
area["name"="${stateName}"]->.searchArea;
(
  node["amenity"="hospital"](area.searchArea);
  node["amenity"="clinic"](area.searchArea);
);
out center 500;
`;

const url = `https://overpass-api.de/api/interpreter`;

const data = `data=${encodeURIComponent(query)}`;

const options = {
  hostname: 'overpass-api.de',
  path: '/api/interpreter',
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Content-Length': data.length
  }
};

const req = https.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(body);
      console.log(`Received ${json.elements ? json.elements.length : 0} elements`);
    } catch(e) {
      console.log('Error parsing JSON:', e.message);
    }
  });
});

req.on('error', (e) => console.error(e));
req.write(data);
req.end();
