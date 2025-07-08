const hrEmail = require('../../utils/hrEmail');
const escapeHtml = require('escape-html');

const mailOptions = (recipientEmail, employeePassword) => ({
    from: process.env.HR_EMAIL,
    to: recipientEmail,
    subject: 'Invitation to Join Our Team - Action Required',
    html: `<div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
  <h2 style="color: #0056b3;">Welcome to First Track Solution Technologies!</h2>

  <p>Dear Employee,</p>

  <p>
    We're excited to welcome you aboard! Your account has been successfully created on our HRMS platform. You can now log in and begin accessing your onboarding tasks and HR-related resources using the credentials provided below.
  </p>

  <a href="https://hrms.firsttracksolutiontechnologies.com/" style="display: inline-block; padding: 10px 20px; background-color: #0056b3; color: #fff; text-decoration: none; border-radius: 5px; margin: 20px 0;">
    Go to HRMS Portal
  </a>

  <p><strong>Login Credentials:</strong></p>
  <ul style="list-style: none; padding-left: 0;">
    <li><strong>Email:</strong> ${recipientEmail}</li>
    <li><strong>Password:</strong> ${escapeHtml(employeePassword)}</li>
  </ul>

  <p>
    Please log in at your earliest convenience to complete your onboarding process. If you face any issues accessing the platform, feel free to reach out to our support team.
  </p>

  <p>We look forward to having you on the team!</p>

  <p>Best regards,<br>
  <strong>First Track Solution Technologies HR Team</strong></p>

  <hr style="margin-top: 40px;">
  <small style="color: #999;">This is an automated message. Please do not reply directly to this email.</small>
</div>
`
})

const joinUsRequestEmployeeJoiningMailTemplate = async (recipientEmail, joinUsPassword) => {
    try{
        await hrEmail.sendMail(mailOptions(recipientEmail, joinUsPassword));
    } catch (error) {
        console.error('Error sending employee joining email:', error);
        throw new Error('Error sending employee joining email');
    }
}

module.exports = joinUsRequestEmployeeJoiningMailTemplate