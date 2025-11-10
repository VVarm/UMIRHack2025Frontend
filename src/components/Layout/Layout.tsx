import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/auth-store";
import OrganizationSelector from "./OrganizationSelector";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuthStore();
  const location = useLocation();

  const menuItems = [
    { path: "/", label: "Главная", icon: "🏠" },
    { path: "/organizations", label: "Организации", icon: "🏢" },
    { path: "/products", label: "Товары", icon: "📦" },
    { path: "/documents", label: "Документы", icon: "📋" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <div
        style={{
          width: 250,
          backgroundColor: "#f8f9fa",
          padding: 20,
          borderRight: "1px solid #dee2e6",
        }}
      >
        <h2 style={{ marginBottom: 30 }}>UPDInventory</h2>

        <nav>
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: "block",
                padding: "10px 15px",
                marginBottom: 5,
                textDecoration: "none",
                color: location.pathname === item.path ? "#007bff" : "#333",
                backgroundColor:
                  location.pathname === item.path ? "#e7f3ff" : "transparent",
                borderRadius: 5,
                fontSize: 16,
              }}
            >
              <span style={{ marginRight: 10 }}>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <header
          style={{
            padding: "15px 20px",
            backgroundColor: "#fff",
            borderBottom: "1px solid #dee2e6",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h3 style={{ margin: 0 }}>Система инвентаризации</h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
            <OrganizationSelector />
            <span>
              Добро пожаловать, <strong>{user?.fullName}</strong>
            </span>
            <button
              onClick={logout}
              style={{
                padding: "8px 16px",
                backgroundColor: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: 4,
                cursor: "pointer",
              }}
            >
              Выйти
            </button>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: 20, backgroundColor: "#f5f5f5" }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
