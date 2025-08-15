const { z } = require('zod');

const updateEmployeeProfileByHRSchema = z.object({
  first_name: z.string({
    required_error: "First name is required",
    invalid_type_error: "First name must be a string"
  })
  .trim()
  .min(1, "First name is required")
  .max(100, "First Name cannot exceed 100 characters"),
  last_name: z.preprocess(
    (val) => (typeof val === "string" && val?.trim() === "" ? null : val),
    z.string({
      required_error: "Last name is required",
      invalid_type_error: "Last name must be a string"
    })
    .trim()
    .min(2, "Last name must be at least 2 characters long")
    .max(200, "Last name cannot exceed 200 characters")
    .nullable()
  ),
  mobile: z.string({
    required_error: "Mobile number is required",
    invalid_type_error: "Mobile number must be a string"
  })
  .trim()
  .regex(/^[6-9]\d{9}$/, "Invalid mobile number"),
  mothers_name: z.string({
    required_error: "Mother's name is required",
    invalid_type_error: "Mother's name must be a string"
  })
  .trim()
  .min(1, "Mother's name is required")
  .max(100, "Mother's name cannot exceed 100 characters"),
  fathers_name: z.string({
    required_error: "Father's name is required",
    invalid_type_error: "Father's name must be a string"
  })
  .trim()
  .min(1, "Father's name is required")
  .max(100, "Father's name cannot exceed 100 characters"),
  guardian_name: z.preprocess(
    (val) => (typeof val === "string" && val?.trim() === "" ? null : val),
    z.string({
      required_error: "Guardian's name is required",
      invalid_type_error: "Guardian's name must be a string"
    })
    .trim()
    .min(1, "Guardian's name is required")
    .max(100, "Guardian's name cannot exceed 100 characters")
    .nullable()
  ),
  guardian_relation: z.preprocess(
    (val) => {
      if (val === undefined) return undefined;
      if (val === null) return null;
      if (typeof val === "string" && val?.trim() === "") return null;
      return val?.trim();
    },
    z.enum([
    "Brother", "Sister", "Son", "Daughter", "Grandfather", "Grandmother",
    "Uncle", "Aunt", "Cousin", "Nephew", "Niece", "Father-in-law", "Mother-in-law",
    "Brother-in-law", "Sister-in-law", "Son-in-law", "Daughter-in-law", "Spouse",
    "Husband", "Wife", "Stepfather", "Stepmother", "Stepbrother", "Stepsister",
    "Guardian", "Other"
  ], {
    required_error: "Guardian's relation is required",
    invalid_type_error: "Guardian's relation must be a string"
  }).nullable() // ✅ enum now allows null
  ),
  parents_guardian_mobile: z.string({
    required_error: "Parent's/Guardian's mobile number is required",
    invalid_type_error: "Parent's/Guardian's mobile number must be a string"
  })
  .trim()
  .regex(/^[6-9]\d{9}$/, "Invalid mobile number"),

  age: z.coerce.number({
    required_error: "Age is required",
    invalid_type_error: "Age must be a number"
  })
  .int()
  .min(18, "Age must be at least 18")
  .max(80, "Age must be at most 80"),

  gender: z.enum(["Male", "Female"], {
    required_error: "Gender is required",
    invalid_type_error: "Gender must be either male or female"
  }),

  qualification: z.string({
    required_error: "Qualification is required",
    invalid_type_error: "Qualification must be a string"
  })
  .trim()
  .min(1, "Qualification is required")
  .max(100, "Qualification cannot exceed 100 characters"),

  landmark: z.string({
    required_error: "Landmark is required",
    invalid_type_error: "Landmark must be a string"
  })
  .trim()
  .min(1, "Landmark is required")
  .max(100, "Landmark cannot exceed 100 characters"),

  address: z.string({
    required_error: "Address is required",
    invalid_type_error: "Address must be a string"
  })
  .trim()
  .min(1, "Address is required")
  .max(200, "Address cannot exceed 200 characters"),

  city: z.string({
    required_error: "City is required",
    invalid_type_error: "City must be a string"
  })
  .trim()
  .min(1, "City is required")
  .max(100, "City cannot exceed 100 characters"),
  state: z.string({
    required_error: "State is required",
    invalid_type_error: "State must be a string"
  })
  .trim()
  .min(1, "State is required")
  .max(100, "State cannot exceed 100 characters"),
  pincode: z.string({
    required_error: "Pincode is required",
    invalid_type_error: "Pincode must be a string"
  })
  .trim()
  .regex(/^\d{6}$/, "Invalid pincode"),
  country: z.string({
    required_error: "Country is required",
    invalid_type_error: "Country must be a string"
  })
  .trim()
  .min(1, "Country is required")
  .max(100, "Country cannot exceed 100 characters"),
  permanent_address_landmark: z.preprocess(
    (val) => (typeof val === "string" && val?.trim() === "" ? null : val), 
    z.string({
      invalid_type_error: "Permanent address landmark must be a string"
    })
    .trim()
    .min(1, "Permanent address landmark is required")
    .max(100, "Permanent address landmark cannot exceed 100 characters")
    .nullable()
    .optional()
  ),
  permanent_street_address: z.preprocess(
    (val) => (typeof val === "string" && val?.trim() === "" ? null : val), 
    z.string({
      invalid_type_error: "Permanent street address must be a string"
    })
    .trim()
    .min(1, "Permanent street address is required")
    .max(200, "Permanent street address cannot exceed 200 characters")
    .nullable()
    .optional()
  ),
  permanent_address_city: z.preprocess(
    (val) => (typeof val === "string" && val?.trim() === "" ? null : val), 
    z.string({
      invalid_type_error: "Permanent address city must be a string"
    })
    .trim()
    .min(1, "Permanent address city is required")
    .max(100, "Permanent address city cannot exceed 100 characters")
    .nullable()
    .optional()
  ),
  permanent_address_state: z.preprocess(
    (val) => (typeof val === "string" && val?.trim() === "" ? null : val), 
    z.string({
      invalid_type_error: "Permanent address state must be a string"
    })
    .trim()
    .min(1, "Permanent address state is required")
    .max(100, "Permanent address state cannot exceed 100 characters")
    .nullable()
    .optional()
  ),
  permanent_address_country: z.preprocess(
    (val) => (typeof val === "string" && val?.trim() === "" ? null : val), 
    z.string({
      invalid_type_error: "Permanent address country must be a string"
    })
    .trim()
    .min(1, "Permanent address country is required")
    .max(100, "Permanent address country cannot exceed 100 characters")
    .nullable()
    .optional()
  ),
  permanent_address_postal_code: z.preprocess(
    (val) => (typeof val === "string" && val?.trim() === "" ? null : val), 
    z.string({
      invalid_type_error: "Permanent address postal code must be a string"
    })
    .trim()
    .regex(/^\d{6}$/, "Invalid postal code")
    .nullable()
    .optional()
  ),
  is_permanent_address_same: z.boolean({
    required_error: "Permanent address same is required",
    invalid_type_error: "Permanent address same must be a boolean"
  }),

  aadhaar: z.string({
    required_error: "Aadhaar is required",
    invalid_type_error: "Aadhaar must be a string"
  })
  .trim()
  .regex(/^\d{12}$/, "Invalid Aadhaar number"),

  aadhaar_doc: z.string({
    required_error: "Aadhaar document is required",
    invalid_type_error: "Aadhaar document must be a string"
  })
  .trim()
  .min(1, "Aadhaar document is required")
  .max(200, "Aadhaar document cannot exceed 200 characters"),

  pan: z.string({
    required_error: "PAN is required",
    invalid_type_error: "PAN must be a string"
  })
  .trim()
  .min(1, "PAN is required")
  .max(10, "PAN cannot exceed 10 characters")
  .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number"),

  pan_doc: z.string({
    required_error: "PAN document is required",
    invalid_type_error: "PAN document must be a string"
  })
  .trim()
  .min(1, "PAN document is required")
  .max(200, "PAN document cannot exceed 200 characters"),

  photo_doc: z.string({
    required_error: "Photo is required",
    invalid_type_error: "Photo document must be a string"
  })
  .trim()
  .min(1, "Photo is required")
  .max(200, "Photo document cannot exceed 200 characters"),

  dob: z.string({
    required_error: "DOB is required",
    invalid_type_error: "DOB must be a string"
  })
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid DOB format (YYYY-MM-DD)"),

  blood_group: z.enum(["A+","A-","B+","B-","AB+","AB-","O+","O-"], {
    required_error: "Blood group is required",
    invalid_type_error: "Blood group must be a valid option"
  }),

  marital_status: z.enum(["Single", "Married"],{
    required_error: "Marital status is required",
    invalid_type_error: "Marital status must be a valid option"
  }),

  secondary_education_doc: z.string({
    required_error: "Secondary education document is required",
    invalid_type_error: "Secondary education document must be a string"
  })
  .trim()
  .min(1, "Secondary education document is required")
  .max(200, "Secondary education document cannot exceed 200 characters"),

  intermediate_education_doc: z.string({
    required_error: "Intermediate education document is required",
    invalid_type_error: "Intermediate education document must be a string"
  })
  .trim()
  .min(1, "Intermediate education document is required")
  .max(200, "Intermediate education document cannot exceed 200 characters"),
  graduation_doc: z.preprocess(
    (val) => (typeof val === "string" && val?.trim() === "" ? null : val),
    z.string({
      required_error: "Graduation document is required",
      invalid_type_error: "Graduation document must be a string"
    })
    .trim()
    .max(200, "Graduation document cannot exceed 200 characters")
    .nullable()
  ),
  post_graduation_doc: z.preprocess(
    (val) => (typeof val === "string" && val?.trim() === "" ? null : val),
    z.string({
      required_error: "Post graduation document is required",
      invalid_type_error: "Post graduation document must be a string"
    })
    .trim()
    .max(200, "Post graduation document cannot exceed 200 characters")
    .nullable()
  ),
  passbook_doc: z.string({
    required_error: "Passbook document is required",
    invalid_type_error: "Passbook document must be a string"
  })
  .trim()
  .min(1, "Passbook document is required")
  .max(200, "Passbook document cannot exceed 200 characters")
})
.refine(data => (data.qualification !== "Graduation" && data.qualification !== "Post Graduation") || data.graduation_doc !== null ,{
  message: "Graduation document is required if qualification is Graduation",
  path: ["graduation_doc"]
})
.refine(data => data.qualification !== "Post Graduation" || data.post_graduation_doc !== null ,{
  message: "Post graduation document is required if qualification is Post Graduation",
  path: ["post_graduation_doc"]
})

module.exports = updateEmployeeProfileByHRSchema