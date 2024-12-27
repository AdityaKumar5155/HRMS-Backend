const express = require('express');
const router = express.Router();
const { login, register, loginManager, validateToken } = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/login', login);
router.post('/register', register);
router.post('/manager-login', loginManager);
router.get('/validate', authMiddleware ,validateToken);

module.exports = router;
