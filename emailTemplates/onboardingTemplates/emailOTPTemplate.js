const {transporter} = require('../../utils/email');
const escapeHtml = require('escape-html');

const mailOptions = (recipientEmail, otp, expiryMinutes = 5) => ({
  from: process.env.EMAIL_USER,
  to: recipientEmail,
  subject: 'Your OTP Code - Secure Verification',
  html: `
<div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
  <h2 style="color: #0056b3; text-align: center;">One-Time Password (OTP)</h2>

  <p>Dear User,</p>

  <p>
    This OTP is valid for <strong>${expiryMinutes} minutes</strong>.
  </p>

  <div style="text-align: center; margin: 20px 0;">
    <span style="display: inline-block; font-size: 24px; letter-spacing: 4px; padding: 10px 20px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 6px; font-weight: bold;">
      ${escapeHtml(otp)}
    </span>
  </div>

  <p>
    If you did not request this OTP, please ignore this message. 
    For security reasons, do not share this OTP with anyone.
  </p>

  <p>Best regards,<br>
  <strong>First Track Solution Technologies HR Team</strong></p>

  <hr style="margin-top: 40px;">
  <small style="color: #999;">This is an automated message. Please do not reply directly to this email.</small>
</div>
`
});

const emailOTPTemplate = async (recipientEmail, otp, expiryMinutes = 5) => {
  try {
    await transporter.sendMail(mailOptions(recipientEmail, otp, expiryMinutes));
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw new Error('Error sending OTP email');
  }
};

module.exports = emailOTPTemplate;
