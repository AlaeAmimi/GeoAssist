const router = require('express').Router();
const interventionController = require('../controllers/intervention.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/role');
const validate = require('../middlewares/validate');
const {
  validateIntervention,
  validateFilters,
  validateRayon,
  validateStatut,
  validateNote,
} = require('../validators/intervention.validator');

router.get('/', authenticate, validate(validateFilters, 'query'), interventionController.getInterventions);
router.post('/', authenticate, authorize('client'), validate(validateIntervention), interventionController.createIntervention);

router.get('/proches', authenticate, authorize('technicien'), validate(validateRayon, 'query'), interventionController.getNearby);

router.get('/:id', authenticate, interventionController.getInterventionById);
router.patch('/:id/prise-en-charge', authenticate, authorize('technicien'), validate(validateRayon), interventionController.claim);
router.patch('/:id/statut', authenticate, authorize('technicien'), validate(validateStatut), interventionController.changeStatus);
router.post('/:id/notes', authenticate, validate(validateNote), interventionController.addNote);

module.exports = router;