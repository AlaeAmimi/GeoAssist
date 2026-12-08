const mongoose = require('mongoose');

const validateSite = ({ nom, adresse, secteur, location }) => {
  if (typeof nom !== 'string' || !nom.trim()) return 'Name is required';
  if (typeof adresse !== 'string' || !adresse.trim()) return 'Address is required';
  if (!mongoose.isValidObjectId(secteur)) return 'A valid sector is required';
  if (!location || typeof location !== 'object') return 'Location is required';
  return null;
};

const validateSiteUpdate = ({ nom, adresse, secteur, location }) => {
  if ([nom, adresse, secteur, location].every((v) => v === undefined)) {
    return 'Nothing to update';
  }
  if (nom !== undefined && (typeof nom !== 'string' || !nom.trim())) return 'Invalid name';
  if (adresse !== undefined && (typeof adresse !== 'string' || !adresse.trim())) return 'Invalid address';
  if (secteur !== undefined && !mongoose.isValidObjectId(secteur)) return 'Invalid sector';
  if (location !== undefined && (typeof location !== 'object' || location === null)) return 'Invalid location';
  return null;
};

module.exports = { validateSite, validateSiteUpdate };