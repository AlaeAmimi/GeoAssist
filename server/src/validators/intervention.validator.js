const mongoose = require('mongoose');
const { STATUTS } = require('../models/Intervention');

const validateIntervention = ({ titre, description, site }) => {
  if (typeof titre !== 'string' || !titre.trim()) return 'Title is required';
  if (typeof description !== 'string' || !description.trim()) return 'Description is required';
  if (!mongoose.isValidObjectId(site)) return 'A valid site is required';
  return null;
};

const validateFilters = ({ statut, secteur }) => {
  if (statut !== undefined && !STATUTS.includes(statut)) return 'Invalid status';
  if (secteur !== undefined && !mongoose.isValidObjectId(secteur)) return 'Invalid sector';
  return null;
};

module.exports = { validateIntervention, validateFilters };