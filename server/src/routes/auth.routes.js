const router = require('express').Router();
const authController = require('../controllers/auth.controller');
const authenticate = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { validateLogin } = require('../validators/auth.validator');

router.post('/login', validate(validateLogin), authController.login);
router.get('/me', authenticate, authController.me);

module.exports = router;