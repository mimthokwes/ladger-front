// src/features/documents/hooks/useDocumentsQueries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { documentsService } from "@features/documents/services/documents.service";
import type {
  CreateDocumentPayload,
  ListDocumentsQuery,
} from "@features/documents/types/documents.types";

// ===== Query Keys =====
export const DOCUMENTS_KEY = ["documents"] as const;
export const DOCUMENTS_LIST_KEY = (query?: ListDocumentsQuery) =>
  ["documents", "list", query] as const;
export const DOCUMENT_KEY = (id: number) => ["documents", id] as const;

// ===== Documents Hooks =====
export function useDocumentsQuery(query?: ListDocumentsQuery) {
  return useQuery({
    queryKey: DOCUMENTS_LIST_KEY(query),
    queryFn: () => documentsService.listDocuments(query),
  });
}

export function useDocumentQuery(id: number) {
  return useQuery({
    queryKey: DOCUMENT_KEY(id),
    queryFn: () => documentsService.getDocument(id),
    enabled: !!id,
  });
}

export function useUploadDocumentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateDocumentPayload) =>
      documentsService.uploadDocument(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DOCUMENTS_KEY });
    },
  });
}

export function useDeleteDocumentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => documentsService.deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DOCUMENTS_KEY });
    },
  });
}

export function useDownloadDocumentMutation() {
  return useMutation({
    mutationFn: (id: number) => documentsService.downloadDocument(id),
    // Note: The component using this hook will handle the blob (create URL, trigger download)
  });
}