const { z } = require('zod');

const updateEmployeeProfileByHRSchema = z.object({
  first_name: z.string().min(1, "First name is required").max(100, "First Name cannot exceed 100 characters"),
  last_name: z.string().max(200, "Last name cannot exceed 200 characters").optional(),

  mobile: z.string()
    .regex(/^[6-9]\d{9}$/, "Invalid mobile number"),

  mothers_name: z.string().min(1, "Mother's name is required"),
  fathers_name: z.string().min(1, "Father's name is required"),
  
  guardian_name: z.string().optional(),
  guardian_relation: z.enum([
    "Brother", "Sister", "Son", "Daughter", "Grandfather", "Grandmother",
    "Uncle", "Aunt", "Cousin", "Nephew", "Niece", "Father-in-law", "Mother-in-law",
    "Brother-in-law", "Sister-in-law", "Son-in-law", "Daughter-in-law", "Spouse",
    "Husband", "Wife", "Stepfather", "Stepmother", "Stepbrother", "Stepsister",
    "Guardian", "Other"
  ]).optional(),

  parents_guardian_mobile: z.string()
    .regex(/^[6-9]\d{9}$/, "Invalid mobile number"),

  age: z.number().int().min(18).max(80),

  gender: z.enum(["male", "female"]),
  qualification: z.string().min(1),

  landmark: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  pincode: z.string().regex(/^\d{6}$/, "Invalid pincode"),
  country: z.string().min(1),

  permanent_address_landmark: z.string().min(1),
  permanent_street_address: z.string().min(1),
  permanent_address_city: z.string().min(1),
  permanent_address_state: z.string().min(1),
  permanent_address_country: z.string().min(1),
  permanent_address_postal_code: z.string().regex(/^\d{6}$/, "Invalid postal code"),

  is_permanent_address_same: z.boolean(),

  aadhaar: z.string()
    .regex(/^\d{12}$/, "Invalid Aadhaar number"),

  aadhaar_doc: z.string().url().optional(),
  
  pan: z.string()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number"),

  pan_doc: z.string().url().optional(),
  photo_doc: z.string().url().optional(),

  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid DOB format (YYYY-MM-DD)"),

  blood_group: z.enum(["A+","A-","B+","B-","AB+","AB-","O+","O-"]),
  marital_status: z.enum(["Single", "Married"]),

  secondary_education_doc: z.string(),
  intermediate_education_doc: z.string(),
  graduation_doc: z.string().optional(),
  post_graduation_doc: z.string().optional(),
  passbook_doc: z.string(),
  experience_doc: z.string().optional(),
  last_three_month_salary_doc: z.string().optional(),
});

module.exports = updateEmployeeProfileByHRSchema