// src/features/documents/services/documents.service.ts
import { axiosInstance } from "@lib/axiosInstance";
import { extractErrorMessage } from "@lib/errors";
import type {
  CreateDocumentPayload,
  ListDocumentsQuery,
  Document,
  ListDocumentsResponse,
  DocumentResponse,
} from "@features/documents/types/documents.types";

export const documentsService = {
  uploadDocument: async (payload: CreateDocumentPayload): Promise<Document> => {
    try {
      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("category", payload.category);
      if (payload.description) {
        formData.append("description", payload.description);
      }
      formData.append("file", payload.file);

      const { data } = await axiosInstance.post<DocumentResponse>(
        "/documents",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return data.document;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to upload document."));
    }
  },

  listDocuments: async (query?: ListDocumentsQuery): Promise<ListDocumentsResponse> => {
    try {
      const params = new URLSearchParams();
      if (query?.category) params.append("category", query.category);
      if (query?.page) params.append("page", query.page.toString());
      if (query?.limit) params.append("limit", query.limit.toString());

      const { data } = await axiosInstance.get<ListDocumentsResponse>(
        `/documents?${params.toString()}`
      );
      return data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to fetch documents."));
    }
  },

  getDocument: async (id: number): Promise<Document> => {
    try {
      const { data } = await axiosInstance.get<DocumentResponse>(
        `/documents/${id}`
      );
      return data.document;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to fetch document."));
    }
  },

  downloadDocument: async (id: number): Promise<Blob> => {
    try {
      const response = await axiosInstance.get(`/documents/${id}/download`, {
        responseType: "blob",
      });
      return response.data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to download document."));
    }
  },

  deleteDocument: async (id: number): Promise<void> => {
    try {
      await axiosInstance.delete(`/documents/${id}`);
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to delete document."));
    }
  },
};