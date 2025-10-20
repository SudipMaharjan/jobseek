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
import { Company, CompanyJob } from '@shared/interfaces';

export default function CompanyDetailPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const params = useParams();
  const { toast } = useToast();

  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<CompanyJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCompanyDetails = async () => {
      if (!params.id || !isAuthenticated) return;

      try {
        setLoading(true);
        setError(null);

        //fetch company details
        const companyResponse = await api.get<Company>(`/company/${params.id}`);
        setCompany(companyResponse);

        //fetch company jobs
        const jobsResponse = await api.get<CompanyJob[]>(`/company/${params.id}/jobs`);
        setJobs(jobsResponse);
      } catch (error: any) {
        console.error('Failed to fetch company details:', error);
        setError(error.message || 'Failed to load company details');
        toast.show('Failed to load company details', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyDetails();
  }, [params.id, isAuthenticated]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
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
          <p className="text-slate-600 mb-6">
            {error ||
              "The company you're looking for doesn't exist or you don't have access to it."}
          </p>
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
            <Link href="/company/manage">
              <Button variant="ghost">← Back to My Companies</Button>
            </Link>
          </div>

          {/* Company Header */}
          <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{company.companyName}</h1>
                <div className="flex items-center gap-4 text-slate-600 mb-4">
                  <span className="font-medium">{company.industry}</span>
                  <span>{company.location}</span>
                  {company.companySize && <span>{company.companySize}</span>}
                </div>
                <Badge
                  className={
                    company.isVerified
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }
                >
                  {company.isVerified ? 'Verified' : 'Pending Verification'}
                </Badge>
              </div>
              <div className="flex gap-3">
                {company.isVerified && (
                  <>
                    <Link href="/company/post">
                      <Button className="bg-slate-900 hover:bg-slate-800">Post New Job</Button>
                    </Link>
                    <Link href={`/company/${company.id}/applications`}>
                      <Button variant="outline">Manage Applications</Button>
                    </Link>
                  </>
                )}
                <Link href={`/company/${company.id}/edit`}>
                  <Button variant="outline">Edit Company</Button>
                </Link>
              </div>
            </div>

            {company.description && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-2">About</h3>
                <p className="text-slate-700 leading-relaxed">{company.description}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">Contact Information</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-slate-600">Email: </span>
                    <a
                      href={`mailto:${company.contactEmail}`}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      {company.contactEmail}
                    </a>
                  </div>
                  <div>
                    <span className="font-medium text-slate-600">Phone: </span>
                    <span className="text-slate-700">{company.phoneNumber}</span>
                  </div>
                  {company.websiteUrl && (
                    <div>
                      <span className="font-medium text-slate-600">Website: </span>
                      <a
                        href={company.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800"
                      >
                        {company.websiteUrl}
                      </a>
                    </div>
                  )}
                  {company.linkedinUrl && (
                    <div>
                      <span className="font-medium text-slate-600">LinkedIn: </span>
                      <a
                        href={company.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800"
                      >
                        View Profile
                      </a>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">Company Details</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-slate-600">Registered: </span>
                    <span className="text-slate-700">{formatDate(company.createdAt)}</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-600">Last Updated: </span>
                    <span className="text-slate-700">{formatDate(company.updatedAt)}</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-600">Active Jobs: </span>
                    <span className="text-slate-700">{jobs.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Company Jobs */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl">Active Job Listings</CardTitle>
                {company.isVerified && (
                  <Link href="/company/post">
                    <Button variant="outline">+ Post New Job</Button>
                  </Link>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {jobs.length === 0 ? (
                <div className="text-center py-8">
                  <div className="mx-auto w-16 h-16 text-gray-400 mb-4">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m-8 0V6a2 2 0 00-2 2v6m0 0v4a2 2 0 002 2h8a2 2 0 002-2v-4"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">No jobs posted yet</h3>
                  <p className="text-slate-600 mb-4">
                    {company.isVerified
                      ? 'Start by posting your first job to attract talented candidates.'
                      : 'Jobs can be posted once your company is verified.'}
                  </p>
                  {company.isVerified && (
                    <Link href="/company/post">
                      <Button className="bg-slate-900 hover:bg-slate-800">
                        Post Your First Job
                      </Button>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {jobs.map((job) => (
                    <div
                      key={job.id}
                      className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium text-slate-900 mb-1">{job.title}</h4>
                          <div className="flex items-center gap-3 text-sm text-slate-600 mb-2">
                            <span>{job.workLocation}</span>
                            <span>{job.type}</span>
                            <span>{job.field}</span>
                            {job.salary && <span className="text-green-600">{job.salary}</span>}
                          </div>
                          <p className="text-slate-700 text-sm line-clamp-2">{job.description}</p>
                          <p className="text-xs text-slate-500 mt-2">
                            Posted {formatDate(job.createdAt)}
                          </p>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <Link href={`/jobs/${job.id}`}>
                            <Button variant="outline" size="sm">
                              View
                            </Button>
                          </Link>
                          <Link href={`/company/jobs/${job.id}/edit`}>
                            <Button variant="outline" size="sm">
                              Edit
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
