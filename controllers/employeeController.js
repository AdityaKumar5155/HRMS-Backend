const { Employees, Employee_Roles, Departments, Designations, Branches, Processes, Roles, sequelize, Payrolls, Payroll_Components } = require('../models');
const bcrypt = require('bcryptjs');
const { passwordGenerator } = require('../utils/passwordGenerator');
const getAllEmployees = async (req, res) => {
  try {
      const allEmployees = await Employees.findAll({
          attributes: [
            'employee_id', 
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
                  attributes: ['branch_name'],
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
          order: [['employee_id', 'ASC']]
      });

      if (!allEmployees.length) {
          return res.status(404).json({ message: 'No employees found', success: false });
      }

      res.json({ employees: allEmployees, success: true });
  } catch (err) {
      res.status(500).json({ message: 'Error fetching employees', error: err.message });
  }
};


  const getProfile = async (req, res) => {
    const {id} = req.user;
    try {
      const employeeProfile = await Employees.findByPk(id , {
        attributes: [
          'employee_id', 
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
                attributes: ['branch_name'],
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
      res.json({ profile : employeeProfile, success: true });
    } catch (err) {
      res.status(500).json({ message: 'Error fetching employee', error: err.message });
    }
  }

  const createEmployee = async (req, res) => {
    try {
        const {
            employee_data, role_ids, payroll_data
        } = req.body;
        const {first_name, last_name, mobile, email, address, city, state, pincode, country,
          aadhaar, aadhaar_doc, pan, pan_doc, tan, tan_doc, photo,
          qualification, dob, secondary_education_doc, intermediate_education_doc,
          graduation_doc, post_graduation_doc, passbook_doc, experience_doc,
          last_three_month_salary_doc, is_superadmin, on_leave, is_active,
          department, designation, process, branch} = employee_data;
        if (!first_name || !last_name || !mobile || !email ){
          return res.status(400).json({ message: 'Missing Fields', success: false });
        }

        // START TRANSACTION
        const transaction = await sequelize.transaction()

        // CREATE PAYROLL IF PROVIDED
        let payroll_id = null;
        if (payroll_data) {
            const payroll = await Payrolls.create({
                payroll_email : email
            }, {
                transaction
            });
            console.log(payroll.payroll_id);
            const payrollComponents = [];
            Object.keys(payroll_data).map((key)=>{
              payrollComponents.push({
                payroll_id: payroll.payroll_id,
                payroll_field: key,
                payroll_value: payroll_data[key]
              })
            })
            await Payroll_Components.bulkCreate(payrollComponents, {
                transaction
            });
            payroll_id = payroll?.payroll_id;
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
            aadhaar, aadhaar_doc_url : aadhaar_doc, pan, pan_doc_url : pan_doc, tan, tan_doc_url: tan_doc, photo_doc_url: photo,
            qualification, dob, secondary_education_doc_url : secondary_education_doc, intermediate_education_doc_url : intermediate_education_doc,
            graduation_doc_url : graduation_doc, post_graduation_doc_url: post_graduation_doc, passbook_doc_url: passbook_doc, experience_doc_url: experience_doc,
            last_three_month_salary_doc_url: last_three_month_salary_doc, is_superadmin, on_leave, is_active,
            password: hashedPassword, department_id : department, designation_id: designation, process_id: process, branch_id: "BR001", payroll_id
        }, {
          transaction
        });

        // Assign roles (if provided)
        if (role_ids && role_ids.length > 0) {
            const roleAssignments = role_ids.map(role_id => ({
                employee_id: newEmployee.employee_id,
                role_id
            }));
            await Employee_Roles.bulkCreate(roleAssignments, {
              transaction
            });
        }

        await transaction.commit();

        res.status(200).json({ message: "Employee created successfully", employee: newEmployee, success: true });

    } catch (err) {
        res.status(500).json({ message: 'Error creating employee', error: err.message });
        throw err
    }
  };
  
  const updateEmployee = async (req, res) => {
    try {
      const { employeeId } = req.params;
      const updatedData = req.body;
      await Employees.update(updatedData, { where: { employee_id: employeeId } });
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
              attributes: ['branch_name'],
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
      res.json({ employee : employee, success : true });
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

        res.json({ response: response });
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



module.exports = {
    getAllEmployees,
    updateEmployee,
    getProfile,
    createEmployee,
    getEmployee,
    getEmployeePermissions,
    assignRolesToEmployee
}