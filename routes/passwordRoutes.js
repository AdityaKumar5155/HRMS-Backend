const express = require('express');
const router = express.Router();
const { sendPasswordResetOTPtoEmail, verifyPasswordResetOTP } = require('../controllers/passwordController');

router.post('/reset/send-otp', sendPasswordResetOTPtoEmail);
router.post('/reset/verify-otp' , verifyPasswordResetOTP);

module.exports = router;
