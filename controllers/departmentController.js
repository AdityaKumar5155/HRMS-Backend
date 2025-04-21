const { Departments } = require('../models')

const getAllDepartments = async (req, res) => {
    try {
        const departments = await Departments.findAll({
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

const createDepartment = async (req, res) => {
    const { name, description } = req.body;
    
    try{
        await Departments.create({
            name: name,
            description: description
        })
        return res.status(200).json({
            success: true
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
}

const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        const updatedDepartment = await Departments.update(
            { name, description },
            { where: { id } }
        );

        if (updatedDepartment[0] === 0) {
            return res.status(404).json({
                success: false,
                message: 'Department not found or no changes made'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Department updated successfully'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Error updating department'
        });
    }
};

module.exports = {
    getAllDepartments,
    createDepartment,
    updateDepartment
}