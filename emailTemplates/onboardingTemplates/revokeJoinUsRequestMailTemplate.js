const hrEmail = require('../../utils/hrEmail');

const mailOptions = (recipientEmail, reason) => ({
    from: process.env.HR_EMAIL,
    to: recipientEmail,
    subject: 'Join Us Request Revoked',
    html: `
      <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #cc0000;">Join Us Request Revoked</h2>

        <p>Dear Candidate,</p>

        <p>We would like to inform you that your <strong>Join Us request</strong> has been <strong>revoked</strong>.</p>

        <blockquote style="border-left: 4px solid #d9534f; padding-left: 10px; color: #b30000; font-style: italic;">
          ${reason}
        </blockquote>

        <p>We appreciate your interest in First Track Solution Technologies and wish you the best in your future endeavors.</p>

        <p>Warm regards,<br>
        <strong>First Track Solution Technologies Team</strong></p>

        <hr style="margin-top: 40px;">
        <small style="color: #999;">This is an automated message. Please do not reply directly to this email.</small>
      </div>`
})

const revokeJoinUsRequestMailTemplate = async (recipientEmail, reason) => {
    try{
        await hrEmail.sendMail(mailOptions(recipientEmail, reason));
    } catch (error) {
        console.error('Error sending revoke join us request email:', error);
        throw new Error('Error sending revoke join us request email');
    }
}

module.exports = revokeJoinUsRequestMailTemplate