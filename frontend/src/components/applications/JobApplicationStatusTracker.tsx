import React from 'react';
import { cn } from '@/lib/utils';

interface ApplicationStatusTrackerProps {
  status: string;
  className?: string;
}

interface StatusStep {
  id: string;
  label: string;
  description: string;
}

const statusSteps: StatusStep[] = [
  {
    id: 'applied',
    label: 'Applied',
    description: 'Your application has been submitted',
  },
  {
    id: 'reviewing',
    label: 'Under Review',
    description: 'Your application is being reviewed',
  },
  {
    id: 'interviewed',
    label: 'Interviewed',
    description: 'You have been interviewed',
  },
  {
    id: 'hired',
    label: 'Accepted',
    description: 'Congratulations! You got the job',
  },
];

export function ApplicationStatusTracker({ status, className }: ApplicationStatusTrackerProps) {
  const getCurrentStepIndex = () => {
    if (status === 'rejected' || status === 'withdrawn') {
      return -1; //special handling for negative statuses
    }
    return statusSteps.findIndex((step) => step.id === status);
  };

  const currentStepIndex = getCurrentStepIndex();
  const isRejected = status === 'rejected';
  const isWithdrawn = status === 'withdrawn';

  if (isRejected || isWithdrawn) {
    return (
      <div className={cn('w-full py-4', className)}>
        <div className="flex items-center justify-center p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="text-center">
            <div className="w-8 h-8 mx-auto mb-2 bg-red-100 rounded-full flex items-center justify-center">
              <svg
                className="w-4 h-4 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-red-800">
              {isRejected ? 'Application Rejected' : 'Application Withdrawn'}
            </p>
            <p className="text-xs text-red-600 mt-1">
              {isRejected
                ? 'Unfortunately, you were not selected for this position'
                : 'You have withdrawn your application'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('w-full py-4 ', className)}>
      <div className="flex items-center justify-between px-4">
        {statusSteps.map((step, index) => {
          const isCompleted = index <= currentStepIndex;
          const isCurrent = index === currentStepIndex;
          const isLast = index === statusSteps.length - 1;

          return (
            <div key={step.id} className="flex items-center flex-1">
              {/* Step Circle */}
              <div className="relative">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
                    isCompleted
                      ? 'bg-green-600 text-white'
                      : isCurrent
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                  )}
                >
                  {isCompleted && !isCurrent ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>

                {/* Step Label */}
                <div className="absolute top-10 left-1/2 transform -translate-x-1/2 text-center min-w-max">
                  <p
                    className={cn(
                      'text-xs font-medium',
                      isCompleted || isCurrent ? 'text-slate-900' : 'text-slate-500'
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 max-w-20 leading-tight">
                    {step.description}
                  </p>
                </div>
              </div>

              {/* Connection Line */}
              {!isLast && (
                <div className="flex-1 mx-4">
                  <div
                    className={cn(
                      'h-0.5 w-full transition-colors',
                      isCompleted ? 'bg-green-600' : 'bg-gray-200'
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Current Status Message */}
      <div className="mt-20 px-8 pt-8">
        {currentStepIndex >= 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
            <p className="text-sm font-medium text-blue-800">
              Current Status: {statusSteps[currentStepIndex]?.label}
            </p>
            <p className="text-xs text-blue-600 mt-1">
              {statusSteps[currentStepIndex]?.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
