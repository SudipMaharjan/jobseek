'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button, Card, CardContent, CardHeader, CardTitle, LoadingSpinner } from '@/components/ui';
import { api } from '@/lib/api-utils';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/useToast';
import { Heart } from 'lucide-react';
import { Job } from '@shared/interfaces';

export default function JobDetailPage() {
  const { isAuthenticated } = useAuth();
  const params = useParams();
  const { toast } = useToast();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isJobSaved, setIsJobSaved] = useState(false);
  const [savingJob, setSavingJob] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      if (!params.id) return;

      try {
        setLoading(true);
        setError(null);
        const response = await api.get<Job>(`/jobs/${params.id}`);
        setJob(response);
      } catch (error: any) {
        console.error('Failed to fetch job:', error);
        setError(error.message || 'Failed to load job details');
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [params.id]);

  useEffect(() => {
    const checkIfJobSaved = async () => {
      if (!isAuthenticated || !params.id) return;

      try {
        const savedJobs = (await api.get('/saved-jobs')) as Job[];
        const isSaved = savedJobs.some((savedJob: any) => savedJob.jobId === params.id);
        setIsJobSaved(isSaved);
      } catch (error) {
        //if we cant check saved status, its fine, just assume not saved
        setIsJobSaved(false);
      }
    };

    checkIfJobSaved();
  }, [isAuthenticated, params.id]);

  const handleSaveJob = async () => {
    if (!isAuthenticated || !params.id) return;

    try {
      setSavingJob(true);

      if (isJobSaved) {
        await api.delete(`/saved-jobs/${params.id}`);
        setIsJobSaved(false);
        toast.show('Job removed from saved jobs', 'success');
      } else {
        await api.post('/saved-jobs', { jobId: params.id });
        setIsJobSaved(true);
        toast.show('Job saved successfully', 'success');
      }
    } catch (error: any) {
      console.error('Failed to save/unsave job:', error);
      toast.show(error.message || 'Failed to save job', 'error');
    } finally {
      setSavingJob(false);
    }
  };

  const formatDate = (date: string | Date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatSalary = (salary?: string) => {
    return salary || 'Competitive salary';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">{error || 'Job not found'}</h1>
          <p className="text-slate-600 mb-6">
            {error || "The job you're looking for doesn't exist or has been removed."}
          </p>
          <Link href="/jobs">
            <Button>← Back to Jobs</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Navigation */}
          <div className="mb-6">
            <Link href="/jobs">
              <Button variant="ghost">← Back to Jobs</Button>
            </Link>
          </div>

          {/* Main Job Card */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="text-3xl mb-2">{job.title}</CardTitle>
                  <h2 className="text-xl text-slate-600 font-semibold mb-4">{job.companyName}</h2>

                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <span className="font-medium">{job.workLocation}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-medium">{job.type}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-medium">{job.field}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-medium text-green-600">{formatSalary(job.salary)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <Link href={`/jobs/${job.id}/apply`}>
                    <Button size="lg" className="bg-slate-900 hover:bg-slate-800">
                      Apply Now
                    </Button>
                  </Link>
                  {isAuthenticated && (
                    <Button
                      variant={isJobSaved ? 'default' : 'outline'}
                      size="lg"
                      onClick={handleSaveJob}
                      disabled={savingJob}
                      className={isJobSaved ? 'bg-red-600 hover:bg-red-700' : ''}
                    >
                      <Heart className={`h-4 w-4 mr-2 ${isJobSaved ? 'fill-current' : ''}`} />
                      {isJobSaved ? 'Saved' : 'Save Job'}
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="text-sm text-slate-500 mb-6">
                Posted on {formatDate(job.createdAt)}
                {job.updatedAt !== job.createdAt && (
                  <span> • Updated {formatDate(job.updatedAt)}</span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Job Details Grid */}
          <div className="grid gap-8 md:grid-cols-3">
            {/* Main Content */}
            <div className="md:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Job Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                    {job.description}
                  </p>
                </CardContent>
              </Card>

              {job.responsibilities && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Key Responsibilities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {job.responsibilities.split(', ').map((responsibility, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-slate-400 mt-1">•</span>
                          <span className="text-slate-700">{responsibility.trim()}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {job.requirements && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Requirements</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {job.requirements.split(', ').map((requirement, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-slate-400 mt-1">•</span>
                          <span className="text-slate-700">{requirement.trim()}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link href={`/jobs/${job.id}/apply`}>
                    <Button className="w-full bg-slate-900 hover:bg-slate-800">
                      Apply for this Job
                    </Button>
                  </Link>
                  {isAuthenticated && (
                    <Button
                      variant={isJobSaved ? 'default' : 'outline'}
                      className={`w-full ${isJobSaved ? 'bg-red-600 hover:bg-red-700' : ''}`}
                      onClick={handleSaveJob}
                      disabled={savingJob}
                    >
                      <Heart className={`h-4 w-4 mr-2 ${isJobSaved ? 'fill-current' : ''}`} />
                      {isJobSaved ? 'Saved' : 'Save Job'}
                    </Button>
                  )}
                  <Link href="/jobs">
                    <Button variant="ghost" className="w-full">
                      Browse More Jobs
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Job Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Industry</p>
                    <p className="text-sm text-slate-600">{job.field}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">Employment Type</p>
                    <p className="text-sm text-slate-600">{job.type}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">Location</p>
                    <p className="text-sm text-slate-600">{job.workLocation}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">Salary Range</p>
                    <p className="text-sm text-slate-600">{formatSalary(job.salary)}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
