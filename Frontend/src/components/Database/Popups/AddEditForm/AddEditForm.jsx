import { useState } from "react";
import styles from "./AddEditForm.module.css";
import * as Yup from 'yup'; 

const AddEditForm = ({
  fields,
  validationSchema,  
  initialValues,
  onClose,
  onSubmit,
  isEditMode,
  isAdminForm = false,
  saving = false

}) => {
  const [formData, setFormData] = useState(initialValues || {});
  const [errors, setErrors] = useState({});

  const getTitle = () => {
    if (isEditMode) {
      return isAdminForm ? 'Edit Admin or User' : 'Edit Suspect';
    } else {
      return isAdminForm ? 'Add New Admin or User' : 'Add New Suspect';
    }
  };

  const handleChange = (e) => {
  const { name, value, type, checked, files } = e.target;
  
  setFormData(prev => ({
    ...prev,
    [name]: type === 'checkbox' ? checked : 
            type === 'file' ? (files ? files[0] : null) : value 
  }));
  
  if (errors[name]) {
    setErrors(prev => ({ ...prev, [name]: '' }));
  }
};
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    
    try {
      if (validationSchema) {
        await validationSchema.validate(formData, { abortEarly: false });
      }
      
      const dataToSend = { ...formData };
      if (dataToSend.role_id !== undefined && dataToSend.role_id !== "") {
        const parsed = parseInt(dataToSend.role_id);
        dataToSend.role_id = isNaN(parsed) ? dataToSend.role_id : parsed;
      }
      
      await onSubmit(dataToSend);
    } catch (err) {
      if (err.name === 'ValidationError') {
        const newErrors = {};
        err.inner.forEach(error => {
          newErrors[error.path] = error.message;
        });
        setErrors(newErrors);
      } else {
        console.error("Submission error:", err);
      }
    }
  };

  const visibleFields = fields.filter(field => field.showInForm !== false);

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>{getTitle()}</h2>
          <button className={styles.closeBtn} onClick={onClose} disabled={saving}>
            <i className="fa-solid fa-x"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            {visibleFields.map(field => {
              const value = formData[field.key] || '';
              const isSelectField = field.type === 'select' || field.options;
              
              return (
                <div key={field.key} className={styles.formGroup}>
                  <label>
                    {field.label}
                    {field.required && <span style={{color: 'red'}}>*</span>}
                  </label>
                  
                  {isSelectField ? (
                    <select
                      name={field.key}
                      value={value}
                      onChange={handleChange}
                      disabled={saving}
                      className={errors[field.key] ? styles.errorInput : ''}
                    >
                      <option value="">Select {field.label}...</option>
                      {field.options?.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      name={field.key}
                      value={value}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      disabled={saving}
                      className={errors[field.key] ? styles.errorInput : ''}
                      rows="4"
                    />
                  ) : field.type === 'file' ? (
                    <input
                      type="file"
                      name={field.key}
                      onChange={handleChange}
                      disabled={saving}
                      className={errors[field.key] ? styles.errorInput : ''}
                    />
                  ) : (
                    <input
                      type={field.type}
                      name={field.key}
                      value={value}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      className={errors[field.key] ? styles.errorInput : ''}
                      disabled={saving || (isEditMode && field.key === 'id')}
                    />
                  )}
                  
                  {errors[field.key] && (
                    <span className={styles.errorText}>{errors[field.key]}</span>
                  )}
                </div>
              );
            })}
          </div>
          
          <div className={styles.modalActions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={saving}>
              {saving ? 'Saving...' : (isEditMode ? 'Update' : 'Add')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditForm;
