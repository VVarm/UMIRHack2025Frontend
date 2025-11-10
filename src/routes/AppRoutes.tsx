import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "../store/auth-store";
import LoginForm from "../features/auth/components/LoginForm";
import Layout from "../components/Layout/Layout";
import OrganizationsPage from "../features/organizations/pages/OrganizationsPage";
import ProductListPage from "../features/products/pages/ProductListPage";

// Импорты для будущих страниц (пока заглушки)
const Dashboard = () => (
  <div>
    <h1>Дашборд</h1>
    <p>Добро пожаловать в систему управления инвентаризацией!</p>
    <div style={{ marginTop: 20 }}>
      <h3>Быстрый доступ:</h3>
      <div style={{ display: "flex", gap: 15, marginTop: 10 }}>
        <div
          style={{
            padding: 20,
            backgroundColor: "white",
            borderRadius: 8,
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          <h4>📦 Товары</h4>
          <p>Управление номенклатурой</p>
        </div>
        <div
          style={{
            padding: 20,
            backgroundColor: "white",
            borderRadius: 8,
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          <h4>📋 Документы</h4>
          <p>Инвентаризации и отчеты</p>
        </div>
      </div>
    </div>
  </div>
);

const Products = () => (
  <div>
    <h1>Товары</h1>
    <p>Страница в разработке</p>
  </div>
);
const Documents = () => (
  <div>
    <h1>Документы</h1>
    <p>Страница в разработке</p>
  </div>
);

const ProtectedLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return <Layout>{children}</Layout>;
};

const AppRoutes: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <Routes>
      {/* Публичные маршруты */}
      <Route
        path="/login"
        element={!isAuthenticated ? <LoginForm /> : <Navigate to="/" replace />}
      />

      {/* Защищенные маршруты с Layout */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <ProtectedLayout>
              <Dashboard />
            </ProtectedLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/organizations"
        element={
          isAuthenticated ? (
            <ProtectedLayout>
              <OrganizationsPage />
            </ProtectedLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/products"
        element={
          isAuthenticated ? (
            <ProtectedLayout>
              <ProductListPage />
            </ProtectedLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/documents"
        element={
          isAuthenticated ? (
            <ProtectedLayout>
              <Documents />
            </ProtectedLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Резервный маршрут */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
