require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Secteur = require('../models/Secteur');
const Site = require('../models/Site');
const Intervention = require('../models/Intervention');

const BASE_LNG = -7.5898;
const BASE_LAT = 33.5731;
const DEG_PER_KM = 1 / 111.2;

const point = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] });
const northOf = (km) => point(BASE_LNG, BASE_LAT + km * DEG_PER_KM);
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

  const password = 'Password123!';
  const [c1, c2, t1, t2, t3] = await User.create([
    { nom: 'Client Un', email: 'client1@geoassist.test', motDePasse: password, role: 'client' },
    { nom: 'Client Deux', email: 'client2@geoassist.test', motDePasse: password, role: 'client' },
    {
      nom: 'Technicien Un', email: 'tech1@geoassist.test', motDePasse: password, role: 'technicien',
      disponible: true, location: point(BASE_LNG, BASE_LAT), locationUpdatedAt: new Date(),
    },
    {
      nom: 'Technicien Deux', email: 'tech2@geoassist.test', motDePasse: password, role: 'technicien',
      disponible: false, location: northOf(40), locationUpdatedAt: new Date(),
    },
    {
      nom: 'Technicien Trois', email: 'tech3@geoassist.test', motDePasse: password, role: 'technicien',
      disponible: true, location: northOf(6), locationUpdatedAt: new Date(),
    },
  ]);

  const [secA, secB, secC] = await Secteur.insertMany([
    { code: 'CASA', libelle: 'Casablanca', actif: true },
    { code: 'MOHA', libelle: 'Mohammedia', actif: true },
    { code: 'SETT', libelle: 'Settat', actif: false },
  ]);

  const sites = await Site.insertMany([
    { nom: 'Usine Nord', adresse: 'Zone industrielle 1', client: c1._id, secteur: secA._id, location: northOf(2) },
    { nom: 'Entrepot Est', adresse: 'Route 12', client: c2._id, secteur: secA._id, location: northOf(6) },
    { nom: 'Atelier Centre', adresse: 'Avenue Hassan II', client: c1._id, secteur: secA._id, location: northOf(12) },
    { nom: 'Depot Mohammedia', adresse: 'Rue du Port', client: c2._id, secteur: secB._id, location: northOf(25) },
    { nom: 'Station Sud', adresse: 'Boulevard 5', client: c1._id, secteur: secB._id, location: northOf(40) },
    { nom: 'Ferme Settat', adresse: 'Route de Settat', client: c2._id, secteur: secC._id, location: northOf(80) },
  ]);

  const defs = [
    { titre: 'Pompe hors service', site: 0, statut: 'a_prendre' },
    { titre: 'Climatisation en panne', site: 1, statut: 'a_prendre' },
    { titre: 'Compresseur bruyant', site: 2, statut: 'a_prendre' },
    { titre: 'Groupe electrogene arrete', site: 3, statut: 'a_prendre' },
    { titre: 'Convoyeur bloque', site: 4, statut: 'a_prendre' },
    { titre: 'Chaudiere en defaut', site: 5, statut: 'a_prendre' },
    { titre: 'Fuite hydraulique', site: 0, statut: 'affectee', tech: t2 },
    { titre: 'Panne electrique', site: 1, statut: 'en_cours', tech: t3 },
    { titre: 'Capteur defectueux', site: 2, statut: 'terminee', tech: t1, duree: 90 },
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