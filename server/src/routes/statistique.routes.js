const router = require('express').Router();
const statistiqueController = require('../controllers/statistique.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { validatePeriode } = require('../validators/statistique.validator');

router.get(
  '/secteurs',
  authenticate,
  authorize('client'),
  validate(validatePeriode, 'query'),
  statistiqueController.getStatsBySecteur
);

module.exports = router;