// const { Payroll } = require('../models/index2');
// const generatePayroll = async (req, res) => {
//     try {
//       const { employeeId, basicPay, bonus, deductions } = req.body;
  
//       const totalPay = basicPay + (bonus || 0) - (deductions || 0);
  
//       const payroll = await Payroll.create({
//         employeeId,
//         basicPay,
//         bonus,
//         deductions,
//         totalPay,
//         date: new Date(),
//       });
  
//       res.status(201).json({ message: 'Payroll generated successfully', payroll });
//     } catch (err) {
//       res.status(500).json({ message: 'Error generating payroll', error: err.message });
//     }
//   };

// module.exports = { generatePayroll };