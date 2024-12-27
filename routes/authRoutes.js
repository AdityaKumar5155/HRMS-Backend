const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/manager-login', authController.loginManager);
router.get('/validate', authController.validateToken);

module.exports = router;
