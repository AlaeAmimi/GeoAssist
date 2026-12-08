const router = require('express').Router();
const interventionController = require('../controllers/intervention.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { validateIntervention } = require('../validators/intervention.validator');

router.post('/', authenticate, authorize('client'), validate(validateIntervention), interventionController.createIntervention);

module.exports = router;