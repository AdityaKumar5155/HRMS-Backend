module.exports = (sequelize, DataTypes) => {
    const Employee = sequelize.define('Employees', {
        emp_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        first_name: DataTypes.STRING,
        last_name: DataTypes.STRING,
        mobile: DataTypes.STRING,
        email: DataTypes.STRING,
        address: DataTypes.STRING,
        city: DataTypes.STRING,
        state: DataTypes.STRING,
        pincode: DataTypes.STRING,
        country: DataTypes.STRING,
        aadhar: DataTypes.STRING,
        aadhar_url: DataTypes.STRING,
        pan: DataTypes.STRING,
        pan_url: DataTypes.STRING,
        tan: DataTypes.STRING,
        tan_url: DataTypes.STRING,
        photo_url: DataTypes.STRING,
        qualification: DataTypes.STRING,
        dob: DataTypes.DATE,
        salary: DataTypes.FLOAT,
        is_active: DataTypes.BOOLEAN,
        is_superadmin: DataTypes.BOOLEAN,
        password: DataTypes.STRING
    }, {
        timestamps: true
    });

    Employee.associate = (models) => {
        Employee.belongsTo(models.Department, { foreignKey: 'department_id' });
        Employee.belongsTo(models.Designation, { foreignKey: 'designation_id' });
        Employee.belongsTo(models.Branch, { foreignKey: 'branch_id' });
        Employee.belongsTo(models.Process, { foreignKey: 'process_id' });
        Employee.hasMany(models.Attendance, { foreignKey: 'emp_id' });
        Employee.hasMany(models.LeaveTransaction, { foreignKey: 'emp_id' });
        Employee.hasOne(models.LeaveBalance, { foreignKey: 'emp_id' });
        Employee.hasMany(models.Payroll, { foreignKey: 'emp_id' });
        Employee.hasMany(models.EmployeeHistory, { foreignKey: 'emp_id' });
    };

    return Employee;
};