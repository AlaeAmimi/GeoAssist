const Site = require('../models/Site');
const Secteur = require('../models/Secteur');
const Intervention = require('../models/Intervention');
const AppError = require('../utils/AppError');

const ACTIVE = ['affectee', 'en_cours'];
const EARTH_RADIUS_KM = 6378.1;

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
  let filter;
  if (user.role === 'client') {
    filter = { client: user._id };
  } else {
    filter = { technicien: user._id };
  }
  if (statut) filter.statut = statut;
  if (secteur) filter.secteur = secteur;

  return Intervention.find(filter)
    .select('-notes -historique')
    .populate('site', 'nom adresse')
    .populate('secteur', 'code libelle actif')
    .sort({ createdAt: -1 });
};

const getInterventionById = async (user, id) => {
  const intervention = await Intervention.findById(id)
    .populate('site', 'nom adresse')
    .populate('secteur', 'code libelle actif')
    .populate('client', 'nom')
    .populate('technicien', 'nom')
    .populate('historique.acteur', 'nom role')
    .populate('notes.auteur', 'nom role');

  if (!intervention) throw new AppError('Intervention not found', 404);

  const isAuthor = intervention.client._id.equals(user._id);
  const isAssigned = intervention.technicien && intervention.technicien._id.equals(user._id);
  if (!isAuthor && !isAssigned) throw new AppError('Access denied', 403);

  return intervention;
};

// available + has a position + no active mission
const assertEligible = async (user) => {
  if (!user.disponible) throw new AppError('Technician is not available', 403);
  if (!user.location || !user.location.coordinates) {
    throw new AppError('Technician position is required', 403);
  }
  const busy = await Intervention.exists({ technicien: user._id, statut: { $in: ACTIVE } });
  if (busy) throw new AppError('Technician already has an active mission', 409);
};

const findNearby = async (user, rayonKm) => {
  await assertEligible(user);

  return Intervention.aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates: user.location.coordinates },
        distanceField: 'distanceM',
        maxDistance: rayonKm * 1000,
        spherical: true,
        query: { statut: 'a_prendre' },
      },
    },
    { $limit: 5 },
    { $lookup: { from: Site.collection.name, localField: 'site', foreignField: '_id', as: 'site' } },
    { $unwind: '$site' },
    { $lookup: { from: Secteur.collection.name, localField: 'secteur', foreignField: '_id', as: 'secteur' } },
    { $unwind: '$secteur' },
    {
      $project: {
        _id: 1,
        titre: 1,
        siteNom: '$site.nom',
        secteur: '$secteur.libelle',
        distanceKm: { $round: [{ $divide: ['$distanceM', 1000] }, 2] },
      },
    },
  ]);
};

const claim = async (user, id, rayonKm) => {
  await assertEligible(user);

  const updated = await Intervention.findOneAndUpdate(
    {
      _id: id,
      statut: 'a_prendre',
      location: {
        $geoWithin: { $centerSphere: [user.location.coordinates, rayonKm / EARTH_RADIUS_KM] },
      },
    },
    {
      $set: { statut: 'affectee', technicien: user._id },
      $push: { historique: { statut: 'affectee', acteur: user._id, date: new Date() } },
    },
    { new: true }
  );

  if (!updated) {
    const exists = await Intervention.exists({ _id: id });
    if (!exists) throw new AppError('Intervention not found', 404);
    throw new AppError('Intervention is no longer available or out of range', 409);
  }
  return updated;
};

const REQUIRED_STATUS = { en_cours: 'affectee', terminee: 'en_cours' };

const changeStatus = async (user, id, cible) => {
  const intervention = await Intervention.findById(id);
  if (!intervention) throw new AppError('Intervention not found', 404);
  if (!intervention.technicien || !intervention.technicien.equals(user._id)) {
    throw new AppError('Access denied', 403);
  }

  const requis = REQUIRED_STATUS[cible];
  if (intervention.statut !== requis) {
    throw new AppError(`Cannot move from ${intervention.statut} to ${cible}`, 409);
  }

  const now = new Date();
  const set = { statut: cible };
  if (cible === 'terminee') set.closedAt = now;

  const updated = await Intervention.findOneAndUpdate(
    { _id: id, technicien: user._id, statut: requis },
    {
      $set: set,
      $push: { historique: { statut: cible, acteur: user._id, date: now } },
    },
    { new: true }
  );
  if (!updated) throw new AppError('Status already changed', 409);
  return updated;
};

const addNote = async (user, id, texte) => {
  const intervention = await Intervention.findById(id);
  if (!intervention) throw new AppError('Intervention not found', 404);

  const isAuthor = intervention.client.equals(user._id);
  const isAssigned = intervention.technicien && intervention.technicien.equals(user._id);
  if (!isAuthor && !isAssigned) throw new AppError('Access denied', 403);
  if (intervention.statut === 'terminee') throw new AppError('Intervention is closed', 409);

  const updated = await Intervention.findOneAndUpdate(
    { _id: id, statut: { $ne: 'terminee' } },
    { $push: { notes: { texte: texte.trim(), auteur: user._id, date: new Date() } } },
    { new: true }
  );
  if (!updated) throw new AppError('Intervention is closed', 409);
  return updated.notes[updated.notes.length - 1];
};

module.exports = {
  createIntervention,
  getInterventions,
  getInterventionById,
  findNearby,
  claim,
  changeStatus,
  addNote,
};