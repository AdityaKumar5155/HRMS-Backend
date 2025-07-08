const hrEmail = require('../../utils/hrEmail');

const generateTrainingEmailHTML = (
  traineeName,
  startDate,
  endDate,
  startTime,
  endTime,
  branchName,
  branchAddress,
  departmentName,
  designationName,
  processName,
  shiftName,
  batchName,
  trainerName,
  remarks,
  reason
) => {
  return `
<div style="font-family: Arial, sans-serif; max-width: 700px; margin: auto; padding: 20px; border: 1px solid #ddd;">
  <h2 style="color: #e67e22;">Updated Training Schedule</h2>

  <p>Dear <strong>${traineeName}</strong>,</p>

  <p>
    This is to inform you that your training schedule has been <strong>updated</strong>. Please find the revised details below:
  </p>

  <table cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%; font-size: 14px;">
    <tr>
      <td style="border: 1px solid #ccc;"><strong>Start Date</strong></td>
      <td style="border: 1px solid #ccc;">${startDate}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ccc;"><strong>End Date</strong></td>
      <td style="border: 1px solid #ccc;">${endDate}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ccc;"><strong>Section Timing</strong></td>
      <td style="border: 1px solid #ccc;">${startTime} - ${endTime}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ccc;"><strong>Branch</strong></td>
      <td style="border: 1px solid #ccc;">${branchName}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ccc;"><strong>Branch Address</strong></td>
      <td style="border: 1px solid #ccc;">${branchAddress}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ccc;"><strong>Department</strong></td>
      <td style="border: 1px solid #ccc;">${departmentName}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ccc;"><strong>Designation</strong></td>
      <td style="border: 1px solid #ccc;">${designationName}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ccc;"><strong>Process</strong></td>
      <td style="border: 1px solid #ccc;">${processName}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ccc;"><strong>Shift</strong></td>
      <td style="border: 1px solid #ccc;">${shiftName}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ccc;"><strong>Batch</strong></td>
      <td style="border: 1px solid #ccc;">${batchName}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ccc;"><strong>Trainer Name</strong></td>
      <td style="border: 1px solid #ccc;">${trainerName}</td>
    </tr>
    ${
      remarks
        ? `
      <tr>
        <td style="border: 1px solid #ccc;"><strong>Additional Remarks</strong></td>
        <td style="border: 1px solid #ccc;">${remarks}</td>
      </tr>
    `
        : ""
    }
    ${
      reason
        ? `
      <tr>
        <td style="border: 1px solid #ccc;"><strong>Reason for Update</strong></td>
        <td style="border: 1px solid #ccc;">${reason}</td>
      </tr>
    `
        : ""
    }
  </table>

  <p style="margin-top: 20px;">Kindly take note of these changes and make any necessary adjustments to your schedule. If you have questions, please contact your trainer.</p>

  <p>Regards,<br/>Training Coordination Team</p>
</div>

  `;
};

const mailOptions = (
  recipientEmail,
  traineeName,
  startDate,
  endDate,
  startTime,
  endTime,
  branchName,
  branchAddress,
  departmentName,
  designationName,
  processName,
  shiftName,
  batchName,
  trainerName,
  remarks,
  reason
) => ({
    from: process.env.HR_EMAIL,
    to: recipientEmail,
    subject: 'Updated Training Schedule Notification',
    html: generateTrainingEmailHTML(
      traineeName,
      startDate,
      endDate,
      startTime,
      endTime,
      branchName,
      branchAddress,
      departmentName,
      designationName,
      processName,
      shiftName,
      batchName,
      trainerName,
      remarks,
      reason
    )
})

const trainingRevisionTrainingMailTemplate = async (
    recipientEmail,
    traineeName,
    startDate,
    endDate,
    startTime,
    endTime,
    branchName,
    branchAddress,
    departmentName,
    designationName,
    processName,
    shiftName,
    batchName,
    trainerName,
    remarks,
    reason
) => {
    try{
        await hrEmail.sendMail(mailOptions(
            recipientEmail,
            traineeName,
            startDate,
            endDate,
            startTime,
            endTime,
            branchName,
            branchAddress,
            departmentName,
            designationName,
            processName,
            shiftName,
            batchName,
            trainerName,
            remarks,
            reason
        ));
    } catch (error) {
        console.error('Error sending training details email:', error);
        throw new Error('Error sending training details email');
    }
}

module.exports = trainingRevisionTrainingMailTemplate