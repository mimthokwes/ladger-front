// src/features/documents/types/documents.types.ts

export type DocumentCategory = "FINANCIAL" | "PERSONAL" | "INVESTMENT" | "OTHER";

export interface Document {
  id: number;
  userId: number;
  title: string;
  description: string | null;
  category: DocumentCategory;
  originalFilename: string;
  storedFilename: string;
  filePath: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export interface CreateDocumentPayload {
  title: string;
  description?: string;
  category: DocumentCategory;
  file: File;
}

export interface ListDocumentsQuery {
  category?: DocumentCategory;
  page?: number;
  limit?: number;
}

export interface ListDocumentsResponse {
  items: Document[];
  total: number;
  page: number;
  limit: number;
}

export interface DocumentResponse {
  document: Document;
}

export interface DocumentsResponse {
  items: Document[];
  total: number;
  page: number;
  limit: number;
}