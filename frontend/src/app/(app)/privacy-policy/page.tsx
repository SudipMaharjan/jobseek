import Link from 'next/link';
import { Button } from '@/components/ui';

export default function PrivacyPage() {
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
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Privacy Policy</h1>
            <p className="text-slate-600">Last updated: {new Date().toLocaleDateString()}</p>
          </div>

          <div className="prose prose-slate max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">1. Introduction</h2>
              <p className="text-slate-700 leading-relaxed">
                JobSeek ("we," "our," or "us") is committed to protecting your privacy. This Privacy
                Policy explains how we collect, use, disclose, and safeguard your information when
                you use our job search platform.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">
                2. Information We Collect
              </h2>

              <div className="mb-4">
                <h3 className="text-lg font-medium text-slate-800 mb-2">Personal Information</h3>
                <p className="text-slate-700 leading-relaxed mb-3">
                  When you create an account through our OAuth providers (Google, Apple, GitHub,
                  LinkedIn), we may collect:
                </p>
                <ul className="list-disc list-inside text-slate-700 space-y-2 ml-4">
                  <li>Name and email address</li>
                  <li>Profile picture</li>
                  <li>Professional information (from LinkedIn)</li>
                  <li>Public repository information (from GitHub)</li>
                </ul>
              </div>

              <div className="mb-4">
                <h3 className="text-lg font-medium text-slate-800 mb-2">Usage Information</h3>
                <ul className="list-disc list-inside text-slate-700 space-y-2 ml-4">
                  <li>Job search queries and preferences</li>
                  <li>Application history and interactions</li>
                  <li>Website usage patterns and analytics</li>
                  <li>Device information and IP address</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">
                3. How We Use Your Information
              </h2>
              <p className="text-slate-700 leading-relaxed mb-3">
                We use the information we collect to:
              </p>
              <ul className="list-disc list-inside text-slate-700 space-y-2 ml-4">
                <li>Provide and maintain our job search services</li>
                <li>Match you with relevant job opportunities</li>
                <li>Communicate with you about your account and our services</li>
                <li>Improve our platform and user experience</li>
                <li>Ensure security and prevent fraud</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">4. Information Sharing</h2>
              <p className="text-slate-700 leading-relaxed mb-3">
                We may share your information with:
              </p>
              <ul className="list-disc list-inside text-slate-700 space-y-2 ml-4">
                <li>
                  <strong>Employers:</strong> When you apply for jobs or express interest
                </li>
                <li>
                  <strong>Service Providers:</strong> Third-party companies that help us operate our
                  platform
                </li>
                <li>
                  <strong>Legal Requirements:</strong> When required by law or to protect our rights
                </li>
                <li>
                  <strong>Business Transfers:</strong> In connection with mergers or acquisitions
                </li>
              </ul>
              <p className="text-slate-700 leading-relaxed mt-3">
                We do not sell your personal information to third parties.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">
                5. OAuth Data Collection
              </h2>
              <p className="text-slate-700 leading-relaxed mb-3">
                When you sign in with third-party providers, we collect only the minimum necessary
                information:
              </p>
              <ul className="list-disc list-inside text-slate-700 space-y-2 ml-4">
                <li>
                  <strong>Google:</strong> Basic profile information (name, email, profile picture)
                </li>
                <li>
                  <strong>LinkedIn:</strong> Professional profile, work experience, skills
                </li>
                <li>
                  <strong>GitHub:</strong> Public profile information and repository access
                </li>
                <li>
                  <strong>Apple:</strong> Email address and name (if shared)
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">6. Data Security</h2>
              <p className="text-slate-700 leading-relaxed">
                We implement appropriate technical and organizational security measures to protect
                your personal information against unauthorized access, alteration, disclosure, or
                destruction. However, no method of transmission over the internet is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">7. Data Retention</h2>
              <p className="text-slate-700 leading-relaxed">
                We retain your personal information for as long as your account is active or as
                needed to provide you services. We will retain and use your information as necessary
                to comply with legal obligations, resolve disputes, and enforce our agreements.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">8. Your Rights</h2>
              <p className="text-slate-700 leading-relaxed mb-3">You have the right to:</p>
              <ul className="list-disc list-inside text-slate-700 space-y-2 ml-4">
                <li>Access and update your personal information</li>
                <li>Delete your account and associated data</li>
                <li>Opt-out of marketing communications</li>
                <li>Request a copy of your data</li>
                <li>Withdraw consent for data processing</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">9. Cookies and Tracking</h2>
              <p className="text-slate-700 leading-relaxed">
                We use cookies and similar tracking technologies to enhance your experience, analyze
                usage patterns, and provide personalized content. You can control cookie settings
                through your browser preferences.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">10. Children's Privacy</h2>
              <p className="text-slate-700 leading-relaxed">
                Our service is not intended for children under 13 years of age. We do not knowingly
                collect personal information from children under 13. If you are a parent or guardian
                and believe your child has provided us with personal information, please contact us.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">
                11. International Data Transfers
              </h2>
              <p className="text-slate-700 leading-relaxed">
                Your information may be transferred to and processed in countries other than your
                country of residence. We ensure appropriate safeguards are in place to protect your
                personal information.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">
                12. Changes to This Privacy Policy
              </h2>
              <p className="text-slate-700 leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of any
                changes by posting the new Privacy Policy on this page and updating the "Last
                updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">13. Contact Us</h2>
              <p className="text-slate-700 leading-relaxed">
                If you have any questions about this Privacy Policy or our data practices, please
                contact us at:
              </p>
              <div className="mt-3 text-slate-700">
                <p>Email: privacy@jobseek.com</p>
                <p>Address: Kebab Haus, Darmstadt</p>
                <s></s>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
