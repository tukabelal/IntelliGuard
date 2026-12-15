import * as Yup from "yup";

export const SUSPECT_FIELDS = [
  { key: "id", label: "ID", type: "number", showInTable: false, showInForm: false, showInDetail: true },
  { key: "national_id", label: "National ID", type: "text", required: true, showInTable: true, showInDetail: true },
  { key: "full_name", label: "Full Name", type: "text", required: true, showInTable: true, showInDetail: true },
  { key: "date_of_birth", label: "Date of Birth", type: "date", required: true, showInTable: true, showInDetail: true },
  { key: "address", label: "Address", type: "text", required: true, showInTable: false, showInDetail: true },
  { key: "notes", label: "Notes", type: "textarea", showInTable: false, showInDetail: true },
  { key: "file", label: "Face Image", type: "file", showInTable: false, showInDetail: false },
  { key: "created_at", label: "Created At", type: "date", showInTable: false, showInForm: false, showInDetail: true },
  { key: "updated_at", label: "Updated At", type: "date", showInTable: false, showInForm: false, showInDetail: true },
];

export const ADMIN_FIELDS = [
  { key: "id", label: "ID", type: "number", showInTable: false, showInForm: false, showInDetail: true },
  { key: "government_officer_id", label: "Officer ID", type: "text", required: true, showInTable: true, showInDetail: true },
  { key: "full_name", label: "Full Name", type: "text", required: true, showInTable: true, showInDetail: true },
  { key: "national_id", label: "National ID", type: "text", required: true, showInTable: true, showInDetail: true },
  { key: "rank", label: "Rank", type: "text", required: true, showInTable: true, showInDetail: true },
  { key: "department", label: "Department", type: "text", required: true, showInTable: false, showInDetail: true },
  { key: "email", label: "Email", type: "email", required: true, showInTable: false, showInDetail: true },
  { key: "phone", label: "Phone", type: "tel", required: true, showInTable: false, showInDetail: true },
  { 
    key: "role_id", 
    label: "Role", 
    type: "select", 
    required: true, 
    showInTable: true, 
    showInDetail: true,
    options: [
      { value: 1, label: "Admin" },
      { value: 2, label: "User" }
    ]
  },
  { key: "status", label: "Status", type: "select", required: true, showInTable: true, showInDetail: true,
    options: [
      { value: "active", label: "Active" },
      { value: "inactive", label: "Inactive" },
      { value: "suspended", label: "Suspended" }
    ]
  },
  { 
    key: "password", 
    label: "Initial Password", 
    type: "password", 
    required: false, // سنطلبه في الـ Schema فقط عند الإضافة
    showInTable: false, 
    showInForm: true, 
    showInDetail: false 
  },
  { key: "created_at", label: "Created At", type: "date", showInTable: false, showInForm: false, showInDetail: true },
  { key: "updated_at", label: "Updated At", type: "date", showInTable: false, showInForm: false, showInDetail: true },
];

export const getEmptyForm = (fields) => {
  const obj = {};
  fields.forEach((f) => {
    if (f.type === "date") {
      obj[f.key] = new Date().toISOString().split('T')[0];
    } else if (f.key === "status") {
      obj[f.key] = "active";
    } else if (f.key === "role_id") {
      obj[f.key] = 2; 
    } else if (f.key === "rank") {
      obj[f.key] = "Officer";
    } else {
      obj[f.key] = "";
    }
  });
  return obj;
};

export const SuspectSchema = Yup.object().shape({
  national_id: Yup.string()
    .required("National ID is required")
    .matches(/^\d+$/, "National ID must contain only numbers"),
  full_name: Yup.string()
    .required("Full Name is required")
    .min(2, "Name is too short"),
  date_of_birth: Yup.string()
    .required("Date of Birth is required"),
  address: Yup.string()
    .required("Address is required")
    .min(5, "Address is too short"),
  notes: Yup.string(),
  file: Yup.mixed()
    .nullable()
    .test('fileSize', 'File size is too large (max 5MB)', (value) => {
      if (!value) return true;
      return value.size <= 5 * 1024 * 1024;
    })
});

export const AdminSchema = Yup.object().shape({
  government_officer_id: Yup.string()
    .required("Officer ID is required")
    .min(3, "Officer ID is too short"),
  full_name: Yup.string()
    .required("Full Name is required")
    .min(2, "Name is too short"),
  national_id: Yup.string()
    .required("National ID is required")
    .matches(/^\d+$/, "National ID must contain only numbers"),
  rank: Yup.string()
    .required("Rank is required"),
  department: Yup.string()
    .required("Department is required"),
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  phone: Yup.string()
    .required("Phone is required")
    .matches(/^[0-9+\-\s()]+$/, "Invalid phone number"),
  role_id: Yup.number()
    .required("Role is required")
    .oneOf([1, 2], "Role must be Admin  or User "),
  status: Yup.string()
    .required("Status is required")
    .oneOf(["active", "inactive", "suspended"], "Invalid status"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .when("id", {
      is: (id) => !id, // إذا كانت إضافة جديدة (لا يوجد id)
      then: (schema) => schema.required("Initial password is required for new accounts"),
      otherwise: (schema) => schema.notRequired(),
    }),
});