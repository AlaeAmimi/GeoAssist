const interventionService = require('../services/intervention.service');

const createIntervention = async (req, res, next) => {
  try {
    const intervention = await interventionService.createIntervention(req.user._id, req.body);
    res.status(201).json(intervention);
  } catch (err) {
    next(err);
  }
};

const getInterventions = async (req, res, next) => {
  try {
    const interventions = await interventionService.getInterventions(req.user, req.query);
    res.json(interventions);
  } catch (err) {
    next(err);
  }
};

module.exports = { createIntervention, getInterventions };