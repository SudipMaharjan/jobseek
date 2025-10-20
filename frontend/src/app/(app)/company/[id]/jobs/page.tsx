'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button, Card, CardContent, CardHeader, CardTitle, LoadingSpinner } from '@/components/ui';
import { api } from '@/lib/api-utils';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/useToast';
import { Company, CompanyJob } from '@shared/interfaces';

export default function CompanyJobsPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const params = useParams();
  const { toast } = useToast();

  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<CompanyJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCompanyJobs = async () => {
      if (!params.id || !isAuthenticated) return;

      try {
        setLoading(true);
        setError(null);

        // Fetch company details
        const companyResponse = await api.get<Company>(`/company/${params.id}`);
        setCompany(companyResponse);

        // Fetch company jobs
        const jobsResponse = await api.get<CompanyJob[]>(`/company/${params.id}/jobs`);
        setJobs(jobsResponse);
      } catch (error: any) {
        console.error('Failed to fetch company jobs:', error);
        setError(error.message || 'Failed to load company jobs');
        toast.show('Failed to load company jobs', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyJobs();
  }, [params.id, isAuthenticated]);

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
      return;
    }

    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs((prev) => prev.filter((job) => job.id !== jobId));
      toast.show('Job deleted successfully', 'success');
    } catch (error: any) {
      console.error('Failed to delete job:', error);
      toast.show('Failed to delete job', 'error');
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatSalary = (salary?: string) => {
    return salary || 'Competitive salary';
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

  if (error || !company) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Company Not Found</h1>
          <p className="text-slate-600 mb-6">{error || 'Failed to load company details'}</p>
          <Link href="/company/manage">
            <Button>← Back to My Companies</Button>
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
            <Link href={`/company/${company.id}`}>
              <Button variant="ghost">← Back to {company.companyName}</Button>
            </Link>
          </div>

          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Jobs at {company.companyName}</h1>
              <p className="text-slate-600 mt-2">Manage job postings for {company.companyName}</p>
            </div>
            {company.isVerified && (
              <Link href="/company/jobs/post">
                <Button className="bg-slate-900 hover:bg-slate-800">+ Post New Job</Button>
              </Link>
            )}
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-2xl font-bold">{jobs.length}</p>
                  <p className="text-sm text-slate-600">Total Jobs</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-2xl font-bold">{jobs.length}</p>
                  <p className="text-sm text-slate-600">Active Jobs</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-2xl font-bold">
                    {
                      jobs.filter(
                        (job) =>
                          new Date(job.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                      ).length
                    }
                  </p>
                  <p className="text-sm text-slate-600">Posted This Week</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Jobs List */}
          {jobs.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="mx-auto w-24 h-24 text-gray-400 mb-4">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m-8 0V6a2 2 0 00-2 2v6m0 0v4a2 2 0 002 2h8a2 2 0 002-2v-4"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No jobs posted yet</h3>
                <p className="text-slate-600 mb-6">
                  {company.isVerified
                    ? 'Start by posting your first job to attract talented candidates.'
                    : 'Jobs can be posted once your company is verified.'}
                </p>
                {company.isVerified && (
                  <Link href="/company/jobs/post">
                    <Button className="bg-slate-900 hover:bg-slate-800">Post Your First Job</Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {jobs.map((job) => (
                <Card key={job.id} className="hover:shadow-lg transition-shadow duration-200">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{job.title}</CardTitle>
                        <div className="flex items-center gap-4 text-slate-600 mb-2">
                          <span className="text-sm">{job.workLocation}</span>
                          <span className="text-sm">{job.type}</span>
                          <span className="text-sm">{job.field}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span>Posted {formatDate(job.createdAt)}</span>
                          <span className="font-medium text-green-600">
                            {formatSalary(job.salary)}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Link href={`/jobs/${job.id}`}>
                          <Button variant="outline" size="sm">
                            View Public
                          </Button>
                        </Link>
                        <Link href={`/company/jobs/${job.id}/analytics`}>
                          <Button variant="outline" size="sm">
                            Analytics
                          </Button>
                        </Link>
                        <Link href={`/company/jobs/${job.id}/edit`}>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteJob(job.id)}
                          className="text-red-600 hover:text-red-700 hover:border-red-300"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700 line-clamp-2">{job.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
