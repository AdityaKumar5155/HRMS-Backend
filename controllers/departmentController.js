const { Departments } = require('../models')

const getAllDepartments = async (req, res) => {
    try {
        const departments = await Departments.findAll({
            attributes: ['id', 'name'],
            order: [['name', 'ASC']]
        })
        return res.status(200).json({
            success: true,
            data: departments
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
}

module.exports = {
    getAllDepartments
}