// const { Leave } = require('../models/index2')

// const applyLeave = async (req, res) => {
//     try {
//       const { employeeId, fromDate, toDate, reason } = req.body;
  
//       const leaveRequest = await Leave.create({
//         employeeId,
//         fromDate,
//         toDate,
//         reason,
//         status: 'Pending',
//       });
  
//       res.status(201).json({ message: 'Leave request submitted', leaveRequest });
//     } catch (err) {
//       res.status(500).json({ message: 'Error submitting leave request', error: err.message });
//     }
//   };
  
//   const getLeaves = async (req, res) => {
//     try {
//       const leaves = await Leave.findAll();
//       res.json(leaves);
//     } catch (err) {
//       res.status(500).json({ message: 'Error fetching leaves', error: err.message });
//     }
//   };

// module.exports = {
//     applyLeave,
//     getLeaves
// }