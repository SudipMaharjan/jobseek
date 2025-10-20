import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const convertFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      //remove the data:image/...;base64, prefix
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * we don't need to add the prefix data:image/...;base64 back because atob() expects pure base64 data (without the prefix).
 * When creating a File object, we're not creating a data URL - we're creating an actual File with its own metadata.
 * @param base64Data
 * @param fileName
 * @param mimeType
 * @returns
 */
export const convertBase64ToFile = (
  base64Data: string,
  fileName: string,
  mimeType: string
): File => {
  const byteCharacters = atob(base64Data);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new File([byteArray], fileName, { type: mimeType });
};

/**
 * Format file size in human readable format
 * @param bytes - File size in bytes
 * @returns Formatted file size string
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Validate file type against allowed extensions
 * @param file - File to validate
 * @param allowedExtensions - Array of allowed extensions (e.g., ['.pdf', '.doc'])
 * @returns boolean indicating if file type is valid
 */
export const isValidFileType = (file: File, allowedExtensions: string[]): boolean => {
  const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
  return allowedExtensions.includes(fileExtension);
};

/**
 * Validate file size against maximum allowed size
 * @param file - File to validate
 * @param maxSizeMB - Maximum size in MB
 * @returns boolean indicating if file size is valid
 */
export const isValidFileSize = (file: File, maxSizeMB: number): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};

/**
 * Get file extension from filename
 * @param filename - Name of the file
 * @returns File extension including the dot (e.g., '.pdf')
 */
export const getFileExtension = (filename: string): string => {
  return '.' + filename.split('.').pop()?.toLowerCase() || '';
};

/**
 * Generate a safe filename by removing special characters
 * @param filename - Original filename
 * @returns Sanitized filename
 */
export const sanitizeFilename = (filename: string): string => {
  return filename.replace(/[^a-zA-Z0-9.\-_]/g, '_');
};
