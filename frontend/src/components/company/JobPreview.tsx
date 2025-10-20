'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button } from '@/components/ui';
import { JobPostingData } from '@shared/index';

interface JobPreviewProps {
  jobData: JobPostingData;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting?: boolean;
}

export function JobPreview({ jobData, onClose, onConfirm, isSubmitting = false }: JobPreviewProps) {
  const formatSalary = (salary: string) => {
    return salary || 'Competitive salary';
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Preview Header */}
        <div className="sticky top-0 bg-white border-b p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-900">Job Preview</h2>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 text-xl"
              aria-label="Close preview"
            >
              ×
            </button>
          </div>
          <p className="text-slate-600 mt-2">This is how your job will appear to candidates</p>
        </div>

        {/* Job Preview Content */}
        <div className="p-6">
          {/* Main Job Card */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="text-3xl mb-2">{jobData.title || 'Job Title'}</CardTitle>
                  <h2 className="text-xl text-slate-600 font-semibold mb-4">
                    {jobData.companyName || 'Company Name'}
                  </h2>

                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <span className="font-medium">{jobData.workLocation || 'Location'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-medium">{jobData.type || 'Job Type'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-medium">{jobData.field || 'Field'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-medium text-green-600">
                        {formatSalary(jobData.salary)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <Button size="lg" className="bg-slate-900 hover:bg-slate-800">
                    Apply Now
                  </Button>
                  {/* removed save job button from preview since this is just a preview */}
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="text-sm text-slate-500 mb-6">Posted on {formatDate(new Date())}</div>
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
                    {jobData.description || 'Job description will appear here...'}
                  </p>
                </CardContent>
              </Card>

              {jobData.responsibilities && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Key Responsibilities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {jobData.responsibilities.split(', ').map((responsibility, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-slate-400 mt-1">•</span>
                          <span className="text-slate-700">{responsibility.trim()}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {jobData.requirements && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Requirements</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {jobData.requirements.split(', ').map((requirement, index) => (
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
                  <CardTitle className="text-lg">Job Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="text-sm font-medium text-slate-500">Location</div>
                    <div className="font-medium">{jobData.workLocation || 'Location'}</div>
                  </div>

                  <div>
                    <div className="text-sm font-medium text-slate-500">Employment Type</div>
                    <div className="font-medium">{jobData.type || 'Job Type'}</div>
                  </div>

                  <div>
                    <div className="text-sm font-medium text-slate-500">Industry</div>
                    <div className="font-medium">{jobData.field || 'Field'}</div>
                  </div>

                  <div>
                    <div className="text-sm font-medium text-slate-500">Salary Range</div>
                    <div className="font-medium text-green-600">{formatSalary(jobData.salary)}</div>
                  </div>

                  <div>
                    <div className="text-sm font-medium text-slate-500">Posted</div>
                    <div className="font-medium">{formatDate(new Date())}</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Share this Job</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Copy Link
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      Share
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Preview Footer */}
        <div className="sticky bottom-0 bg-white border-t p-6">
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={onClose}>
              Edit Job
            </Button>
            <Button
              onClick={onConfirm}
              disabled={isSubmitting}
              className="bg-slate-900 hover:bg-slate-800"
            >
              {isSubmitting ? 'Publishing...' : 'Publish Job'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
