const statistiqueService = require('../services/statistique.service');

const getStatsBySecteur = async (req, res, next) => {
  try {
    res.json(await statistiqueService.getStatsBySecteur(req.user._id, req.query));
  } catch (err) {
    next(err);
  }
};

module.exports = { getStatsBySecteur };