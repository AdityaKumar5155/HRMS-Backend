const redis = require('../utils/aws_redis')

const VerifyEmailOTPService = async (email, otp) => {
  if (!email || !otp) throw new Error('Email and OTP are required');
  const storedOtp = await redis.get(`otp:${email}`);
  if (!storedOtp) throw new Error('OTP not found or expired');
  if (storedOtp !== otp) throw new Error('Invalid OTP');
  await redis.del(`otp:${email}`);
  return true;
};

module.exports = VerifyEmailOTPService;
