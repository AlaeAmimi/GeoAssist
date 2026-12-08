const fs = require('fs');
const path = require('path');

// official commune code -> our sector code and label
const WANTED = {
  '07.585.01.13': { code: 'YOUS', libelle: 'Youssoufia' },
  '07.585.07.03': { code: 'GANT', libelle: 'El Gantour' },
  '07.585.07.05': { code: 'ESBI', libelle: 'Esbiaat' },
};

const input = path.join(__dirname, 'data', '07.geojson');
const output = path.join(__dirname, 'data', 'zones.json');

const geo = JSON.parse(fs.readFileSync(input, 'utf8'));

const zones = geo.features
  .filter((f) => WANTED[f.properties.code])
  .map((f) => ({ ...WANTED[f.properties.code], zone: f.geometry }));

if (zones.length !== 3) {
  throw new Error(`Expected 3 communes, found ${zones.length}`);
}

zones.forEach((z) => console.log(z.libelle, z.zone.type, z.zone.coordinates[0].length, 'points'));

fs.writeFileSync(output, JSON.stringify(zones));
console.log('zones.json written');

// gantour 6b17d83c20b2b13bda79e680
// yous 6b17d83c20b2b13bda79e67e
// esbi 6b17d83c20b2b13bda79e67f


// {
//   "email": "client1@geoassist.test",
//   "motDePasse": "Password123!"
// }