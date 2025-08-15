const { 
  Employees, 
  Employee_Roles, 
  Departments, 
  Designations, 
  Branches, 
  Processes, 
  Roles, 
  sequelize, 
  Payrolls, 
  Payroll_Components,
  Shifts,
  Batches,
  Employee_Events,
  Profile_Update_History,
  Profile_Update_Components,
  Sequelize
} = require('../models');

const bcrypt = require('bcryptjs');
const { passwordGenerator } = require('../utils/passwordGenerator');
const checkType = require('../helpers/checkType');
const { Op } = require('sequelize');
const updateEmployeeProfileByHRSchema = require('../schemas/profileUpdateSchemas/updateEmployeeProfileByHRSchema');
const compareObjectUpdate = require('../helpers/compareObjectUpdate');
const getAllEmployees = async (req, res) => {
  try {
      const allEmployees = await Employees.findAll({
          attributes: [
            'id', 
            'first_name', 
            'last_name', 
            'email', 
            'mobile', 
            'is_active',
            'address',
            'pincode',
            'state',
            'city',
            'country',
            'dob',
            'on_leave',
            'is_superadmin',
            'createdAt',
            'updatedAt'
          ],
          include: [
              {
                  model: Departments,
                  attributes: ['name'],
              },
              {
                  model: Designations,
                  attributes: ['name'],
              },
              {
                  model: Branches,
                  attributes: ['name'],
              },
              {
                  model: Processes,
                  attributes: ['name'],
              },
              {
                  model: Roles,
                  attributes: ['id','name'],
                  through: { attributes: [] }
              } 
          ],
          order: [['id', 'ASC']]
      });

      if (!allEmployees.length) {
          return res.status(404).json({ message: 'No employees found', success: false });
      }

      res.json({ data: allEmployees, success: true });
  } catch (err) {
      res.status(500).json({ message: 'Error fetching employees', error: err.message });
  }
};


  const getProfile = async (req, res) => {
    const {id} = req.user;
    try {
      const employeeProfile = await Employees.findByPk(id , {
        attributes: [
          'id', 
          'first_name', 
          'last_name', 
          'email', 
          'mobile', 
          'is_active',
          'address',
          'pincode',
          'state',
          'city',
          'country',
          'dob',
          'on_leave',
          'is_superadmin',
          'createdAt',
          'updatedAt'
        ],
        include: [
            {
                model: Departments,
                attributes: ['name'],
            },
            {
                model: Designations,
                attributes: ['name'],
            },
            {
                model: Branches,
                attributes: ['name'],
            },
            {
                model: Processes,
                attributes: ['name'],
            },
            {
                model: Roles,
                attributes: ['id','name'],
                through: { attributes: [] }
            } 
        ],
      });
      if (!employeeProfile) {
        return res.status(404).json({ message: 'Employee not found' });
      }
      res.json({ data : employeeProfile, success: true });
    } catch (err) {
      res.status(500).json({ message: 'Error fetching employee', error: err.message });
    }
  }

  const updateEmployeeProfile = async (req, res) => {
    let transaction;
    try{
      const actionBy = req.user.id;
      const { employeeId } = req?.params;
      const result = updateEmployeeProfileByHRSchema.safeParse(req.body || {});
      if (!result.success) {
        const firstErrorMessage = result?.error?.errors?.[0]?.message || 'Validation failed';
        return res.status(400).json({
          message: firstErrorMessage,
          errors: result?.error?.errors || []
        });
      }
      const updatedData = result.data;

      console.log(updatedData)

      transaction = await sequelize.transaction();

      const employee = await Employees.findByPk(employeeId, {transaction});
      if (!employee) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Employee not found', success: false });
      }
      const existingData = employee.get({plain: true});
      const changes = compareObjectUpdate(existingData, updatedData);
      if (Object.keys(changes).length === 0) {
        await transaction.rollback();
        return res.status(400).json({ message: 'No changes detected', success: false });
      }

      await employee.update(updatedData, { transaction });

      const profileUpdateHistory = await Profile_Update_History.create({
        employee_id: employeeId,
        updated_by: actionBy
      }, { transaction });

      const profileUpdateHistoryId = profileUpdateHistory.id;

      await Profile_Update_Components.bulkCreate(
        Object.keys(changes).map((field) => ({
          history_id: profileUpdateHistoryId,
          name: field,
          old_value: changes[field].old,
          new_value: changes[field].new
        })),
        { transaction }
      );

      await transaction.commit();

      res.json({ message: 'Employee profile updated successfully', success: true });
    } catch (err) {
      if (transaction) {
        await transaction.rollback();
      }
      console.error('Error updating employee profile:', err);
      res.status(500).json({ message: 'Error updating employee profile', error: err.message });
    }
  }

  const createEmployee = async (req, res) => {
    try {
        const {
            employee_data, payroll_data
        } = req.body;
        const {first_name, last_name, mobile, email, address, city, state, pincode, country,
          aadhaar, aadhaar_doc, pan, pan_doc, tan, tan_doc, photo,
          qualification, dob, secondary_education_doc, intermediate_education_doc,
          graduation_doc, post_graduation_doc, passbook_doc, experience_doc,
          last_three_month_salary_doc, is_superadmin, on_leave, is_active,
          department_id, designation_id, process_id, branch_id, roles} = employee_data;
        if (!first_name || !last_name || !mobile || !email ){
          return res.status(400).json({ message: 'Missing Fields', success: false });
        }

        // Check if employee already exists
        const existingEmployee = await Employees.findOne({ where: { email } });
        if (existingEmployee) {
            return res.status(400).json({ message: 'Employee already exists', success: false });
        }

        // START TRANSACTION
        const transaction = await sequelize.transaction()

        // CREATE PAYROLL IF PROVIDED
        let payroll_id = null;
        if (payroll_data) {
            const payroll = await Payrolls.create({
                email : email
            }, {
                transaction
            });
            console.log(payroll.id);
            const payrollComponents = [];
            Object.keys(payroll_data).map((key)=>{
              payrollComponents.push({
                payroll_id: payroll.id,
                payroll_field: key,
                payroll_value: payroll_data[key]
              })
            })
            await Payroll_Components.bulkCreate(payrollComponents, {
                transaction
            });
            payroll_id = payroll?.id;
        }

        if (!payroll_id){
          const payroll = await Payrolls.findOne({
            where: {
              payroll_email: email
            }
          })
          payroll_id = payroll?.id;
        }

        if (!payroll_id) {
          await transaction.rollback();
          return res.status(400).json({ message: 'Payroll not provided or found for this employee', success: false });
        }

        // CREATE EMPLOYEE
        const employeePassword = passwordGenerator();
        console.log("Employee Password: "+employeePassword)

        // Hash password
        const hashedPassword = await bcrypt.hash(employeePassword, 10);

        const newEmployee = await Employees.create({
            first_name, last_name, mobile, email, address, city, state, pincode, country,
            aadhaar, aadhaar_doc : aadhaar_doc, pan, pan_doc : pan_doc, tan, tan_doc: tan_doc, photo_doc: photo,
            qualification, dob, secondary_education_doc : secondary_education_doc, intermediate_education_doc : intermediate_education_doc,
            graduation_doc : graduation_doc, post_graduation_doc: post_graduation_doc, passbook_doc: passbook_doc, experience_doc: experience_doc,
            last_three_month_salary_doc: last_three_month_salary_doc, is_superadmin, on_leave, is_active,
            password: hashedPassword, department_id : department_id, designation_id: designation_id, process_id: process_id, branch_id: branch_id, payroll_id
        }, {
          transaction
        });

        // Assign roles (if provided)
        if (roles && roles.length > 0) {
            const roleAssignments = roles.map(role => ({
                employee_id: newEmployee.id,
                role_id : role
            }));
            await Employee_Roles.bulkCreate(roleAssignments, {
              transaction
            });
        }

        await transaction.commit();

        res.status(200).json({ message: "Employee created successfully", data: newEmployee, success: true });

    } catch (err) {
        res.status(500).json({ message: 'Error creating employee', error: err.message });
        throw err
    }
  };
  
  const updateEmployee = async (req, res) => {
    try {
      const { employeeId } = req.params;
      const updatedData = req.body;
      await Employees.update(updatedData, { where: { id: employeeId } });
      res.json({ message: 'Employee updated successfully', success : true });
    } catch (err) {
      res.status(500).json({ message: 'Error updating employee', error: err.message });
    }
  };

  const getEmployee = async (req, res) => {
    try {
      const { employeeId } = req.params;
      const employee = await Employees.findByPk(employeeId, {
        attributes: { exclude: ['password'] },
        include: [
          {
              model: Departments,
              attributes: ['name'],
          },
          {
              model: Designations,
              attributes: ['name'],
          },
          {
              model: Branches,
              attributes: ['name'],
          },
          {
              model: Processes,
              attributes: ['name'],
          },
          {
              model: Roles,
              attributes: ['id','name'],
              through: { attributes: [] }
          } 
      ],
      });
      if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
      }
      res.json({ data : employee, success : true });
    } catch (err) {
      res.status(500).json({ message: 'Error fetching employee', error: err.message });
    }
  }

