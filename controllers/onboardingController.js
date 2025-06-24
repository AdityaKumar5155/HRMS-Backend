const checkType = require('../helpers/checkType');
const { EMPLOYEE_REGEX, JOIN_US_REQUEST_REGEX } = require('../regex');
const { passwordGenerator } = require('../utils/passwordGenerator');
const {
    Join_Us_Request_Submissions, 
    Join_Us_Requests, 
    Join_Us_Request_Events, 
    Employees, 
    Join_Us_Payroll_Structures,
    Payroll_Component_Policies,
    Join_Us_Payroll_Structure_Components
} = require('../models');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../models');
const joinUsRequestMailTemplate = require('../emailTemplates/onboardingTemplates/joinUsRequestMailTemplate');
const { Op, where } = require('sequelize');
const cancelJoinUsRequestMailTemplate = require('../emailTemplates/onboardingTemplates/cancelJoinUsRequestMailTemplate');
const revokeJoinUsRequestMailTemplate = require('../emailTemplates/onboardingTemplates/revokeJoinUsRequestMailTemplate');
const reAttemptJoinUsRequestMailTemplate = require('../emailTemplates/onboardingTemplates/reAttemptJoinUsRequestMailTemplate');
const isValidDate = require('../helpers/isValidDate');
const { JOIN_US_REQUEST_STATUSES } = require('../constants');
const payrollGeneratedMailTemplate = require('../emailTemplates/onboardingTemplates/payrollGeneratedMailTemplate');

const createJoinUsRequest = async (req, res) => {
    let transaction;
    try{
        const requesterId = req.user.id;
        const body = req?.body;
        if (!body) {
            return res.status(400).json({ message: 'No request body provided' });
        }
        let first_name = body?.first_name;
        if (!(first_name && checkType(first_name, "string") && first_name.trim().match(EMPLOYEE_REGEX.FIRST_NAME))){
            return res.status(400).json({ message: 'Invalid first name' });
        }
        first_name = first_name.trim();

        let last_name = body?.last_name;
        if (!(checkType(last_name, "string") && last_name.trim().match(EMPLOYEE_REGEX.LAST_NAME))){
            return res.status(400).json({ message: 'Invalid last name' });
        }
        last_name = last_name.trim();

        let email = body?.email;
        if (!(email && checkType(email, "string") && email.trim().match(EMPLOYEE_REGEX.EMAIL))){
            return res.status(400).json({ message: 'Invalid email' });
        }
        email = email.trim();

        let mobile = body?.mobile;
        if (!(mobile && checkType(mobile, "string") && mobile.trim().match(EMPLOYEE_REGEX.MOBILE))){
            return res.status(400).json({ message: 'Invalid mobile' });
        }
        mobile = mobile.trim();

        const password = passwordGenerator(25);
        console.log("password: ", password);
        const hashedPassword = await bcrypt.hash(password, 10);

        const existingRequest = await Join_Us_Requests.findOne({
            where: {
                email: email,
                status: {[Op.in]: ["PENDING", "RECEIVED"]}
            }
        })
        
        if (existingRequest) {
            return res.status(400).json({ message: 'A Incomplete join us request already exists for this email' });
        }

        transaction = await sequelize.transaction();
        const joinUsRequest = await Join_Us_Requests.create({
            first_name: first_name,
            last_name: last_name,
            email: email,
            mobile: mobile,
            password: hashedPassword,
            description: 'Request Created',
            status: 'PENDING',
            action_at: new Date(),
            action_by: requesterId
        }, {transaction});

        const joinUsRequestId = joinUsRequest.id;
        
        const joinUsRequestEvent = await Join_Us_Request_Events.create({
            join_us_request_id: joinUsRequest.id,
            name: 'CREATED',
            description: 'Request Created',
            action_by: requesterId,
            action_at: new Date()
        }, {transaction});

        const joinUsRequestEventId = joinUsRequestEvent.id;

        await joinUsRequestMailTemplate(email, password);  
        
        await transaction.commit();

        const dataToReturn = {
            id: joinUsRequestId,
            event_id: joinUsRequestEventId
        }

        return res.status(200).json({
            success: true,
            message: 'Join us request created successfully',
            data: dataToReturn,
        })

    } catch (error){
        if (transaction) {
            await transaction.rollback();
        }
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            error: error?.message || error
        })
    }
}

