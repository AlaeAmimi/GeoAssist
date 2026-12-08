const AppError = require('../utils/AppError');

const validate = (rules, source = 'body') => (req, res, next) => {
  const message = rules(req[source] || {});
  if (message) return next(new AppError(message, 400));
  next();
};

module.exports = validate;