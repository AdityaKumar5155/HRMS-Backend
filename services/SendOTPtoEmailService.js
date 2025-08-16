const otpGenerator = require('../helpers/otpGenerator');
const emailOTPTemplate = require('../emailTemplates/onboardingTemplates/emailOTPTemplate');
const redis = require('../utils/aws_redis');

const SendOTPtoEmailService = async (email) => {
    try{
        if (!email) throw new Error("Email is required");
        const otp = otpGenerator();
        const expiryMinutes = 5;
        await redis.del(`otp:${email}`);
        await redis.set(`otp:${email}`, otp, "EX", expiryMinutes * 60);
        await emailOTPTemplate(email, otp, expiryMinutes);
        return otp;
    } catch(err){
        console.error("Error sending OTP:", err);
        throw new Error("Failed to send OTP");
    }
}

module.exports = SendOTPtoEmailService;