const getEmployeePermissions = async (req, res) => {
    try {
        const { id } = req.user;
        const permissionsArray = req.permissions;
        const response = {
            permissions: permissionsArray,
            employee_id: id,
        }

        res.json({ data: response, success : true });
    } catch (error) {
        console.error('Error fetching employee permissions:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

  const assignRolesToEmployee = async (req, res) => {
    try {
      const { employee_id, roles } = req.body;
      if (!employee_id || !roles || !Array.isArray(roles)) {
        return res.status(400).json({
          message: 'Employee ID and an array of roles are required',
        });
      }
      const employeeRoles = roles.map((role_id) => ({
        employee_id,
        role_id,
      }));
  
      // Transaction for atomic operation
      const transaction = await sequelize.transaction();
      try {
        await Employee_Roles.bulkCreate(employeeRoles, { transaction });
        await transaction.commit();
  
        return res.status(200).json({
          message: 'Roles assigned successfully',
          success: true,
        });
      } catch (err) {
        await transaction.rollback();
        throw err;
      }
    } catch (err) {
      console.error('Error assigning roles:', err);
      return res.status(500).json({
        message: 'Error assigning roles',
        error: err.message,
      });
    }
  };

const assignShiftBatchToEmployee = async (req, res) => {
    const { employeeId } = req.params;
    const { shiftId, batchId } = req.body;

    if (!employeeId || !shiftId || !batchId) {
        return res.status(400).json({ message: 'Employee ID, Shift ID and Batch Id are required' });
    }

    try {
        const employee = await Employees.findByPk(employeeId);
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        const shift = await Shifts.findOne({
            where: {
                id: shiftId,
                process_id: employee.process_id,
            }
        });
        if (!shift) {
          return res.status(404).json({ message: 'Shift not found for the employee current process' });
        }

        const batch = await Batches.findOne({
          where: {
            id: batchId,
            shift_id: shiftId,
          }
        })

        if (!batch) {
          return res.status(404).json({ message: 'Batch not found' });
        }

        employee.shift_id = shiftId;
        employee.batch_id = batchId;
        await employee.save();

        res.json({ message: 'Shift and Batch assigned successfully', success: true });
    } catch (err) {
        res.status(500).json({ message: 'Error assigning shift', error: err.message });
    }
}

const getEmployeeShiftInfo = async (req, res) => {
  try{
    const { employeeId } = req.params;
    const employee = await Employees.findByPk(employeeId, {
      include: [
        {
          model: Departments,
          attributes: ['id'],
        },
        {
          model: Processes,
          attributes: ['id'],
        },
        {
          model: Shifts,
          attributes: ['id'],
        },
        {
          model: Batches,
          attributes: ['id'],
        }
      ]
    });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const formattedShiftInfo = {
      shift_id: employee?.Shift?.id,
      batch_id: employee?.Batch?.id,
      department_id: employee?.Department?.id,
      process: employee?.Process?.id
    };

    return res.status(200).json({
      message: 'Employee shift info fetched successfully',
      data: formattedShiftInfo,
      success: true
    });

  } catch (err) {
    res.status(500).json({ message: 'Error fetching employee shift info', error: err.message });
  }
}

// const getAutocompleteEmployeeListByBatchAndBranch = async (req, res) => {
//   try {
//     const queryParams = req.query;
//     if (!queryParams) {
//       return res.status(400).json({ message: 'Invalid request' });
//     }
//     const batchId = parseInt(queryParams?.batch_id);
//     if (!(!isNaN(batchId) && batchId > 0)) {
//         return res.status(404).json({
//             message: "Batch Not Found",
//         })
//     }
//     let branchId = queryParams?.branch_id;
//     if (!(branchId && checkType(branchId,"string") && branchId.trim())) {
//       return res.status(400).json({ message: 'Branch ID is required' });
//     }
//     branchId = branchId.trim();

//     let searchText = queryParams?.search;
//     if (!(checkType(searchText, "string"))) {
//       return res.status(400).json({ message: 'Search text must be a string' });
//     }
//     searchText = searchText.trim();

//     const fullNameCondition = Sequelize.where(
//       Sequelize.fn('concat', Sequelize.col('first_name'), ' ', Sequelize.col('last_name')),
//       {
//         [Op.like]: `${searchText}%`
//       }
//     );

//     const employees = await Employees.findAll({
//       where: {
//           [Op.and]: [
//           {
//             [Op.or]: [
//               fullNameCondition,
//               { id: { [Op.like]: `${searchText}%` } },
//             ]
//           },
//           { batch_id: batchId },
//           { branch_id: branchId },
//           { is_active: true }
//         ]
//       },
//       attributes: ["id", "first_name", "last_name"],
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Employees Retrieved Successfully",
//       data: employees,
//     })

//   } catch (error){
//     console.error(error);
//     res.status(500).json({ message: 'Internal Server Error', error: error.message });
//   }
// }

const getAutocompleteEmployeeListByBatchAndBranch = async (req, res) => {
  try {
    const queryParams = req.query;
    if (!queryParams) {
      return res.status(400).json({ message: 'Invalid request' });
    }

    let searchText = queryParams?.search;
    if (!(checkType(searchText, "string"))) {
      return res.status(400).json({ message: 'Search text must be a string' });
    }
    searchText = searchText.trim();

    const fullNameCondition = Sequelize.where(
      Sequelize.fn('concat', Sequelize.col('first_name'), ' ', Sequelize.col('last_name')),
      {
        [Op.like]: `${searchText}%`
      }
    );

    const employees = await Employees.findAll({
      where: {
          [Op.and]: [
          {
            [Op.or]: [
              fullNameCondition,
              { id: { [Op.like]: `${searchText}%` } },
            ]
          },
          { is_active: true }
        ]
      },
      attributes: ["id", "first_name", "last_name"],
    });

    return res.status(200).json({
      success: true,
      message: "Employees Retrieved Successfully",
      data: employees,
    })

  } catch (error){
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
}

const changeBranch = async (req, res) => {
  let transaction;
  try{
    const actionTakerId = req.user.id;
    const employeeId = req.params.employee_id;
    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }
    const body = req.body;
    if (!body) {
      return res.status(400).json({ message: 'Request body is required' });
    }
    let branchId = body.branch_id;
    if (!(branchId && checkType(branchId,"string") && branchId.trim())) {
      return res.status(400).json({ message: 'Branch ID is required' });
    }
    branchId = branchId.trim();

    const branch = await Branches.findOne({
      where: {
        id: branchId
      }
    })
    if (!branch) {
      return res.status(404).json({ message: 'Branch not found' });
    }

    const employee = await Employees.findOne({
      where: {
        id: employeeId,
        is_active: true
      }
    })
    if (!employee) {
      return res.status(404).json({ message: 'Active Employee not found' });
    }

    const OldBranchId = employee.branch_id;

    if (OldBranchId === branchId) {
      return res.status(400).json({ message: 'Employee is already in this branch' });
    }

    transaction = await sequelize.transaction();

    await employee.update({
      branch_id: branchId
    }, { transaction: transaction });

    await Employee_Events.create({
      name: 'BRANCH CHANGE',
      new_branch_id: branchId,
      old_branch_id: OldBranchId,
      action_by: actionTakerId,
      employee_id: employeeId
    }, { transaction: transaction });

    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: 'Branch changed successfully'
    });
  
  } catch (error){
    if (transaction) {
      await transaction.rollback();
    }
    console.error(error);
    res.status(500).json({
      message: 'Internal Server Error',
    })
  }
}

const changeProcess = async (req, res) => {
  let transaction;
  try{
    const actionTakerId = req.user.id;
    const employeeId = req.params.employee_id;
    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }
    const body = req.body;
    if (!body) {
      return res.status(400).json({ message: 'Request body is required' });
    }
    let processId = body.process_id;
    if (!(processId && checkType(processId,"string") && processId.trim())) {
      return res.status(400).json({ message: 'Process ID is required' });
    }
    processId = processId.trim();

    let shiftId = parseInt(body.shift_id);
    if (!(shiftId && !isNaN(shiftId,"string") && shiftId > 0)) {
      return res.status(400).json({ message: 'Shift ID is required' });
    }

    let batchId = parseInt(body.batch_id);
    if (!(batchId && !isNaN(batchId,"string") && batchId > 0)) {
      return res.status(400).json({ message: 'Batch ID is required' });
    }

    const employee = await Employees.findOne({
      where: {
        id: employeeId,
        is_active: true
      }
    })
    if (!employee) {
      return res.status(404).json({ message: 'Active Employee not found' });
    }

    const process = await Processes.findOne({
      where: {
        id: processId,
        department_id: employee.department_id
      },
      include: [
        {
          model: Shifts,
          where: {
            id: shiftId
          },
          include: [
            {
              model: Batches,
              where: {
                id: batchId
              },
              required: true
            }
          ],
          required: true
        }
      ]
    })
    if (!process) {
      return res.status(404).json({ message: 'Process not found' });
    }

    const OldProcessId = employee.process_id;
    const OldShiftId = employee.shift_id;
    const OldBatchId = employee.batch_id;

    if (OldProcessId === processId) {
      return res.status(400).json({ message: 'Employee is already in this process' });
    }

    transaction = await sequelize.transaction();

    await employee.update({
      process_id: processId,
      shift_id: shiftId,
      batch_id: batchId
    }, { transaction: transaction });

    await Employee_Events.create({
      name: 'PROCESS CHANGE',
      old_process_id: OldProcessId,
      new_process_id: processId,
      old_shift_id: OldShiftId,
      new_shift_id: shiftId,
      old_batch_id: OldBatchId,
      new_batch_id: batchId,
      action_by: actionTakerId,
      employee_id: employeeId
    }, { transaction: transaction });

    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: 'Process changed successfully'
    });
  
  } catch (error){
    if (transaction) {
      await transaction.rollback();
    }
    console.error(error);
    res.status(500).json({
      message: 'Internal Server Error',
    })
  }
}

