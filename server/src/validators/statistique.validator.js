const isValidDate = (value) => !Number.isNaN(new Date(value).getTime());

const validatePeriode = ({ debut, fin }) => {
  if (debut !== undefined && (typeof debut !== 'string' || !isValidDate(debut))) {
    return 'Invalid start date';
  }
  if (fin !== undefined && (typeof fin !== 'string' || !isValidDate(fin))) {
    return 'Invalid end date';
  }
  if (debut !== undefined && fin !== undefined && new Date(debut) > new Date(fin)) {
    return 'Start date must be before end date';
  }
  return null;
};

module.exports = { validatePeriode };