const https = require('https');
const url = `https://nominatim.openstreetmap.org/search?q=RG+Kar,+West+Bengal&format=json&limit=50`;
https.get(url, { headers: { 'User-Agent': 'MediResQ-App/1.0' } }, (res) => {
  let body = '';
  res.on('data', (c) => body += c);
  res.on('end', () => {
    const data = JSON.parse(body);
    const valid = data.filter(el => 
      ['hospital', 'clinic', 'doctors', 'nursing_home', 'healthcare', 'university', 'college'].includes(el.type) ||
      ['amenity', 'healthcare'].includes(el.class)
    );
    console.log(valid.map(x => `${x.display_name} - ${x.class}/${x.type}`));
  });
});
