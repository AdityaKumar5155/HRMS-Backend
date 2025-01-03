// const { Attendance } = require('../models/index2');

// const markAttendance = async (req, res) => {
//   try {
//     const { employeeId, status } = req.body;

//     const attendance = await Attendance.create({
//       employeeId,
//       date: new Date(),
//       status,
//     });

//     res.status(201).json({ message: 'Attendance marked successfully', attendance });
//   } catch (err) {
//     res.status(500).json({ message: 'Error marking attendance', error: err.message });
//   }
// };

// const getAttendance = async (req, res) => {
//   try {
//     const { employeeId } = req.params;
//     const attendanceRecords = await Attendance.findAll({ where: { employeeId } });

//     res.json(attendanceRecords);
//   } catch (err) {
//     res.status(500).json({ message: 'Error fetching attendance records', error: err.message });
//   }
// };

// module.exports = { markAttendance, getAttendance };