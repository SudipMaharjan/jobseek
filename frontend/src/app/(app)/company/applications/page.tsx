'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button, Card, CardContent, CardHeader, CardTitle, LoadingSpinner } from '@/components/ui';
import { api } from '@/lib/api-utils';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/useToast';
import { Company } from '@shared/interfaces';

export default function AllCompanyApplicationsPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUserCompanies = async () => {
      if (!isAuthenticated) return;

      try {
        setLoading(true);
        setError(null);
        const response = await api.get<Company[]>('/user/company');
        const verifiedCompanies = response.filter((company) => company.isVerified);
        setCompanies(verifiedCompanies);
      } catch (error: any) {
        console.error('Failed to fetch companies:', error);
        setError(error.message || 'Failed to load your companies');
        toast.show('Failed to load your companies', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchUserCompanies();
  }, [isAuthenticated]);

  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Manage Applications</h1>
              <p className="text-slate-600 mt-2">
                Review and manage job applications for your companies
              </p>
            </div>
          </div>

          {/* Companies List */}
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : error ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-red-600 mb-4">{error}</p>
                <Button onClick={() => window.location.reload()}>Try Again</Button>
              </CardContent>
            </Card>
          ) : companies.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="mx-auto w-24 h-24 text-gray-400 mb-4">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  No verified companies found
                </h3>
                <p className="text-slate-600 mb-6">
                  You need to have verified companies to manage applications.
                </p>
                <Link href="/company/register">
                  <Button className="bg-slate-900 hover:bg-slate-800">Register a Company</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {companies.map((company) => (
                <Card key={company.id} className="hover:shadow-lg transition-shadow duration-200">
                  <CardHeader>
                    <CardTitle className="text-lg">{company.companyName}</CardTitle>
                    <div className="text-sm text-slate-600">
                      <p>{company.industry}</p>
                      <p>{company.location}</p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                      {company.description}
                    </p>
                    <div className="space-y-2">
                      <Link href={`/company/${company.id}/applications`} className="block">
                        <Button className="w-full bg-slate-900 hover:bg-slate-800">
                          Manage Applications
                        </Button>
                      </Link>
                      <div className="grid grid-cols-2 gap-2">
                        <Link href={`/company/${company.id}`}>
                          <Button variant="outline" size="sm" className="w-full">
                            View Company
                          </Button>
                        </Link>
                        <Link href={`/company/${company.id}/jobs`}>
                          <Button variant="outline" size="sm" className="w-full">
                            View Jobs
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
