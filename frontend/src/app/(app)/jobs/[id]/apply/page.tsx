'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, LoadingSpinner } from '@/components/ui';
import { JobApplicationForm } from '@/components/applications';
import { useAuth } from '@/context/AuthContext';

import { useToast } from '@/hooks/useToast';
import { api } from '@/lib/api-utils';
import { Job } from '@/types/job';

export default function JobApplyPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJob = async () => {
      if (!params.id) {
        setError('No job ID provided');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await api.get<Job>(`/jobs/${params.id}`);
        setJob(response);
      } catch (error) {
        console.error('Failed to fetch job:', error);
        setError('Failed to load job details');
        setJob(null);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [params.id]);

  const handleApplicationSuccess = () => {
    toast.show('Application submitted successfully!', 'success');
    router.push('/my-applications');
  };

  const handleCancel = () => {
    router.back();
  };

  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Please Log In</h1>
          <p className="text-slate-600 mb-6">You need to be logged in to apply for jobs.</p>
          <Link href="/auth/login">
            <Button>Login</Button>
          </Link>
        </div>
      </div>
    );
  }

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
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Job Not Found</h1>
          <p className="text-slate-600 mb-6">
            {error || "The job you're trying to apply for doesn't exist or has been removed."}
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
            <Link href={`/jobs/${job.id}`}>
              <Button variant="ghost">← Back to Job Details</Button>
            </Link>
          </div>

          {/* Job Application Form */}
          <JobApplicationForm
            jobId={job.id}
            jobTitle={job.title}
            companyName={job.companyName}
            onSuccess={handleApplicationSuccess}
            onCancel={handleCancel}
          />
        </div>
      </div>
    </div>
  );
}
