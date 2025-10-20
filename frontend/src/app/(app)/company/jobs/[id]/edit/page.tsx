'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Textarea,
  LoadingSpinner,
} from '@/components/ui';
import { api } from '@/lib/api-utils';
import { useAuth } from '@/context/AuthContext';

import { useToast } from '@/hooks/useToast';
import { updateJobSchema, validateRequest } from '@shared/schemas';
import { Job } from '@/types/job';

interface JobEditData {
  title: string;
  companyName: string;
  description: string;
  workLocation: string;
  type: string;
  salary: string;
  field: string;
  requirements: string;
  responsibilities: string;
}

export default function JobEditPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<JobEditData>({
    title: '',
    companyName: '',
    description: '',
    workLocation: '',
    type: '',
    salary: '',
    field: '',
    requirements: '',
    responsibilities: '',
  });

  useEffect(() => {
    const fetchJob = async () => {
      if (!params.id || !isAuthenticated) return;

      try {
        setLoading(true);
        const response = await api.get<Job>(`/jobs/${params.id}`);
        setJob(response);

        // Populate form with existing data
        setFormData({
          title: response.title,
          companyName: response.companyName,
          description: response.description,
          workLocation: response.workLocation,
          type: response.type,
          salary: response.salary || '',
          field: response.field,
          requirements: response.requirements || '',
          responsibilities: response.responsibilities || '',
        });
      } catch (error: any) {
        console.error('Failed to fetch job:', error);
        toast.show('Failed to load job details', 'error');
        router.push('/company/jobs');
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [params.id, isAuthenticated]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Prepare data for validation (remove empty strings for optional fields)
    const dataToValidate = {
      ...formData,
      salary: formData.salary || undefined,
      requirements: formData.requirements || undefined,
      responsibilities: formData.responsibilities || undefined,
    };

    const validation = validateRequest(updateJobSchema, dataToValidate);
    if (!validation.success) {
      toast.show(validation.error, 'error');
      setIsSubmitting(false);
      return;
    }

    try {
      await api.put(`/jobs/${params.id}`, validation.data);
      toast.show('Job updated successfully!', 'success');
      router.push('/company/jobs');
    } catch (error: any) {
      console.error('Job update error:', error);
      toast.show(error.message || 'Failed to update job', 'error');
    } finally {
      setIsSubmitting(false);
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

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Job Not Found</h1>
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
        <div className="max-w-4xl mx-auto">
          {/* Navigation */}
          <div className="mb-6">
            <Link href="/company/jobs">
              <Button variant="ghost">← Back to Job Management</Button>
            </Link>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Edit Job</h1>
            <p className="text-slate-600">Update your job posting details</p>
          </div>

          {/* Edit Form */}
          <Card>
            <CardHeader>
              <CardTitle>Job Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Job Title */}
                  <div className="space-y-2">
                    <Label htmlFor="title">Job Title *</Label>
                    <Input
                      id="title"
                      name="title"
                      type="text"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., Senior Frontend Developer"
                    />
                  </div>

                  {/* Company Name (read-only for edit) */}
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company</Label>
                    <Input
                      id="companyName"
                      name="companyName"
                      type="text"
                      value={formData.companyName}
                      disabled
                      className="bg-slate-100"
                    />
                  </div>

                  {/* Work Location */}
                  <div className="space-y-2">
                    <Label htmlFor="workLocation">Work Location *</Label>
                    <Input
                      id="workLocation"
                      name="workLocation"
                      type="text"
                      value={formData.workLocation}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., Remote, Berlin, Germany"
                    />
                  </div>

                  {/* Job Type */}
                  <div className="space-y-2">
                    <Label htmlFor="type">Job Type *</Label>
                    <select
                      id="type"
                      name="type"
                      value={formData.type}
                      onChange={handleSelectChange}
                      required
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">Select job type</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Freelance">Freelance</option>
                      <option value="Internship">Internship</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Field */}
                  <div className="space-y-2">
                    <Label htmlFor="field">Field *</Label>
                    <select
                      id="field"
                      name="field"
                      value={formData.field}
                      onChange={handleSelectChange}
                      required
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">Select field</option>
                      <option value="Technology">Technology</option>
                      <option value="Design">Design</option>
                      <option value="Data Science">Data Science</option>
                      <option value="Product Management">Product Management</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Sales">Sales</option>
                      <option value="Project Management">Project Management</option>
                      <option value="Finance">Finance</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Education">Education</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Salary */}
                  <div className="space-y-2">
                    <Label htmlFor="salary">Salary Range</Label>
                    <Input
                      id="salary"
                      name="salary"
                      type="text"
                      value={formData.salary}
                      onChange={handleInputChange}
                      placeholder="e.g., €60,000 - €80,000"
                    />
                  </div>
                </div>

                {/* Job Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Job Description *</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                    placeholder="Provide a detailed description of the role..."
                    rows={6}
                  />
                </div>

                {/* Requirements */}
                <div className="space-y-2">
                  <Label htmlFor="requirements">Requirements</Label>
                  <Textarea
                    id="requirements"
                    name="requirements"
                    value={formData.requirements}
                    onChange={handleInputChange}
                    placeholder="List the required skills and qualifications..."
                    rows={4}
                  />
                </div>

                {/* Responsibilities */}
                <div className="space-y-2">
                  <Label htmlFor="responsibilities">Key Responsibilities</Label>
                  <Textarea
                    id="responsibilities"
                    name="responsibilities"
                    value={formData.responsibilities}
                    onChange={handleInputChange}
                    placeholder="Describe the main responsibilities..."
                    rows={4}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4 pt-6">
                  <Link href="/company/jobs">
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit" disabled={isSubmitting} className="px-8">
                    {isSubmitting ? 'Updating...' : 'Update Job'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
