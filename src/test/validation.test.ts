import { describe, expect, it } from 'vitest';
import {
  formatBytes,
  isValidEmailFormat,
  MAX_DOCUMENT_SIZE_BYTES,
  sanitizeTextInput,
  validateDocumentFile,
} from '../utils/validation';

describe('validation utilities', () => {
  it('validates allowed document file types and size limits', () => {
    const validPdf = new File(['%PDF-1.4 sample'], 'notice.pdf', {
      type: 'application/pdf',
    });
    expect(validateDocumentFile(validPdf).valid).toBe(true);

    const badType = new File(['alert(1)'], 'script.js', {
      type: 'application/javascript',
    });
    expect(validateDocumentFile(badType).valid).toBe(false);

    const emptyFile = new File([], 'empty.txt', { type: 'text/plain' });
    expect(validateDocumentFile(emptyFile).valid).toBe(false);

    const oversized = new File(['a'], 'huge.pdf', { type: 'application/pdf' });
    Object.defineProperty(oversized, 'size', {
      value: MAX_DOCUMENT_SIZE_BYTES + 1,
    });
    expect(validateDocumentFile(oversized).valid).toBe(false);
  });

  it('sanitizes text and checks email format', () => {
    expect(sanitizeTextInput('  hello\0world  ')).toBe('helloworld');
    expect(isValidEmailFormat('user@example.com')).toBe(true);
    expect(isValidEmailFormat('not-an-email')).toBe(false);
    expect(formatBytes(2048)).toBe('2.0 KB');
  });
});