const changeDesignation = async (req, res) => {
  let transaction;
  try{
    const actionTakerId = req.user.id;
    const employeeId = req.params.employee_id;
    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }
    const body = req.body;
    if (!body) {
      return res.status(400).json({ message: 'Request body is required' });
    }
    let designationId = body.designationId;
    if (!(designationId && checkType(designationId,"string") && designationId.trim())) {
      return res.status(400).json({ message: 'Designation ID is required' });
    }
    designationId = designationId.trim();

    const employee = await Employees.findOne({
      where: {
        id: employeeId,
        is_active: true
      }
    })
    if (!employee) {
      return res.status(404).json({ message: 'Active Employee not found' });
    }

    const designation = await Designations.findOne({
      where: {
        id: designationId,
        department_id: employee.department_id
      }
    })
    if (!designation) {
      return res.status(404).json({ message: 'Process not found' });
    }

    const OldDesignationId = employee.process_id;

    if (OldDesignationId === designationId) {
      return res.status(400).json({ message: 'Employee is already in this designation' });
    }

    transaction = await sequelize.transaction();

    await employee.update({
      designation_id: designationId
    }, { transaction: transaction });

    await Employee_Events.create({
      name: 'DESIGNATION CHANGE',
      old_designation_id: OldDesignationId,
      new_designation_id: designationId,
      action_by: actionTakerId,
      employee_id: employeeId
    }, { transaction: transaction });

    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: 'Designation changed successfully'
    });
  
  } catch (error){
    if (transaction) {
      await transaction.rollback();
    }
    console.error(error);
    res.status(500).json({
      message: 'Internal Server Error',
    })
  }
}

