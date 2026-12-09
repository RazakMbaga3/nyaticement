import Link from 'next/link';

export const metadata = {
  title: 'Page not found',
  robots: { index: false },
};

const LINKS = [
  { href: '/products', label: 'Our cement products' },
  { href: '/distribution', label: 'Find a dealer' },
  { href: '/about/certifications', label: 'Certificates and test results' },
  { href: '/contact', label: 'Contact us' },
];

export default function NotFound() {
  return (
    <section className="bg-nyati-navy text-white">
      <div className="container mx-auto max-w-7xl px-6 py-24 lg:py-32">
        <p className="text-nyati-orange text-xs font-semibold tracking-[0.2em] uppercase mb-4">Error 404</p>
        <h1 className="text-4xl lg:text-6xl font-bold max-w-2xl leading-tight text-white">
          We couldn&apos;t find that page.
        </h1>
        <p className="mt-6 text-white/75 max-w-xl text-lg">
          The link may be out of date, or the page may have moved. These pages are a good place to start:
        </p>
        <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 border-t border-white/15">
          {LINKS.map(({ href, label }) => (
            <li key={href} className="border-b border-white/15 lg:border-r lg:last:border-r-0">
              <Link
                href={href}
                className="flex items-center justify-between gap-4 py-5 lg:px-5 font-medium text-white hover:text-nyati-orange focus-visible:text-nyati-orange transition-colors"
              >
                {label}
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/"
          className="inline-block mt-12 bg-nyati-orange text-nyati-navy font-semibold px-6 py-3 hover:bg-white transition-colors"
        >
          Back to the homepage
        </Link>
      </div>
    </section>
  );
}
