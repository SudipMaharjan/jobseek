'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LoadingSpinner,
  Badge,
} from '@/components/ui';
import { api } from '@/lib/api-utils';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/useToast';

interface UserCompany {
  id: string;
  companyName: string;
  industry: string;
  location: string;
  isVerified: boolean;
  createdAt: string;
  websiteUrl?: string;
  description?: string;
}

export default function CompanyManagePage() {
  const { isLoading, isAuthenticated } = useAuth();
  const [companies, setCompanies] = useState<UserCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUserCompanies = async () => {
      if (!isAuthenticated) return;

      try {
        setLoading(true);
        setError(null);
        const response = await api.get<UserCompany[]>('/user/company');
        setCompanies(response);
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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">My Companies</h1>
              <p className="text-slate-600 mt-2">Manage your registered companies</p>
            </div>
            <Link href="/company/register">
              <Button className="bg-slate-900 hover:bg-slate-800">+ Register New Company</Button>
            </Link>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-2xl font-bold">{companies.length}</p>
                  <p className="text-sm text-slate-600">Total Companies</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-2xl font-bold">
                    {companies.filter((c) => c.isVerified).length}
                  </p>
                  <p className="text-sm text-slate-600">Verified Companies</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-2xl font-bold">
                    {companies.filter((c) => !c.isVerified).length}
                  </p>
                  <p className="text-sm text-slate-600">Pending Verification</p>
                </div>
              </CardContent>
            </Card>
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
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No companies yet</h3>
                <p className="text-slate-600 mb-6">Register your first company to get started.</p>
                <Link href="/company/register">
                  <Button className="bg-slate-900 hover:bg-slate-800">Register Company</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {companies.map((company) => (
                <Card key={company.id} className="hover:shadow-lg transition-shadow duration-200">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{company.companyName}</CardTitle>
                        <div className="flex items-center gap-4 text-sm text-slate-600 mb-3">
                          <span className="font-medium">{company.industry}</span>
                          <span>{company.location}</span>
                          <span>Registered {formatDate(company.createdAt)}</span>
                        </div>
                        <Badge
                          className={
                            company.isVerified
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }
                        >
                          {company.isVerified ? 'Verified' : 'Pending'}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/company/${company.id}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                        {company.isVerified && (
                          <>
                            <Link href={`/company/${company.id}/jobs`}>
                              <Button variant="outline" size="sm">
                                Manage Jobs
                              </Button>
                            </Link>
                            <Link href={`/company/${company.id}/applications`}>
                              <Button variant="outline" size="sm">
                                Manage Applications
                              </Button>
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  {company.description && (
                    <CardContent>
                      <p className="text-slate-700 line-clamp-2">{company.description}</p>
                      {company.websiteUrl && (
                        <a
                          href={company.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-sm mt-2 inline-block"
                        >
                          Visit Website →
                        </a>
                      )}
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
