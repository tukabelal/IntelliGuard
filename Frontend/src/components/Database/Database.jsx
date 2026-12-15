import { useMemo, useState } from "react";

import { errorMessage } from "../../api/client";
import { useAuth } from "../../auth/authContext";
import {
  useCreateOfficer,
  useDeleteOfficer,
  useOfficers,
  useUpdateOfficer,
} from "../../hooks/useOfficers";
import {
  useCreateSuspect,
  useDeleteSuspect,
  useSuspects,
  useUpdateSuspect,
} from "../../hooks/useSuspects";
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
  const [detailRecord, setDetailRecord] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  // Two reads, one per tab. Each tab keeps its own loading and error state, so
  // an officer list a viewer may not read never blanks the suspect table.
  const suspectsQuery = useSuspects();
  const officersQuery = useOfficers();

  // The writes. Their onSuccess invalidates the list key, which is what puts
  // the new or deleted row on screen.
  const createSuspect = useCreateSuspect();
  const updateSuspect = useUpdateSuspect();
  const deleteSuspect = useDeleteSuspect();
  const createOfficer = useCreateOfficer();
  const updateOfficer = useUpdateOfficer();
  const deleteOfficer = useDeleteOfficer();

  const { isAdmin } = useAuth();

  const triggerToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    window.setTimeout(() => setToast({ show: false, message: "", type: "success" }), 4000);
  };

  const table = TABLES[activeTab];
  const activeQuery = activeTab === "suspects" ? suspectsQuery : officersQuery;

  const saving =
    createSuspect.isPending ||
    updateSuspect.isPending ||
    createOfficer.isPending ||
    updateOfficer.isPending;
  const deleting = deleteSuspect.isPending || deleteOfficer.isPending;

  const tableFields = useMemo(
    () => table.fields.filter((field) => !["created_at", "updated_at", "id"].includes(field.key)),
    [table.fields]
  );

  // Suspects show three columns, officers four.
  const visibleColumns = tableFields.slice(0, activeTab === "suspects" ? 3 : 4);

  const filtered = useMemo(() => {
    const rows = activeQuery.data ?? [];
    if (!search.trim()) return rows;
    const needle = search.trim().toLowerCase();
    return rows.filter((item) =>
      Object.values(item).some((value) => String(value ?? "").toLowerCase().includes(needle))
    );
  }, [activeQuery.data, search]);

  const handleSave = async (values) => {
    try {
      if (activeTab === "admins") {
        const payload = { ...values };
        if (!payload.id) {
          delete payload.id;
          await createOfficer.mutateAsync(payload);
        } else {
          await updateOfficer.mutateAsync({ id: payload.id, payload });
        }
        triggerToast("Officer saved successfully.");
      } else {
        if (values.id) {
          await updateSuspect.mutateAsync({
            id: values.id,
            payload: toFormData(values),
          });
        } else {
          await createSuspect.mutateAsync(toFormData(values));
        }
        triggerToast("Suspect saved successfully.");
      }

      setEditingRecord(null);
    } catch (err) {
      triggerToast(errorMessage(err, "Could not save the record."), "error");
    }
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;
    const record = recordToDelete;
    try {
      if (activeTab === "admins") {
        await deleteOfficer.mutateAsync(record.id);
      } else {
        await deleteSuspect.mutateAsync(record.id);
      }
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

  const renderTable = () => {
    if (activeQuery.isPending) {
      return (
        <div className="d-flex justify-content-center align-items-center p-5">
          <div className="spinner-border" role="status" style={{ color: "#c7143f" }}>
            <span className="visually-hidden">Loading</span>
          </div>
        </div>
      );
    }

    if (activeQuery.isError) {
      return (
        <div className="p-4">
          <p className="mb-3">
            {errorMessage(activeQuery.error, "Could not load the records.")}
          </p>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => activeQuery.refetch()}
          >
            Try again
          </button>
        </div>
      );
    }

    if (filtered.length === 0) return <p>No records found</p>;

    return (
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
    );
  };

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

      <div className={styles.tableWrap}>{renderTable()}</div>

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
          busy={deleting}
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
