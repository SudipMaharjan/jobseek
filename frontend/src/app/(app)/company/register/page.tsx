import CompanyRegistration from '@/components/company/CompanyRegistration';

export default function CompanyRegisterPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Company Registration</h1>
          <p className="text-gray-600">
            Register your company to post job listings. All companies are verified before approval.
          </p>
        </div>

        <CompanyRegistration />
      </div>
    </div>
  );
}
