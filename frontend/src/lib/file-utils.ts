const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

/**
 * converts relative upload URLs to absolute backend URLs
 * @param uploadPath - relative path like "/uploads/userId/filename.pdf"
 * @returns absolute URL like "http://localhost:4000/uploads/userId/filename.pdf"
 */
export function getFileUrl(uploadPath: string): string {
  if (!uploadPath) return '';

  //if already absolute URL, return as is
  if (uploadPath.startsWith('http://') || uploadPath.startsWith('https://')) {
    return uploadPath;
  }

  //ensure path starts with /
  const normalizedPath = uploadPath.startsWith('/') ? uploadPath : `/${uploadPath}`;

  return `${BACKEND_URL}${normalizedPath}`;
}
