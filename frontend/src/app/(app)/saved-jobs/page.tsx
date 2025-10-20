'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, Button, LoadingSpinner } from '@/components/ui';
import { api } from '@/lib/api-utils';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/useToast';
import { MapPin, Briefcase, DollarSign, Clock, Heart } from 'lucide-react';
import { SavedJob } from '@shared/interfaces';

export default function SavedJobsPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchSavedJobs = async () => {
      if (!isAuthenticated) return;

      try {
        setLoading(true);
        setError(null);
        const response = await api.get<SavedJob[]>('/saved-jobs');
        setSavedJobs(response);
      } catch (error: any) {
        console.error('Failed to fetch saved jobs:', error);
        setError(error.message || 'Failed to fetch saved jobs');
        toast.show('Failed to load saved jobs', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchSavedJobs();
  }, [isAuthenticated]);

  const handleUnsaveJob = async (jobId: string) => {
    try {
      await api.delete(`/saved-jobs/${jobId}`);
      setSavedJobs((prev) => prev.filter((savedJob) => savedJob.jobId !== jobId));
      toast.show('Job removed from saved jobs', 'success');
    } catch (error: any) {
      console.error('Failed to unsave job:', error);
      toast.show(error.message || 'Failed to unsave job', 'error');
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

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
            <p className="text-slate-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Saved Jobs</h1>
            <p className="text-slate-600">
              Jobs you've bookmarked for later review ({savedJobs.length} jobs)
            </p>
          </div>

          {/* Empty State */}
          {savedJobs.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <div className="max-w-md mx-auto">
                  <div className="text-slate-400 mb-4">
                    <Briefcase className="h-16 w-16 mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">No saved jobs yet</h3>
                  <p className="text-slate-600 mb-6">
                    Start browsing jobs and save the ones you're interested in to see them here.
                  </p>
                  <Link href="/jobs">
                    <Button className="bg-slate-900 hover:bg-slate-800">Browse Jobs</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Jobs Grid */
            <div className="grid gap-6">
              {savedJobs.map((savedJob) => (
                <Card key={savedJob.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">
                          <Link
                            href={`/jobs/${savedJob.job.id}`}
                            className="hover:text-slate-700 transition-colors"
                          >
                            {savedJob.job.title}
                          </Link>
                        </CardTitle>
                        <p className="text-lg font-medium text-slate-700 mb-3">
                          {savedJob.job.companyName}
                        </p>

                        <div className="flex flex-wrap gap-4 text-sm text-slate-600 mb-4">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{savedJob.job.workLocation}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Briefcase className="h-4 w-4" />
                            <span>{savedJob.job.type}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="font-medium">{savedJob.job.field}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            <span className="font-medium text-green-600">
                              {formatSalary(savedJob.job.salary)}
                            </span>
                          </div>
                        </div>

                        <p className="text-slate-700 line-clamp-2 mb-4">
                          {savedJob.job.description}
                        </p>

                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Clock className="h-4 w-4" />
                          <span>Posted {formatDate(savedJob.job.createdAt)}</span>
                          <span>•</span>
                          <span>Saved {formatDate(savedJob.createdAt)}</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 ml-6">
                        <Link href={`/jobs/${savedJob.job.id}`}>
                          <Button size="lg" className="bg-slate-900 hover:bg-slate-800 w-full">
                            View Details
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="lg"
                          onClick={() => handleUnsaveJob(savedJob.job.id)}
                          className="w-full text-red-600 hover:text-red-700 hover:border-red-300"
                        >
                          <Heart className="h-4 w-4 mr-2 fill-current" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
