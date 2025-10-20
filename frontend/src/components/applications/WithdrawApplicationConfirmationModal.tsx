import React, { useState } from 'react';
import { Button, Textarea, Label } from '@/components/ui';

interface Application {
  id: string;
  jobTitle: string;
  companyName: string;
  status: string;
}

interface WithdrawApplicationModalProps {
  isOpen: boolean;
  application: Application | null;
  onConfirm: (applicationId: string, reason?: string) => Promise<void>;
  onCancel: () => void;
}

export function WithdrawApplicationModal({
  isOpen,
  application,
  onConfirm,
  onCancel,
}: WithdrawApplicationModalProps) {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!application) return;

    setIsSubmitting(true);
    try {
      await onConfirm(application.id, reason.trim() || undefined);
      setReason('');
    } catch (error) {
      //handling is done in the parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setReason('');
    onCancel();
  };

  if (!isOpen || !application) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <svg
                className="w-6 h-6 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.502 0L4.314 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Withdraw Application</h3>
              <p className="text-sm text-gray-600">This action cannot be undone</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6">
            <p className="text-gray-700 mb-2">
              Are you sure you want to withdraw your application for:
            </p>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="font-medium text-gray-900">{application.jobTitle}</p>
              <p className="text-sm text-gray-600">{application.companyName}</p>
              <p className="text-xs text-gray-500 mt-1 capitalize">
                Current Status: {application.status}
              </p>
            </div>
          </div>

          {/* Reason (Optional) */}
          <div className="space-y-2 mb-6">
            <Label htmlFor="withdrawReason">Reason for withdrawal (optional)</Label>
            <Textarea
              id="withdrawReason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Accepted another offer, Changed mind about the position..."
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-gray-500">{reason.length}/500 characters</p>
          </div>

          {/* Warning */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <svg
                className="w-5 h-5 text-amber-600 mr-2 mt-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.502 0L4.314 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
              <div className="text-sm">
                <p className="font-medium text-amber-800">Important:</p>
                <ul className="text-amber-700 mt-1 space-y-1">
                  <li>• You will not be able to reapply for this position</li>
                  <li>• The employer will be notified of your withdrawal</li>
                  <li>• This action is permanent and cannot be reversed</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 border-t bg-gray-50 flex justify-end space-x-3">
          <Button type="button" variant="outline" onClick={handleCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isSubmitting ? 'Withdrawing...' : 'Withdraw Application'}
          </Button>
        </div>
      </div>
    </div>
  );
}
