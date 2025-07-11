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
    Join_Us_Payroll_Structure_Components,
    Employee_Trainings,
    Branches,
    Departments,
    Designations,
    Processes,
    Shifts,
    Batches,
    Employee_Onboardings,
    Payrolls,
    Payroll_Components,
    Employee_Events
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
const isTimeValid = require('../helpers/isTimeValid');
const trainingStartTraineeMailTemplate = require('../emailTemplates/onboardingTemplates/trainingStartTraineeMailTemplate');
const isNotPastDate = require('../helpers/isNotPastDate');
const trainingRevisionTrainingMailTemplate = require('../emailTemplates/onboardingTemplates/trainingRevisionTrainingMailTemplate');
const getCurrentISTTimestamp = require('../helpers/getCurrentISTTimestamp');
const { addDaysToDate } = require('../helpers/addDaysToDate');
const joinUsRequestEmployeeJoiningMailTemplate = require('../emailTemplates/onboardingTemplates/joinUsRequestEmployeeJoiningMailTemplate');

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

        let interviewer_id = body?.interviewer_id;
        if (!(interviewer_id && checkType(interviewer_id,'string') && interviewer_id.trim())){
            return res.status(400).json({ message: 'Invalid interviewer' });
        }
        interviewer_id = interviewer_id.trim();

        let approver_id = body?.approver_id;
        if (!(approver_id && checkType(approver_id,'string') && approver_id.trim())){
            return res.status(400).json({ message: 'Invalid approver'});
        }
        approver_id = approver_id.trim();

        let referral_type = body?.referral_type;
        if (!(checkType(referral_type, 'string'))){
            return res.status(400).json({ message: 'Invalid referral type' });
        }
        referral_type = referral_type.trim();

        let referrer = body?.referrer;
        if (!(checkType(referrer, 'string'))){
            return res.status(400).json({ message: 'Invalid referrer' });
        }
        referrer = referrer.trim();

        if ((referral_type && !referrer) || (!referral_type && referrer)){
            return res.status(400).json({ message: 'Referral type and referrer both should be present'})
        }

        const password = passwordGenerator(25);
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
            interviewer_id: interviewer_id,
            approver_id: approver_id,
            referral_type: referral_type,
            referrer: referrer,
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
                status: {[Op.in]: ['RECEIVED', 'PAYROLL GENERATED', 'TRAINING STARTED']}
            }
        })

        if (!joinUsRequest) {
            return res.status(404).json({ message: 'Join us request not found' });
        }

        transaction = await sequelize.transaction();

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
            guardian_name: joinUsRequestSubmission.guardian_name,
            guardian_relation: joinUsRequestSubmission.guardian_relation,
            parents_guardian_mobile: joinUsRequestSubmission.parents_guardian_mobile,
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
            action_at: new Date(),
            description: "Payroll generated and sent to employee for join us request"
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

