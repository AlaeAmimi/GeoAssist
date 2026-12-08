const Site = require('../models/Site');
const Secteur = require('../models/Secteur');
const Intervention = require('../models/Intervention');
const AppError = require('../utils/AppError');

const getSitesByClient = async (clientId) => {
  return Site.find({ client: clientId }).populate('secteur', 'code libelle actif');
};

const assertPointInActiveSector = async (secteurId, coordinates) => {
  const secteur = await Secteur.findById(secteurId);
  if (!secteur) throw new AppError('Sector not found', 400);
  if (!secteur.actif) throw new AppError('Sector is not active', 400);

  const inside = await Secteur.exists({
    _id: secteurId,
    zone: { $geoIntersects: { $geometry: { type: 'Point', coordinates } } },
  });
  if (!inside) throw new AppError('The point is outside the chosen sector', 400);
};

const createSite = async (clientId, { nom, adresse, secteur, location }) => {
  const site = new Site({ nom, adresse, secteur, location, client: clientId });
  await site.validate();
  await assertPointInActiveSector(site.secteur, site.location.coordinates);
  return site.save();
};

const updateSite = async (clientId, siteId, { nom, adresse, secteur, location }) => {
  const site = await Site.findById(siteId);
  if (!site) throw new AppError('Site not found', 404);
  if (!site.client.equals(clientId)) throw new AppError('Access denied', 403);

  if (nom !== undefined) site.nom = nom;
  if (adresse !== undefined) site.adresse = adresse;

  const changesPosition = secteur !== undefined || location !== undefined;
  if (changesPosition) {
    const alreadyReported = await Intervention.exists({ site: site._id });
    if (alreadyReported) {
      throw new AppError('Point and sector are frozen after the first report', 409);
    }
    if (secteur !== undefined) site.secteur = secteur;
    if (location !== undefined) site.location = location;
  }

  await site.validate();
  if (changesPosition) {
    await assertPointInActiveSector(site.secteur, site.location.coordinates);
  }
  return site.save();
};

module.exports = { getSitesByClient, createSite, updateSite };