const bcrypt = require('bcryptjs');
const {Employees} = require('../models');
const VerifyEmailOTPService = require('../services/VerifyEmailOTPService');
const SendOTPtoEmailService = require('../services/SendOTPtoEmailService');

require('dotenv').config();

const sendPasswordResetOTPtoEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });
    
    const employee = await Employees.findOne({ where: { email } });
    if (!employee) return res.status(404).json({ message: 'Employee not found', success: false });

    await SendOTPtoEmailService(email);

    return res.status(200).json({
      message: 'Password reset OTP sent successfully',
      success: true
    });
  } catch (error) {
    console.error('Error sending password reset OTP:', error);
    return res.status(500).json({
      message: 'Failed to send password reset OTP',
      success: false
    });
  }
};

const verifyPasswordResetOTP = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) return res.status(400).json({ message: 'Email, OTP, and new password are required', success: false });

    await VerifyEmailOTPService(email, otp);

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await Employees.update({ password: hashedPassword }, { where: { email } });

    return res.status(200).json({ message: 'Password updated successfully', success: true });
  } catch (error) {
    console.error('Error verifying password reset OTP:', error);
    return res.status(500).json({ message: 'Failed to verify password reset OTP', success: false });
  }
};

module.exports = {
  sendPasswordResetOTPtoEmail,
  verifyPasswordResetOTP
};