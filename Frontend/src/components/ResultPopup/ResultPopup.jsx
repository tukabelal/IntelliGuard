import { mediaUrl } from "../../api/suspects";
import { API_BASE_URL } from "../../config/env";
import styles from "./ResultPopup.module.css";

export default function ResultPopup({ result, onClose }) {
  if (!result) {
    return (
      <div className={styles.popupOverlay}>
        <div className={styles.popup}>
          <h3 style={{ fontSize: "1.5rem" }}>Detection Result</h3>
          <p style={{ fontSize: "1.1rem" }}>No result received from the API.</p>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            style={{ fontSize: "1.1rem", padding: "0.8rem 2rem" }}
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  if (result.error) {
    return (
      <div className={styles.popupOverlay}>
        <div className={styles.popup}>
          <h2 style={{ color: "#ff2e5c", fontSize: "2rem", fontWeight: "bold" }}>
            Detection Result
          </h2>
          <p style={{ fontSize: "1.1rem" }}>{result.error}</p>
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    );
  }

  const matches = result.matches || [];

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popup}>
        <h2
          style={{
            color: "#ff2e5c",
            fontSize: "2.3rem",
            fontWeight: "bold",
            marginBottom: "1.5rem",
          }}
        >
          Detection Result
        </h2>
        <div className={styles.resultDetails} style={{ fontSize: "1.3rem" }}>
          <p>
            <strong>Faces Detected:</strong> {result.faces_detected}
          </p>

          {matches.length > 0 ? (
            matches.map((match) => (
              <div key={match.suspect_id} className={styles.matchCard}>
                {match.media?.length > 0 && (
                  <div className={styles.mediaGallery}>
                    {match.media.map((item) => (
                      <img
                        key={item.id}
                        src={mediaUrl(API_BASE_URL, item.path_or_url)}
                        alt="Suspect"
                        className={styles.suspectImage}
                      />
                    ))}
                  </div>
                )}
                <p>
                  <strong>Suspect ID:</strong> {match.suspect_id}
                </p>
                <p>
                  <strong>Name:</strong> {match.full_name}
                </p>
                <p>
                  <strong>National ID:</strong> {match.national_id}
                </p>
                <p>
                  <strong>Notes:</strong> {match.notes}
                </p>
                <p>
                  <strong>Match Similarity:</strong> {match.similarity}
                </p>
              </div>
            ))
          ) : (
            <p>No matches found.</p>
          )}
        </div>

        <button type="button" className={styles.closeBtn} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
