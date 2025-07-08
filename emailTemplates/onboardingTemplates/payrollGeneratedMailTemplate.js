const hrEmail = require('../../utils/hrEmail');

const generateSalaryEmailHTML = (employeeName, components = [], revisionReason = "") => {
  const byCategory = {
    GROSS: [],
    "EMPLOYEE DEDUCTIONS": [],
    "EMPLOYER CONTRIBUTIONS": [],
  };

  for (const comp of components) {
    if (!byCategory[comp.category]) continue;
    byCategory[comp.category].push(comp);
  }

  const format = (val) => `₹${val.toFixed(2)}`;
  const total = (arr) => arr.reduce((sum, c) => sum + c.value, 0);
  const monthly = (val) => val / 12;

  const grossTotal = total(byCategory.GROSS);
  const deductionTotal = total(byCategory["EMPLOYEE DEDUCTIONS"]);
  const employerTotal = total(byCategory["EMPLOYER CONTRIBUTIONS"]);
  const inHand = grossTotal - deductionTotal;
  const ctc = grossTotal + employerTotal;

  const renderRows = (arr) =>
    arr.map(
      (c) => `
      <tr>
        <td style="padding: 8px; border: 1px solid #ccc;">${c.name}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${format(c.value)}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${format(monthly(c.value))}</td>
      </tr>
    `
    ).join("");

  const section = (title, arr, totalValue) => `
    <tr style="background: ${title === 'EMPLOYEE DEDUCTIONS' ? '#fff9e6' : title === 'EMPLOYER CONTRIBUTIONS' ? '#f2fff2' : '#e9f5ff'};">
      <td colspan="3" style="padding: 10px; font-weight: bold; border: 1px solid #ccc;">${title}</td>
    </tr>
    ${renderRows(arr)}
    <tr style="font-weight: bold;">
      <td style="padding: 8px; border: 1px solid #ccc;">Total ${title}</td>
      <td style="padding: 8px; border: 1px solid #ccc;">${format(totalValue)}</td>
      <td style="padding: 8px; border: 1px solid #ccc;">${format(monthly(totalValue))}</td>
    </tr>
  `;

  return `
  <div style="font-family: Arial, sans-serif; max-width: 700px; margin: auto; border: 1px solid #ddd; padding: 20px;">
    <h2 style="text-align: center; color: #333;">Salary Structure</h2>
    <p><strong>Name:</strong> ${employeeName}</p>
    ${
      revisionReason
        ? `<p style="margin: 10px 0; padding: 10px; background: #fff8e1; border-left: 4px solid #ffa000;"><strong>Reason for Revision:</strong> ${revisionReason}</p>`
        : ""
    }

    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
      <thead>
        <tr style="background: #f2f2f2;">
          <th style="padding: 10px; border: 1px solid #ccc;">Component</th>
          <th style="padding: 10px; border: 1px solid #ccc;">Annual</th>
          <th style="padding: 10px; border: 1px solid #ccc;">Monthly</th>
        </tr>
      </thead>
      <tbody>
        ${section("GROSS", byCategory.GROSS, grossTotal)}
        ${section("EMPLOYEE DEDUCTIONS", byCategory["EMPLOYEE DEDUCTIONS"], deductionTotal)}
        <tr style="font-weight: bold;">
          <td style="padding: 8px; border: 1px solid #ccc;">In-hand Salary</td>
          <td style="padding: 8px; border: 1px solid #ccc;">${format(inHand)}</td>
          <td style="padding: 8px; border: 1px solid #ccc;">${format(monthly(inHand))}</td>
        </tr>
        ${section("EMPLOYER CONTRIBUTIONS", byCategory["EMPLOYER CONTRIBUTIONS"], employerTotal)}
        <tr style="font-weight: bold; background: #d9f7ff;">
          <td style="padding: 10px; border: 1px solid #ccc;">Final CTC</td>
          <td style="padding: 10px; border: 1px solid #ccc;">${format(ctc)}</td>
          <td style="padding: 10px; border: 1px solid #ccc;">${format(monthly(ctc))}</td>
        </tr>
      </tbody>
    </table>

    <p style="margin-top: 20px; font-size: 12px; color: #777;">This is a system-generated salary structure.</p>
  </div>
  `;
};


const mailOptions = (recipientEmail, employeeName, components, revisionReason) => ({
    from: process.env.HR_EMAIL,
    to: recipientEmail,
    subject: 'Your Salary Structure',
    html: generateSalaryEmailHTML(employeeName, components, revisionReason)
})

const payrollGeneratedMailTemplate = async (recipientEmail, employeeName, components, revisionReason) => {
    try{
        console.log(components)
        await hrEmail.sendMail(mailOptions(recipientEmail, employeeName, components, revisionReason));
    } catch (error) {
        console.error('Error sending payroll structure email:', error);
        throw new Error('Error sending payroll structure email');
    }
}

module.exports = payrollGeneratedMailTemplate
