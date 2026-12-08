const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const login = async (email, motDePasse) => {
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+motDePasse');

  if (!user || !(await user.comparePassword(motDePasse))) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  user.motDePasse = undefined;
  return { token, user };
};

module.exports = { login };