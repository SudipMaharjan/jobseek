import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './global.css';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { Navbar } from '@/components/layout';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'JobSeek - Find Your Dream Job',
  description:
    'Connect with top employers and discover opportunities that match your skills and ambitions.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ToastProvider>
          <AuthProvider>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
              <Navbar />
              <main>{children}</main>
            </div>
            <ToastContainer />
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
