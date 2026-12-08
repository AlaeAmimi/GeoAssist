const router = require('express').Router();
const interventionController = require('../controllers/intervention.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { validateIntervention, validateFilters } = require('../validators/intervention.validator');

router.get('/', authenticate, validate(validateFilters, 'query'), interventionController.getInterventions);
router.post('/', authenticate, authorize('client'), validate(validateIntervention), interventionController.createIntervention);

module.exports = router;