const changeDepartment = async (req, res) => {
  let transaction;
  try{
    const actionTakerId = req.user.id;
    const employeeId = req.params.employee_id;
    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }
    const body = req.body;
    if (!body) {
      return res.status(400).json({ message: 'Request body is required' });
    }

    let departmentId = body.department_id;
    if (!(departmentId && checkType(departmentId,"string") && departmentId.trim())) {
      return res.status(400).json({ message: 'Department ID is required' });
    }
    departmentId = departmentId.trim();

    let designationId = body.designation_id;
    if (!(designationId && checkType(designationId,"string") && designationId.trim())) {
      return res.status(400).json({ message: 'Designation ID is required' });
    }
    designationId = designationId.trim();

    let processId = body.process_id;
    if (!(processId && checkType(processId,"string") && processId.trim())) {
      return res.status(400).json({ message: 'Process ID is required' });
    }
    processId = processId.trim();

    let shiftId = parseInt(body.shift_id);
    if (!(shiftId && !isNaN(shiftId,"string") && shiftId > 0)) {
      return res.status(400).json({ message: 'Shift ID is required' });
    }

    let batchId = parseInt(body.batch_id);
    if (!(batchId && !isNaN(batchId,"string") && batchId > 0)) {
      return res.status(400).json({ message: 'Batch ID is required' });
    }

    const employee = await Employees.findOne({
      where: {
        id: employeeId,
        is_active: true
      }
    })
    if (!employee) {
      return res.status(404).json({ message: 'Active Employee not found' });
    }

    const department = await Departments.findOne({
      where: {
        id: departmentId,
      },
      include: [
        {
          model: Designations,
          where: {
            id: designationId
          },
          required: true
        },
        {
          model: Processes,
          where: {
            id: processId
          },
          include: [
            {
              model: Shifts,
              where: {
                id: shiftId
              },
              include: [
                {
                  model: Batches,
                  where: {
                    id: batchId
                  },
                  required: true
                }
              ],
              required: true
            }
          ],
          required: true
        }
      ]
    })
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const OldDepartmentId = employee.department_id;
    const OldDesignationId = employee.designation_id;
    const OldProcessId = employee.process_id;
    const OldShiftId = employee.shift_id;
    const OldBatchId = employee.batch_id;

    if (OldDepartmentId === departmentId) {
      return res.status(400).json({ message: 'Employee is already in this department' });
    }

    transaction = await sequelize.transaction();

    await employee.update({
      department_id: departmentId,
      designation_id: designationId,
      process_id: processId,
      shift_id: shiftId,
      batch_id: batchId
    }, { transaction: transaction });

    await Employee_Events.create({
      name: 'DEPARTMENT CHANGE',
      old_department_id: OldDepartmentId,
      new_department_id: departmentId,
      old_designation_id: OldDesignationId,
      new_designation_id: designationId,
      old_process_id: OldProcessId,
      new_process_id: processId,
      old_shift_id: OldShiftId,
      new_shift_id: shiftId,
      old_batch_id: OldBatchId,
      new_batch_id: batchId,
      action_by: actionTakerId,
      employee_id: employeeId
    }, { transaction: transaction });

    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: 'Department changed successfully'
    });
  
  } catch (error){
    if (transaction) {
      await transaction.rollback();
    }
    console.error(error);
    res.status(500).json({
      message: 'Internal Server Error',
    })
  }
}

