require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Secteur = require('../models/Secteur');
const Site = require('../models/Site');
const Intervention = require('../models/Intervention');
const zones = require('./data/zones.json');

// Centre of Casablanca, inside Maârif (longitude first)
const BASE = [-7.63, 33.57];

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

// safety net: the site's point must lie inside its sector's polygon
const assertInside = async (secteur, siteDef) => {
  const inside = await Secteur.exists({
    _id: secteur._id,
    zone: { $geoIntersects: { $geometry: siteDef.location } },
  });
  if (!inside) {
    throw new Error(`Site "${siteDef.nom}" is outside the sector ${secteur.libelle}`);
  }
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
      disponible: false, location: point(-7.62, 33.53), locationUpdatedAt: new Date(),
    },
    {
      nom: 'Technicien Trois', email: 'tech3@geoassist.test', motDePasse: password, role: 'technicien',
      disponible: true, location: point(-7.625, 33.5602), locationUpdatedAt: new Date(),
    },
  ]);

  // Sectors: the 16 arrondissements, Sidi Bernoussi is inactive
  const secteurs = await Secteur.insertMany(
    zones.map((z) => ({ ...z, actif: z.code !== 'SBER' }))
  );
  const byCode = Object.fromEntries(secteurs.map((s) => [s.code, s]));

  // Sites: each point lies inside its sector's polygon
  const siteDefs = [
    { nom: 'Atelier Maarif', adresse: 'Maârif, Casablanca', client: c1._id, secteur: 'MAAR', location: point(-7.625, 33.5602) },
    { nom: 'Cabinet Ain Chock', adresse: 'Aïn-Chock, Casablanca', client: c2._id, secteur: 'ACHO', location: point(-7.62, 33.545) },
    { nom: 'Depot Anfa', adresse: 'Anfa, Casablanca', client: c1._id, secteur: 'ANFA', location: point(-7.68, 33.583) },
    { nom: 'Station Hay Hassani', adresse: 'Hay-Hassani, Casablanca', client: c2._id, secteur: 'HHAS', location: point(-7.69, 33.535) },
    { nom: 'Entrepot Sidi Moumen', adresse: 'Sidi Moumen, Casablanca', client: c1._id, secteur: 'SMOU', location: point(-7.52, 33.58) },
    { nom: 'Usine Sidi Bernoussi', adresse: 'Sidi Bernoussi, Casablanca', client: c2._id, secteur: 'SBER', location: point(-7.505, 33.62) },
  ];

  for (const s of siteDefs) {
    await assertInside(byCode[s.secteur], s);
  }
  const sites = await Site.insertMany(
    siteDefs.map((s) => ({ ...s, secteur: byCode[s.secteur]._id }))
  );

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
  console.error('Seed error:', err.message);
  process.exit(1);
});