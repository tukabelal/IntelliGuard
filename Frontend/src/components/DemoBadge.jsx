import { DEMO_MODE } from "../config/env";

// Shown only in the static demo build so the sample records are never mistaken
// for a live system.
export default function DemoBadge() {
  if (!DEMO_MODE) return null;

  return (
    <div
      style={{
        position: "fixed",
        right: "1rem",
        bottom: "1rem",
        zIndex: 2000,
        display: "flex",
        alignItems: "center",
        gap: "0.4rem",
        padding: "0.45rem 0.8rem",
        borderRadius: "999px",
        backgroundColor: "rgba(255, 5, 72, 0.92)",
        color: "#fff",
        fontSize: "0.78rem",
        fontWeight: 600,
        letterSpacing: "0.02em",
        boxShadow: "0 6px 18px rgba(0, 0, 0, 0.45)",
        pointerEvents: "none",
      }}
    >
      <i className="fa-solid fa-flask" aria-hidden="true" />
      Demo build - sample data
    </div>
  );
}