const getEmployeeCurrentPositionAndShift = async (req, res) => {
  try{
    const employeeId = req.params.employeeId;
    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }
    const employee = await Employees.findOne({
      where: {
        id: employeeId,
        is_active: true
      }
    })
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    const formattedData = {
      branch_id: employee.branch_id,
      department_id: employee.department_id,
      designation_id: employee.designation_id,
      process_id: employee.process_id,
      shift_id: employee.shift_id,
      batch_id: employee.batch_id
    }
    return res.status(200).json({
      success: true,
      data: formattedData
    })
  } catch (error){
    if (transaction) {
      await transaction.rollback();
    }
    console.error(error);
    res.status(500).json({
      message: 'Internal Server Error',
    })
  }
}

const getBasicProfile = async (req, res) => {
  try{
    const employeeId = req.user.id;
    const basicProfile = await Employees.findOne({
      where: {
        id: employeeId
      },
      include: [
        {
          model: Departments,
          attributes: ['id', 'name'],
        },
        {
          model: Designations,
          attributes: ['id', 'name'],
        }
      ],
      attributes: ['id', 'first_name', 'last_name', 'email', 'mobile', 'photo_doc']
    })

    console.log(basicProfile)

    return res.status(200).json({
      success: true,
      message: "Basic profile fetched successfully",
      data: basicProfile
    })
  } catch(err){
    console.error(err)
    return res.status(500).json({
      message: "Internal Server Error"
    })
  }
}

