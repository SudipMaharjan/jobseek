'use client';

import { useState } from 'react';
import { api } from '@/lib/api-utils';
import { Button, Input, Label, Card, CardContent, CardHeader, CardTitle, Textarea } from '../ui';
import { CompanyRegistrationData } from '@shared/index';
import { convertFileToBase64 } from '@/lib/utils';

export default function CompanyRegistration() {
  const [formData, setFormData] = useState<CompanyRegistrationData>({
    companyName: '',
    websiteUrl: '',
    linkedinUrl: '',
    contactEmail: '',
    phoneNumber: '',
    description: '',
    industry: '',
    companySize: '',
    location: '',
    logo: null,
    isVerified: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const [fileError, setFileError] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      isVerified: false,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError('');
    setImagePreview(null);

    if (!file) {
      setFormData((prev) => ({
        ...prev,
        logo: null,
      }));
      return;
    }

    //validate file type being uploaded by the user (we are allowing only image files)
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];

    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    const isValidType = allowedTypes.includes(file.type);
    const isValidExtension = allowedExtensions.includes(fileExtension);

    if (!isValidType || !isValidExtension) {
      setFileError('Please upload a valid image file (JPG, PNG, GIF, or WebP)');
      e.target.value = '';
      return;
    }

    const maxSize = 10 * 1024 * 1024; //10MB in bytes
    if (file.size > maxSize) {
      setFileError('File size must be less than 10MB');
      e.target.value = '';
      return;
    }

    //if validation passes, set the file
    setFormData((prev) => ({
      ...prev,
      logo: file,
    }));

    //a small image preview to see during submission
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileRemove = () => {
    setFormData((prev) => ({
      ...prev,
      logo: null,
    }));
    setFileError('');
    setImagePreview(null);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      const dataToSend: any = {
        companyName: formData.companyName,
        websiteUrl: formData.websiteUrl,
        linkedinUrl: formData.linkedinUrl,
        contactEmail: formData.contactEmail,
        phoneNumber: formData.phoneNumber,
        description: formData.description,
        industry: formData.industry,
        companySize: formData.companySize,
        location: formData.location,
        isVerified: formData.isVerified,
        logo: null,
      };

      //convert logo to base64 if present
      if (formData.logo) {
        const base64Data = await convertFileToBase64(formData.logo);
        dataToSend.logo = {
          name: formData.logo.name,
          size: formData.logo.size,
          type: formData.logo.type,
          data: base64Data,
        };
      }

      const response = await api.post<{
        message: string;
        registrationId: string;
        status: string;
      }>('/company/register', dataToSend);

      setSubmitMessage(
        response.message ||
          'Registration submitted successfully! We will review your application and contact you within 2-3 business days.'
      );

      setFormData({
        companyName: '',
        websiteUrl: '',
        linkedinUrl: '',
        contactEmail: '',
        phoneNumber: '',
        description: '',
        industry: '',
        companySize: '',
        location: '',
        logo: null,
        isVerified: false,
      });
      setFileError('');
      setImagePreview(null);
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'An error occurred while submitting your registration. Please try again.';
      setSubmitMessage(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Company Information</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Company Name */}
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name *</Label>
              <Input
                id="companyName"
                name="companyName"
                type="text"
                value={formData.companyName}
                onChange={handleInputChange}
                required
                placeholder="Enter your company name"
              />
            </div>

            {/* Industry */}
            <div className="space-y-2">
              <Label htmlFor="industry">Industry *</Label>
              <Input
                id="industry"
                name="industry"
                type="text"
                value={formData.industry}
                onChange={handleInputChange}
                required
                placeholder="e.g., Technology, Healthcare, Finance"
              />
            </div>

            {/* Website URL */}
            <div className="space-y-2">
              <Label htmlFor="websiteUrl">Website URL *</Label>
              <Input
                id="websiteUrl"
                name="websiteUrl"
                type="url"
                value={formData.websiteUrl}
                onChange={handleInputChange}
                required
                placeholder="https://www.yourcompany.com"
              />
            </div>

            {/* LinkedIn URL */}
            <div className="space-y-2">
              <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
              <Input
                id="linkedinUrl"
                name="linkedinUrl"
                type="url"
                value={formData.linkedinUrl}
                onChange={handleInputChange}
                placeholder="https://www.linkedin.com/company/yourcompany"
              />
            </div>

            {/* Contact Email */}
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Contact Email *</Label>
              <Input
                id="contactEmail"
                name="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={handleInputChange}
                required
                placeholder="contact@yourcompany.com"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number *</Label>
              <Input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                required
                placeholder="+1 (555) 123-4567"
              />
            </div>

            {/* Company Size */}
            <div className="space-y-2">
              <Label htmlFor="companySize">Company Size</Label>
              <select
                id="companySize"
                name="companySize"
                value={formData.companySize}
                //@ts-ignore
                onChange={handleInputChange}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select company size</option>
                <option value="1-10">1-10 employees</option>
                <option value="11-50">11-50 employees</option>
                <option value="51-200">51-200 employees</option>
                <option value="201-500">201-500 employees</option>
                <option value="501-1000">501-1000 employees</option>
                <option value="1000+">1000+ employees</option>
              </select>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Input
                id="location"
                name="location"
                type="text"
                value={formData.location}
                onChange={handleInputChange}
                required
                placeholder="City, State/Country"
              />
            </div>
          </div>

          {/* Company Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Company Description *</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              placeholder="Tell us about your company, what you do, your mission, and what makes you unique..."
              rows={4}
            />
          </div>

          {/* Logo Upload */}
          <div className="space-y-2">
            <Label htmlFor="logo">Company Logo</Label>

            {formData.logo && imagePreview ? (
              <div className="flex items-start gap-3">
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Company logo preview"
                    className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={handleFileRemove}
                    className="absolute -top-1 -left-2 w-5 h-5 bg-red-400 text-white rounded-full hover:bg-red-600 flex items-center justify-center text-sm hover:font-bold"
                    aria-label="Remove file"
                  >
                    X
                  </button>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700">{formData.logo.name}</p>
                  <p className="text-xs text-gray-500">
                    {(formData.logo.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Input
                  id="logo"
                  name="logo"
                  type="file"
                  onChange={handleFileChange}
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  className="pb-4 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-orange-50 file:text-orange-600 hover:file:bg-orange-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
            )}

            {/* File Error Display */}
            {fileError && (
              <div className="p-3 rounded-md bg-red-50 text-red-700 border border-red-200 text-sm">
                {fileError}
              </div>
            )}

            <p className="text-sm text-gray-500">
              Upload your company logo (JPG, PNG, or GIF. Max 5MB)
            </p>
          </div>

          {/* Submit Message */}
          {submitMessage && (
            <div
              className={`p-4 rounded-md ${
                submitMessage.includes('error')
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-green-50 text-green-700 border border-green-200'
              }`}
            >
              {submitMessage}
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting} className="px-8 py-2">
              {isSubmitting ? 'Submitting...' : 'Submit Registration'}
            </Button>
          </div>

          {/* Note */}
          <div className="text-sm text-gray-600 bg-blue-50 p-4 rounded-md">
            <p className="font-medium mb-1">Please note:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>All companies must be verified before being allowed to post job listings</li>
              <li>The verification process typically takes 2-3 business days</li>
              <li>You will receive an email notification once your registration is approved</li>
              <li>
                Make sure all information is accurate as it will be displayed on your company
                profile
              </li>
            </ul>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
