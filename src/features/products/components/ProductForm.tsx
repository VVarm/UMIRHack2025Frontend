import React, { useState, useEffect } from "react";
import {
  Product,
  ProductCreateRequest,
  ProductUpdateRequest,
} from "../../../types/product";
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
  const { organizationOptions, currentOrganization, loadOrganizationOptions } =
    useOrganizationStore();
  const [formData, setFormData] = useState({
    name: "",
    barcode: "",
    description: "",
    unit: "шт.",
    organizationId: currentOrganization?.id || "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // ЗАГРУЖАЕМ ОРГАНИЗАЦИИ ПРИ ОТКРЫТИИ ФОРМЫ
  useEffect(() => {
    console.log("Загружаем организации...");
    console.log("loadOrganizationOptions функция:", loadOrganizationOptions);
    loadOrganizationOptions();
  }, [loadOrganizationOptions]);

  // ДОБАВЬТЕ ЭТОТ useEffect ДЛЯ ОТЛАДКИ
  useEffect(() => {
    console.log("organizationOptions в форме:", organizationOptions);
    console.log("organizations в store:", organizationOptions);
  }, [organizationOptions, organizationOptions]);

  useEffect(() => {
    console.log("Организации в store:", organizationOptions);
    console.log("Текущая организация:", currentOrganization);
    if (product) {
      setFormData({
        name: product.name || "",
        barcode: product.barcode || "",
        description: product.description || "",
        unit: product.unit || "",
        organizationId: product.organizationId.toString(),
      });
    } else if (currentOrganization) {
      setFormData((prev) => ({
        ...prev,
        organizationId: currentOrganization.id.toString(),
      }));
    }
    console.log("Организации в store:", organizationOptions);
    console.log("Текущая организация:", currentOrganization);
  }, [product, currentOrganization]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = "Название обязательно";
    }

    if (!formData.barcode.trim()) {
      newErrors.barcode = "Штрих-код обязателен";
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
        unit: formData.unit,
        isActive: true,
        organizationId: Number(formData.organizationId),
      };

      console.log(
        "Отправляемые данные в бэкенд:",
        JSON.stringify(productData, null, 2)
      );

      if (product) {
        // Для редактирования используем ProductUpdateRequest
        const updateData: ProductUpdateRequest = {
          id: product.id, // Добавляем id
          name: formData.name,
          barcode: formData.barcode,
          description: formData.description || undefined,
          unit: formData.unit,
          isActive: true,
          organizationId: Number(formData.organizationId),
        };
        await updateProduct(product.id, updateData);
      } else {
        await createProduct(productData);
      }
      onSave();
      onClose();
    } catch (error: any) {
      console.error("Ошибка при создании товара:", error);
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
              Единица измерения
            </label>
            <input
              type="text"
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 10,
                fontSize: 16,
                border: "1px solid #ccc",
                borderRadius: 4,
              }}
              placeholder="шт., кг, л и т.д."
            />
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
              {organizationOptions.map((org) => (
                <option key={org.value} value={org.value}>
                  {org.label}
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
