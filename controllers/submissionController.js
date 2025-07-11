const {Career_Submissions, Contact_Submissions} = require("../models")

const getContactRequests = async (req, res) => {
    try{
        const contactRequests = await Contact_Submissions.findAll();
        return res.status(200).json({
            success: true,
            data: contactRequests
        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getContactRequest = async (req, res) => {
    try{
        const id = req.params.contact_id;
        const contactRequest = await Contact_Submissions.findOne({
            where: {
                id: id
            }
        })
        if (!contactRequest) {
            return res.status(404).json({
                message: "Contact Request Not Found"
            })
        }
        return res.status(200).json({
            success: true,
            data: contactRequest
        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getCareerSubmissions = async (req, res) => {
    try {
        const careerSubmissions = await Career_Submissions.findAll();
        return res.status(200).json({
            success: true,
            data: careerSubmissions
        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getCareerSubmission = async (req, res) => {
    try {
        const id = req.params.career_id;
        const careerSubmission = await Career_Submissions.findOne({
            where: {
                id: id
            }
        })
        if (!careerSubmission) {
            return res.status(404).json({
                message: "Career Submission Not Found"
            })
        }
        return res.status(200).json({
            success: true,
            data: careerSubmission
        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

module.exports = {
    getCareerSubmissions,
    getCareerSubmission,
    getContactRequest,
    getContactRequests,
}