module.exports = (sequelize, DataTypes) => {
    const Designation = sequelize.define('Designation', {
        designation_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        designation_name: DataTypes.STRING,
        dept_id: DataTypes.INTEGER
    }, {
        timestamps: false
    });

    Designation.associate = (models) => {
        Designation.belongsTo(models.Department, { foreignKey: 'dept_id' });
        Designation.hasMany(models.Employee, { foreignKey: 'designation_id' });
    };

    return Designation;
};