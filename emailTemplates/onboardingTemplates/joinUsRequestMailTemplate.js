const hrEmail = require('../../utils/hrEmail');
const escapeHtml = require('escape-html');

const mailOptions = (recipientEmail, joinUsPassword) => ({
    from: process.env.HR_EMAIL,
    to: recipientEmail,
    subject: 'Invitation to Join Our Team - Action Required',
    html: `<div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #0056b3;">Welcome to First Track Solution Technologies!</h2>
        <p>Dear Candidate,</p>
        <p>We are pleased to inform you that your request to join us has been successfully initiated. To proceed, please complete the onboarding form at the link below using your provided credentials.</p>
        
        <a href="https://firsttracksolutiontechnologies.com/joinus" style="display: inline-block; padding: 10px 20px; background-color: #0056b3; color: #fff; text-decoration: none; border-radius: 5px; margin: 20px 0;">
          Complete Join Us Form
        </a>
        <p><strong>Your Credentials:</strong></p>
        <ul style="list-style: none; padding-left: 0;">
          <li><strong>Email:</strong> ${recipientEmail}</li>
          <li><strong>Password:</strong> ${escapeHtml(joinUsPassword)}</li>
        </ul>

        <p>Please make sure to fill out the form as soon as possible to complete your request.</p>
        
        <p>Warm regards,<br>
        <strong>First Track Solution Technologies Team</strong></p>

        <hr style="margin-top: 40px;">
        <small style="color: #999;">This is an automated message. Please do not reply directly to this email.</small>
      </div>`
})

const joinUsRequestMailTemplate = async (recipientEmail, joinUsPassword) => {
    try{
        await hrEmail.sendMail(mailOptions(recipientEmail, joinUsPassword));
    } catch (error) {
        console.error('Error sending join us request email:', error);
        throw new Error('Error sending join us request email');
    }
}

module.exports = joinUsRequestMailTemplate