const router = require('express').Router();
const siteController = require('../controllers/site.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/role');
const validate = require('../middlewares/validate');
const { validateSite, validateSiteUpdate } = require('../validators/site.validator');

router.get('/', authenticate, authorize('client'), siteController.getSites);
router.post('/', authenticate, authorize('client'), validate(validateSite), siteController.createSite);
router.patch('/:id', authenticate, authorize('client'), validate(validateSiteUpdate), siteController.updateSite);

module.exports = router;