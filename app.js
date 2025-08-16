require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const serverless = require('serverless-http');
const { sequelize } = require('./models');

const app = express();
app.use(cors());
// Middleware
app.use(bodyParser.json());
const authRoutes = require('./routes/authRoutes');
const employeesRoutes = require('./routes/employeeRoutes')
const rolesRoutes = require('./routes/roleRoutes')
const permissionRoutes = require('./routes/permissionRoutes')
const s3Routes = require('./routes/s3Routes')
const departmentRoutes = require('./routes/departmentRoutes')
const designationRoutes = require('./routes/designationRoutes')
const processRoutes = require('./routes/processRoutes');
const qualificationRoutes = require('./routes/qualificationRoutes')
const branchRoutes = require('./routes/branchRoutes')
const shiftRoutes = require('./routes/shiftRoutes')
const attendanceRoutes = require('./routes/attendanceRoutes')
const payrollRoutes = require('./routes/payrollRoutes')
const leaveRoutes = require('./routes/leaveRoutes')
const onboardingRoutes = require('./routes/onboardingRoutes')
const profileRoutes = require('./routes/profileRoutes')
const submissionRoutes = require('./routes/submissionRoutes')
const passwordRoutes = require('./routes/passwordRoutes');

// Routes
app.use('/auth', authRoutes);
app.use('/employees', employeesRoutes);
app.use('/departments', departmentRoutes)
app.use('/designations', designationRoutes)
app.use('/processes', processRoutes);
app.use('/qualifications', qualificationRoutes);
app.use('/branches', branchRoutes);
app.use('/leaves', leaveRoutes);
app.use('/password', passwordRoutes);
app.use('/payrolls', payrollRoutes);
app.use('/roles', rolesRoutes);
app.use('/attendances', attendanceRoutes);
// app.use('/announcements', require('./routes/announcementRoutes'));
app.use('/permissions', permissionRoutes);
app.use('/s3', s3Routes)
app.use('/shifts', shiftRoutes);
app.use('/onboarding', onboardingRoutes);
app.use('/profile', profileRoutes)
app.use('/submissions', submissionRoutes)

sequelize.authenticate();

// app.listen(3000,()=>{
//     console.log('Server is running on port 3000');
// });

exports.handler = serverless(app);