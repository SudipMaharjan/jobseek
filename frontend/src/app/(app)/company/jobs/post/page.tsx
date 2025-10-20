import Link from 'next/link';
import { Button } from '@/components/ui';
import JobPosting from '@/components/company/JobPosting';

export default function JobPostingPage() {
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

          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Post a New Job</h1>
            <p className="text-gray-600">
              Create a compelling job listing to attract the best candidates for your team.
            </p>
          </div>

          {/* Job Posting Form */}
          <JobPosting />
        </div>
      </div>
    </div>
  );
}
