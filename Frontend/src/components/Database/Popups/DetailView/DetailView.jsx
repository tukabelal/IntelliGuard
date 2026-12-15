import React from "react";
import styles from "./DetailView.module.css";

export default function DetailView({ record, fields, onClose }) {
  if (!record) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const detailFields = fields.filter(f => 
    !["created_at", "updated_at", "id"].includes(f.key)
  );

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalWide} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.headerTitle}>
            <h4>Record Details</h4>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        
        <div className={styles.modalBody}>
          <div className={styles.detailsGrid}>
            {detailFields.map(field => {
              let value = record[field.key];
              
              if (field.key.includes('date') || field.key === 'date_of_birth') {
                value = formatDate(value);
              }
              
              return (
                <div key={field.key} className={styles.detailItem}>
                  <span className={styles.detailLabel}>{field.label}:</span>
                  <span className={styles.detailValue}>{value || "—"}</span>
                </div>
              );
            })}
          </div>
          
          <div className={styles.actionButtons}>
            <button className={styles.closeButton} style={{borderRadius:"10px"}} 
            onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