const cancelJoinUsRequest = async (req, res) => {
    let transaction;
    try {
        const cancellerId = req.user.id;
        const joinUsRequestId = req?.params?.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({ message: 'Invalid request' });
        }
        const body = req.body;

        if (!body) {
            return res.status(400).json({ message: 'Invalid request' });
        }

        let reason = body?.reason;
        if (!(reason && checkType(reason,"string") && reason.trim().match(JOIN_US_REQUEST_REGEX.REASON))){
            return res.status(400).json({ message: 'Invalid reason' });
        }
        transaction = await sequelize.transaction();
        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: 'PENDING'
            },
            transaction: transaction
        });

        if (!joinUsRequest) {
            return res.status(404).json({ message: 'Join us request not found' });
        }

        await joinUsRequest.update({
          status: 'CANCELLED',
          action_by: cancellerId,
          description: reason,
          action_at: new Date()
        },{ transaction: transaction });

        const joinUsRequestEvent = await Join_Us_Request_Events.create({
            join_us_request_id: joinUsRequest.id,
            name: 'CANCELLED',
            description: reason,
            action_by: cancellerId,
            action_at: new Date()
        }, {transaction});

        const joinUsRequestEventId = joinUsRequestEvent.id;

        const joinUsRequestEmail = joinUsRequest.email;

        await cancelJoinUsRequestMailTemplate(joinUsRequestEmail, reason);

        await transaction.commit();

        const dataToReturn = {
            id : joinUsRequest.id,
            event_id: joinUsRequestEventId
        }

        return res.status(200).json({
            success: true,
            message: "Join us request cancelled successfully",
            data: dataToReturn
        });

    } catch (error){
        if (transaction) {
            await transaction.rollback();
        }
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            error: error?.message || error
        })
    }
}

const revokeJoinUsRequest = async (req, res) => {
    let transaction;
    try {
        const revokerId = req.user.id;
        const joinUsRequestId = req?.params?.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({ message: 'Invalid request' });
        }

        const body = req.body;

        if (!body) {
            return res.status(400).json({ message: 'Invalid request' });
        }

        let reason = body?.reason;
        if (!(reason && checkType(reason,"string") && reason.trim().match(JOIN_US_REQUEST_REGEX.REASON))){
            return res.status(400).json({ message: 'Invalid reason' });
        }

        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: 'RECEIVED'
            }
        })

        if (!joinUsRequest) {
            return res.status(404).json({ message: 'Join us request not found' });
        }

        await joinUsRequest.update({
            status: 'REVOKED',
            action_by: revokerId,
            description: reason,
            action_at: new Date()
        })

        const joinUsRequestEvent = await Join_Us_Request_Events.create({
            join_us_request_id: joinUsRequest.id,
            name: 'REVOKED',
            description: reason,
            action_by: revokerId,
            action_at: new Date()
        }, {transaction});

        const joinUsRequestEventId = joinUsRequestEvent.id;

        const joinUsRequestEmail = joinUsRequest.email;

        await revokeJoinUsRequestMailTemplate(joinUsRequestEmail, reason);

        await transaction.commit();

        const dataToReturn = {
            id : joinUsRequest.id,
            event_id: joinUsRequestEventId,
        }

        return res.status(200).json({
            success: true,
            message: "Join us request revoked successfully",
            data: dataToReturn
        });

    } catch (error){
        if (transaction) {
            await transaction.rollback();
        }
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            error: error?.message || error
        })
    }
}

