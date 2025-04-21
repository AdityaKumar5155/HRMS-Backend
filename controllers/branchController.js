const { Branches } = require('../models')

const getAllBranches = async (req, res) => {
    try {
        const departments = await Branches.findAll({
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

const updateBranch = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address, city, state, pincode, country } = req.body;

        const updatedBranch = await Branches.update(
            { name, address, city, state, pincode, country },
            { where: { id } }
        );

        if (updatedBranch[0] === 0) {
            return res.status(404).json({
                success: false,
                message: 'Branch not found or no changes made'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Branch updated successfully'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Error updating branch'
        });
    }
};

const createBranch = async (req, res) => {
    try {
        const { name, address, city, state, pincode, country } = req.body;
        const newBranch = await Branches.create({
            name,
            address,
            city,
            state,
            pincode,
            country
        })
        return res.status(200).json({
            success: true,
            message: 'Branch created successfully',
            data: newBranch
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Error creating branch'
        });
    }
}

module.exports = {
    getAllBranches,
    updateBranch,
    createBranch
}