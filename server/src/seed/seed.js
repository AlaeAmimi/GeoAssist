require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Secteur = require('../models/Secteur');
const Site = require('../models/Site');
const Intervention = require('../models/Intervention');
const zones = require('./data/zones.json');

// Centre of Youssoufia (longitude first)
const BASE = [-8.53, 32.2467];

const point = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] });
const addMinutes = (date, m) => new Date(date.getTime() + m * 60000);

const FLOW = ['a_prendre', 'affectee', 'en_cours', 'terminee'];

const buildIntervention = (def, siteDoc) => {
  const site = siteDoc.toObject();
  const createdAt = new Date(Date.now() - 24 * 60 * 60000);
  const offsets = { a_prendre: 0, affectee: 5, en_cours: 10, terminee: def.duree };
  const steps = FLOW.slice(0, FLOW.indexOf(def.statut) + 1);

  return {
    titre: def.titre,
    description: `${def.titre} - intervention requise sur site`,
    client: site.client,
    site: site._id,
    secteur: site.secteur,
    technicien: def.tech ? def.tech._id : null,
    location: site.location,
    statut: def.statut,
    createdAt,
    closedAt: def.statut === 'terminee' ? addMinutes(createdAt, def.duree) : null,
    historique: steps.map((statut) => ({
      statut,
      acteur: statut === 'a_prendre' ? site.client : def.tech._id,
      date: addMinutes(createdAt, offsets[statut]),
    })),
  };
};

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Promise.all([
    Intervention.deleteMany({}),
    Site.deleteMany({}),
    Secteur.deleteMany({}),
    User.deleteMany({}),
  ]);
  await Promise.all([
    Intervention.syncIndexes(),
    Site.syncIndexes(),
    Secteur.syncIndexes(),
    User.syncIndexes(),
  ]);

  // Users
  const password = 'Password123!';
  const [c1, c2, t1, t2, t3] = await User.create([
    { nom: 'Client Un', email: 'client1@geoassist.test', motDePasse: password, role: 'client' },
    { nom: 'Client Deux', email: 'client2@geoassist.test', motDePasse: password, role: 'client' },
    {
      nom: 'Technicien Un', email: 'tech1@geoassist.test', motDePasse: password, role: 'technicien',
      disponible: true, location: point(...BASE), locationUpdatedAt: new Date(),
    },
    {
      nom: 'Technicien Deux', email: 'tech2@geoassist.test', motDePasse: password, role: 'technicien',
      disponible: false, location: point(-8.52, 32.16), locationUpdatedAt: new Date(),
    },
    {
      nom: 'Technicien Trois', email: 'tech3@geoassist.test', motDePasse: password, role: 'technicien',
      disponible: true, location: point(-8.53, 32.2602), locationUpdatedAt: new Date(),
    },
  ]);

  // Sectors (polygons from zones.json); Esbiaat is inactive
  const secteurs = await Secteur.insertMany(
    zones.map((z) => ({ ...z, actif: z.code !== 'ESBI' }))
  );
  const byCode = Object.fromEntries(secteurs.map((s) => [s.code, s]));
  const yous = byCode.YOUS;
  const gant = byCode.GANT;
  const esbi = byCode.ESBI;

  // Sites: each point lies inside its sector's polygon
  const sites = await Site.insertMany([
    { nom: 'Atelier Centre', adresse: 'Centre-ville, Youssoufia', client: c1._id, secteur: yous._id, location: point(-8.53, 32.2602) },
    { nom: 'Cabinet Medical', adresse: 'Quartier Est, Youssoufia', client: c2._id, secteur: yous._id, location: point(-8.51, 32.265) },
    { nom: 'Depot Nord', adresse: 'Route nord, El Gantour', client: c1._id, secteur: gant._id, location: point(-8.495, 32.31) },
    { nom: 'Station Sud', adresse: 'Route sud, El Gantour', client: c2._id, secteur: gant._id, location: point(-8.52, 32.16) },
    { nom: 'Entrepot Est', adresse: 'Piste est, El Gantour', client: c1._id, secteur: gant._id, location: point(-8.45, 32.14) },
    { nom: 'Ferme Esbiaat', adresse: 'Douar ouest, Esbiaat', client: c2._id, secteur: esbi._id, location: point(-8.7, 32.22) },
  ]);

  // Interventions
  const defs = [
    { titre: 'Pompe hors service', site: 0, statut: 'a_prendre' },
    { titre: 'Climatisation en panne', site: 1, statut: 'a_prendre' },
    { titre: 'Compresseur bruyant', site: 2, statut: 'a_prendre' },
    { titre: 'Groupe electrogene arrete', site: 3, statut: 'a_prendre' },
    { titre: 'Convoyeur bloque', site: 4, statut: 'a_prendre' },
    { titre: 'Chaudiere en defaut', site: 5, statut: 'a_prendre' },
    { titre: 'Fuite hydraulique', site: 1, statut: 'affectee', tech: t2 },
    { titre: 'Panne electrique', site: 3, statut: 'en_cours', tech: t3 },
    { titre: 'Capteur defectueux', site: 0, statut: 'terminee', tech: t1, duree: 90 },
    { titre: 'Ventilation arretee', site: 0, statut: 'terminee', tech: t1, duree: 30 },
  ];

  await Intervention.insertMany(defs.map((d) => buildIntervention(d, sites[d.site])));

  console.log('Seed done. Password for all accounts:', password);
  console.log('Accounts: client1/client2/tech1/tech2/tech3 @geoassist.test');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});