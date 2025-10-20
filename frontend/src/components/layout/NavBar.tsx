'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/useToast';
import { api } from '@/lib/api-utils';

interface UserCompany {
  id: string;
  companyName: string;
}

export function Navbar() {
  const { isAuthenticated, isLoading, logout, user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userCompanies, setUserCompanies] = useState<UserCompany[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const fetchUserCompanies = async () => {
      if (!isAuthenticated) return;

      try {
        const response = await api.get<UserCompany[]>('/user/company');
        setUserCompanies(response);
      } catch (error) {
        //user might not have any companies, which is fine
        setUserCompanies([]);
      } finally {
        setCompaniesLoading(false);
      }
    };

    fetchUserCompanies();
  }, [isAuthenticated, companiesLoading]);

  const handleSignOut = () => {
    logout();
    toast.show('Signed out successfully', 'success');
    router.push('/auth/login');
  };

  //dont show navbar while loading or if not authenticated
  if (isLoading || !isAuthenticated) {
    return null;
  }

  const hasCompanies = userCompanies.length > 0;
  const isAdmin = user?.role === 'admin';

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold text-slate-900">JobSeek</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/jobs"
              className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
            >
              Browse Jobs
            </Link>
            <Link
              href="/saved-jobs"
              className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
            >
              Saved Jobs
            </Link>
            <Link
              href="/my-applications"
              className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
            >
              My Applications
            </Link>

            {/* Dynamic Company Link */}
            {hasCompanies ? (
              <Link
                href="/company/manage"
                className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
              >
                Manage Companies
              </Link>
            ) : (
              <Link
                href="/company/register"
                className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
              >
                Register Company
              </Link>
            )}

            {/* Admin Link */}
            {isAdmin && (
              <Link
                href="/admin"
                className="text-red-600 hover:text-red-700 font-medium transition-colors"
              >
                Admin
              </Link>
            )}
          </div>

          {/* Desktop User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/profile">
              <Button variant="ghost">Profile</Button>
            </Link>
            <Button onClick={handleSignOut} variant="outline">
              Sign Out
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-md text-slate-600 hover:text-slate-900 focus:outline-none"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-200">
            <div className="flex flex-col space-y-4">
              <Link
                href="/jobs"
                className="text-slate-600 hover:text-slate-900 font-medium transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Browse Jobs
              </Link>
              <Link
                href="/saved-jobs"
                className="text-slate-600 hover:text-slate-900 font-medium transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Saved Jobs
              </Link>
              <Link
                href="/my-applications"
                className="text-slate-600 hover:text-slate-900 font-medium transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                My Applications
              </Link>

              {/* Dynamic Company Link - Mobile */}
              {hasCompanies ? (
                <Link
                  href="/company/manage"
                  className="text-slate-600 hover:text-slate-900 font-medium transition-colors py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Manage Companies
                </Link>
              ) : (
                <Link
                  href="/company/register"
                  className="text-slate-600 hover:text-slate-900 font-medium transition-colors py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Register Company
                </Link>
              )}

              {/* Admin Link - Mobile */}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="text-red-600 hover:text-red-700 font-medium transition-colors py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Admin
                </Link>
              )}

              <div className="pt-4 border-t border-slate-200 flex flex-col space-y-2">
                <Link href="/profile" onClick={() => setIsMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">
                    Profile
                  </Button>
                </Link>
                <Button onClick={handleSignOut} variant="outline" className="w-full">
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
