'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api-utils';
import { Button, Input, Label, Card, CardContent, CardHeader, CardTitle, Textarea } from '../ui';
import { JobPreview } from './JobPreview';
import { createJobSchema, validateRequest } from '@shared/schemas';
import { Company, JobPostingData } from '@shared/index';
import { useToast } from '@/hooks/useToast';

export default function JobPosting() {
  const [formData, setFormData] = useState<JobPostingData>({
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

  const [userCompanies, setUserCompanies] = useState<Company[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const { toast } = useToast();

  //fetch the companies for this authenticated user on component mount
  useEffect(() => {
    const fetchUserCompanies = async () => {
      try {
        setLoadingCompanies(true);
        const response = await api.get<Company[]>('/user/company');
        setUserCompanies(response);
      } catch (error) {
        console.error('Failed to fetch user companies:', error);
        setSubmitMessage(
          'Failed to load your companies. Please refresh the page or register a company first.'
        );
        toast.show('Failed to load your companies', 'error');
      } finally {
        setLoadingCompanies(false);
      }
    };

    fetchUserCompanies();
  }, []);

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

  const validateFormData = () => {
    //prep data for validation (remove empty strings for optional fields)
    const dataToValidate = {
      ...formData,
      salary: formData.salary || undefined,
      requirements: formData.requirements || undefined,
      responsibilities: formData.responsibilities || undefined,
    };

    const validation = validateRequest(createJobSchema, dataToValidate);
    if (!validation.success) {
      setSubmitMessage(validation.error);
      toast.show(validation.error, 'error');
      return null;
    }

    return validation.data;
  };

  const handlePreview = () => {
    const validatedData = validateFormData();
    if (validatedData) {
      setShowPreview(true);
      setSubmitMessage('');
    }
  };

  const handleFormSubmit = async () => {
    const validatedData = validateFormData();
    if (!validatedData) return;

    setIsSubmitting(true);

    try {
      const response = await api.post<{
        message: string;
        jobId: string;
      }>('/company/post', validatedData);

      toast.show(
        response.message || 'Job posted successfully! It will be reviewed and published shortly.',
        'success'
      );

      setSubmitMessage(
        response.message || 'Job posted successfully! It will be reviewed and published shortly.'
      );

      setFormData({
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

      setShowPreview(false);
    } catch (error) {
      console.error('Job posting error:', error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'An error occurred while posting the job. Please try again.';
      setSubmitMessage(errorMessage);
      toast.show(errorMessage, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = () => {
    return (
      formData.title.trim() &&
      formData.companyName.trim() &&
      formData.description.trim() &&
      formData.workLocation.trim() &&
      formData.type.trim() &&
      formData.field.trim()
    );
  };

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Post a New Job</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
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

              {/* Company Selection */}
              <div className="space-y-2">
                <Label htmlFor="companyName">Company *</Label>
                <select
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleSelectChange}
                  required
                  disabled={loadingCompanies}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">
                    {loadingCompanies ? 'Loading your companies...' : 'Select your company'}
                  </option>
                  {userCompanies
                    .filter((company) => company.isVerified)
                    .map((company) => (
                      <option key={company.id} value={company.companyName}>
                        {company.companyName}
                      </option>
                    ))}
                </select>
                {userCompanies.length === 0 && !loadingCompanies && (
                  <p className="text-sm text-gray-500">
                    No companies found. Please{' '}
                    <a href="/company/register" className="text-blue-500 underline">
                      register your company
                    </a>{' '}
                    first.
                  </p>
                )}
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
                placeholder="Provide a detailed description of the role, what the candidate will be doing, and what makes this opportunity exciting..."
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
                placeholder="List the required skills, qualifications, and experience. Separate each requirement with a comma."
                rows={4}
              />
              <p className="text-sm text-gray-500">
                e.g., 3+ years React experience, TypeScript proficiency, Experience with Node.js
              </p>
            </div>

            {/* Responsibilities */}
            <div className="space-y-2">
              <Label htmlFor="responsibilities">Key Responsibilities</Label>
              <Textarea
                id="responsibilities"
                name="responsibilities"
                value={formData.responsibilities}
                onChange={handleInputChange}
                placeholder="Describe the main responsibilities and day-to-day tasks. Separate each responsibility with a comma."
                rows={4}
              />
              <p className="text-sm text-gray-500">
                e.g., Develop web applications, Collaborate with design team, Code reviews
              </p>
            </div>

            {/* Submit Message */}
            {submitMessage && (
              <div
                className={`p-4 rounded-md ${
                  submitMessage.includes('error') ||
                  submitMessage.includes('required') ||
                  submitMessage.includes('Failed')
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-green-50 text-green-700 border border-green-200'
                }`}
              >
                {submitMessage}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFormData({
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
                  setSubmitMessage('');
                }}
              >
                Clear Form
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handlePreview}
                disabled={!isFormValid() || loadingCompanies}
                className="px-8 py-2"
              >
                Preview Job
              </Button>
              <Button
                type="button"
                onClick={handleFormSubmit}
                disabled={!isFormValid() || isSubmitting || loadingCompanies}
                className="px-8 py-2"
              >
                {isSubmitting ? 'Posting Job...' : 'Post Job'}
              </Button>
            </div>

            {/* Note */}
            <div className="text-sm text-gray-600 bg-blue-50 p-4 rounded-md">
              <p className="font-medium mb-1">Please note:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>All job postings are reviewed before being published</li>
                <li>The review process typically takes 1-2 hours</li>
                <li>You will receive an email notification once your job is live</li>
                <li>Make sure all information is accurate and professional</li>
                <li>Use the preview feature to see how your job will appear to candidates</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Job Preview Modal */}
      {showPreview && (
        <JobPreview
          jobData={formData}
          onClose={() => setShowPreview(false)}
          onConfirm={handleFormSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </>
  );
}
