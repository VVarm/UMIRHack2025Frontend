import React, { useEffect, useState } from "react";
import { useDocumentStore } from "../../../store/document-store";
import { useOrganizationStore } from "../../../store/organization-store";
import { Document, DocumentType } from "../../../types/document";
import DocumentForm from "../components/DocumentForm";

const DocumentListPage: React.FC = () => {
  const { documents, loading, error, loadDocuments, deleteDocument } =
    useDocumentStore();
  const { currentOrganization } = useOrganizationStore();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedType, setSelectedType] = useState<DocumentType | "">("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (currentOrganization) {
      loadDocuments({
        organizationId: currentOrganization.id,
        type: selectedType ? selectedType : undefined,
      });
    }
  }, [loadDocuments, currentOrganization, selectedType]);

  const handleDelete = async (id: number) => {
    if (window.confirm("Вы уверены, что хотите удалить документ?")) {
      try {
        await deleteDocument(id);
      } catch (error) {
        // Ошибка уже обработана в store
      }
    }
  };

  const getTypeName = (type: DocumentType): string => {
    switch (type) {
      case DocumentType.Inventory:
        return "Инвентаризация";
      case DocumentType.Receipt:
        return "Приход";
      case DocumentType.WriteOff:
        return "Списание";
      case DocumentType.Transfer:
        return "Перемещение";
      default:
        return "Неизвестно";
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status.toLowerCase()) {
      case "черновик":
        return "#6c757d";
      case "в работе":
        return "#007bff";
      case "завершен":
        return "#28a745";
      case "отменен":
        return "#dc3545";
      default:
        return "#6c757d";
    }
  };

  const filteredDocuments = documents.filter(
    (document) =>
      document.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (document.description &&
        document.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (!currentOrganization) {
    return (
      <div style={{ textAlign: "center", padding: 40, color: "#666" }}>
        <p>Выберите организацию для работы с документами</p>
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
        <h1>Документы</h1>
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
          + Создать документ
        </button>
      </div>

      {/* Фильтры и поиск */}
      <div
        style={{ marginBottom: 20, display: "flex", gap: 10, flexWrap: "wrap" }}
      >
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value as DocumentType | "")}
          style={{
            padding: 10,
            fontSize: 16,
            border: "1px solid #ccc",
            borderRadius: 4,
            minWidth: 200,
          }}
        >
          <option value="">Все типы</option>
          <option value={DocumentType.Inventory}>Инвентаризация</option>
          <option value={DocumentType.Receipt}>Приход</option>
          <option value={DocumentType.WriteOff}>Списание</option>
          <option value={DocumentType.Transfer}>Перемещение</option>
        </select>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Поиск по номеру или описанию..."
          style={{
            flex: 1,
            padding: 10,
            fontSize: 16,
            border: "1px solid #ccc",
            borderRadius: 4,
            minWidth: 300,
          }}
        />

        <button
          onClick={() => {
            setSearchTerm("");
            setSelectedType("");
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

      {/* Таблица документов */}
      {loading ? (
        <div>Загрузка документов...</div>
      ) : filteredDocuments.length === 0 ? (
        <div style={{ textAlign: "center", padding: 40, color: "#666" }}>
          <p>Документы не найдены</p>
          <p>Создайте первый документ</p>
        </div>
      ) : (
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
                  Номер
                </th>
                <th
                  style={{
                    padding: 12,
                    textAlign: "left",
                    borderBottom: "1px solid #dee2e6",
                  }}
                >
                  Тип
                </th>
                <th
                  style={{
                    padding: 12,
                    textAlign: "left",
                    borderBottom: "1px solid #dee2e6",
                  }}
                >
                  Дата
                </th>
                <th
                  style={{
                    padding: 12,
                    textAlign: "left",
                    borderBottom: "1px solid #dee2e6",
                  }}
                >
                  Статус
                </th>
                <th
                  style={{
                    padding: 12,
                    textAlign: "left",
                    borderBottom: "1px solid #dee2e6",
                  }}
                >
                  Описание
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
              {filteredDocuments.map((document) => (
                <tr
                  key={document.id}
                  style={{ borderBottom: "1px solid #dee2e6" }}
                >
                  <td style={{ padding: 12, fontWeight: "bold" }}>
                    {document.number}
                  </td>
                  <td style={{ padding: 12 }}>{getTypeName(document.type)}</td>
                  <td style={{ padding: 12 }}>
                    {new Date(document.date).toLocaleDateString("ru-RU")}
                  </td>
                  <td style={{ padding: 12 }}>
                    <span
                      style={{
                        padding: "4px 8px",
                        borderRadius: 4,
                        backgroundColor: getStatusColor(document.status),
                        color: "white",
                        fontSize: 12,
                      }}
                    >
                      {document.status}
                    </span>
                  </td>
                  <td style={{ padding: 12 }}>{document.description || "-"}</td>
                  <td style={{ padding: 12, textAlign: "center" }}>
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        justifyContent: "center",
                      }}
                    >
                      <button
                        onClick={() => {
                          /* TODO: Реализовать просмотр */
                        }}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: "#17a2b8",
                          color: "white",
                          border: "none",
                          borderRadius: 4,
                          cursor: "pointer",
                          fontSize: 12,
                        }}
                      >
                        Просмотр
                      </button>
                      <button
                        onClick={() => handleDelete(document.id)}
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
      )}

      {/* Форма создания документа */}
      {showCreateForm && (
        <DocumentForm
          onClose={() => setShowCreateForm(false)}
          onSave={() => {
            setShowCreateForm(false);
            if (currentOrganization) {
              loadDocuments({ organizationId: currentOrganization.id });
            }
          }}
        />
      )}
    </div>
  );
};

export default DocumentListPage;
