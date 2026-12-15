import { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";

import { changePassword, deleteAccount } from "../../api/auth";
import { errorMessage } from "../../api/client";
import { useAuth } from "../../auth/authContext";
import styles from "./Settings.module.css";

const passwordSchema = Yup.object({
  oldPassword: Yup.string().required("Old password is required"),
  newPassword: Yup.string()
    .required("New password is required")
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password must be at most 72 characters"),
});

export default function Settings() {
  const [activeTab, setActiveTab] = useState(null);
  const [form, setForm] = useState({ oldPassword: "", newPassword: "" });
  const [feedback, setFeedback] = useState(null);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setFeedback(null);
    try {
      await passwordSchema.validate(form);
      const result = await changePassword(form.oldPassword, form.newPassword);
      setFeedback({ type: "success", message: result.message });
      setForm({ oldPassword: "", newPassword: "" });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.errors?.[0] || errorMessage(err, "Could not change the password."),
      });
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your account?")) return;
    try {
      const result = await deleteAccount();
      window.alert(result.message);
      logout();
      navigate("/login", { replace: true });
    } catch (err) {
      window.alert(errorMessage(err, "Error deleting your account."));
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.headerWrapper}>
        <div className={styles.header}>
          <h1>
            <i className="fa-solid fa-shield-halved" style={{ color: "#ff0548" }} /> Settings
          </h1>
          <p className={styles.subhead}>Manage your account settings.</p>
        </div>

        <div className={styles.tabsToolbar}>
          <div className={styles.tabs}>
            <button
              type="button"
              className={`${activeTab === "password" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab(activeTab === "password" ? null : "password")}
            >
              Change Password
            </button>
            <button
              type="button"
              className={`${activeTab === "delete" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab(activeTab === "delete" ? null : "delete")}
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      <div className={styles.contentWrapper}>
        {feedback && (
          <div
            className={`alert ${feedback.type === "success" ? "alert-success" : "alert-danger"}`}
            role="alert"
          >
            {feedback.message}
          </div>
        )}

        {activeTab === "password" && (
          <form className={styles.card} onSubmit={handlePasswordChange}>
            <h2>Change Password</h2>

            <div className={styles.passwordWrapper}>
              <input
                type={showOldPassword ? "text" : "password"}
                placeholder="Old Password"
                aria-label="Old password"
                autoComplete="current-password"
                value={form.oldPassword}
                onChange={(event) =>
                  setForm({ ...form, oldPassword: event.target.value })
                }
              />
              <i
                className={showOldPassword ? "fa-regular fa-eye" : "fa-regular fa-eye-slash"}
                onClick={() => setShowOldPassword((shown) => !shown)}
                role="button"
                tabIndex={0}
                aria-label="Toggle old password visibility"
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    setShowOldPassword((shown) => !shown);
                  }
                }}
              />
            </div>

            <div className={styles.passwordWrapper}>
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="New Password"
                aria-label="New password"
                autoComplete="new-password"
                value={form.newPassword}
                onChange={(event) =>
                  setForm({ ...form, newPassword: event.target.value })
                }
              />
              <i
                className={showNewPassword ? "fa-regular fa-eye" : "fa-regular fa-eye-slash"}
                onClick={() => setShowNewPassword((shown) => !shown)}
                role="button"
                tabIndex={0}
                aria-label="Toggle new password visibility"
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    setShowNewPassword((shown) => !shown);
                  }
                }}
              />
            </div>

            <button type="submit" className={styles.btnUpdate}>
              Update Password
            </button>
          </form>
        )}

        {activeTab === "delete" && (
          <div className={`${styles.card} ${styles.deleteCard}`}>
            <h2>Delete Account</h2>
            <p>Do you want to delete the account?</p>
            <button type="button" className={styles.btnDanger} onClick={handleDelete}>
              Delete My Account
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
