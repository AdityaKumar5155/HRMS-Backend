const { Qualifications } = require('../models')

const getAllQualifications = async (req, res) => {
    try {
        const qualifications = await Qualifications.findAll({
            attributes: ['id', 'name'],
            order: [['name', 'ASC']]
        })
        return res.status(200).json({
            success: true,
            data: qualifications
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
    getAllQualifications
}