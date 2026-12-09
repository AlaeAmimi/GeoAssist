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

const validateRayon = ({ rayon }) => {
  if (typeof rayon !== 'string' && typeof rayon !== 'number') return 'rayon is required';
  const r = Number(rayon);
  if (!Number.isFinite(r) || r < 0.1 || r > 50) return 'rayon must be between 0.1 and 50 km';
  return null;
};

const validateStatut = ({ statut }) => {
  if (!['en_cours', 'terminee'].includes(statut)) return 'statut must be en_cours or terminee';
  return null;
};

const validateNote = ({ texte }) => {
  if (typeof texte !== 'string') return 'Text is required';
  const length = texte.trim().length;
  if (length < 1 || length > 1000) return 'Text must be between 1 and 1000 characters';
  return null;
};

module.exports = { validateIntervention, validateFilters, validateRayon, validateStatut, validateNote};