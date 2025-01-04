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

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/manager', require('./routes/managerRoutes'));
app.use('/employees', require('./routes/employeeRoutes'));
// app.use('/leaves', require('./routes/leaveRoutes'));
// app.use('/payroll', require('./routes/payrollRoutes'));
app.use('/roles', require('./routes/roleRoutes'));
// app.use('/attendance', require('./routes/attendanceRoutes'));
// app.use('/announcements', require('./routes/announcementRoutes'));
app.use('/permissions', require('./routes/permissionRoutes'));

sequelize.authenticate()

exports.handler = serverless(app);