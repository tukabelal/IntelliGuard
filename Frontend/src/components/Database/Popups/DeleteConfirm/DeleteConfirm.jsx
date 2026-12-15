import React from "react";
import styles from "./DeleteConfirm.module.css";

export default function DeleteConfirm({ onConfirm, onCancel, itemName, busy = false }) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.iconWrapper}>
          <i className="fa-solid fa-triangle-exclamation"></i>
        </div>
        <h2>Are you sure?</h2>
        <p>
          Do you really want to delete <strong>{itemName}</strong>? This action
          cannot be undone.
        </p>
        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button className={styles.deleteBtn} onClick={onConfirm} disabled={busy}>
            {busy ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
