'use client';

import { Suspense } from 'react';
import { useLanguage } from '@/app/contexts/LanguageContext';
import Navbar from './ui/navbar';
import Footer from './ui/footer';
import LoadingOverlay from './ui/LoadingOverlay';
import LoadingIndicator from './ui/LoadingIndicator';
import LanguageSwitcher from './ui/LanguageSwitcher';
import ScrollToTop from './ui/ScrollToTop';
import PageProgress from './ui/PageProgress';
import PageTransition from './ui/PageTransition';
import { usePathname } from 'next/navigation';

export default function ClientLayout({ children }) {
  const { isLoading } = useLanguage();
  const pathname = usePathname();
  
  // News article pages (/news/<numeric id>) render their own language switcher.
  // Category listings (/news/company, /news/csr, /news/products) do not, so
  // they must keep the global one.
  const isNewsArticlePage = !!pathname && /^\/news\/\d+\/?$/.test(pathname);

  // The content admin has its own full-screen layout.
  if (pathname && (pathname === '/admin' || pathname.startsWith('/admin/'))) {
    return <>{children}</>;
  }
  
  return (
    <>
      {isLoading && <LoadingOverlay />}
      {/* LoadingIndicator is itself the progress affordance, so it suspends
          to nothing rather than flashing a bare "Loading..." above the page. */}
      <Suspense fallback={null}>
        <LoadingIndicator />
      </Suspense>
      <PageProgress color="#F49545" height={3} showOnlyBelowFold={true} />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-nyati-orange focus:text-nyati-navy focus:px-4 focus:py-2 focus:font-semibold"
      >
        Skip to main content
      </a>
      <Navbar />
      {/* Fixed Language Switcher - don't show on news article pages */}
      {!isNewsArticlePage && (
        <div className="fixed lg:top-24 lg:right-4 top-16 right-2 z-50">
          <LanguageSwitcher />
        </div>
      )}
      
      <main id="main-content" tabIndex={-1} className="flex-grow w-full focus:outline-none">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
      <ScrollToTop />
    </>
  );
}
