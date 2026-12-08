const authService = require('../services/auth.service');

const login = async (req, res, next) => {
  try {
    const { email, motDePasse } = req.body;
    const result = await authService.login(email, motDePasse);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const me = (req, res) => {
  res.json({ user: req.user });
};

module.exports = { login, me };