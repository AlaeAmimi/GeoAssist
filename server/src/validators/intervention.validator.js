const mongoose = require('mongoose');

const validateIntervention = ({ titre, description, site }) => {
  if (typeof titre !== 'string' || !titre.trim()) return 'Title is required';
  if (typeof description !== 'string' || !description.trim()) return 'Description is required';
  if (!mongoose.isValidObjectId(site)) return 'A valid site is required';
  return null;
};

module.exports = { validateIntervention };