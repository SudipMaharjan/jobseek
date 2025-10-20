'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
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

interface JobAnalytics {
  jobId: string;
  title: string;
  companyName: string;
  postedDate: string;
  totalApplications: number;
  applicationsByStatus: Record<string, number>;
  recentApplications: Array<{
    id: string;
    applicantName: string;
    applicantEmail: string;
    status: string;
    createdAt: string;
  }>;
  views: number;
  clickThroughRate: number;
}

export default function JobAnalyticsPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const params = useParams();
  const { toast } = useToast();

  const [analytics, setAnalytics] = useState<JobAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!params.id || !isAuthenticated) return;

      try {
        setLoading(true);
        setError(null);
        const response = await api.get<JobAnalytics>(`/company/jobs/${params.id}/analytics`);
        setAnalytics(response);
      } catch (error: any) {
        console.error('Failed to fetch job analytics:', error);
        setError(error.message || 'Failed to load analytics');
        toast.show('Failed to load job analytics', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [params.id, isAuthenticated]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'applied':
        return 'bg-blue-100 text-blue-800';
      case 'reviewing':
        return 'bg-yellow-100 text-yellow-800';
      case 'interviewed':
        return 'bg-purple-100 text-purple-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Analytics Not Available</h1>
          <p className="text-slate-600 mb-6">{error || 'Unable to load analytics for this job'}</p>
          <Link href="/company/jobs">
            <Button>← Back to Job Management</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Navigation */}
          <div className="mb-6">
            <Link href="/company/jobs">
              <Button variant="ghost">← Back to Job Management</Button>
            </Link>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{analytics.title}</h1>
            <div className="flex items-center gap-4 text-slate-600">
              <span className="font-medium">{analytics.companyName}</span>
              <span>Posted on {formatDate(analytics.postedDate)}</span>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Total Views</p>
                    <p className="text-2xl font-bold">{analytics.views.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Applications</p>
                    <p className="text-2xl font-bold">{analytics.totalApplications}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Conversion Rate</p>
                    <p className="text-2xl font-bold">{analytics.clickThroughRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Avg. Daily Views</p>
                    <p className="text-2xl font-bold">
                      {Math.round(
                        analytics.views /
                          Math.max(
                            1,
                            Math.ceil(
                              (Date.now() - new Date(analytics.postedDate).getTime()) /
                                (1000 * 60 * 60 * 24)
                            )
                          )
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Application Status Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Application Status Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(analytics.applicationsByStatus).length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-slate-500">No applications yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(analytics.applicationsByStatus).map(([status, count]) => (
                      <div key={status} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge className={getStatusColor(status)}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-slate-600">
                            {Math.round((count / analytics.totalApplications) * 100)}%
                          </span>
                          <span className="font-medium">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Applications */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Applications</CardTitle>
              </CardHeader>
              <CardContent>
                {analytics.recentApplications.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-slate-500">No applications yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {analytics.recentApplications.map((application) => (
                      <div
                        key={application.id}
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{application.applicantName}</p>
                          <p className="text-sm text-slate-600">{application.applicantEmail}</p>
                          <p className="text-xs text-slate-500">
                            {formatDate(application.createdAt)}
                          </p>
                        </div>
                        <Badge className={getStatusColor(application.status)}>
                          {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 flex justify-center gap-4">
            <Link href={`/jobs/${analytics.jobId}`}>
              <Button variant="outline">View Public Page</Button>
            </Link>
            <Link href={`/company/jobs/${analytics.jobId}/edit`}>
              <Button variant="outline">Edit Job</Button>
            </Link>
            <Button className="bg-slate-900 hover:bg-slate-800">Export Report</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