// Get full profile of current user (with all associations and documents)
const getFullProfile = async (req, res) => {
  const { id } = req.user;
  try {
    const employee = await Employees.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Departments, attributes: ['id', 'name'] },
        { model: Designations, attributes: ['id', 'name'] },
        { model: Branches, attributes: ['id', 'name'] },
        { model: Processes, attributes: ['id', 'name'] },
        { model: Payrolls, attributes: { exclude: ['createdAt', 'updatedAt'] } },
        { model: Shifts, attributes: ['id', 'name'] },
        { model: Batches, attributes: ['id', 'name'] },
        { model: Roles, attributes: ['id', 'name'], through: { attributes: [] } },
        // Add more associations if needed (events, leaves, etc.)
      ],
    });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found', success: false });
    }
    res.json({ data: employee, success: true });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching full profile', error: err.message });
  }
};

module.exports = {
    getAllEmployees,
    updateEmployee,
    getProfile,
    createEmployee,
    getEmployee,
    getEmployeePermissions,
    assignRolesToEmployee,
    assignShiftBatchToEmployee,
    getEmployeeShiftInfo,
    getAutocompleteEmployeeListByBatchAndBranch,
    changeBranch,
    changeDepartment,
    changeDesignation,
    changeProcess,
    getEmployeeCurrentPositionAndShift,
    getBasicProfile,
    getFullProfile,
    updateEmployeeProfile
}