'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/useToast';
import { api } from '@/lib/api-utils';
import { Company, validateRequest } from '@shared/index';
import { updateCompanySchema, UpdateCompanyInput } from '@shared/index';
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

export default function CompanyEditPage() {
  const params = useParams();
  const router = useRouter();
  const { isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<UpdateCompanyInput>({
    companyName: '',
    websiteUrl: '',
    linkedinUrl: '',
    contactEmail: '',
    phoneNumber: '',
    description: '',
    industry: '',
    companySize: '',
    location: '',
    logoUrl: '',
    isVerified: false,
  });

  useEffect(() => {
    const fetchCompany = async () => {
      if (!params.id || !isAuthenticated) return;

      try {
        setLoading(true);
        const response = await api.get<Company>(`/user/companies/${params.id}`);
        setCompany(response);

        //populate form with existing data
        setFormData({
          companyName: response.companyName,
          websiteUrl: response.websiteUrl ?? '',
          linkedinUrl: response.linkedinUrl || '',
          contactEmail: response.contactEmail,
          phoneNumber: response.phoneNumber,
          description: response.description ?? '',
          industry: response.industry,
          companySize: response.companySize || '',
          location: response.location,
          logoUrl: response.logoUrl || '',
          isVerified: response.isVerified,
        });
      } catch (error: any) {
        console.error('Failed to fetch company:', error);
        setError(error.message || 'Failed to load company');
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, [params.id, isAuthenticated]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    //prepare data for validation (remove empty strings for optional fields)
    const dataToValidate = {
      ...formData,
      linkedinUrl: formData.linkedinUrl || undefined,
      companySize: formData.companySize || undefined,
      logoUrl: formData.logoUrl || undefined,
    };

    const validation = validateRequest(updateCompanySchema, dataToValidate);
    if (!validation.success) {
      toast.show(`${validation.error}`, 'error');
      setIsSubmitting(false);
      return;
    }

    try {
      await api.put(`/companies/${params.id}`, validation.data);
      toast.show('Company updated successfully!', 'success');
      router.push(`/company/${params.id}`);
    } catch (error: any) {
      console.error('Company update error:', error);
      toast.show(error.message || 'Failed to update company', 'error');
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

  if (error || !company) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Company Not Found</h1>
          <p className="text-slate-600 mb-6">{error || 'Failed to load company details'}</p>
          <Link href="/company/manage">
            <Button>← Back to My Companies</Button>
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
            <Link href={`/company/${company.id}`}>
              <Button variant="ghost">← Back to {company.companyName}</Button>
            </Link>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Edit Company</h1>
            <p className="text-slate-600">Update your company information</p>
          </div>

          {/* Edit Form */}
          <Card>
            <CardHeader>
              <CardTitle>Company Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Company Name & Industry */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name *</Label>
                    <Input
                      id="companyName"
                      name="companyName"
                      type="text"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      placeholder="Enter company name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry *</Label>
                    <Input
                      id="industry"
                      name="industry"
                      type="text"
                      value={formData.industry}
                      onChange={handleInputChange}
                      placeholder="e.g., Technology, Healthcare"
                      required
                    />
                  </div>
                </div>

                {/* Website & LinkedIn */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="websiteUrl">Website URL *</Label>
                    <Input
                      id="websiteUrl"
                      name="websiteUrl"
                      type="url"
                      value={formData.websiteUrl}
                      onChange={handleInputChange}
                      placeholder="https://www.company.com"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                    <Input
                      id="linkedinUrl"
                      name="linkedinUrl"
                      type="url"
                      value={formData.linkedinUrl}
                      onChange={handleInputChange}
                      placeholder="https://linkedin.com/company/..."
                    />
                  </div>
                </div>

                {/* Contact Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Contact Email *</Label>
                    <Input
                      id="contactEmail"
                      name="contactEmail"
                      type="email"
                      value={formData.contactEmail}
                      onChange={handleInputChange}
                      placeholder="contact@company.com"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number *</Label>
                    <Input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      placeholder="+1 (555) 123-4567"
                      required
                    />
                  </div>
                </div>

                {/* Location & Company Size */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      name="location"
                      type="text"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="City, State/Country"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companySize">Company Size</Label>
                    <Input
                      id="companySize"
                      name="companySize"
                      type="text"
                      value={formData.companySize}
                      onChange={handleInputChange}
                      placeholder="e.g., 1-10, 11-50, 51-200"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Company Description *</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Tell us about your company, what you do, and your mission..."
                    rows={4}
                    required
                    className="resize-none"
                  />
                </div>

                {/* Logo URL */}
                <div className="space-y-2">
                  <Label htmlFor="logoUrl">Logo URL</Label>
                  <Input
                    id="logoUrl"
                    name="logoUrl"
                    type="url"
                    value={formData.logoUrl}
                    onChange={handleInputChange}
                    placeholder="https://example.com/logo.png"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex gap-4 pt-6">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-slate-900 hover:bg-slate-800"
                  >
                    {isSubmitting ? 'Updating...' : 'Update Company'}
                  </Button>
                  <Link href={`/company/${company.id}`}>
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
