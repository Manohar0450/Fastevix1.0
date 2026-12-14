import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';

export const metadata: Metadata = {
  title: 'Fastevix Solutions Private Limited — Enterprise Software Engineering',
  description: 'Custom Web, Mobile, Cloud, AI/ML, and Enterprise Systems built by Fastevix Solutions Private Limited.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#09090B] text-white antialiased selection:bg-red-600 selection:text-white">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
