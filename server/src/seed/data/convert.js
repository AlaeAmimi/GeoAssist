
const fs = require('fs');

// Read your existing JSON file
const sectors = JSON.parse(
  fs.readFileSync('./uh.json', 'utf8')
);

// Convert to GeoJSON FeatureCollection
const geojson = {
  type: 'FeatureCollection',
  features: sectors.map(sector => ({
    type: 'Feature',
    properties: {
      code: sector.code,
      libelle: sector.libelle
    },
    geometry: sector.zone
  }))
};

// Save the converted file
fs.writeFileSync(
  './sectorss.geojson',
  JSON.stringify(geojson, null, 2)
);

console.log('GeoJSON file created!');
