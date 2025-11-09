import React, { useState, useEffect } from "react";
import { Product, ProductCreateRequest } from "../../../types/product";
import { useProductStore } from "../../../store/product-store";
import { useOrganizationStore } from "../../../store/organization-store";

interface ProductFormProps {
  product?: Product | null;
  onClose: () => void;
  onSave: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({
  product,
  onClose,
  onSave,
}) => {
  const { createProduct, updateProduct, loading } = useProductStore();
  const { organizations, currentOrganization } = useOrganizationStore();
  const [formData, setFormData] = useState({
    name: "",
    barcode: "",
    description: "",
    price: "",
    quantity: "",
    organizationId: currentOrganization?.id || "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        barcode: product.barcode || "",
        description: product.description || "",
        price: product.price.toString() || "",
        quantity: product.quantity.toString() || "",
        organizationId: product.organizationId.toString(),
      });
    } else if (currentOrganization) {
      setFormData((prev) => ({
        ...prev,
        organizationId: currentOrganization.id.toString(),
      }));
    }
  }, [product, currentOrganization]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = "Название обязательно";
    }

    if (!formData.barcode.trim()) {
      newErrors.barcode = "Штрих-код обязателен";
    }

    if (!formData.price.trim()) {
      newErrors.price = "Цена обязательна";
    } else if (isNaN(Number(formData.price)) || Number(formData.price) < 0) {
      newErrors.price = "Цена должна быть положительным числом";
    }

    if (!formData.quantity.trim()) {
      newErrors.quantity = "Количество обязательно";
    } else if (
      isNaN(Number(formData.quantity)) ||
      Number(formData.quantity) < 0
    ) {
      newErrors.quantity = "Количество должно быть положительным числом";
    }

    if (!formData.organizationId) {
      newErrors.organizationId = "Организация обязательна";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const productData: ProductCreateRequest = {
        name: formData.name,
        barcode: formData.barcode,
        description: formData.description || undefined,
        price: Number(formData.price),
        quantity: Number(formData.quantity),
        organizationId: Number(formData.organizationId),
      };

      if (product) {
        await updateProduct(product.id, productData);
      } else {
        await createProduct(productData);
      }
      onSave();
      onClose();
    } catch (error: any) {
      // Проверяем ошибку дублирования штрих-кода
      const errorDetails = error.response?.data?.details || "";
      if (
        errorDetails.includes("barcode") ||
        errorDetails.includes("duplicate")
      ) {
        alert("Товар с таким штрих-кодом уже существует в этой организации");
      } else if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert("Произошла ошибка при сохранении товара");
      }
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Очищаем ошибку при изменении поля
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: 30,
          borderRadius: 8,
          width: 500,
          maxWidth: "90vw",
          maxHeight: "90vh",
          overflow: "auto",
        }}
      >
        <h3>{product ? "Редактирование товара" : "Создание товара"}</h3>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 15 }}>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: "bold" }}
            >
              Название товара *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 10,
                fontSize: 16,
                border: `1px solid ${errors.name ? "red" : "#ccc"}`,
                borderRadius: 4,
              }}
              placeholder="Введите название товара"
            />
            {errors.name && (
              <div style={{ color: "red", fontSize: 14, marginTop: 5 }}>
                {errors.name}
              </div>
            )}
          </div>

          <div style={{ marginBottom: 15 }}>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: "bold" }}
            >
              Штрих-код *
            </label>
            <input
              type="text"
              name="barcode"
              value={formData.barcode}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 10,
                fontSize: 16,
                border: `1px solid ${errors.barcode ? "red" : "#ccc"}`,
                borderRadius: 4,
              }}
              placeholder="Введите штрих-код"
            />
            {errors.barcode && (
              <div style={{ color: "red", fontSize: 14, marginTop: 5 }}>
                {errors.barcode}
              </div>
            )}
          </div>

          <div style={{ marginBottom: 15 }}>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: "bold" }}
            >
              Описание
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              style={{
                width: "100%",
                padding: 10,
                fontSize: 16,
                border: `1px solid ${errors.description ? "red" : "#ccc"}`,
                borderRadius: 4,
                resize: "vertical",
              }}
              placeholder="Введите описание товара"
            />
          </div>

          <div style={{ marginBottom: 15 }}>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: "bold" }}
            >
              Цена *
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              step="0.01"
              min="0"
              style={{
                width: "100%",
                padding: 10,
                fontSize: 16,
                border: `1px solid ${errors.price ? "red" : "#ccc"}`,
                borderRadius: 4,
              }}
              placeholder="0.00"
            />
            {errors.price && (
              <div style={{ color: "red", fontSize: 14, marginTop: 5 }}>
                {errors.price}
              </div>
            )}
          </div>

          <div style={{ marginBottom: 15 }}>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: "bold" }}
            >
              Количество *
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="0"
              style={{
                width: "100%",
                padding: 10,
                fontSize: 16,
                border: `1px solid ${errors.quantity ? "red" : "#ccc"}`,
                borderRadius: 4,
              }}
              placeholder="0"
            />
            {errors.quantity && (
              <div style={{ color: "red", fontSize: 14, marginTop: 5 }}>
                {errors.quantity}
              </div>
            )}
          </div>

          <div style={{ marginBottom: 20 }}>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: "bold" }}
            >
              Организация *
            </label>
            <select
              name="organizationId"
              value={formData.organizationId}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 10,
                fontSize: 16,
                border: `1px solid ${errors.organizationId ? "red" : "#ccc"}`,
                borderRadius: 4,
              }}
            >
              <option value="">Выберите организацию</option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
            {errors.organizationId && (
              <div style={{ color: "red", fontSize: 14, marginTop: 5 }}>
                {errors.organizationId}
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              style={{
                padding: "10px 20px",
                backgroundColor: "#6c757d",
                color: "white",
                border: "none",
                borderRadius: 4,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.6 : 1,
              }}
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "10px 20px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: 4,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? "Сохранение..." : product ? "Обновить" : "Создать"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
