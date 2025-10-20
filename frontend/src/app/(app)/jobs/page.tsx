'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  LoadingSpinner,
} from '@/components/ui';
import { api } from '@/lib/api-utils';
import { Job } from '@/types/job';
import { useAuth } from '@/context/AuthContext';

interface JobsResponse {
  jobs: Job[];
  total: number;
  filters: {
    field?: string | null;
    type?: string | null;
    location?: string | null;
  };
}

export default function JobsPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedField, setSelectedField] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedField) params.append('field', selectedField);
      if (selectedType) params.append('type', selectedType);
      if (selectedLocation) params.append('location', selectedLocation);

      const queryString = params.toString();
      const endpoint = queryString ? `/jobs?${queryString}` : '/jobs';

      const response = await api.get<JobsResponse>(endpoint);
      setJobs(response.jobs);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [selectedField, selectedType, selectedLocation]);

  //filter jobs based on search term (client-side)
  const filteredJobs = jobs.filter(
    (job) =>
      job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatSalary = (salary?: string) => {
    return salary || 'Competitive salary';
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return null;

  return (
    <div>
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Find Your Dream Job</h1>
              <p className="text-slate-600 mt-2">Discover opportunities that match your skills</p>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search jobs, companies, or keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-12 text-base"
                />
              </div>
              <Button size="lg" className="bg-slate-900 hover:bg-slate-800">
                Search Jobs
              </Button>
            </div>

            {/* Filter Options */}
            <div className="flex flex-wrap gap-4">
              <select
                value={selectedField}
                onChange={(e) => setSelectedField(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
              >
                <option value="">All Fields</option>
                <option value="Technology">Technology</option>
                <option value="Design">Design</option>
                <option value="Data Science">Data Science</option>
                <option value="Product Management">Product Management</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Project Management">Project Management</option>
              </select>

              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
              >
                <option value="">All Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Freelance">Freelance</option>
              </select>

              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
              >
                <option value="">All Locations</option>
                <option value="Remote">Remote</option>
                <option value="Berlin">Berlin</option>
                <option value="Munich">Munich</option>
                <option value="Hamburg">Hamburg</option>
                <option value="Frankfurt">Frankfurt</option>
                <option value="Cologne">Cologne</option>
                <option value="Stuttgart">Stuttgart</option>
                <option value="Düsseldorf">Düsseldorf</option>
                <option value="Hannover">Hannover</option>
              </select>

              {(selectedField || selectedType || selectedLocation) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedField('');
                    setSelectedType('');
                    setSelectedLocation('');
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <p className="text-slate-600">
            {loading ? 'Loading...' : `${filteredJobs.length} jobs found`}
          </p>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-slate-200 rounded"></div>
                    <div className="h-3 bg-slate-200 rounded w-5/6"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-slate-900 mb-2">No jobs found</h3>
            <p className="text-slate-600">Try adjusting your search criteria or filters.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job) => (
              <Card key={job.id} className="hover:shadow-lg transition-shadow duration-200">
                <CardHeader>
                  <CardTitle className="text-lg">{job.title}</CardTitle>
                  <div className="space-y-1">
                    <p className="text-slate-600 font-medium">{job.companyName}</p>
                    <div className="flex flex-wrap gap-2 text-sm text-slate-500">
                      <span>{job.workLocation}</span>
                      <span>{job.type}</span>
                      <span>{job.field}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 mb-4 line-clamp-3">{job.description}</p>

                  <div className="space-y-2 mb-4">
                    <div className="text-sm">
                      <span className="font-medium text-green-600">{formatSalary(job.salary)}</span>
                    </div>
                    <div className="text-xs text-slate-500">Posted {formatDate(job.createdAt)}</div>
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/jobs/${job.id}`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        View Details
                      </Button>
                    </Link>
                    <Link href={`/jobs/${job.id}/apply`} className="flex-1">
                      <Button className="w-full bg-slate-900 hover:bg-slate-800">Apply Now</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Load More Button (for pagination later on) */}
        {!loading && filteredJobs.length > 0 && (
          <div className="text-center mt-12">
            <Button variant="outline" size="lg">
              Load More Jobs
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
