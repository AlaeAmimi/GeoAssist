const Intervention = require('../models/Intervention');
const Secteur = require('../models/Secteur');

const getStatsBySecteur = async (clientId, { debut, fin }) => {
  const match = { client: clientId };

  if (debut || fin) {
    match.createdAt = {};
    if (debut) match.createdAt.$gte = new Date(debut);
    if (fin) {
      const end = new Date(fin);
      // a date without time ("2026-12-09") includes the whole day
      if (/^\d{4}-\d{2}-\d{2}$/.test(fin)) end.setUTCHours(23, 59, 59, 999);
      match.createdAt.$lte = end;
    }
  }

  return Intervention.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$secteur',
        total: { $sum: 1 },
        terminees: { $sum: { $cond: [{ $eq: ['$statut', 'terminee'] }, 1, 0] } },
        delaiMoyen: {
          $avg: {
            $cond: [
              { $eq: ['$statut', 'terminee'] },
              { $divide: [{ $subtract: ['$closedAt', '$createdAt'] }, 60000] },
              null,
            ],
          },
        },
      },
    },
    { $lookup: { from: Secteur.collection.name, localField: '_id', foreignField: '_id', as: 'secteur' } },
    { $unwind: '$secteur' },
    {
      $project: {
        _id: 0,
        secteurId: '$_id',
        code: '$secteur.code',
        libelle: '$secteur.libelle',
        actif: '$secteur.actif',
        total: 1,
        terminees: 1,
        delaiMoyenMinutes: { $round: ['$delaiMoyen', 2] },
      },
    },
    { $sort: { libelle: 1 } },
  ]);
};

module.exports = { getStatsBySecteur };