const reAttemptJoinUsRequest = async (req, res) => {
    let transaction;
    try {
        const reattemptRequesterId = req.user.id;
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({ message: 'Invalid join us request id' });
        }

        const body = req.body;

        if (!body) {
            return res.status(400).json({ message: 'Invalid request' });
        }

        let reason = body?.reason;
        if (!(reason && checkType(reason,"string") && reason.trim().match(JOIN_US_REQUEST_REGEX.REASON))){
            return res.status(400).json({ message: 'Invalid reason' });
        }

        transaction = await sequelize.transaction();
        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: 'RECEIVED',
            },
            transaction: transaction
        })
        if (!joinUsRequest) {
            return res.status(404).json({ message: 'Join us request not found' });
        }

        await joinUsRequest.update({
            status: 'PENDING',
            action_by: reattemptRequesterId,
            description: reason,
            action_at: new Date()
        },{ transaction: transaction });

        const joinUsRequestEvent = await Join_Us_Request_Events.create({
            join_us_request_id: joinUsRequest.id,
            name: 'REATTEMPT REQUESTED',
            description: description,
            action_by: reattemptRequesterId,
            action_at: new Date()
        }, {transaction});

        const joinUsRequestEventId = joinUsRequestEvent.id;

        const joinUsRequestEmail = joinUsRequest.email;

        await reAttemptJoinUsRequestMailTemplate(joinUsRequestEmail, reason);

        await transaction.commit();

        const dataToReturn = {
            id : joinUsRequest.id,
            event_id: joinUsRequestEventId
        }

        return res.status(200).json({
            success: true,
            message: 'Join us reattempt requested successfully',
            data: dataToReturn
        })

    } catch (error){
        if (transaction) {
            await transaction.rollback();
        }
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            error: error?.message || error
        })
    }
}

const getJoinUsRequests = async (req, res) => {
    try {
        const {
            email,
            mobile,
            first_name,
            last_name,
            status,
            startDate,
            endDate,
            page = 1
        } = req.query;
        const limit = 5;

        // Calculate offset for pagination
        const offset = (page - 1) * limit;

        // Base where clause
        const whereClause = {};

        // Add filters if provided
        if (email) {
            console.log('Email', email);
            whereClause.email = { [Op.eq]: `${email}` };
        }
        if (mobile) {
            console.log('Mobile', mobile);
            whereClause.mobile = { [Op.eq]: `${mobile}` };
        }
        if (first_name) {
            console.log('First Name', first_name);
            whereClause.first_name = { [Op.like]: `%${first_name}%` };
        }
        if (last_name) {
            console.log('Last Name', last_name);
            whereClause.last_name = { [Op.like]: `%${last_name}%` };
        }
        if (JOIN_US_REQUEST_STATUSES.includes(status)) {
            console.log(JOIN_US_REQUEST_STATUSES.includes(status))
            whereClause.status = status;
        }
        if (startDate && endDate) {
            console.log('Start Date', startDate);
            console.log('End Date', endDate);
            whereClause.createdAt = {
                [Op.between]: [
                    new Date(startDate),
                    new Date(endDate)
                ]
            };
        } else if (startDate) {
            whereClause.createdAt = {
                [Op.gte]: new Date(startDate + 'T00:00:00')
            };
        } else if (endDate) {
            whereClause.createdAt = {
                [Op.lte]: new Date(endDate + 'T23:59:59')
            };
        }

        // Get total count for pagination
        const total = await Join_Us_Requests.count({ where: whereClause });
        const totalPages = Math.ceil(total / limit);

        // Fetch paginated data with associations
        const requests = await Join_Us_Requests.findAll({
            where: whereClause,
            include: [
                {
                    model: Employees,
                    as: 'ActionTaker',
                    attributes: ['id', 'first_name', 'last_name', 'email']
                }
            ],
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset: offset
        });

        return res.status(200).json({
            success: true,
            message: 'Join Us Requests retrieved successfully',
            data: {
                pagination:{
                    page: Number(page),
                    totalPages,
                    count: requests.length,
                    total,
                    hasPrevious: page > 1,
                    hasNext: page < totalPages,
                },
                data: requests
            }
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            error: error?.message || error
        });
    }
}

