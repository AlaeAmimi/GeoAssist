const Site = require('../models/Site');
const Intervention = require('../models/Intervention');
const AppError = require('../utils/AppError');

const createIntervention = async (clientId, { titre, description, site: siteId }) => {
  const site = await Site.findById(siteId).populate('secteur');
  if (!site) throw new AppError('Site not found', 404);
  if (!site.client.equals(clientId)) throw new AppError('Access denied', 403);
  if (!site.secteur.actif) throw new AppError('Sector is not active', 400);

  return Intervention.create({
    titre,
    description,
    client: clientId,
    site: site._id,
    secteur: site.secteur._id,
    location: { type: 'Point', coordinates: [...site.location.coordinates] },
    statut: 'a_prendre',
    historique: [{ statut: 'a_prendre', acteur: clientId }],
  });
};

const getInterventions = async (user, { statut, secteur }) => {
  const filter = user.role === 'client' ? { client: user._id } : { technicien: user._id };
  if (statut) filter.statut = statut;
  if (secteur) filter.secteur = secteur;

  return Intervention.find(filter)
    .select('-notes -historique')
    .populate('site', 'nom adresse')
    .populate('secteur', 'code libelle actif')
    .sort({ createdAt: -1 });
};

module.exports = { createIntervention, getInterventions };