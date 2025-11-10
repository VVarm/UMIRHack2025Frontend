import React, { useEffect, useState } from "react";
import { useProductStore } from "../../../store/product-store";
import { useOrganizationStore } from "../../../store/organization-store";
import { Product } from "../../../types/product";
import ProductTable from "../components/ProductTable";
import ProductForm from "../components/ProductForm";

const ProductListPage: React.FC = () => {
  const { products, loading, error, loadProducts, deleteProduct } =
    useProductStore();

  const { currentOrganization } = useOrganizationStore();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (currentOrganization) {
      loadProducts({ organizationId: currentOrganization.id });
    }
  }, [loadProducts, currentOrganization]);

  const handleDelete = async (id: number) => {
    if (window.confirm("Вы уверены, что хотите удалить товар?")) {
      try {
        await deleteProduct(id);
      } catch (error) {
        // Ошибка уже обработана в store
      }
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentOrganization) {
      loadProducts({
        organizationId: currentOrganization.id,
        search: searchTerm,
      });
    }
  };

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.barcode && product.barcode.includes(searchTerm))
  );

  if (!currentOrganization) {
    return (
      <div style={{ textAlign: "center", padding: 40, color: "#666" }}>
        <p>Выберите организацию для работы с товарами</p>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1>Товары</h1>
        <button
          onClick={() => setShowCreateForm(true)}
          style={{
            padding: "10px 20px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          + Добавить товар
        </button>
      </div>

      {/* Поиск */}
      <div style={{ marginBottom: 20 }}>
        <form onSubmit={handleSearch} style={{ display: "flex", gap: 10 }}>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Поиск по названию или штрих-коду..."
            style={{
              flex: 1,
              padding: 10,
              fontSize: 16,
              border: "1px solid #ccc",
              borderRadius: 4,
            }}
          />
          <button
            type="submit"
            style={{
              padding: "10px 20px",
              backgroundColor: "#28a745",
              color: "white",
              border: "none",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            Найти
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              if (currentOrganization) {
                loadProducts({ organizationId: currentOrganization.id });
              }
            }}
            style={{
              padding: "10px 20px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            Сбросить
          </button>
        </form>
      </div>

      {/* Информация об организации */}
      <div
        style={{
          backgroundColor: "#e9ecef",
          padding: 15,
          borderRadius: 4,
          marginBottom: 20,
        }}
      >
        <strong>Текущая организация:</strong> {currentOrganization.name}
        <br />
        <strong>ИНН:</strong> {currentOrganization.inn}
      </div>

      {/* Сообщение об ошибке */}
      {error && (
        <div
          style={{
            color: "red",
            backgroundColor: "#ffe6e6",
            padding: 10,
            borderRadius: 4,
            marginBottom: 20,
          }}
        >
          Ошибка: {error}
        </div>
      )}

      {/* Таблица товаров */}
      <ProductTable
        products={filteredProducts}
        onEdit={setEditingProduct}
        onDelete={handleDelete}
        loading={loading}
      />

      {/* Форма создания */}
      {showCreateForm && (
        <ProductForm
          onClose={() => setShowCreateForm(false)}
          onSave={() => {
            setShowCreateForm(false);
            if (currentOrganization) {
              loadProducts({ organizationId: currentOrganization.id });
            }
          }}
        />
      )}

      {/* Форма редактирования */}
      {editingProduct && (
        <ProductForm
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={() => {
            setEditingProduct(null);
            if (currentOrganization) {
              loadProducts({ organizationId: currentOrganization.id });
            }
          }}
        />
      )}
    </div>
  );
};

export default ProductListPage;
