'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LoadingSpinner,
  Badge,
} from '@/components/ui';
import { api } from '@/lib/api-utils';
import { useAuth } from '@/context/AuthContext';

import { useToast } from '@/hooks/useToast';
import {
  ApplicationStatusTracker,
  ApplicationHistoryTimeline,
  WithdrawApplicationModal,
} from '@/components/applications/';
import { applicationStatusEnum } from '@shared/schemas/application/applicationStatus';
import { ApplicationStats, ApplicationStatus } from '@/types';

interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  applicantName: string;
  applicantEmail: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  coverLetterUrl?: string;
  resumeUrl: string;
}

interface ApplicationWithHistory extends Application {
  statusHistory: Array<{
    status: string;
    date: string;
    note?: string;
  }>;
}

const statusesToShow = applicationStatusEnum.options.filter((status) => status !== 'rejected');

export default function MyApplicationsPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<ApplicationWithHistory | null>(
    null
  );
  const [withdrawModal, setWithdrawModal] = useState<{
    isOpen: boolean;
    application: Application | null;
  }>({
    isOpen: false,
    application: null,
  });
  const { toast } = useToast();

  useEffect(() => {
    const fetchApplications = async () => {
      if (!isAuthenticated) return;

      try {
        setLoading(true);
        const response = await api.get<Application[]>('/user/applications');
        setApplications(response);
      } catch (error: any) {
        console.error('Failed to fetch applications:', error);
        toast.show('Failed to load your applications', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [isAuthenticated]);

  const handleViewDetails = async (application: Application) => {
    try {
      //fetch detailed application with history
      const response = await api.get<ApplicationWithHistory>(
        `/applications/${application.id}/details`
      );
      setSelectedApplication(response);
    } catch (error: any) {
      console.error('Failed to fetch application details:', error);
      toast.show('Failed to load application details', 'error');
    }
  };

  const handleWithdrawApplication = (application: Application) => {
    setWithdrawModal({ isOpen: true, application });
  };

  const handleWithdrawConfirm = async (applicationId: string) => {
    try {
      await api.delete(`/applications/${applicationId}`);
      setApplications((prev) => prev.filter((app) => app.id !== applicationId));
      setWithdrawModal({ isOpen: false, application: null });
      toast.show('Application withdrawn successfully', 'success');
    } catch (error: any) {
      console.error('Failed to withdraw application:', error);
      toast.show('Failed to withdraw application', 'error');
    }
  };

  const getStatusColor = (status: ApplicationStatus) => {
    switch (status.toLowerCase()) {
      case 'applied':
        return 'bg-blue-100 text-blue-800';
      case 'reviewing':
        return 'bg-yellow-100 text-yellow-800';
      case 'interviewed':
        return 'bg-purple-100 text-purple-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'hired':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'withdrawn':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusCounts = () => {
    return applications.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  };

  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return null;

  const statusCounts = getStatusCounts();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">My Applications</h1>
              <p className="text-slate-600 mt-2">Track and manage your job applications</p>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold">{applications.length}</p>
                  <p className="text-sm text-slate-600">Total Applications</p>
                </div>
              </CardContent>
            </Card>
            {statusesToShow.map((status) => (
              <Card key={status}>
                <CardContent className="p-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{statusCounts[status] || 0}</p>
                    <p className="text-sm text-slate-600 capitalize">
                      {status === 'hired' ? 'Accepted' : status}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Applications List */}
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : applications.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="mx-auto w-24 h-24 text-gray-400 mb-4">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No applications yet</h3>
                <p className="text-slate-600 mb-6">
                  Start applying to jobs to see your applications here.
                </p>
                <Link href="/jobs">
                  <Button className="bg-slate-900 hover:bg-slate-800">Browse Jobs</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {applications.map((application) => (
                <Card
                  key={application.id}
                  className="hover:shadow-lg transition-shadow duration-200"
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{application.jobTitle}</CardTitle>
                        <p className="text-slate-600 font-medium mb-2">{application.companyName}</p>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span>Applied {formatDate(application.createdAt)}</span>
                          {application.updatedAt !== application.createdAt && (
                            <span>Updated {formatDate(application.updatedAt)}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={getStatusColor(application.status as ApplicationStatus)}>
                          {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                        </Badge>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetails(application)}
                          >
                            View Details
                          </Button>
                          {application.status === 'applied' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleWithdrawApplication(application)}
                              className="text-red-600 hover:text-red-700"
                            >
                              Withdraw
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-center">
                      <ApplicationStatusTracker status={application.status} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Application Details Modal */}
          {selectedApplication && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Application Details</h2>
                    <button
                      onClick={() => setSelectedApplication(null)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <svg
                        className="w-6 h-6"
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
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div>
                      <h3 className="text-lg font-semibold mb-4">Application Info</h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-slate-600">Position</p>
                          <p className="font-medium">{selectedApplication.jobTitle}</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600">Company</p>
                          <p className="font-medium">{selectedApplication.companyName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600">Status</p>
                          <Badge
                            className={getStatusColor(
                              selectedApplication.status as ApplicationStatus
                            )}
                          >
                            {selectedApplication.status.charAt(0).toUpperCase() +
                              selectedApplication.status.slice(1)}
                          </Badge>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600">Applied Date</p>
                          <p className="font-medium">{formatDate(selectedApplication.createdAt)}</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-4">Application History</h3>
                      <ApplicationHistoryTimeline history={selectedApplication.statusHistory} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Withdraw Application Modal */}
          <WithdrawApplicationModal
            isOpen={withdrawModal.isOpen}
            application={withdrawModal.application}
            onConfirm={handleWithdrawConfirm}
            onCancel={() => setWithdrawModal({ isOpen: false, application: null })}
          />
        </div>
      </div>
    </div>
  );
}