const getJoinUsRequestSubmission = async (req, res) => {
    try {
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({
                message: "Invalid request id",
            })
        }

        const joinUsRequest = await Join_Us_Requests.findByPk(joinUsRequestId,{
            include: [
                {
                    model: Join_Us_Request_Submissions,
                    as: 'Submissions',
                    where:{
                        is_active: true
                    },
                    required: true
                }
            ]
        })

        if (!joinUsRequest) {
            return res.status(404).json({
                message: "Join Us Request Submission not found",
            })
        }

        const joinUsRequestSubmission = joinUsRequest?.Submissions?.[0];

        const formattedResponse = {
            id: joinUsRequest.id,
            first_name: joinUsRequest.first_name,
            last_name: joinUsRequest.last_name,
            email: joinUsRequest.email,
            mobile: joinUsRequest.mobile,
            address: joinUsRequestSubmission.address,
            landmark: joinUsRequestSubmission.landmark,
            city: joinUsRequestSubmission.city,
            state: joinUsRequestSubmission.state,
            country: joinUsRequestSubmission.country,
            pincode: joinUsRequestSubmission.pincode,
            mothers_name: joinUsRequestSubmission.mothers_name,
            fathers_name: joinUsRequestSubmission.fathers_name,
            age: joinUsRequestSubmission.age,
            dob: joinUsRequestSubmission.dob,
            qualification: joinUsRequestSubmission.qualification,
            blood_group: joinUsRequestSubmission.blood_group,
            marital_status: joinUsRequestSubmission.marital_status,
            gender: joinUsRequestSubmission.gender,
            pan: joinUsRequestSubmission.pan,
            aadhaar: joinUsRequestSubmission.aadhaar,
            permanent_address_landmark: joinUsRequestSubmission.permanent_address_landmark,
            permanent_street_address: joinUsRequestSubmission.permanent_street_address,
            permanent_address_city: joinUsRequestSubmission.permanent_address_city,
            permanent_address_state: joinUsRequestSubmission.permanent_address_state,
            permanent_address_country: joinUsRequestSubmission.permanent_address_country,
            permanent_address_postal_code: joinUsRequestSubmission.permanent_address_postal_code,
            is_permanent_address_same: joinUsRequestSubmission.is_permanent_address_same,
            secondary_education_doc: joinUsRequestSubmission.secondary_education_doc,
            intermediate_education_doc: joinUsRequestSubmission.intermediate_education_doc,
            graduation_doc: joinUsRequestSubmission.graduation_doc,
            post_graduation_doc: joinUsRequestSubmission.post_graduation_doc,
            passbook_doc: joinUsRequestSubmission.passbook_doc,
            experience_doc: joinUsRequestSubmission.experience_doc,
            last_three_month_salary_doc: joinUsRequestSubmission.last_three_month_salary_doc,
            photo_doc: joinUsRequestSubmission.photo_doc,
            pan_doc: joinUsRequestSubmission.pan_doc,
            aadhaar_doc: joinUsRequestSubmission.aadhaar_doc,
        }

        return res.status(200).json({
            message: "Join Us Request Submission found successfully",
            data: formattedResponse,
            success: true
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            error: error?.message || error
        });
    }
}

