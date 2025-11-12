import React, { useState, useEffect } from "react";
import {
  Document,
  DocumentCreateRequest,
  DocumentType,
} from "../../../types/document";
import { useDocumentStore } from "../../../store/document-store";
import { useOrganizationStore } from "../../../store/organization-store";

interface DocumentFormProps {
  document?: Document | null;
  onClose: () => void;
  onSave: () => void;
}

const DocumentForm: React.FC<DocumentFormProps> = ({
  document,
  onClose,
  onSave,
}) => {
  const { createDocument, updateDocument, loading } = useDocumentStore();
  const { currentOrganization } = useOrganizationStore();

  const [formData, setFormData] = useState({
    type: DocumentType.Inventory,
    description: "",
    warehouseId: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (document) {
      setFormData({
        type: document.type,
        description: document.description || "",
        warehouseId: document.warehouseId?.toString() || "",
      });
    }
  }, [document]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!currentOrganization) {
      newErrors.organization = "Организация не выбрана";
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
      const documentData: DocumentCreateRequest = {
        type: formData.type,
        organizationId: currentOrganization!.id,
        description: formData.description || undefined,
        warehouseId: formData.warehouseId
          ? Number(formData.warehouseId)
          : undefined,
      };

      console.log(
        "Отправляемые данные документа:",
        JSON.stringify(documentData, null, 2)
      );

      if (document) {
        await updateDocument(document.id, { ...documentData, id: document.id });
      } else {
        await createDocument(documentData);
      }
      onSave();
      onClose();
    } catch (error: any) {
      console.error("Ошибка при создании документа:", error);
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert("Произошла ошибка при сохранении документа");
      }
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLSelectElement | HTMLTextAreaElement | HTMLInputElement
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

  const getTypeDescription = (type: DocumentType): string => {
    switch (type) {
      case DocumentType.Inventory:
        return "Инвентаризация - подсчет фактического наличия товаров на складе";
      case DocumentType.Receipt:
        return "Приход - поступление товаров на склад";
      case DocumentType.WriteOff:
        return "Списание - выбытие товаров со склада";
      case DocumentType.Transfer:
        return "Перемещение - передача товаров между складами";
      default:
        return "";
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
        <h3>{document ? "Редактирование документа" : "Создание документа"}</h3>

        <form onSubmit={handleSubmit}>
          {/* Тип документа */}
          <div style={{ marginBottom: 20 }}>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: "bold" }}
            >
              Тип документа *
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
              disabled={!!document} // Нельзя менять тип существующего документа
              style={{
                width: "100%",
                padding: 10,
                fontSize: 16,
                border: "1px solid #ccc",
                borderRadius: 4,
              }}
            >
              <option value={DocumentType.Inventory}>Инвентаризация</option>
              <option value={DocumentType.Receipt}>Приход</option>
              <option value={DocumentType.WriteOff}>Списание</option>
              <option value={DocumentType.Transfer}>Перемещение</option>
            </select>
            <div style={{ fontSize: 12, color: "#666", marginTop: 5 }}>
              {getTypeDescription(formData.type)}
            </div>
          </div>

          {/* ID склада (опционально) */}
          <div style={{ marginBottom: 15 }}>
            <label
              style={{ display: "block", marginBottom: 5, fontWeight: "bold" }}
            >
              ID склада (опционально)
            </label>
            <input
              type="number"
              name="warehouseId"
              value={formData.warehouseId}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 10,
                fontSize: 16,
                border: "1px solid #ccc",
                borderRadius: 4,
              }}
              placeholder="Введите ID склада"
            />
          </div>

          {/* Описание */}
          <div style={{ marginBottom: 20 }}>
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
                border: "1px solid #ccc",
                borderRadius: 4,
                resize: "vertical",
              }}
              placeholder="Введите описание документа"
            />
          </div>

          {/* Информация об организации */}
          {currentOrganization && (
            <div
              style={{
                backgroundColor: "#e9ecef",
                padding: 15,
                borderRadius: 4,
                marginBottom: 20,
              }}
            >
              <strong>Организация:</strong> {currentOrganization.name}
              <br />
              <strong>ИНН:</strong> {currentOrganization.inn}
            </div>
          )}

          {/* Ошибки */}
          {errors.organization && (
            <div style={{ color: "red", fontSize: 14, marginBottom: 15 }}>
              {errors.organization}
            </div>
          )}

          {/* Кнопки */}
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
              disabled={loading || !currentOrganization}
              style={{
                padding: "10px 20px",
                backgroundColor: !currentOrganization ? "#ccc" : "#007bff",
                color: "white",
                border: "none",
                borderRadius: 4,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? "Сохранение..." : document ? "Обновить" : "Создать"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DocumentForm;
