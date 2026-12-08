const AppError = require('../utils/AppError');

const validate = (rules) => (req, res, next) => {
  const message = rules(req.body || {});
  if (message) return next(new AppError(message, 400));
  next();
};

module.exports = validate;