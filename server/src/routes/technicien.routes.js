const router = require('express').Router();
const technicienController = require('../controllers/technicien.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { validatePosition, validateDisponibilite } = require('../validators/technicien.validator');

router.patch('/me/position', authenticate, authorize('technicien'), validate(validatePosition), technicienController.updatePosition);
router.patch('/me/disponibilite', authenticate, authorize('technicien'), validate(validateDisponibilite), technicienController.updateDisponibilite);

module.exports = router;