import { useState } from "react";
import { useFormik } from "formik";
import { useLocation, useNavigate } from "react-router-dom";
import * as Yup from "yup";

import { errorMessage } from "../../api/client";
import { useAuth } from "../../auth/authContext";
import { DEMO_MODE } from "../../config/env";
import { useLogin } from "../../hooks/useAuth";
import Styles from "./Login.module.css";

const validation = Yup.object({
  government_officer_id: Yup.string().required("Enter your Government Officer ID"),
  password: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password must be at most 72 characters"),
});

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Signing in is a write, so it runs as a mutation; formik keeps the fields
  // and their validation.
  const loginMutation = useLogin();

  const formik = useFormik({
    initialValues: { government_officer_id: "", password: "" },
    validationSchema: validation,
    onSubmit: async (values, { setSubmitting }) => {
      setError(null);
      try {
        const session = await loginMutation.mutateAsync({
          governmentOfficerId: values.government_officer_id,
          password: values.password,
        });
        login(session.token);
        navigate(location.state?.from || "/home", { replace: true });
      } catch (err) {
        setError(errorMessage(err, "Invalid ID or password"));
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <section
      className="d-flex align-items-center justify-content-center w-100"
      style={{ minHeight: "100vh", backgroundColor: "#221015" }}
    >
      <div className="container-fluid" style={{ maxWidth: "1400px", padding: "2rem" }}>
        <div className="row justify-content-center">
          <div
            className="col-12 col-lg-11 col-xl-10 d-flex flex-column flex-md-row p-0"
            style={{
              borderRadius: "20px",
              overflow: "hidden",
              boxShadow: "0 10px 50px rgba(0, 0, 0, 0.8)",
              backgroundColor: "#301119",
            }}
          >
            <div
              className="col-12 col-md-5 d-flex flex-column justify-content-center align-items-center p-5"
              style={{ backgroundColor: "#301119", color: "#fff", textAlign: "center" }}
            >
              <h1 className="display-6 fw-bold">
                <i className="fa-solid fa-shield-halved" style={{ color: "#ff0548" }} /> IntelliGuard
              </h1>
              <h3 className="mt-2 mt-md-4 text-center ms-3 fs-4" style={{ color: "#c3c2c5" }}>
                Your Intelligent Security Partner
              </h3>
            </div>

            <div
              className="col-12 col-md-7 d-flex flex-column justify-content-center px-4 px-md-5 py-5"
              style={{ backgroundColor: "#2c151b", textAlign: "left" }}
            >
              <div className="mb-4">
                <h2 className="text-white display-6 fw-bold">Welcome Back</h2>
                <h5 className="pt-2" style={{ color: "#c3c2c5" }}>
                  Sign in to your IntelliGuard account.
                </h5>
              </div>

              <form style={{ width: "100%", maxWidth: "500px" }} onSubmit={formik.handleSubmit}>
                <div className="d-flex justify-content-start align-items-center mb-2">
                  <label className="form-label text-white" htmlFor="government_officer_id">
                    Government ID
                  </label>
                </div>
                <div className="form-outline mb-4">
                  <input
                    type="text"
                    id="government_officer_id"
                    name="government_officer_id"
                    className="form-control form-control-lg"
                    placeholder="Enter Government ID"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.government_officer_id}
                    autoComplete="username"
                    style={{
                      width: "100%",
                      backgroundColor: "#1f0e13",
                      color: "#fff",
                      border: "1px solid #ff0548",
                    }}
                  />
                  {formik.touched.government_officer_id && formik.errors.government_officer_id && (
                    <div className="text-danger mt-1">{formik.errors.government_officer_id}</div>
                  )}
                </div>

                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label htmlFor="password" className="form-label text-white">
                    Password
                  </label>
                </div>
                <div className="position-relative mb-4">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    className="form-control form-control-lg"
                    placeholder="Password"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.password}
                    autoComplete="current-password"
                    style={{
                      backgroundColor: "#1f0e13",
                      color: "#fff",
                      border: "1px solid #ff0548",
                    }}
                  />
                  <i
                    className={`fa ${showPassword ? "fa-eye" : "fa-eye-slash"}`}
                    style={{
                      position: "absolute",
                      top: "15px",
                      right: "15px",
                      cursor: "pointer",
                      color: "#a9a9a9",
                    }}
                    onClick={() => setShowPassword((shown) => !shown)}
                    role="button"
                    tabIndex={0}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        setShowPassword((shown) => !shown);
                      }
                    }}
                  />
                  {formik.touched.password && formik.errors.password && (
                    <div className="text-danger mt-1">{formik.errors.password}</div>
                  )}
                </div>

                {error && (
                  <div className="alert alert-danger py-2" role="alert">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-lg btn-block w-100"
                  disabled={formik.isSubmitting}
                  style={{ backgroundColor: "#ff0548", border: "none" }}
                >
                  {formik.isSubmitting ? "Signing in..." : "Sign in"}
                </button>

                {DEMO_MODE && (
                  <p className={Styles.demoHint}>
                    Demo build: any ID and password signs you in. Use{" "}
                    <strong>admin</strong> to see the administrator view.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
