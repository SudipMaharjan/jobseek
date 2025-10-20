import Link from 'next/link';
import { Button } from '@/components/ui';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="mb-8">
            <Link href="/">
              <Button variant="ghost" className="mb-4">
                ← Back to Home
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Terms of Service</h1>
            <p className="text-slate-600">Last updated: {new Date().toLocaleDateString()}</p>
          </div>

          <div className="prose prose-slate max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">1. Acceptance of Terms</h2>
              <p className="text-slate-700 leading-relaxed">
                By accessing and using JobSeek ("the Service"), you accept and agree to be bound by
                the terms and provision of this agreement. If you do not agree to abide by the
                above, please do not use this service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">
                2. Description of Service
              </h2>
              <p className="text-slate-700 leading-relaxed">
                JobSeek is a job search platform that connects job seekers with employers. We
                provide tools and services to help users find employment opportunities and allow
                employers to post job listings and find qualified candidates.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">3. User Accounts</h2>
              <p className="text-slate-700 leading-relaxed mb-3">
                To access certain features of our service, you must create an account. You agree to:
              </p>
              <ul className="list-disc list-inside text-slate-700 space-y-2 ml-4">
                <li>Provide accurate, current, and complete information</li>
                <li>Maintain and update your information to keep it accurate</li>
                <li>Maintain the security of your account</li>
                <li>Accept responsibility for all activities under your account</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">4. User Conduct</h2>
              <p className="text-slate-700 leading-relaxed mb-3">
                You agree not to use the service to:
              </p>
              <ul className="list-disc list-inside text-slate-700 space-y-2 ml-4">
                <li>Post false, misleading, or fraudulent information</li>
                <li>Violate any applicable laws or regulations</li>
                <li>Infringe on intellectual property rights</li>
                <li>Upload malicious code or spam content</li>
                <li>Harass or abuse other users</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">5. Privacy Policy</h2>
              <p className="text-slate-700 leading-relaxed">
                Your privacy is important to us. Please review our Privacy Policy, which also
                governs your use of the service, to understand our practices.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">
                6. Intellectual Property
              </h2>
              <p className="text-slate-700 leading-relaxed">
                The service and its original content, features, and functionality are and will
                remain the exclusive property of JobSeek and its licensors. The service is protected
                by copyright, trademark, and other laws.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">7. Termination</h2>
              <p className="text-slate-700 leading-relaxed">
                We may terminate or suspend your account and bar access to the service immediately,
                without prior notice or liability, under our sole discretion, for any reason
                whatsoever, including without limitation if you breach the Terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">8. Disclaimer</h2>
              <p className="text-slate-700 leading-relaxed">
                The information on this service is provided on an "as is" basis. To the fullest
                extent permitted by law, this company excludes all representations, warranties,
                conditions and terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">
                9. Limitation of Liability
              </h2>
              <p className="text-slate-700 leading-relaxed">
                In no event shall JobSeek, nor its directors, employees, partners, agents,
                suppliers, or affiliates, be liable for any indirect, incidental, special,
                consequential, or punitive damages arising from your use of the service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">10. Changes to Terms</h2>
              <p className="text-slate-700 leading-relaxed">
                We reserve the right to modify or replace these terms at any time. If a revision is
                material, we will provide at least 30 days notice prior to any new terms taking
                effect.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">11. Contact Information</h2>
              <p className="text-slate-700 leading-relaxed">
                If you have any questions about these Terms of Service, please contact us at
                legal@jobseek.com.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
