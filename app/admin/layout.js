import { ToastProvider } from './_components/ui';

export const metadata = {
  title: 'Website admin',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}