const generateJoinUsPayroll = async (req, res) => {
    let transaction;
    try {
        const payrollGeneratorId = req.user.id;
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({
                message: "Invalid Join Us Request ID",
            })
        }
        const body = req.body;
        if (!body) {
            return res.status(400).json({
                message: "Request body is required",
            })
        }
        const payrollData = body?.payrollData;
        if (!(payrollData && checkType(payrollData, "object"))) {
            return res.status(400).json({
                message: "Payroll data is required",
            })
        }
        transaction = await sequelize.transaction()
        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: "RECEIVED"
            },
            transaction: transaction
        })
        if (!joinUsRequest) {
            return res.status(404).json({
                message: "Join Us Request not found",
            })
        }
        const joinUsPayroll = await Join_Us_Payroll_Structures.create({
            join_us_request_id: joinUsRequestId
        }, { transaction: transaction });

        const joinUsPayrollId = joinUsPayroll.id;

        const componentsToInsert = Object.keys(payrollData).map((key)=>({
            payroll_id: joinUsPayrollId,
            component_policy_id: key,
            payroll_value: payrollData[key]
        }))
        await Join_Us_Payroll_Structure_Components.bulkCreate(componentsToInsert,{
            transaction: transaction
        })
        await Join_Us_Requests.update({
            status: "PAYROLL GENERATED",
            action_by: payrollGeneratorId,
            action_at: new Date()
        }, { where: { id: joinUsRequestId }, transaction: transaction });
        await Join_Us_Request_Events.create({
            join_us_request_id: joinUsRequestId,
            name: "PAYROLL GENERATED",
            description: "Payroll generated and sent to employee for join us request",
            action_by: payrollGeneratorId,
            payroll_id: joinUsPayrollId
        }, { transaction: transaction });
        const payrollComponents = await Join_Us_Payroll_Structure_Components.findAll({
            where: {
                payroll_id: joinUsPayrollId,
            },
            transaction: transaction,
            include: [
                {
                    model: Payroll_Component_Policies,
                    as: "component_policy",
                    attributes: ["name", "category"]
                }
            ]
        })

        console.log(payrollComponents)

        const formattedPayrollComponents = payrollComponents.map((component)=>({
            name: component.component_policy.name,
            category: component.component_policy.category,
            value: parseInt(component.payroll_value)
        }))

        console.log(formattedPayrollComponents)
        const recipientEmail = joinUsRequest.email;
        const employeeName = `${joinUsRequest.first_name}${(joinUsRequest?.last_name)?(' '+joinUsRequest?.last_name):null}`;
        await payrollGeneratedMailTemplate(recipientEmail, employeeName, formattedPayrollComponents);

        await transaction.commit();

        return res.status(200).json({
            message: "Payroll generated successfully",
            success: true
        })

    } catch (error) {
        if (transaction){
            await transaction.rollback();
        }
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getActiveJoinUsPayroll = async (req, res) => {
    try{
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({
                message: "Invalid request",
            })
        }
        const payrollStructure = await Join_Us_Payroll_Structures.findOne({
            where: {
                join_us_request_id: joinUsRequestId,
                is_active: true
            },
            include: [
                {
                    model: Join_Us_Payroll_Structure_Components,
                    as: 'components'
                }
            ]
        })
        if (!payrollStructure) {
            return res.status(404).json({
                message: "Payroll not found",
            })
        }
        const payrollComponentsMap = Object.fromEntries(payrollStructure?.components?.map((component) => [component.component_policy_id, component.payroll_value]) || []);

        return res.status(200).json({
            data: payrollComponentsMap,
            success: true,
            message: 'Retrieved active Join Us Payroll successfully',
        })


    } catch (error) {
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const onboardEmployee = async (req, res) => {
    let transaction;
    try {
        const onboarderId = req.user.id;
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({ message: 'Join us request id is required' });
        }
        const body = req?.body;
        if (!body) {
            return res.status(400).json({ message: 'Body is required' });
        }

        let branch_id = body?.branch_id;
        if (!(checkType(branch_id, "string") && branch_id.trim())) {
            return res.status(400).json({ message: 'Branch id is required' });
        }
        branch_id = branch_id.trim();

        let department_id = body?.department_id;
        if (!(checkType(department_id, "string") && department_id.trim())) {
            return res.status(400).json({ message: 'Department id is required' });
        }
        department_id = department_id.trim();

        let designation_id = body?.designation_id;
        if (!(checkType(designation_id, "string") && designation_id.trim())) {
            return res.status(400).json({ message: 'Designation id is required' });
        }
        designation_id = designation_id.trim();

        let process_id = body?.process_id;
        if (!(checkType(process_id, "string") && process_id.trim())) {
            return res.status(400).json({ message: 'Process id is required' });
        }
        process_id = process_id.trim();

        let shift_id = parseInt(body?.shift_id);
        if (!(!isNaN(shift_id) && shift_id > 0)) {
            return res.status(400).json({ message: 'Shift id is required' });
        }

        let batch_id = parseInt(body?.batch_id);
        if (!(!isNaN(batch_id) && batch_id > 0)) {
            return res.status(400).json({ message: 'Batch id is required' });
        }

        

        const today = new Date();
        today.setHours(0, 0, 0, 0);  // Normalize to 00:00

        const joiningDate = new Date(date_of_joining);
        joiningDate.setHours(0, 0, 0, 0);  // Normalize to 00:00

        if (joiningDate <= today) {
            return res.status(400).json({ message: 'Date of joining should be in the future' });
        }

        const probationPeriod = parseInt(body?.probation_period);
        if (!(isNaN(probationPeriod) && probationPeriod >= 0)) {
            return res.status(400).json({ message: 'Probation period should be a non-negative number' });
        }

        const probationEndsAt = new Date(today);
        probationEndsAt.setDate(today.getDate() + probationPeriod);


        transaction = await sequelize.transaction()
        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: 'RECEIVED'
            },
            include: [
                {
                    model: Join_Us_Request_Submissions,
                    as: 'Submissions',
                    where: {
                        is_active: true
                    },
                    required: true
                }
            ],
            transaction: transaction
        })
        if (!joinUsRequest) {
            return res.status(404).json({ message: 'Join us request not found' });
        }

        const joinUsRequestSubmission = joinUsRequest.Submission;

        const existingEmployee = await Employees.findOne({
            where: {
                email: joinUsRequest.email
            }
        })

        if (existingEmployee && existingEmployee.is_active) {
            return res.status(400).json({ message: 'Active employee already exists with the same email' });
        }

        const employeeData = {
            first_name: joinUsRequest.first_name,
            last_name: joinUsRequest.last_name,
            email: joinUsRequest.email,
            mobile: joinUsRequest.mobile,
            address: joinUsRequestSubmission.address,
            landmark: joinUsRequestSubmission.landmark,
            city: joinUsRequestSubmission.city,
            state: joinUsRequestSubmission.state,
            country: joinUsRequestSubmission.country,
            pincode: joinUsRequestSubmission.pincode,
            mothers_name: joinUsRequestSubmission.mothers_name,
            fathers_name: joinUsRequestSubmission.fathers_name,
            age: joinUsRequestSubmission.age,
            dob: joinUsRequestSubmission.dob,
            qualification: joinUsRequestSubmission.qualification,
            blood_group: joinUsRequestSubmission.blood_group,
            marital_status: joinUsRequestSubmission.marital_status,
            gender: joinUsRequestSubmission.gender,
            pan: joinUsRequestSubmission.pan,
            aadhaar: joinUsRequestSubmission.aadhaar,
            permanent_address_landmark: joinUsRequestSubmission.permanent_address_landmark,
            permanent_street_address: joinUsRequestSubmission.permanent_street_address,
            permanent_address_city: joinUsRequestSubmission.permanent_address_city,
            permanent_address_state: joinUsRequestSubmission.permanent_address_state,
            permanent_address_country: joinUsRequestSubmission.permanent_address_country,
            permanent_address_postal_code: joinUsRequestSubmission.permanent_address_postal_code,
            is_permanent_address_same: joinUsRequestSubmission.is_permanent_address_same,
            secondary_education_doc: joinUsRequestSubmission.secondary_education_doc,
            intermediate_education_doc: joinUsRequestSubmission.intermediate_education_doc,
            graduation_doc: joinUsRequestSubmission.graduation_doc,
            post_graduation_doc: joinUsRequestSubmission.post_graduation_doc,
            passbook_doc: joinUsRequestSubmission.passbook_doc,
            experience_doc: joinUsRequestSubmission.experience_doc,
            last_three_month_salary_doc: joinUsRequestSubmission.last_three_month_salary_doc,
            photo_doc: joinUsRequestSubmission.photo_doc,
            pan_doc: joinUsRequestSubmission.pan_doc,
            aadhaar_doc: joinUsRequestSubmission.aadhaar_doc,
            is_active: true,
            department_id: department_id,
            designation_id: designation_id,
            process_id: process_id,
            branch_id: branch_id,
            shift_id: shift_id,
            batch_id: batch_id
        }

        await joinUsRequest.update({
            status: 'ONBOARDED',
            onboarded_by: onboarderId,
            onboarded_at: new Date()
        }, { transaction: transaction });
        
    } catch (error){
        if (transaction) {
            await transaction.rollback();
        }
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            error: error?.message || error
        })
    }
}

module.exports = {
    createJoinUsRequest,
    cancelJoinUsRequest,
    revokeJoinUsRequest,
    reAttemptJoinUsRequest,
    getJoinUsRequests,
    getJoinUsRequestSubmission,
    generateJoinUsPayroll,
    getActiveJoinUsPayroll
}