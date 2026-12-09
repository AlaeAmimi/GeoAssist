const validatePosition = ({ location }) => {
  if (!location || typeof location !== 'object') return 'Location is required';
  return null;
};

const validateDisponibilite = ({ disponible }) => {
  if (typeof disponible !== 'boolean') return 'disponible must be true or false';
  return null;
};

module.exports = { validatePosition, validateDisponibilite };