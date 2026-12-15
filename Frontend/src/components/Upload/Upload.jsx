import { useRef, useState } from "react";

import { errorMessage } from "../../api/client";
import {
  useAddSuspectMedia,
  useCreateSuspect,
} from "../../hooks/useSuspects";
import style from "./Upload.module.css";

const EMPTY_FORM = {
  fullName: "",
  dateOfBirth: "",
  nationalId: "",
  address: "",
  notes: "",
};

export default function Upload() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [files, setFiles] = useState([]);
  const [toast, setToast] = useState(null);
  const fileInput = useRef(null);

  // Two writes: the profile, then any extra media on the record it returns.
  // Both invalidate the suspect list, so the new person shows on Database.
  const createSuspect = useCreateSuspect();
  const addMedia = useAddSuspectMedia();
  const isUploading = createSuspect.isPending || addMedia.isPending;

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 4000);
  };

  const handleSubmit = async () => {
    try {
      const payload = new FormData();
      payload.append("full_name", form.fullName);
      payload.append("national_id", form.nationalId);
      payload.append("date_of_birth", form.dateOfBirth);
      payload.append("address", form.address);
      payload.append("notes", form.notes);
      if (files.length > 0) payload.append("file", files[0]);

      const saved = await createSuspect.mutateAsync(payload);

      // Extra files are attached to the record that now exists.
      for (const file of Array.from(files).slice(1)) {
        const extra = new FormData();
        extra.append("file", file);
        await addMedia.mutateAsync({ id: saved.id, formData: extra });
      }

      setForm(EMPTY_FORM);
      setFiles([]);
      if (fileInput.current) fileInput.current.value = "";
      showToast("Suspect data uploaded successfully.");
    } catch (err) {
      showToast(errorMessage(err, "Error uploading suspect"), "error");
    }
  };

  return (
    <div className={style.upload}>
      <h2>Upload Suspect Data</h2>
      <p className={style.para}>
        Create a new suspect profile by filling in the details below. All information is
        confidential and for authorized use only.
      </p>

      <div className={style.container}>
        <div className={style.row}>
          <div className={style.field}>
            <label htmlFor="fullName">Suspect&apos;s Full Name</label>
            <input
              id="fullName"
              type="text"
              placeholder="Enter full name"
              className={style.input}
              value={form.fullName}
              onChange={update("fullName")}
            />
          </div>

          <div className={style.field}>
            <label htmlFor="dob">Date Of Birth</label>
            <input
              id="dob"
              type="date"
              className={style.input}
              value={form.dateOfBirth}
              onChange={update("dateOfBirth")}
            />
          </div>
        </div>

        <label htmlFor="nationalId">National ID Number</label>
        <div className={style.inputWrapper}>
          <input
            id="nationalId"
            type="text"
            placeholder="e.g. 298xxxxxxxxxxx"
            className={style.inputID}
            value={form.nationalId}
            onChange={update("nationalId")}
          />
        </div>

        <label htmlFor="address">Address</label>
        <div className={style.inputWrapper}>
          <i className={`fa-solid fa-location-dot ${style.icon}`} aria-hidden="true" />
          <input
            id="address"
            type="text"
            placeholder="e.g., Downtown, Sector 7"
            className={style.inputWithIcon}
            value={form.address}
            onChange={update("address")}
          />
        </div>

        <label htmlFor="notes">Reason for Suspicion / Case Notes</label>
        <textarea
          id="notes"
          rows="6"
          placeholder="Provide a detailed description..."
          className={style.textarea}
          value={form.notes}
          onChange={update("notes")}
        />

        <label htmlFor="supportingFiles">Upload Supporting Files</label>
        <div className={style.uploadBox}>
          <i className={`fa-solid fa-cloud-arrow-up ${style.uploadIcon}`} aria-hidden="true" />
          <p>
            Click to upload <span>or drag files to upload</span>
          </p>
          <p className={style.hint}>Supported formats: JPG, PNG, MP4. Max size: 10MB</p>
          <input
            id="supportingFiles"
            ref={fileInput}
            type="file"
            className={style.fileInput}
            multiple
            onChange={(event) => setFiles(event.target.files)}
          />
        </div>
      </div>

      <button
        type="button"
        className={style.submitButton}
        onClick={handleSubmit}
        disabled={isUploading}
      >
        {isUploading ? "Uploading..." : "Submit Suspect Profile"}
      </button>

      {toast && (
        <div className={toast.type === "error" ? style.errorToast : style.successToast}>
          <i
            className={
              toast.type === "error"
                ? "fa-solid fa-circle-exclamation"
                : "fa-solid fa-circle-check"
            }
          />{" "}
          {toast.message}
        </div>
      )}
    </div>
  );
}
