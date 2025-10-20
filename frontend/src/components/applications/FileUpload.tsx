import React, { useCallback, useState } from 'react';
import { Button, Label } from '@/components/ui';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  id: string;
  label: string;
  accept: string;
  maxSizeMb?: number;
  required?: boolean;
  value: File | null;
  onChange: (file: File | null) => void;
  placeholder?: string;
  description?: string;
  disabled?: boolean;
}

export function FileUpload({
  id,
  label,
  accept,
  maxSizeMb = 10,
  required = false,
  value,
  onChange,
  placeholder = 'Click to upload or drag and drop',
  description,
  disabled = false,
}: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback(
    (file: File): string | null => {
      //check file size
      const maxSizeBytes = maxSizeMb * 1024 * 1024;
      if (file.size > maxSizeBytes) {
        return `File size must be less than ${maxSizeMb}MB`;
      }

      //check file type
      const acceptedTypes = accept.split(',').map((type) => type.trim());
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      const isValidType = acceptedTypes.some(
        (type) => type === file.type || type === fileExtension
      );

      if (!isValidType) {
        return `Please upload a valid file type: ${accept}`;
      }

      return null;
    },
    [accept, maxSizeMb]
  );

  const handleFileSelect = useCallback(
    (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      setError(null);
      onChange(file);
    },
    [validateFile, onChange]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFileSelect(files[0]);
      }
    },
    [handleFileSelect]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFileSelect(files[0]);
      }
    },
    [handleFileSelect]
  );

  const handleRemoveFile = useCallback(() => {
    onChange(null);
    setError(null);
  }, [onChange]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label} {required && <span className="text-red-500">*</span>}
      </Label>

      {value ? (
        //file selected state
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex-1">
            <p className="text-sm font-medium text-green-800">{value.name}</p>
            <p className="text-xs text-green-600">{formatFileSize(value.size)}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRemoveFile}
            className="text-red-600 hover:text-red-700"
          >
            Remove
          </Button>
        </div>
      ) : (
        //upload area
        <div
          className={cn(
            'relative border-2 border-dashed rounded-lg p-6 text-center transition-colors',
            disabled
              ? 'border-gray-200 bg-gray-50 cursor-not-allowed'
              : isDragOver
              ? 'border-blue-400 bg-blue-50 cursor-pointer'
              : 'border-gray-300 hover:border-gray-400 cursor-pointer',
            error && !disabled && 'border-red-300 bg-red-50'
          )}
          onDragEnter={disabled ? undefined : handleDragEnter}
          onDragLeave={disabled ? undefined : handleDragLeave}
          onDragOver={disabled ? undefined : handleDragOver}
          onDrop={disabled ? undefined : handleDrop}
        >
          <input
            id={id}
            type="file"
            accept={accept}
            onChange={handleInputChange}
            disabled={disabled}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            required={required}
          />

          <div className="space-y-2">
            <div className={cn('mx-auto w-12 h-12', disabled ? 'text-gray-300' : 'text-gray-400')}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 48 48">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                />
              </svg>
            </div>
            <div>
              <p className={cn('text-sm', disabled ? 'text-gray-400' : 'text-gray-600')}>
                {disabled ? 'Upload disabled' : placeholder}
              </p>
              <p className={cn('text-xs mt-1', disabled ? 'text-gray-300' : 'text-gray-500')}>
                {accept} up to {maxSizeMb}MB
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">
          {error}
        </div>
      )}

      {/* Description */}
      {description && <p className="text-sm text-gray-500">{description}</p>}
    </div>
  );
}