const reviseJoinUsPayroll = async (req, res) => {
    let transaction;
    try {
        const payrollReviserId = req.user.id;
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({
                message: "Invalid join us request id",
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
        let reason = body?.reason;
        if (!(reason && checkType(reason, "string") && reason.trim())) {
            return res.status(400).json({
                message: "Reason is required",
            })
        }
        reason = reason.trim();
        transaction = await sequelize.transaction()
        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: "PAYROLL GENERATED"
            },
            transaction: transaction
        })
        if (!joinUsRequest) {
            return res.status(404).json({
                message: "Join Us Request not found",
            })
        }
        console.log(joinUsRequestId)
        await Join_Us_Payroll_Structures.update({ is_active: false },{
            where: {
                join_us_request_id: joinUsRequestId
            },
            transaction: transaction
        })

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
            action_by: payrollReviserId,
            action_at: new Date(),
            description: reason
        }, { where: { id: joinUsRequestId }, transaction: transaction });
        
        await Join_Us_Request_Events.create({
            join_us_request_id: joinUsRequestId,
            name: "PAYROLL REVISED",
            description: reason,
            action_by: payrollReviserId,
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

        const formattedPayrollComponents = payrollComponents.map((component)=>({
            name: component.component_policy.name,
            category: component.component_policy.category,
            value: parseInt(component.payroll_value)
        }))

        const recipientEmail = joinUsRequest.email;
        const employeeName = `${joinUsRequest.first_name}${(joinUsRequest?.last_name)?(' '+joinUsRequest?.last_name):null}`;
        await payrollGeneratedMailTemplate(recipientEmail, employeeName, formattedPayrollComponents, reason);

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

const assignTrainingJoinUs = async (req, res) => {
    let transaction;
    try {
        const trainingStarterId = req.user.id;
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({
                message: "Invalid request",
            })
        }
        const body = req?.body;
        let branchId = body?.branch_id;
        if (!(branchId && checkType(branchId, "string") && branchId.trim())) {
            return res.status(400).json({
                message: "Invalid branch",
            })
        }
        branchId = branchId.trim();

        let departmentId = body?.department_id;
        if (!(departmentId && checkType(departmentId, "string") && departmentId.trim())){
            return res.status(400).json({
                message: "Invalid department",
            })
        }
        departmentId = departmentId.trim();

        let designationId = body?.designation_id;
        if (!(designationId && checkType(designationId, "string") && designationId.trim())){
            return res.status(400).json({
                message: "Invalid designation",
            })
        }
        designationId = designationId.trim();

        let processId = body?.process_id;
        if (!(processId && checkType(processId, "string") && processId.trim())){
            return res.status(400).json({
                message: "Invalid process",
            })
        }
        processId = processId.trim();

        let shiftId = parseInt(body?.shift_id);
        if (!(!isNaN(shiftId) && shiftId > 0)){
            return res.status(400).json({
                message: "Invalid shift",
            })
        }
        
        let batchId = parseInt(body?.batch_id);
        if (!(!isNaN(batchId) && batchId > 0)){
            return res.status(400).json({
                message: "Invalid batch",
            })
        }

        let startDate = body?.start_date;
        if (!(startDate && checkType(startDate, "string") && isValidDate(startDate.trim()))) {
            return res.status(400).json({
                message: "Invalid start date",
            })
        }
        startDate = startDate.trim();

        let endDate = body?.end_date;
        if (!(endDate && checkType(endDate, "string") && isValidDate(endDate.trim()))){
            return res.status(400).json({
                message: "Invalid end date",
            })
        }
        endDate = endDate.trim();

        let trainerId = body?.trainer_id;
        if (!(trainerId && checkType(trainerId, "string") && trainerId.trim())){
            return res.status(400).json({
                message: "Invalid trainer",
            })
        }
        trainerId = trainerId.trim();

        let remarks = body?.remarks;
        if (!(remarks && checkType(remarks, "string") && remarks.trim().length <= 200)){
            return res.status(400).json({
                message: "Invalid remarks"
            })
        }

        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: "PAYROLL GENERATED"
            }
        }) 
        if (!joinUsRequest) {
            return res.status(400).json({
                message: "Invalid join us request id",
            })
        }

        const branch = await Branches.findByPk(branchId);
        if (!branch) {
            return res.status(404).json({
                message: "Branch Not Found",
            })
        }

        const department = await Departments.findByPk(departmentId);
        if (!department) {
            return res.status(404).json({
                message: "Department Not Found",
            })
        }

        const designation = await Designations.findByPk(designationId,{
            where: {
                department_id: departmentId
            }
        });
        if (!designation) {
            return res.status(404).json({
                message: "Designation Not Found",
            })
        }

        const process = await Processes.findByPk(processId, {
            where: {
                department_id : departmentId
            }
        });
        if (!process) {
            return res.status(404).json({
                message: "Process Not Found",
            })
        }

        const shift = await Shifts.findByPk(shiftId,{
            where: {
                process_id: processId
            }
        });
        if (!shift) {
            return res.status(404).json({
                message: "Shift Not Found",
            })
        }

        const batch = await Batches.findByPk(batchId,{
            where: {
                shift_id: shiftId
            }
        })
        if (!batch) {
            return res.status(404).json({
                message: "Batch Not Found",
            })
        }

        const trainer = await Employees.findOne({
            where: {
                id: trainerId,
                is_active: true
            }  
        })
        if (!trainer) {
            return res.status(400).json({
                message: "Trainer is not a current employee",
            })
        }

        transaction = await sequelize.transaction();

        const traineeName = [joinUsRequest.first_name ,joinUsRequest.last_name].filter(Boolean).join(' ');

        const trainerName = [trainer.first_name ,trainer.last_name].filter(Boolean).join(' ');

        const recipientEmail = joinUsRequest.email;
        const startTime = shift?.start;
        const endTime = shift?.end;
        const branchName = branch?.name;
        const branchAddress = branch?.address;
        const departmentName = department?.name;
        const designationName = designation?.name;
        const processName = process?.name;
        const shiftName = shift?.name;
        const batchName = batch?.name;

        const training = await Employee_Trainings.create({
            join_us_request_id: joinUsRequestId,
            trainer_id: trainerId,
            branch_id: branchId,
            department_id: departmentId,
            designation_id: designationId,
            process_id: processId,
            shift_id: shiftId,
            batch_id: batchId,
            remarks: remarks,
            start_date: startDate,
            end_date: endDate
        },{ transaction: transaction })

        const eventUpdate = await Join_Us_Request_Events.create({
            join_us_request_id: joinUsRequestId,
            name:"TRAINING STARTED",
            description: "Training assigned",
            action_by: trainingStarterId,
            training_id: training.id,
        }, { transaction: transaction })

        const joinUsRequestUpdate = await Join_Us_Requests.update({
            status: "TRAINING STARTED",
            action_by: trainingStarterId,
            action_at: new Date()
        }, {
            where: {
                id: joinUsRequestId
            },
            transaction: transaction
        })
        await trainingStartTraineeMailTemplate(
            recipientEmail,
            traineeName,
            startDate,
            endDate,
            startTime,
            endTime,
            branchName,
            branchAddress,
            departmentName,
            designationName,
            processName,
            shiftName,
            batchName,
            trainerName,
            remarks
        );

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: "Training assigned successfully",
        })
        
    } catch(error){
        if (transaction) {
            await transaction.rollback();
        }
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getActiveEmployeeTrainingJoinUs = async (req, res) => {
    try {
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({
                message: "Invalid request"
            })
        }
        
        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId
            },
            include: [
                {
                    model: Employee_Trainings,
                    as: "Trainings",
                    where: {
                        is_active: true
                    },
                    required: true
                }
            ]
        })

        if (!joinUsRequest) {
            return res.status(404).json({
                message: "Training data not found"
            })
        }

        const training = joinUsRequest.Trainings[0];

        const formattedData = {
            id: joinUsRequestId,
            trainer_id: training.trainer_id,
            branch_id: training.branch_id,
            department_id: training.department_id,
            designation_id: training.designation_id,
            process_id: training.process_id,
            shift_id: training.shift_id,
            batch_id: training.batch_id,
            remarks: training.remarks,
            start_date: training.start_date,
            end_date: training.end_date,
        }

        return res.status(200).json({
            success: true,
            data: formattedData,
            message: "Training data retrieved successfully"
        })

    } catch(error){
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const reviseEmployeeTrainingJoinUs = async (req, res) => {
    let transaction;
    try {
        const trainingStarterId = req.user.id;
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({
                message: "Invalid request",
            })
        }
        const body = req?.body;
        let branchId = body?.branch_id;
        if (!(branchId && checkType(branchId, "string") && branchId.trim())) {
            return res.status(400).json({
                message: "Invalid branch",
            })
        }
        branchId = branchId.trim();

        let departmentId = body?.department_id;
        if (!(departmentId && checkType(departmentId, "string") && departmentId.trim())){
            return res.status(400).json({
                message: "Invalid department",
            })
        }
        departmentId = departmentId.trim();

        let designationId = body?.designation_id;
        if (!(designationId && checkType(designationId, "string") && designationId.trim())){
            return res.status(400).json({
                message: "Invalid designation",
            })
        }
        designationId = designationId.trim();

        let processId = body?.process_id;
        if (!(processId && checkType(processId, "string") && processId.trim())){
            return res.status(400).json({
                message: "Invalid process",
            })
        }
        processId = processId.trim();

        let shiftId = parseInt(body?.shift_id);
        if (!(!isNaN(shiftId) && shiftId > 0)){
            return res.status(400).json({
                message: "Invalid shift",
            })
        }
        
        let batchId = parseInt(body?.batch_id);
        if (!(!isNaN(batchId) && batchId > 0)){
            return res.status(400).json({
                message: "Invalid batch",
            })
        }

        let startDate = body?.start_date;
        if (!(startDate && checkType(startDate, "string") && isValidDate(startDate.trim()))) {
            return res.status(400).json({
                message: "Invalid start date",
            })
        }
        startDate = startDate.trim();

        let endDate = body?.end_date;
        if (!(endDate && checkType(endDate, "string") && isValidDate(endDate.trim()))){
            return res.status(400).json({
                message: "Invalid end date",
            })
        }
        endDate = endDate.trim();

        let trainerId = body?.trainer_id;
        if (!(trainerId && checkType(trainerId, "string") && trainerId.trim())){
            return res.status(400).json({
                message: "Invalid trainer",
            })
        }
        trainerId = trainerId.trim();

        let remarks = body?.remarks;
        if (!(remarks && checkType(remarks, "string") && remarks.trim().length <= 200)){
            return res.status(400).json({
                message: "Invalid remarks"
            })
        }

        let reason = body?.reason;
        if (!(reason && checkType(reason, "string") && reason.trim().length <= 200)){
            return res.status(400).json({
                message: "Invalid remarks"
            })
        }

        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: "PAYROLL GENERATED"
            }
        }) 
        if (!joinUsRequest) {
            return res.status(400).json({
                message: "Invalid join us request id",
            })
        }

        const branch = await Branches.findByPk(branchId);
        if (!branch) {
            return res.status(404).json({
                message: "Branch Not Found",
            })
        }

        const department = await Departments.findByPk(departmentId);
        if (!department) {
            return res.status(404).json({
                message: "Department Not Found",
            })
        }

        const designation = await Designations.findByPk(designationId,{
            where: {
                department_id: departmentId
            }
        });
        if (!designation) {
            return res.status(404).json({
                message: "Designation Not Found",
            })
        }

        const process = await Processes.findByPk(processId, {
            where: {
                department_id : departmentId
            }
        });
        if (!process) {
            return res.status(404).json({
                message: "Process Not Found",
            })
        }

        const shift = await Shifts.findByPk(shiftId,{
            where: {
                process_id: processId
            }
        });
        if (!shift) {
            return res.status(404).json({
                message: "Shift Not Found",
            })
        }

        const batch = await Batches.findByPk(batchId,{
            where: {
                shift_id: shiftId
            }
        })
        if (!batch) {
            return res.status(404).json({
                message: "Batch Not Found",
            })
        }

        const trainer = await Employees.findOne({
            where: {
                id: trainerId,
                is_active: true
            }  
        })
        if (!trainer) {
            return res.status(400).json({
                message: "Trainer is not a current employee",
            })
        }

        transaction = await sequelize.transaction();

        const traineeName = [joinUsRequest.first_name ,joinUsRequest.last_name].filter(Boolean).join(' ');

        const trainerName = [trainer.first_name ,trainer.last_name].filter(Boolean).join(' ');

        const recipientEmail = joinUsRequest.email;
        const startTime = shift?.start;
        const endTime = shift?.end;
        const branchName = branch?.name;
        const branchAddress = branch?.address;
        const departmentName = department?.name;
        const designationName = designation?.name;
        const processName = process?.name;
        const shiftName = shift?.name;
        const batchName = batch?.name;

        await Employee_Trainings.update({ is_active: false },{
            where: {
                join_us_request_id: joinUsRequestId
            },
            transaction: transaction
        })

        const training = await Employee_Trainings.create({
            join_us_request_id: joinUsRequestId,
            trainer_id: trainerId,
            branch_id: branchId,
            department_id: departmentId,
            designation_id: designationId,
            process_id: processId,
            shift_id: shiftId,
            batch_id: batchId,
            remarks: remarks,
            start_date: startDate,
            end_date: endDate
        },{ transaction: transaction })

        const eventUpdate = await Join_Us_Request_Events.create({
            join_us_request_id: joinUsRequestId,
            name:"TRAINING REVISED",
            description: reason,
            action_by: trainingStarterId,
            training_id: training.id,
        }, { transaction: transaction })

        const joinUsRequestUpdate = await Join_Us_Requests.update({
            status: "TRAINING_STARTED",
            action_by: trainingStarterId,
            action_at: new Date()
        }, {
            where: {
                id: joinUsRequestId
            },
            transaction: transaction
        })
        await trainingRevisionTrainingMailTemplate(
            recipientEmail,
            traineeName,
            startDate,
            endDate,
            startTime,
            endTime,
            branchName,
            branchAddress,
            departmentName,
            designationName,
            processName,
            shiftName,
            batchName,
            trainerName,
            remarks,
            reason
        );

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: "Training assigned successfully",
        })
        
    } catch(error){
        if (transaction) {
            await transaction.rollback();
        }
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

        const date_of_joining = body?.date_of_joining;
        if (!(date_of_joining && checkType(date_of_joining, "string") && isValidDate(date_of_joining))) {
            return res.status(400).json({ message: 'Date of joining is required' });
        }
        if (!isNotPastDate(date_of_joining)){
            return res.status(400).json({ message: 'Date of joining should be in future'})
        }

        const probationPeriod = parseInt(body?.probation_period);
        if (!(!isNaN(probationPeriod) && probationPeriod >= 0)) {
            return res.status(400).json({ message: 'Valid Probation period is required' });
        }

        let remarks = body?.remarks;
        if (!(remarks && checkType(remarks, "string") && remarks.trim() && remarks.trim().length <= 250)) {
            return res.status(400).json({ message: 'Remarks is required' });
        }
        remarks = remarks.trim();

        const branch = await Branches.findByPk(branch_id);
        if (!branch) {
            return res.status(404).json({
                message: "Branch Not Found",
            })
        }

        const department = await Departments.findByPk(department_id);
        if (!department) {
            return res.status(404).json({
                message: "Department Not Found",
            })
        }

        const designation = await Designations.findByPk(designation_id,{
            where: {
                department_id: department_id
            }
        });
        if (!designation) {
            return res.status(404).json({
                message: "Designation Not Found",
            })
        }

        const process = await Processes.findByPk(process_id, {
            where: {
                department_id : department_id
            }
        });
        if (!process) {
            return res.status(404).json({
                message: "Process Not Found",
            })
        }

        const shift = await Shifts.findByPk(shift_id,{
            where: {
                process_id: process_id
            }
        });
        if (!shift) {
            return res.status(404).json({
                message: "Shift Not Found",
            })
        }

        const batch = await Batches.findByPk(batch_id,{
            where: {
                shift_id: shift_id
            }
        })
        if (!batch) {
            return res.status(404).json({
                message: "Batch Not Found",
            })
        }


        transaction = await sequelize.transaction()
        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: 'TRAINING STARTED'
            },
            transaction: transaction
        })
        if (!joinUsRequest) {
            return res.status(404).json({ message: 'Join us request not found' });
        }

        const employeeOnboarding = await Employee_Onboardings.create({
            branch_id: branch_id,
            department_id: department_id,
            designation_id: designation_id,
            process_id: process_id,
            shift_id: shift_id,
            batch_id: batch_id,
            date_of_joining: date_of_joining,
            probation_period: probationPeriod,
            remarks: remarks,
            join_us_request_id: joinUsRequestId,
        }, { transaction: transaction });



        await joinUsRequest.update({
            status: 'ONBOARDED',
            action_by: onboarderId,
            action_at: new Date()
        }, { transaction: transaction });

        const joinUsEvent = await Join_Us_Request_Events.create({
            join_us_request_id: joinUsRequestId,
            name: 'ONBOARDED',
            description: 'Employee onboarded successfully',
            action_by: onboarderId,
            onboarding_id: employeeOnboarding.id,
        }, { transaction: transaction });

        await transaction.commit()

        return res.status(200).json({
            success: true,
            message: "Employee Onboarded Successfully",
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

const getActiveOnboardEmployeeJoinUs = async (req, res) => {
    try {
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({ message: 'Invalid join us request id' });
        }
        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId
            },
            include: [
                {
                    model: Employee_Onboardings,
                    as: 'Onboardings',
                    where: {
                        is_active: true
                    },
                    required: true
                }
            ]
        })
        if (!joinUsRequest) {
            return res.status(404).json({ message: 'Join us request not found' });
        }
        const onboardingInfo = joinUsRequest.Onboardings[0];

        const formattedData = {
            id: joinUsRequestId,
            branch_id: onboardingInfo.branch_id,
            department_id: onboardingInfo.department_id,
            department_id: onboardingInfo.department_id,
            designation_id: onboardingInfo.designation_id,
            process_id: onboardingInfo.process_id,
            shift_id: onboardingInfo.shift_id,
            batch_id: onboardingInfo.batch_id,
            date_of_joining: onboardingInfo?.date_of_joining?.toISOString()?.split('T')[0],
            probation_period: onboardingInfo.probation_period,
            remarks: onboardingInfo.remarks
        }

        return res.status(200).json({
            success: true,
            data: formattedData,
            message: "Employee Onboarding Information"
        });
    } catch (error){
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            error: error?.message || error
        })
    }
}

