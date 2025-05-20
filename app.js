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

// Routes
app.use('/auth', authRoutes);
app.use('/employees', employeesRoutes);
app.use('/departments', departmentRoutes)
app.use('/designations', designationRoutes)
app.use('/processes', processRoutes);
app.use('/qualifications', qualificationRoutes);
app.use('/branches', branchRoutes);
// app.use('/leaves', require('./routes/leaveRoutes'));
app.use('/payrolls', require('./routes/payrollRoutes'));
app.use('/roles', rolesRoutes);
// app.use('/attendance', require('./routes/attendanceRoutes'));
// app.use('/announcements', require('./routes/announcementRoutes'));
app.use('/permissions', permissionRoutes);
app.use('/s3', s3Routes)
app.use('/shifts', shiftRoutes);

sequelize.authenticate();
// const initializeDB = async () => {
//     try {
//         await sequelize.authenticate();
//         await sequelize.query("SET time_zone = '+05:30';");
//         
        

//     } catch (error) {
//         console.error('Error connecting to the database:', error);
//     }
// }

// initializeDB().then(()=>{
//     app.listen(3000,()=>{
//         
//     });
// })

// exports.handler = serverless(app);

app.listen(3000,()=>{
    console.log('Server is running on port 3000');
});

// exports.handler = serverless(app);