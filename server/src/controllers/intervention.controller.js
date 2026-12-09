const interventionService = require('../services/intervention.service');

const createIntervention = async (req, res, next) => {
  try {
    res.status(201).json(await interventionService.createIntervention(req.user._id, req.body));
  } catch (err) {
    next(err);
  }
};

const getInterventions = async (req, res, next) => {
  try {
    res.json(await interventionService.getInterventions(req.user, req.query));
  } catch (err) {
    next(err);
  }
};

const getInterventionById = async (req, res, next) => {
  try {
    res.json(await interventionService.getInterventionById(req.user, req.params.id));
  } catch (err) {
    next(err);
  }
};

const getNearby = async (req, res, next) => {
  try {
    res.json(await interventionService.findNearby(req.user, Number(req.query.rayon)));
  } catch (err) {
    next(err);
  }
};

const claim = async (req, res, next) => {
  try {
    res.json(await interventionService.claim(req.user, req.params.id, Number(req.body.rayon)));
  } catch (err) {
    next(err);
  }
};

const changeStatus = async (req, res, next) => {
  try {
    res.json(await interventionService.changeStatus(req.user, req.params.id, req.body.statut));
  } catch (err) {
    next(err);
  }
};

const addNote = async (req, res, next) => {
  try {
    res.status(201).json(await interventionService.addNote(req.user, req.params.id, req.body.texte));
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createIntervention,
  getInterventions,
  getInterventionById,
  getNearby,
  claim,
  changeStatus,
  addNote,
};