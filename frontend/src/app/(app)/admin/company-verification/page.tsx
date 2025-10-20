'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  LoadingSpinner,
  Badge,
} from '@/components/ui';
import { api } from '@/lib/api-utils';
import { useToast } from '@/hooks/useToast';
import { Company } from '@shared/interfaces';
import { CompanyStatus } from '@/types';

export default function CompanyVerificationPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifyingIds, setVerifyingIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<CompanyStatus>('all');

  //redirect if not admin
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/auth/login');
      } else if (!user || user.role !== 'admin') {
        router.push('/unauthorized');
      }
    }
  }, [isLoading, isAuthenticated, user]);

  const fetchAllCompanies = async () => {
    try {
      setLoading(true);
      const allCompanies = await api.get<Company[]>('/admin/companies/all');
      setCompanies(allCompanies);
    } catch (error) {
      console.error('Failed to fetch companies:', error);
      toast.show('Failed to fetch companies', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCompany = async (companyId: string) => {
    try {
      setVerifyingIds((prev) => new Set(prev).add(companyId));

      await api.put(`/admin/companies/${companyId}/verify`, {});

      toast.show('Company verified successfully', 'success');

      //update the company in the list
      setCompanies((prev) =>
        prev.map((company) =>
          company.id === companyId ? { ...company, isVerified: true } : company
        )
      );
    } catch (error) {
      console.error('Failed to verify company:', error);
      toast.show('Failed to verify company', 'error');
    } finally {
      setVerifyingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(companyId);
        return newSet;
      });
    }
  };

  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.role === 'admin') {
      fetchAllCompanies();
    }
  }, [isLoading, isAuthenticated, user]);

  //filter companies based on active tab
  const filteredCompanies = companies.filter((company) => {
    switch (activeTab) {
      case 'verified':
        return company.isVerified;
      case 'pending':
        return !company.isVerified;
      case 'all':
      default:
        return true;
    }
  });

  const getCompanyCounts = () => {
    const total = companies.length;
    const verified = companies.filter((c) => c.isVerified).length;
    const pending = companies.filter((c) => !c.isVerified).length;
    return { total, verified, pending };
  };

  const { total, verified, pending } = getCompanyCounts();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !user || user.role !== 'admin') {
    return null; //will redirect
  }

  const tabs = [
    { id: 'all' as CompanyStatus, label: 'All', count: total },
    { id: 'verified' as CompanyStatus, label: 'Verified', count: verified },
    { id: 'pending' as CompanyStatus, label: 'Pending', count: pending },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Company Management</h1>
        <p className="text-gray-600 mt-2">Manage company verification status across the platform</p>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </nav>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            {activeTab === 'all' && 'All Companies'}
            {activeTab === 'verified' && 'Verified Companies'}
            {activeTab === 'pending' && 'Pending Company Registrations'}
            <Badge variant="secondary">{filteredCompanies.length} companies</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {activeTab === 'all' && 'No companies found'}
                {activeTab === 'verified' && 'No verified companies'}
                {activeTab === 'pending' && 'No pending company registrations'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredCompanies.map((company) => (
                <div
                  key={company.id}
                  className="border rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <Link
                        href={`/company/${company.id}`}
                        className="text-xl font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        {company.companyName}
                      </Link>
                      <p className="text-gray-600">{company.industry}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={company.isVerified ? 'default' : 'outline'}
                        className={
                          company.isVerified
                            ? 'bg-green-100 text-green-800 border-green-200'
                            : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                        }
                      >
                        {company.isVerified ? 'Verified' : 'Pending Review'}
                      </Badge>
                      {!company.isVerified && (
                        <Button
                          onClick={() => handleVerifyCompany(company.id)}
                          disabled={verifyingIds.has(company.id)}
                          className="bg-green-600 hover:bg-green-700"
                          size="sm"
                        >
                          {verifyingIds.has(company.id) ? 'Verifying...' : 'Verify'}
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Contact Email</p>
                      <p className="text-gray-900">{company.contactEmail}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Website</p>
                      <p className="text-gray-900">
                        {company.websiteUrl ? (
                          <a
                            href={company.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800"
                          >
                            {company.websiteUrl}
                          </a>
                        ) : (
                          'Not provided'
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Registration Date</p>
                      <p className="text-gray-900">
                        {new Date(company.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-500 mb-1">Description</p>
                    <p className="text-gray-900 text-sm leading-relaxed">
                      {company.description || 'No description provided'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
