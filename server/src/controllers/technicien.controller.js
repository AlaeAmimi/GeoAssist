const technicienService = require('../services/technicien.service');

const updatePosition = async (req, res, next) => {
  try {
    res.json(await technicienService.updatePosition(req.user, req.body.location));
  } catch (err) {
    next(err);
  }
};

const updateDisponibilite = async (req, res, next) => {
  try {
    res.json(await technicienService.updateDisponibilite(req.user, req.body.disponible));
  } catch (err) {
    next(err);
  }
};

module.exports = { updatePosition, updateDisponibilite };