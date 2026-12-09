const fs = require('fs');
const path = require('path');

// official commune code -> our short sector code
const CODES = {
  '06.141.01.01': 'ANFA', // Anfa
  '06.141.01.31': 'HHAS', // Hay-Hassani
  '06.141.01.53': 'SMOU', // Sidi Moumen
  '06.141.01.71': 'MRAC', // Moulay Rachid
  '06.141.01.73': 'SOTH', // Sidi Othmane
  '06.141.01.61': 'BMSI', // Ben-M'sick
  '06.141.01.63': 'SBAT', // Sbata
  '06.141.01.41': 'ACHO', // Aïn-Chock
  '06.141.01.11': 'AFID', // Al-Fida
  '06.141.01.13': 'MSUL', // Mers-Sultan
  '06.141.01.23': 'ASOU', // Asoukhour Assawda
  '06.141.01.25': 'HMOH', // Hay-Mohammadi
  '06.141.01.21': 'ASEB', // Aïn-Sebaâ
  '06.141.01.51': 'SBER', // Sidi Bernoussi
  '06.141.01.03': 'MAAR', // Maârif
  '06.141.01.07': 'SBEL', // Sidi Belyout
};

const file = process.argv[2];
if (!file) throw new Error('Usage: node src/seed/extractZones.js <file.geojson>');

const geo = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', file), 'utf8'));

const zones = geo.features.map((f) => {
  const code = CODES[f.properties.code];
  if (!code) throw new Error(`Unknown commune code ${f.properties.code}`);
  if (f.geometry.type !== 'Polygon') {
    throw new Error(`${f.properties.name_fr} is a ${f.geometry.type}, expected Polygon`);
  }
  const ring = f.geometry.coordinates[0];
  const closed = JSON.stringify(ring[0]) === JSON.stringify(ring[ring.length - 1]);
  console.log(code, f.properties.name_fr, ring.length, 'points', closed ? '' : '(NOT CLOSED)');
  return { code, libelle: f.properties.name_fr, zone: f.geometry };
});

fs.writeFileSync(path.join(__dirname, 'data', 'zones.json'), JSON.stringify(zones));
console.log(`zones.json written with ${zones.length} sectors`);