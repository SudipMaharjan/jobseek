'use client';

import { useState, useEffect } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  LoadingSpinner,
  Badge,
  Textarea,
} from '@/components/ui';
import { api } from '@/lib/api-utils';
import { useToast } from '@/hooks/useToast';
import {
  CompanyApplication,
  CompanyApplicationStats,
  CompanyApplicationFilters,
  ApplicationStatus,
  ApplicationStatusUpdate,
} from '@/types';
import { getFileUrl } from '@/lib/file-utils';

interface CompanyApplicationManagerProps {
  companyId: string;
}

export function CompanyApplicationManager({ companyId }: CompanyApplicationManagerProps) {
  const [applications, setApplications] = useState<CompanyApplication[]>([]);
  const [stats, setStats] = useState<CompanyApplicationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<CompanyApplicationFilters>({
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [selectedApplication, setSelectedApplication] = useState<CompanyApplication | null>(null);
  const [statusUpdateModal, setStatusUpdateModal] = useState<{
    isOpen: boolean;
    application: CompanyApplication | null;
  }>({
    isOpen: false,
    application: null,
  });
  const [statusUpdateData, setStatusUpdateData] = useState<ApplicationStatusUpdate>({
    status: 'applied',
    note: '',
  });
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchApplications();
    fetchStats();
  }, [companyId, filters]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.jobId) params.append('jobId', filters.jobId);
      if (filters.searchTerm) params.append('searchTerm', filters.searchTerm);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

      const queryString = params.toString();
      const endpoint = queryString
        ? `/company/${companyId}/applications?${queryString}`
        : `/company/${companyId}/applications`;

      const response = await api.get<CompanyApplication[]>(endpoint);
      setApplications(response);
    } catch (error: any) {
      console.error('Failed to fetch applications:', error);
      toast.show('Failed to load applications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get<CompanyApplicationStats>(
        `/company/${companyId}/applications/stats`
      );
      setStats(response);
    } catch (error: any) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleStatusUpdate = async () => {
    if (!statusUpdateModal.application) return;

    try {
      setIsUpdatingStatus(true);
      await api.put(`/applications/${statusUpdateModal.application.id}/status`, statusUpdateData);

      //update local state
      setApplications((prev) =>
        prev.map((app) =>
          app.id === statusUpdateModal.application!.id
            ? { ...app, status: statusUpdateData.status }
            : app
        )
      );

      setStatusUpdateModal({ isOpen: false, application: null });
      setStatusUpdateData({ status: 'applied', note: '' });
      toast.show('Application status updated successfully', 'success');

      //refresh stats
      fetchStats();
    } catch (error: any) {
      console.error('Failed to update status:', error);
      toast.show('Failed to update application status', 'error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const openStatusUpdateModal = (application: CompanyApplication) => {
    setStatusUpdateModal({ isOpen: true, application });
    setStatusUpdateData({ status: application.status, note: '' });
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: ApplicationStatus) => {
    switch (status) {
      case 'applied':
        return 'bg-blue-100 text-blue-800';
      case 'reviewing':
        return 'bg-yellow-100 text-yellow-800';
      case 'interviewed':
        return 'bg-purple-100 text-purple-800';
      case 'hired':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const statusOptions: ApplicationStatus[] = [
    'applied',
    'reviewing',
    'interviewed',
    'hired',
    'rejected',
  ];

  if (loading && applications.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-slate-600">Total</p>
              </div>
            </CardContent>
          </Card>
          {statusOptions.map((status) => (
            <Card key={status}>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold">{stats.byStatus[status] || 0}</p>
                  <p className="text-sm text-slate-600 capitalize">{status}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="searchTerm">Search</Label>
              <Input
                id="searchTerm"
                placeholder="Search by name or email..."
                value={filters.searchTerm || ''}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, searchTerm: e.target.value || undefined }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                value={filters.status || ''}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    status: (e.target.value as ApplicationStatus) || undefined,
                  }))
                }
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="">All Statuses</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sortBy">Sort By</Label>
              <select
                id="sortBy"
                value={filters.sortBy || 'createdAt'}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    sortBy: e.target.value as 'createdAt' | 'applicantName' | 'status',
                  }))
                }
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="createdAt">Application Date</option>
                <option value="applicantName">Applicant Name</option>
                <option value="status">Status</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sortOrder">Order</Label>
              <select
                id="sortOrder"
                value={filters.sortOrder || 'desc'}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    sortOrder: e.target.value as 'asc' | 'desc',
                  }))
                }
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Applications List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Applications ({applications.length})</h3>
        </div>

        {applications.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-slate-500">No applications found matching your filters.</p>
            </CardContent>
          </Card>
        ) : (
          applications.map((application) => (
            <Card key={application.id} className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg">{application.applicantName}</h4>
                    <p className="text-slate-600">{application.applicantEmail}</p>
                    {application.job && (
                      <p className="text-sm text-slate-500 mt-1">
                        Applied for: <span className="font-medium">{application.job.title}</span>
                      </p>
                    )}
                    <p className="text-xs text-slate-400 mt-2">
                      Applied {formatDate(application.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={getStatusColor(application.status)}>
                      {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                    </Badge>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedApplication(application)}
                      >
                        View Details
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openStatusUpdateModal(application)}
                      >
                        Update Status
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>

      {/* Application Details Modal */}
      {selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Application Details</h2>
                <button
                  onClick={() => setSelectedApplication(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold mb-2">Applicant Information</h3>
                <div className="space-y-2">
                  <p>
                    <span className="font-medium">Name:</span> {selectedApplication.applicantName}
                  </p>
                  <p>
                    <span className="font-medium">Email:</span> {selectedApplication.applicantEmail}
                  </p>
                  <p>
                    <span className="font-medium">Status:</span>
                    <Badge className={`ml-2 ${getStatusColor(selectedApplication.status)}`}>
                      {selectedApplication.status.charAt(0).toUpperCase() +
                        selectedApplication.status.slice(1)}
                    </Badge>
                  </p>
                  <p>
                    <span className="font-medium">Applied:</span>{' '}
                    {formatDate(selectedApplication.createdAt)}
                  </p>
                </div>
              </div>

              {selectedApplication.job && (
                <div>
                  <h3 className="font-semibold mb-2">Position Details</h3>
                  <div className="space-y-2">
                    <p>
                      <span className="font-medium">Job Title:</span>{' '}
                      {selectedApplication.job.title}
                    </p>
                    <p>
                      <span className="font-medium">Location:</span>{' '}
                      {selectedApplication.job.workLocation}
                    </p>
                    <p>
                      <span className="font-medium">Type:</span> {selectedApplication.job.type}
                    </p>
                    <p>
                      <span className="font-medium">Field:</span> {selectedApplication.job.field}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-2">Application Files</h3>
                <div className="space-y-2">
                  <div>
                    <a
                      href={getFileUrl(selectedApplication.resumeUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      View Resume
                    </a>
                  </div>
                  {selectedApplication.coverLetterUrl && (
                    <div>
                      <a
                        href={getFileUrl(selectedApplication.coverLetterUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline"
                      >
                        View Cover Letter
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Update Modal */}
      {statusUpdateModal.isOpen && statusUpdateModal.application && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Update Application Status</h2>
                <button
                  onClick={() => setStatusUpdateModal({ isOpen: false, application: null })}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm text-slate-600 mb-1">Applicant</p>
                <p className="font-medium">{statusUpdateModal.application.applicantName}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="newStatus">New Status</Label>
                <select
                  id="newStatus"
                  value={statusUpdateData.status}
                  onChange={(e) =>
                    setStatusUpdateData((prev) => ({
                      ...prev,
                      status: e.target.value as ApplicationStatus,
                    }))
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="statusNote">Note (optional)</Label>
                <Textarea
                  id="statusNote"
                  value={statusUpdateData.note || ''}
                  onChange={(e) =>
                    setStatusUpdateData((prev) => ({
                      ...prev,
                      note: e.target.value,
                    }))
                  }
                  placeholder="Add a note about this status change..."
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setStatusUpdateModal({ isOpen: false, application: null })}
                  disabled={isUpdatingStatus}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleStatusUpdate}
                  disabled={isUpdatingStatus}
                  className="bg-slate-900 hover:bg-slate-800"
                >
                  {isUpdatingStatus ? 'Updating...' : 'Update Status'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
