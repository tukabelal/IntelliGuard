import { useMemo, useState } from "react";

import { errorMessage } from "../../api/client";
import {
  createOfficer,
  deleteOfficer,
  updateOfficer,
} from "../../api/officers";
import {
  createSuspect,
  deleteSuspect,
  updateSuspect,
} from "../../api/suspects";
import { useAuth } from "../../auth/authContext";
import { useRecords } from "../../hooks/useRecords";
import AddEditForm from "./Popups/AddEditForm/AddEditForm";
import DeleteConfirm from "./Popups/DeleteConfirm/DeleteConfirm";
import DetailView from "./Popups/DetailView/DetailView";
import {
  ADMIN_FIELDS,
  AdminSchema,
  SUSPECT_FIELDS,
  SuspectSchema,
  getEmptyForm,
} from "./fields";
import styles from "./Database.module.css";

const TABLES = {
  suspects: { label: "Suspects", fields: SUSPECT_FIELDS, schema: SuspectSchema },
  admins: { label: "Admins", fields: ADMIN_FIELDS, schema: AdminSchema },
};

function toFormData(values) {
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });
  return formData;
}

export default function Database() {
  const [activeTab, setActiveTab] = useState("suspects");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [detailRecord, setDetailRecord] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const { suspects, officers, loading, error, reload } = useRecords();
  const { isAdmin } = useAuth();

  const triggerToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    window.setTimeout(() => setToast({ show: false, message: "", type: "success" }), 4000);
  };

  const table = TABLES[activeTab];
  const dataset = activeTab === "suspects" ? suspects : officers;

  const tableFields = useMemo(
    () => table.fields.filter((field) => !["created_at", "updated_at", "id"].includes(field.key)),
    [table.fields]
  );

  // Suspects show three columns, officers four.
  const visibleColumns = tableFields.slice(0, activeTab === "suspects" ? 3 : 4);

  const filtered = useMemo(() => {
    if (!search.trim()) return dataset;
    const needle = search.trim().toLowerCase();
    return dataset.filter((item) =>
      Object.values(item).some((value) => String(value ?? "").toLowerCase().includes(needle))
    );
  }, [dataset, search]);

  const handleSave = async (values) => {
    setSaving(true);
    try {
      if (activeTab === "admins") {
        const payload = { ...values };
        if (!payload.id) {
          delete payload.id;
          await createOfficer(payload);
        } else {
          await updateOfficer(payload.id, payload);
        }
        triggerToast("Officer saved successfully.");
      } else {
        if (values.id) {
          await updateSuspect(values.id, toFormData(values));
        } else {
          await createSuspect(toFormData(values));
        }
        triggerToast("Suspect saved successfully.");
      }

      await reload();
      setEditingRecord(null);
    } catch (err) {
      triggerToast(errorMessage(err, "Could not save the record."), "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;
    const record = recordToDelete;
    try {
      if (activeTab === "admins") {
        await deleteOfficer(record.id);
      } else {
        await deleteSuspect(record.id);
      }
      await reload();
      triggerToast(`${record.full_name || "Record"} deleted.`);
    } catch (err) {
      triggerToast(errorMessage(err, "Could not delete the record."), "error");
    } finally {
      setRecordToDelete(null);
    }
  };

  const openNewRecord = () => {
    setEditingRecord(getEmptyForm(ADMIN_FIELDS));
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center p-3 my-auto">
        <div className="spinner-border" role="status" style={{ color: "#c7143f" }}>
          <span className="visually-hidden">Loading</span>
        </div>
      </div>
    );
  }

  if (error) return <div className={styles.page}>Error: {error}</div>;

  return (
    <div className={styles.page}>
      <div className={styles.headerWrapper}>
        <div className={styles.header}>
          <div>
            <h1 style={{ fontWeight: "bold", color: "#ebebeb", textAlign: "start" }}>Database</h1>
            <p className={styles.subhead}>Manage suspect and administrator records.</p>
          </div>
        </div>

        <div className={styles.tabsToolbar}>
          <div className={styles.tabs}>
            {Object.entries(TABLES).map(([key, value]) => (
              <button
                key={key}
                type="button"
                className={`${activeTab === key ? styles.activeTab : ""}`}
                onClick={() => setActiveTab(key)}
              >
                {value.label}
              </button>
            ))}
          </div>

          {isAdmin && activeTab === "admins" && (
            <div className={styles.headerActions}>
              <button type="button" onClick={openNewRecord}>
                <i className="fa-solid fa-plus me-2" /> Add Admin
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={`${styles.inputGroup} ${styles.searchBox}`}>
        <i className="fa-solid fa-magnifying-glass" />
        <input
          type="search"
          placeholder="Search by name or ID"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className={styles.tableWrap}>
        {filtered.length === 0 ? (
          <p>No records found</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                {visibleColumns.map((field) => (
                  <th key={field.key}>{field.label}</th>
                ))}
                <th>View</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  {visibleColumns.map((field) => (
                    <td key={field.key}>{item[field.key] || "-"}</td>
                  ))}
                  <td>
                    <button
                      type="button"
                      onClick={() => setDetailRecord(item)}
                      style={{ color: "#c7143f", background: "none", border: "none" }}
                    >
                      View Details
                    </button>
                  </td>
                  {isAdmin && (
                    <td className={styles.actionIcons}>
                      <button type="button" onClick={() => setEditingRecord(item)}>
                        <i className="fa-regular fa-pen-to-square" />
                      </button>
                      <button type="button" onClick={() => setRecordToDelete(item)}>
                        <i className="fa-solid fa-trash" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {detailRecord && (
        <DetailView
          record={detailRecord}
          fields={table.fields}
          onClose={() => setDetailRecord(null)}
        />
      )}

      {editingRecord && (
        <AddEditForm
          fields={
            activeTab === "admins" && editingRecord.id
              ? ADMIN_FIELDS.filter((field) => field.key !== "password")
              : table.fields
          }
          validationSchema={table.schema}
          initialValues={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSubmit={handleSave}
          isEditMode={Boolean(editingRecord.id)}
          isAdminForm={activeTab === "admins"}
          saving={saving}
        />
      )}

      {recordToDelete && (
        <DeleteConfirm
          itemName={recordToDelete.full_name || "this record"}
          onConfirm={confirmDelete}
          onCancel={() => setRecordToDelete(null)}
        />
      )}

      {toast.show && (
        <div className={toast.type === "success" ? styles.successToast : styles.errorToast}>
          <i
            className={
              toast.type === "success"
                ? "fa-solid fa-circle-check"
                : "fa-solid fa-circle-exclamation"
            }
          />{" "}
          {toast.message}
        </div>
      )}
    </div>
  );
}
