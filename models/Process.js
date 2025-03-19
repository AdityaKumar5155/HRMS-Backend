module.exports = (sequelize, DataTypes) => {
    const Process = sequelize.define('Process', {
        process_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        process_name: DataTypes.STRING,
        dept_id: DataTypes.INTEGER
    }, {
        timestamps: false
    });

    Process.associate = (models) => {
        Process.belongsTo(models.Department, { foreignKey: 'dept_id' });
        Process.hasMany(models.Employee, { foreignKey: 'process_id' });
    };

    return Process;
};