const reviseOnboardEmployee = async (req, res) => {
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

        const date_of_joining = body?.date_of_joining;
        if (!(date_of_joining && checkType(date_of_joining, "string") && isValidDate(date_of_joining))) {
            return res.status(400).json({ message: 'Date of joining is required' });
        }
        if (!isNotPastDate(date_of_joining)){
            return res.status(400).json({ message: 'Date of joining should be in future'})
        }

        const probationPeriod = parseInt(body?.probation_period);
        if (!(!isNaN(probationPeriod) && probationPeriod >= 0)) {
            return res.status(400).json({ message: 'Valid Probation period is required' });
        }

        let remarks = body?.remarks;
        if (!(remarks && checkType(remarks, "string") && remarks.trim() && remarks.trim().length <= 250)) {
            return res.status(400).json({ message: 'Remarks is required' });
        }
        remarks = remarks.trim();

        let reason = body?.reason;
        if (!(reason && checkType(reason, "string") && reason.trim().length <= 200)){
            return res.status(400).json({
                message: "Invalid remarks"
            })
        }

        const branch = await Branches.findByPk(branch_id);
        if (!branch) {
            return res.status(404).json({
                message: "Branch Not Found",
            })
        }

        const department = await Departments.findByPk(department_id);
        if (!department) {
            return res.status(404).json({
                message: "Department Not Found",
            })
        }

        const designation = await Designations.findByPk(designation_id,{
            where: {
                department_id: department_id
            }
        });
        if (!designation) {
            return res.status(404).json({
                message: "Designation Not Found",
            })
        }

        const process = await Processes.findByPk(process_id, {
            where: {
                department_id : department_id
            }
        });
        if (!process) {
            return res.status(404).json({
                message: "Process Not Found",
            })
        }

        const shift = await Shifts.findByPk(shift_id,{
            where: {
                process_id: process_id
            }
        });
        if (!shift) {
            return res.status(404).json({
                message: "Shift Not Found",
            })
        }

        const batch = await Batches.findByPk(batch_id,{
            where: {
                shift_id: shift_id
            }
        })
        if (!batch) {
            return res.status(404).json({
                message: "Batch Not Found",
            })
        }


        transaction = await sequelize.transaction()
        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: 'TRAINING STARTED'
            },
            transaction: transaction
        })
        if (!joinUsRequest) {
            return res.status(404).json({ message: 'Join us request not found' });
        }
        
        await Employee_Onboardings.update({ is_active: false },{
            where: {
                join_us_request_id: joinUsRequestId
            },
            transaction: transaction
        })

        const employeeOnboarding = await Employee_Onboardings.create({
            branch_id: branch_id,
            department_id: department_id,
            designation_id: designation_id,
            process_id: process_id,
            shift_id: shift_id,
            batch_id: batch_id,
            date_of_joining: date_of_joining,
            probation_period: probationPeriod,
            remarks: remarks,
            join_us_request_id: joinUsRequestId,
        }, { transaction: transaction });

        await joinUsRequest.update({
            status: 'ONBOARDED',
            action_by: onboarderId,
            action_at: new Date(),
        }, { transaction: transaction });

        const joinUsEvent = await Join_Us_Request_Events.create({
            join_us_request_id: joinUsRequestId,
            name: 'ONBOARDING REVISED',
            description: reason,
            action_by: onboarderId,
            onboarding_id: employeeOnboarding.id,
        }, { transaction: transaction });

        await transaction.commit()

        return res.status(200).json({
            success: true,
            message: 'Employee Onboarding Revised Successfully',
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

const employeeJoining = async (req, res) => {
    let transaction;
    try {
        const actionTakerId = req.user.id;
        const joinUsRequestId = req.params.join_us_request_id;
        if (!joinUsRequestId) {
            return res.status(400).json({
                message: "Invalid Request",
            })
        }
        transaction = await sequelize.transaction();
        const joinUsRequest = await Join_Us_Requests.findOne({
            where: {
                id: joinUsRequestId,
                status: 'ONBOARDED',
            },
            include: [
                {
                    model: Join_Us_Request_Submissions,
                    as: 'Submissions',
                    where: {
                        is_active: true
                    },
                    required: true
                },
                {
                    model: Employee_Onboardings,
                    as: 'Onboardings',
                    where: {
                        is_active: true
                    },
                    required: true
                },
                {
                    model: Join_Us_Payroll_Structures,
                    as: 'Payroll_Structures',
                    include: [
                        {
                            model: Join_Us_Payroll_Structure_Components,
                            as: 'components',
                            attributes: ['component_policy_id', 'payroll_value'],
                        }
                    ],
                    where: {
                        is_active: true
                    },
                    required: true
                }
            ],
            transaction: transaction
        })
        if (!joinUsRequest) {
            return res.status(404).json({
                message: "Join Us Request Not Found",
            })
        }
        const submission = joinUsRequest.Submissions[0];
        const onboarding = joinUsRequest.Onboardings[0];
        const payrollStructure = joinUsRequest.Payroll_Structures[0];
        const components = payrollStructure.components;

        const probationPeriod = onboarding.probation_period;

        const todayISTTimestamp = getCurrentISTTimestamp();
        const todayISTDate = todayISTTimestamp.split("T")[0]

        const probationEndsAt = addDaysToDate(todayISTDate, probationPeriod);

        const employeePayrollStructure = await Payrolls.create({
            email : joinUsRequest.email
        }, { transaction: transaction });

        const componentsToInsert = components.map((component) => ({
            payroll_id: employeePayrollStructure.id,
            component_policy_id: component.component_policy_id,
            payroll_value: component.payroll_value,
        }))
        
        const payrollStructureComponents = await Payroll_Components.bulkCreate(componentsToInsert,{
            transaction: transaction
        })

        const employeePassword = passwordGenerator(25);
        const hashedPassword = await bcrypt.hash(employeePassword, 10);

        const formattedEmployeeData = {
            first_name: joinUsRequest.first_name,
            last_name: joinUsRequest.last_name,
            email: joinUsRequest.email,
            mobile: joinUsRequest.mobile,
            address: submission.address,
            landmark: submission.landmark,
            city: submission.city,
            state: submission.state,
            country: submission.country,
            pincode: submission.pincode,
            mothers_name: submission.mothers_name,
            fathers_name: submission.fathers_name,
            guardian_name: submission.guardian_name,
            guardian_relation: submission.guardian_relation,
            parents_guardian_mobile: submission.parents_guardian_mobile,
            age: submission.age,
            dob: submission.dob,
            qualification: submission.qualification,
            blood_group: submission.blood_group,
            marital_status: submission.marital_status,
            gender: submission.gender,
            pan: submission.pan,
            aadhaar: submission.aadhaar,
            permanent_address_landmark: submission.permanent_address_landmark,
            permanent_street_address: submission.permanent_street_address,
            permanent_address_city: submission.permanent_address_city,
            permanent_address_state: submission.permanent_address_state,
            permanent_address_country: submission.permanent_address_country,
            permanent_address_postal_code: submission.permanent_address_postal_code,
            is_permanent_address_same: submission.is_permanent_address_same,
            secondary_education_doc: submission.secondary_education_doc,
            intermediate_education_doc: submission.intermediate_education_doc,
            graduation_doc: submission.graduation_doc,
            post_graduation_doc: submission.post_graduation_doc,
            passbook_doc: submission.passbook_doc,
            experience_doc: submission.experience_doc,
            last_three_month_salary_doc: submission.last_three_month_salary_doc,
            photo_doc: submission.photo_doc,
            pan_doc: submission.pan_doc,
            aadhaar_doc: submission.aadhaar_doc,
            branch_id: onboarding.branch_id,
            department_id: onboarding.department_id,
            designation_id: onboarding.designation_id,
            process_id: onboarding.process_id,
            shift_id: onboarding.shift_id,
            batch_id: onboarding.batch_id,
            probation_ends_at: probationEndsAt,
            date_of_joining: todayISTDate,
            payroll_id: employeePayrollStructure.id,
            password: hashedPassword
        }

        let employee = await Employees.findOne({
            where: {
                email: joinUsRequest.email,
                is_active: false
            },
            transaction: transaction
        })

        if (employee) {
            await employee.update(formattedEmployeeData, {
                transaction: transaction
            })
        } else {
            employee = await Employees.create(formattedEmployeeData, {
                transaction: transaction
            })
        }

        await Employee_Events.create({
            employee_id: employee.id,
            name: 'JOINED',
            new_branch_id: onboarding.branch_id,
            new_department_id: onboarding.department_id,
            new_designation_id: onboarding.designation_id,
            new_process_id: onboarding.process_id,
            new_shift_id: onboarding.shift_id,
            new_batch_id: onboarding.batch_id,
            new_payroll_id: employeePayrollStructure.id,
            action_by: actionTakerId
        }, { transaction: transaction });

        if (probationPeriod > 0){
            await Employee_Events.create({
                employee_id: employee.id,
                name: 'PROBATION STARTED',
                action_by: actionTakerId
            }, { transaction: transaction });
        }

        await joinUsRequest.update({
            status: 'JOINED',
            action_by: onboarderId,
            action_at: new Date(),
        }, { transaction: transaction });

        await joinUsRequestEmployeeJoiningMailTemplate(joinUsRequest.email, employeePassword);

        await transaction.commit()

        return res.status(200).json({
            success: true,
            message: "Employee joined successfully"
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



module.exports = {
    createJoinUsRequest,
    cancelJoinUsRequest,
    revokeJoinUsRequest,
    reAttemptJoinUsRequest,
    getJoinUsRequests,
    getJoinUsRequestSubmission,
    generateJoinUsPayroll,
    getActiveJoinUsPayroll,
    reviseJoinUsPayroll,
    assignTrainingJoinUs,
    onboardEmployee,
    getActiveEmployeeTrainingJoinUs,
    reviseEmployeeTrainingJoinUs,
    getActiveOnboardEmployeeJoinUs,
    reviseOnboardEmployee,
    employeeJoining
}