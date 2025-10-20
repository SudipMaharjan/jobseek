import React from 'react';
import { cn } from '@/lib/utils';

interface HistoryItem {
  status: string;
  date: string;
  note?: string;
}

interface ApplicationHistoryTimelineProps {
  history: HistoryItem[];
  className?: string;
}

export function ApplicationHistoryTimeline({
  history,
  className,
}: ApplicationHistoryTimelineProps) {
  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'applied':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
        );
      case 'reviewing':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
          </svg>
        );
      case 'interviewed':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        );
      case 'accepted':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'rejected':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        );
      case 'withdrawn':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
            />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'applied':
        return 'text-blue-600 bg-blue-100';
      case 'reviewing':
        return 'text-yellow-600 bg-yellow-100';
      case 'interviewed':
        return 'text-purple-600 bg-purple-100';
      case 'accepted':
        return 'text-green-600 bg-green-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      case 'withdrawn':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  };

  const formatStatus = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (!history || history.length === 0) {
    return (
      <div className={cn('p-4 text-center text-gray-500', className)}>
        <p className="text-sm">No history available</p>
      </div>
    );
  }

  //sort history by date (most recent first)
  const sortedHistory = [...history].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className={cn('relative', className)}>
      <div className="space-y-4">
        {sortedHistory.map((item, index) => {
          const { date, time } = formatDate(item.date);
          const isLast = index === sortedHistory.length - 1;

          return (
            <div key={index} className="relative flex items-start">
              {/* Timeline Line */}
              {!isLast && <div className="absolute left-4 top-8 w-0.5 h-full bg-gray-200" />}

              {/* Status Icon */}
              <div
                className={cn(
                  'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center relative z-10',
                  getStatusColor(item.status)
                )}
              >
                {getStatusIcon(item.status)}
              </div>

              {/* Content */}
              <div className="flex-1 ml-4 pb-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-gray-900">{formatStatus(item.status)}</h4>
                  <div className="text-xs text-gray-500 text-right">
                    <div>{date}</div>
                    <div>{time}</div>
                  </div>
                </div>

                {item.note && <p className="text-sm text-gray-600 mt-1">{item.note}</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Timeline Summary */}
      <div className="mt-6 p-3 bg-gray-50 rounded-lg">
        <div className="text-xs text-gray-600">
          <p className="font-medium">Application Timeline</p>
          <p className="mt-1">
            Started {formatDate(sortedHistory[sortedHistory.length - 1]?.date).date} •{' '}
            {sortedHistory.length} status update{sortedHistory.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>
    </div>
  );
}
