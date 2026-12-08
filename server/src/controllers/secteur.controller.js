const secteurService = require('../services/secteur.service');

const getSecteurs = async (req, res, next) => {
  try {
    const actifOnly = req.query.actif === 'true';
    const secteurs = await secteurService.getSecteurs(actifOnly);
    res.json(secteurs);
  } catch (err) {
    next(err);
  }
};

module.exports = { getSecteurs };