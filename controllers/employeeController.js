const { Employees, Employee_Roles, Departments, Designations, Branches, Processes, Roles, sequelize } = require('../models');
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
                  attributes: ['department_name'],
              },
              {
                  model: Designations,
                  attributes: ['designation_name'],
              },
              {
                  model: Branches,
                  attributes: ['branch_name'],
              },
              {
                  model: Processes,
                  attributes: ['process_name'],
              },
              {
                  model: Roles,
                  attributes: ['role_id','role_name'],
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
                attributes: ['department_name'],
            },
            {
                model: Designations,
                attributes: ['designation_name'],
            },
            {
                model: Branches,
                attributes: ['branch_name'],
            },
            {
                model: Processes,
                attributes: ['process_name'],
            },
            {
                model: Roles,
                attributes: ['role_id','role_name'],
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
            first_name, last_name, mobile, email, address, city, state, pincode, country,
            aadhaar, aadhaar_doc_url, pan, pan_doc_url, tan, tan_doc_url, photo_doc_url,
            qualification, dob, secondary_education_doc_url, intermediate_education_doc_url,
            graduation_doc_url, post_graduation_doc_url, passbook_doc_url, experience_doc_url,
            last_three_month_salary_doc_url, is_superadmin, on_leave, is_active,
            department_id, designation_id, process_id, branch_id, role_ids
        } = req.body;

        const employeePassword = passwordGenerator();

        // Hash password
        const hashedPassword = await bcrypt.hash(employeePassword, 10);

        

        // Create employee inside a transaction
        // const transaction = await sequelize.transaction();
        const newEmployee = await Employees.create({
            first_name, last_name, mobile, email, address, city, state, pincode, country,
            aadhaar, aadhaar_doc_url, pan, pan_doc_url, tan, tan_doc_url, photo_doc_url,
            qualification, dob, secondary_education_doc_url, intermediate_education_doc_url,
            graduation_doc_url, post_graduation_doc_url, passbook_doc_url, experience_doc_url,
            last_three_month_salary_doc_url, is_superadmin, on_leave, is_active,
            password: hashedPassword, department_id, designation_id, process_id, branch_id
        }, {
          // transaction
        });

        // Assign roles (if provided)
        if (role_ids && role_ids.length > 0) {
            const roleAssignments = role_ids.map(role_id => ({
                employee_id: newEmployee.employee_id,
                role_id
            }));
            await Employee_Roles.bulkCreate(roleAssignments, {
              // transaction
            });
        }

        // await transaction.commit();

        res.status(201).json({ message: "Employee created successfully", employee: newEmployee, success: true });

    } catch (err) {
        res.status(500).json({ message: 'Error creating employee', error: err.message });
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
              attributes: ['department_name'],
          },
          {
              model: Designations,
              attributes: ['designation_name'],
          },
          {
              model: Branches,
              attributes: ['branch_name'],
          },
          {
              model: Processes,
              attributes: ['process_name'],
          },
          {
              model: Roles,
              attributes: ['role_id','role_name'],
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