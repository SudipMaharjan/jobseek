import React, { useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Textarea,
} from '@/components/ui';
import { FileUpload } from './FileUpload';
import { api } from '@/lib/api-utils';
import { useToast } from '@/hooks/useToast';
import { createApplicationSchema, validateRequest } from '@shared/schemas';
import Link from 'next/link';

interface JobApplicationFormProps {
  jobId: string;
  jobTitle: string;
  companyName: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface ApplicationFormData {
  applicantName: string;
  applicantEmail: string;
  coverLetter: string;
  resume: File | null;
  coverLetterFile: File | null;
}

interface FileUploadResponse {
  filename: string;
  path: string;
}

export function JobApplicationForm({
  jobId,
  jobTitle,
  companyName,
  onSuccess,
  onCancel,
}: JobApplicationFormProps) {
  const [formData, setFormData] = useState<ApplicationFormData>({
    applicantName: '',
    applicantEmail: '',
    coverLetter: '',
    resume: null,
    coverLetterFile: null,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    resume?: number;
    coverLetter?: number;
  }>({});
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (field: 'resume' | 'coverLetterFile') => (file: File | null) => {
    setFormData((prev) => ({
      ...prev,
      [field]: file,
    }));
  };

  const uploadFile = async (file: File, fileType: 'resume' | 'coverLetter'): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileType', fileType);

    try {
      setUploadProgress((prev) => ({ ...prev, [fileType]: 0 }));

      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('AWE_accessToken')}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to upload ${fileType}`);
      }

      const uploadResult: FileUploadResponse = await response.json();
      setUploadProgress((prev) => ({ ...prev, [fileType]: 100 }));

      return uploadResult.path;
    } catch (error) {
      setUploadProgress((prev) => ({ ...prev, [fileType]: undefined }));
      throw error;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      //validate required fields first
      if (!formData.resume) {
        toast.show('Resume is required', 'error');
        setIsSubmitting(false);
        return;
      }

      if (!formData.coverLetter.trim() && !formData.coverLetterFile) {
        toast.show('Cover letter is required (either text or file)', 'error');
        setIsSubmitting(false);
        return;
      }

      //upload files
      toast.show('Uploading files...', 'info', { dismissDuration: 0 });

      let resumeUrl = '';
      let coverLetterUrl = '';

      //upload resume
      try {
        resumeUrl = await uploadFile(formData.resume, 'resume');
      } catch (error: any) {
        toast.show(`Resume upload failed: ${error.message}`, 'error');
        setIsSubmitting(false);
        return;
      }

      //upload cover letter file if provided
      if (formData.coverLetterFile) {
        try {
          coverLetterUrl = await uploadFile(formData.coverLetterFile, 'coverLetter');
        } catch (error: any) {
          toast.show(`Cover letter upload failed: ${error.message}`, 'error');
          setIsSubmitting(false);
          return;
        }
      } else if (formData.coverLetter.trim()) {
        //create a text file for the cover letter text
        const coverLetterBlob = new Blob([formData.coverLetter], { type: 'text/plain' });
        const coverLetterFile = new File([coverLetterBlob], 'cover-letter.txt', {
          type: 'text/plain',
        });

        try {
          coverLetterUrl = await uploadFile(coverLetterFile, 'coverLetter');
        } catch (error: any) {
          toast.show(`Cover letter upload failed: ${error.message}`, 'error');
          setIsSubmitting(false);
          return;
        }
      }

      //submit application with file URLs
      toast.show('Submitting application...', 'info', { dismissDuration: 0 });

      const submitData = {
        jobId,
        applicantName: formData.applicantName,
        applicantEmail: formData.applicantEmail,
        resumeUrl,
        coverLetterUrl: coverLetterUrl || undefined,
        status: 'applied',
      };

      const validation = validateRequest(createApplicationSchema, submitData);
      if (!validation.success) {
        toast.show(validation.error, 'error');
        setIsSubmitting(false);
        return;
      }

      await api.post('/applications', validation.data);
      toast.show('Application submitted successfully!', 'success');

      setUploadProgress({});

      onSuccess?.();
    } catch (error: any) {
      console.error('Application submission error:', error);
      toast.show(error.message || 'Failed to submit application', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = () => {
    return (
      formData.applicantName.trim() &&
      formData.applicantEmail.trim() &&
      formData.resume &&
      (formData.coverLetter.trim() || formData.coverLetterFile)
    );
  };

  const getUploadStatus = (fileType: 'resume' | 'coverLetter') => {
    const progress = uploadProgress[fileType];
    if (progress === undefined) return null;
    if (progress === 100) return 'completed';
    return 'uploading';
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">Apply for {jobTitle}</CardTitle>
        <p className="text-slate-600">at {companyName}</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="applicantName">Full Name *</Label>
              <Input
                id="applicantName"
                name="applicantName"
                type="text"
                value={formData.applicantName}
                onChange={handleInputChange}
                required
                placeholder="Enter your full name"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="applicantEmail">Email Address *</Label>
              <Input
                id="applicantEmail"
                name="applicantEmail"
                type="email"
                value={formData.applicantEmail}
                onChange={handleInputChange}
                required
                placeholder="Enter your email address"
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Resume Upload */}
          <div className="space-y-2">
            <FileUpload
              id="resume"
              label="Resume"
              accept=".pdf,.doc,.docx"
              maxSizeMb={5}
              required
              value={formData.resume}
              onChange={handleFileChange('resume')}
              placeholder="Upload your resume (PDF, DOC, DOCX)"
              description="Upload your most recent resume highlighting your relevant experience and skills."
              disabled={isSubmitting}
            />
            {getUploadStatus('resume') === 'uploading' && (
              <div className="text-sm text-blue-600">Uploading resume...</div>
            )}
            {getUploadStatus('resume') === 'completed' && (
              <div className="text-sm text-green-600">✓ Resume uploaded successfully</div>
            )}
          </div>

          {/* Cover Letter */}
          <div className="space-y-4">
            <Label>Cover Letter *</Label>
            <p className="text-sm text-gray-600">
              You can either write your cover letter below or upload a file.
            </p>

            {/* Cover Letter Text */}
            <div className="space-y-2">
              <Label htmlFor="coverLetter">Write Cover Letter</Label>
              <Textarea
                id="coverLetter"
                name="coverLetter"
                value={formData.coverLetter}
                onChange={handleInputChange}
                placeholder="Write your cover letter here..."
                rows={8}
                className="resize-none"
                disabled={isSubmitting}
              />
            </div>

            {/* OR Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">OR</span>
              </div>
            </div>

            {/* Cover Letter File Upload */}
            <div className="space-y-2">
              <FileUpload
                id="coverLetterFile"
                label="Upload Cover Letter File"
                accept=".pdf,.doc,.docx"
                maxSizeMb={5}
                value={formData.coverLetterFile}
                onChange={handleFileChange('coverLetterFile')}
                placeholder="Upload your cover letter (PDF, DOC, DOCX)"
                description="Upload a separate cover letter file if you prefer."
                disabled={isSubmitting}
              />
              {getUploadStatus('coverLetter') === 'uploading' && (
                <div className="text-sm text-blue-600">Uploading cover letter...</div>
              )}
              {getUploadStatus('coverLetter') === 'completed' && (
                <div className="text-sm text-green-600">✓ Cover letter uploaded successfully</div>
              )}
            </div>
          </div>

          {/* Application Note */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">Application Information</h3>
                <div className="mt-2 text-sm text-blue-700">
                  <ul className="list-disc list-inside space-y-1">
                    <li>Your files will be securely uploaded and stored</li>
                    <li>Your application will be reviewed by the hiring team</li>
                    <li>You'll receive an email confirmation once submitted</li>
                    <li>
                      You can track your application status in{' '}
                      <Link
                        href="/my-applications"
                        className="text-blue-600 hover:text-blue-800 underline"
                      >
                        My Applications
                      </Link>
                    </li>{' '}
                    <li>Ensure all information is accurate before submitting</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={!isFormValid() || isSubmitting} className="px-8">
              {isSubmitting ? 'Submitting Application...' : 'Submit Application'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
