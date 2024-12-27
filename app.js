require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { sequelize } = require('./models');
const serverless = require('serverless-http');

const app = express();

// Middleware
app.use(bodyParser.json());

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/employees', require('./routes/employeeRoutes'));
app.use('/leaves', require('./routes/leaveRoutes'));
app.use('/payroll', require('./routes/payrollRoutes'));
app.use('/roles', require('./routes/roleRoutes'));
app.use('/attendance', require('./routes/attendanceRoutes'));
app.use('/announcements', require('./routes/announcementRoutes'));

// Sync Database
// sequelize.sync({ alter: true }).then(() => {
//   console.log('Database synchronized');
// });

exports.handler = serverless(app);