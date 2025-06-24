const hrEmail = require('../../utils/hrEmail');

const mailOptions = (recipientEmail, reason) => ({
    from: process.env.HR_EMAIL,
    to: recipientEmail,
    subject: 'Join Us Submission Rejected – Action Required',
    html: `
      <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #d9534f;">Join Us Submission Rejected</h2>

        <p>Dear Candidate,</p>

        <p>We regret to inform you that your previous submission for the <strong>Join Us</strong> form has been <strong>rejected</strong> due to the following reason:</p>

        <blockquote style="border-left: 4px solid #d9534f; padding-left: 10px; color: #b30000; font-style: italic;">
          ${reason}
        </blockquote>

        <p>To proceed further, please fill out the form again using the same credentials (email and password) provided earlier.</p>

        <a href="https://firsttracksolutiontechnologies.com/joinus" style="display: inline-block; padding: 10px 20px; background-color: #0056b3; color: #fff; text-decoration: none; border-radius: 5px; margin: 20px 0;">
          Refill Join Us Form
        </a>

        <p>If you need assistance or clarification, feel free to reply to this email.</p>

        <p>Thank you for your cooperation.<br>
        <strong>First Track Solution Technologies Team</strong></p>

        <hr style="margin-top: 40px;">
        <small style="color: #999;">This is an automated message. Please do not reply directly to this email.</small>
      </div>
    `,
})

const reAttemptJoinUsRequestMailTemplate = async (recipientEmail, reason) => {
    try{
        await hrEmail.sendMail(mailOptions(recipientEmail, reason));
    } catch (error) {
        console.error('Error sending reattempt join us request email:', error);
        throw new Error('Error sending reattempt join us request email');
    }
}

module.exports = reAttemptJoinUsRequestMailTemplate