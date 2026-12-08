const interventionService = require('../services/intervention.service');

const createIntervention = async (req, res, next) => {
  try {
    const intervention = await interventionService.createIntervention(req.user._id, req.body);
    res.status(201).json(intervention);
  } catch (err) {
    next(err);
  }
};

module.exports = { createIntervention };