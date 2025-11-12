import React, { useEffect, useState } from "react";
import { useProductStore } from "../../../store/product-store";
import { useOrganizationStore } from "../../../store/organization-store";
import { useProductListStore } from "../../../store/product-list-store";
import { Product } from "../../../types/product";
import ProductTable from "../components/ProductTable";
import ProductForm from "../components/ProductForm";
import "./ProductListPage.scss";

const ProductListPage: React.FC = () => {
  const { products, loading, loadProducts, deleteProduct } = useProductStore();

  const { currentOrganization, setCurrentOrganization } =
    useOrganizationStore();

  const { organizationOptions, loadOrganizationOptions } =
    useProductListStore();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Загружаем опции организаций при монтировании компонента
  useEffect(() => {
    loadOrganizationOptions();
  }, [loadOrganizationOptions]);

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
        console.error("Ошибка при удалении товара:", error);
      }
    }
  };

  const handleOrganizationChange = (orgId: number) => {
    const selectedOrg = organizationOptions.find((opt) => opt.value === orgId);
    if (selectedOrg) {
      // Для product-list нам достаточно базовой информации
      setCurrentOrganization({
        id: selectedOrg.value,
        name: selectedOrg.label,
        inn: "",
        address: "",
        phone: "",
      });
    }
  };

  const handleRefresh = () => {
    if (currentOrganization) {
      loadProducts({ organizationId: currentOrganization.id });
    }
  };

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.barcode && product.barcode.includes(searchTerm))
  );

  if (!currentOrganization) {
    return (
      <div className="no-organization">
        <p>Выберите организацию для работы с товарами</p>
      </div>
    );
  }

  return (
    <div className="products-page">
      <div className="header">
        <h2>Товары (Номенклатура)</h2>
        <div className="organization-selector">
          <select
            value={currentOrganization?.id || ""}
            onChange={(e) => handleOrganizationChange(Number(e.target.value))}
          >
            <option value="">Выберите организацию</option>
            {organizationOptions.map((org) => (
              <option key={org.value} value={org.value}>
                {org.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Остальной код остается таким же */}
      <div className="controls-panel">
        <div className="search-box">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Поиск по названию или штрих-коду..."
          />
          <span className="search-icon">🔍</span>
        </div>
        <div className="controls-buttons">
          <button className="btn btn-outline">
            <span className="btn-icon">📥</span> Импорт
          </button>
          <button className="btn btn-outline">
            <span className="btn-icon">📤</span> Экспорт
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateForm(true)}
          >
            <span className="btn-icon">➕</span> Добавить товар
          </button>
        </div>
      </div>

      {/* Таблица товаров */}
      <div className="products-table-container">
        <div className="table-header">
          <h3>Список товаров ({filteredProducts.length})</h3>
          <div className="table-actions">
            <button className="btn btn-outline btn-sm">
              <span className="btn-icon">⚙️</span> Колонки
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={handleRefresh}
              disabled={loading}
            >
              <span className="btn-icon">🔄</span> Обновить
            </button>
          </div>
        </div>

        <ProductTable
          products={filteredProducts}
          onEdit={setEditingProduct}
          onDelete={handleDelete}
          loading={loading}
        />

        <div className="pagination">
          <div className="pagination-info">
            Показано 1-{filteredProducts.length} из {filteredProducts.length}{" "}
            товаров
          </div>
          <div className="pagination-controls">
            <button className="page-btn">← Назад</button>
            <button className="page-btn active">1</button>
            <button className="page-btn">Вперед →</button>
          </div>
        </div>
      </div>

      {/* Формы */}
      {showCreateForm && (
        <ProductForm
          onClose={() => setShowCreateForm(false)}
          onSave={() => {
            setShowCreateForm(false);
            handleRefresh();
          }}
        />
      )}

      {editingProduct && (
        <ProductForm
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={() => {
            setEditingProduct(null);
            handleRefresh();
          }}
        />
      )}
    </div>
  );
};

export default ProductListPage;
