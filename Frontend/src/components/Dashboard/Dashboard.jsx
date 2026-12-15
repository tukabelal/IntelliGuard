import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../auth/authContext";
import { assetUrl } from "../../config/env";
import styles from "./Dashboard.module.css";

const MENU = [
  { path: "/home", label: "Home", icon: "fa-chart-pie" },
  { path: "/database", label: "Database", icon: "fa-database" },
  { path: "/upload", label: "Upload Data", icon: "fa-file-arrow-up" },
];

const FOOTER_MENU = [{ path: "/settings", label: "Settings", icon: "fa-gear" }];

function NavItem({ item, active, onClick, extraClass = "" }) {
  return (
    <div
      className={`${extraClass} ${active ? styles.active : ""}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onClick();
      }}
    >
      <i className={`fa-solid ${item.icon} ${styles.icon}`} aria-hidden="true" />
      <span>{item.label}</span>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const go = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <aside className={`${styles.dashboard} d-none d-md-flex`}>
        <div className={styles.header}>
          <img className={styles.logo} src={assetUrl("logo.png")} alt="" />
          <div className={styles.titles}>
            <h2>IntelliGuard</h2>
            <p>Security Dashboard</p>
          </div>
        </div>

        <nav className={styles.content}>
          {MENU.map((item) => (
            <NavItem
              key={item.path}
              item={item}
              extraClass={styles.dashboardItem}
              active={location.pathname === item.path}
              onClick={() => go(item.path)}
            />
          ))}
        </nav>

        <div className={styles.footer}>
          {FOOTER_MENU.map((item) => (
            <NavItem
              key={item.path}
              item={item}
              extraClass={styles.dashboardItem}
              active={location.pathname === item.path}
              onClick={() => go(item.path)}
            />
          ))}
          <div
            className={styles.dashboardItem}
            onClick={handleLogout}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") handleLogout();
            }}
          >
            <i className={`fa-solid fa-right-from-bracket ${styles.icon}`} aria-hidden="true" />
            <span>Logout</span>
          </div>
        </div>
      </aside>

      <nav className={`${styles.mobileNavbar} d-flex d-md-none navbar navbar-dark fixed-top`}>
        <div className="container-fluid px-3">
          <div className="d-flex align-items-center gap-2">
            <img
              className={styles.logo}
              src={assetUrl("logo.png")}
              alt=""
              style={{ width: "30px", height: "30px" }}
            />
            <span className="navbar-brand mb-0 h1 fs-5 fw-bold text-white">IntelliGuard</span>
          </div>
          <button
            className="navbar-toggler border-0 text-white p-1"
            type="button"
            aria-label="Toggle navigation"
            onClick={() => setIsOpen((open) => !open)}
          >
            <i
              className={`fa-solid ${isOpen ? "fa-xmark" : "fa-bars"}`}
              style={{ fontSize: "22px" }}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className={`${styles.mobileMenu} ${isOpen ? styles.showMenu : ""}`}>
          <div className="d-flex flex-column p-3 gap-2">
            {MENU.map((item) => (
              <NavItem
                key={item.path}
                item={item}
                extraClass={styles.mobileItem}
                active={location.pathname === item.path}
                onClick={() => go(item.path)}
              />
            ))}
            <hr className="text-white-50 my-2" />
            {FOOTER_MENU.map((item) => (
              <NavItem
                key={item.path}
                item={item}
                extraClass={styles.mobileItem}
                active={location.pathname === item.path}
                onClick={() => go(item.path)}
              />
            ))}
            <div
              className={styles.mobileItem}
              onClick={handleLogout}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") handleLogout();
              }}
            >
              <i className={`fa-solid fa-right-from-bracket ${styles.icon}`} aria-hidden="true" />
              <span>Logout</span>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
