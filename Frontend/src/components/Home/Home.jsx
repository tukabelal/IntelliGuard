import { useRef, useState } from "react";

import { errorMessage } from "../../api/client";
import { assetUrl } from "../../config/env";
import { useDetectFace } from "../../hooks/useDetection";
import ResultPopup from "../ResultPopup/ResultPopup";
import styles from "./Home.module.css";

// Placeholder alerts: the alerts feed is not wired to a backend yet, so these
// three cards illustrate the intended layout.
const SAMPLE_ALERTS = [
  {
    image: "man.webp",
    name: "Sample Person A",
    meta: "Age: 39, Work: Contractor",
    reason: "Unauthorised Access",
  },
  {
    image: "girl.jpg",
    name: "Sample Person B",
    meta: "Age: 28, Work: Analyst",
    reason: "Location Anomaly",
  },
  {
    image: "boy.jpg",
    name: "Sample Person C",
    meta: "Age: 32, Work: Visitor",
    reason: "High-Risk Profile",
  },
];

export default function Home() {
  const [result, setResult] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const fileInput = useRef(null);

  // The upload is a write, so it runs as a mutation: `isPending` is the
  // analysing overlay, and the result opens the popup either way.
  const detect = useDetectFace();

  function handleFileChange(event) {
    const files = event.target.files;
    if (!files?.length) return;

    const file = files[0];
    event.target.value = "";

    detect.mutate(file, {
      onSuccess: (data) => {
        setResult(data);
        setShowPopup(true);
      },
      onError: (err) => {
        setResult({ error: errorMessage(err, "Detection failed") });
        setShowPopup(true);
      },
    });
  }

  return (
    <div className={styles.home}>
      <h2>Welcome To IntelliGuard</h2>
      <h3>Alerts</h3>

      <div className={styles.alertsWrapper}>
        <div className={styles.alertsColumn}>
          {SAMPLE_ALERTS.map((alert) => (
            <div className={styles.alert} key={alert.name}>
              <div className={styles.profile}>
                <img src={assetUrl(alert.image)} className={styles.image} alt="" />
                <div className={styles.details}>
                  <p className={styles.name}>{alert.name}</p>
                  <p>{alert.meta}</p>
                  <p className={styles.reason}>Reason: {alert.reason}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.uploadSection}>
          <label htmlFor="fileInput">Upload Media</label>
          <div
            className={styles.uploadBox}
            onClick={() => fileInput.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") fileInput.current?.click();
            }}
          >
            <i className={`fa-solid fa-cloud-arrow-up ${styles.uploadIcon}`} aria-hidden="true" />
            <p>
              Click to upload <span>or drag files to upload</span>
            </p>
            <p className={styles.hint}>Supported formats: JPG, PNG, MP4. Max size: 10MB</p>
            <input
              id="fileInput"
              ref={fileInput}
              type="file"
              accept="image/*,video/*"
              className={styles.fileInput}
              onChange={handleFileChange}
            />
          </div>
        </div>
      </div>

      {detect.isPending && (
        <div className={styles.loadingOverlay}>
          <div className={styles.loader} />
          <p>Analyzing...</p>
        </div>
      )}

      {showPopup && <ResultPopup result={result} onClose={() => setShowPopup(false)} />}
    </div>
  );
}
