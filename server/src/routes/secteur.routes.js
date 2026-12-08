const router = require('express').Router();
const secteurController = require('../controllers/secteur.controller');
const authenticate = require('../middlewares/auth');
const authorize = require('../middlewares/role');

router.get('/', authenticate, authorize('client'), secteurController.getSecteurs);

module.exports = router;