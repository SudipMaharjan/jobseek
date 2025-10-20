'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button, LoadingSpinner } from '@/components/ui';
import { CompanyApplicationManager } from '@/components/company/CompanyApplicationManager';
import { api } from '@/lib/api-utils';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/useToast';
import { Company } from '@shared/interfaces';

export default function CompanyApplicationsPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const params = useParams();
  const { toast } = useToast();

  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCompany = async () => {
      if (!params.id || !isAuthenticated) return;

      try {
        setLoading(true);
        setError(null);
        const response = await api.get<Company>(`/company/${params.id}`);
        setCompany(response);
      } catch (error: any) {
        console.error('Failed to fetch company:', error);
        setError(error.message || 'Failed to load company details');
        toast.show('Failed to load company details', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, [params.id, isAuthenticated]);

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

  if (!company.isVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Company Not Verified</h1>
          <p className="text-slate-600 mb-6">
            This company needs to be verified before you can manage applications.
          </p>
          <Link href={`/company/${company.id}`}>
            <Button>← Back to Company Details</Button>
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
            <Link href={`/company/${company.id}`}>
              <Button variant="ghost">← Back to {company.companyName}</Button>
            </Link>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Application Management</h1>
            <p className="text-slate-600">
              Review and manage job applications for {company.companyName}
            </p>
          </div>

          {/* Application Manager Component */}
          <CompanyApplicationManager companyId={company.id} />
        </div>
      </div>
    </div>
  );
}
