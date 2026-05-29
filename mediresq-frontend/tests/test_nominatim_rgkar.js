const https = require('https');
const url = `https://nominatim.openstreetmap.org/search?q=RG+Kar,+West+Bengal&format=json&extratags=1&addressdetails=1`;
https.get(url, { headers: { 'User-Agent': 'MediResQ-App/1.0' } }, (res) => {
  let body = '';
  res.on('data', (c) => body += c);
  res.on('end', () => console.log(JSON.parse(body).map(x => ({ name: x.display_name, class: x.class, type: x.type }))));
});
