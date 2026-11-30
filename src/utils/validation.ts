export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB safe inline limit

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
] as const;

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateDocumentFile(file: File): FileValidationResult {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  const isAllowedType =
    (ALLOWED_DOCUMENT_MIME_TYPES as readonly string[]).includes(file.type) ||
    file.name.toLowerCase().endsWith('.txt') ||
    file.name.toLowerCase().endsWith('.pdf');

  if (!isAllowedType) {
    return {
      valid: false,
      error:
        'Unsupported file type. Please upload a PDF, PNG, JPG/JPEG, WebP image, or plain text (.txt) document.',
    };
  }

  if (file.size === 0) {
    return { valid: false, error: 'The selected file is empty.' };
  }

  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the 10 MB safety limit. Please upload a smaller scan or PDF.',
    };
  }

  return { valid: true };
}

export function sanitizeTextInput(value: string, maxLength = 4000): string {
  return value.replace(/\0/g, '').trim().slice(0, maxLength);
}

export function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
