import React from "react";
import { Product } from "../../../types/product";

interface ProductTableProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (id: number) => void;
  loading?: boolean;
}

const ProductTable: React.FC<ProductTableProps> = ({
  products,
  onEdit,
  onDelete,
  loading = false,
}) => {
  if (loading) {
    return <div>Загрузка товаров...</div>;
  }

  if (products.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: 40, color: "#666" }}>
        <p>Товары не найдены</p>
        <p>Добавьте первый товар</p>
      </div>
    );
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          backgroundColor: "white",
          borderRadius: 8,
          overflow: "hidden",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        <thead>
          <tr style={{ backgroundColor: "#f8f9fa" }}>
            <th
              style={{
                padding: 12,
                textAlign: "left",
                borderBottom: "1px solid #dee2e6",
              }}
            >
              Название
            </th>
            <th
              style={{
                padding: 12,
                textAlign: "left",
                borderBottom: "1px solid #dee2e6",
              }}
            >
              Штрих-код
            </th>
            <th
              style={{
                padding: 12,
                textAlign: "left",
                borderBottom: "1px solid #dee2e6",
              }}
            >
              Цена
            </th>
            <th
              style={{
                padding: 12,
                textAlign: "left",
                borderBottom: "1px solid #dee2e6",
              }}
            >
              Количество
            </th>
            <th
              style={{
                padding: 12,
                textAlign: "left",
                borderBottom: "1px solid #dee2e6",
              }}
            >
              Организация
            </th>
            <th
              style={{
                padding: 12,
                textAlign: "center",
                borderBottom: "1px solid #dee2e6",
              }}
            >
              Действия
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} style={{ borderBottom: "1px solid #dee2e6" }}>
              <td style={{ padding: 12 }}>
                <div>
                  <strong>{product.name}</strong>
                  {product.description && (
                    <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
                      {product.description}
                    </div>
                  )}
                </div>
              </td>
              <td style={{ padding: 12, fontFamily: "monospace" }}>
                {product.barcode}
              </td>
              <td style={{ padding: 12 }}>
                {product.price.toLocaleString("ru-RU", {
                  style: "currency",
                  currency: "RUB",
                })}
              </td>
              <td style={{ padding: 12 }}>{product.quantity} шт.</td>
              <td style={{ padding: 12 }}>
                {product.organizationName || `ID: ${product.organizationId}`}
              </td>
              <td style={{ padding: 12, textAlign: "center" }}>
                <div
                  style={{ display: "flex", gap: 8, justifyContent: "center" }}
                >
                  <button
                    onClick={() => onEdit(product)}
                    style={{
                      padding: "6px 12px",
                      backgroundColor: "#28a745",
                      color: "white",
                      border: "none",
                      borderRadius: 4,
                      cursor: "pointer",
                      fontSize: 12,
                    }}
                  >
                    Редакт.
                  </button>
                  <button
                    onClick={() => onDelete(product.id)}
                    style={{
                      padding: "6px 12px",
                      backgroundColor: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: 4,
                      cursor: "pointer",
                      fontSize: 12,
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
