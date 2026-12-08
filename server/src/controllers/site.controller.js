const siteService = require('../services/site.service');

const getSites = async (req, res, next) => {
  try {
    const sites = await siteService.getSitesByClient(req.user._id);
    res.json(sites);
  } catch (err) {
    next(err);
  }
};

const createSite = async (req, res, next) => {
  try {
    const site = await siteService.createSite(req.user._id, req.body);
    res.status(201).json(site);
  } catch (err) {
    next(err);
  }
};

const updateSite = async (req, res, next) => {
  try {
    const site = await siteService.updateSite(req.user._id, req.params.id, req.body);
    res.json(site);
  } catch (err) {
    next(err);
  }
};

module.exports = { getSites, createSite, updateSite };