// Central SEO data: one place for the site URL, per-page titles and
// descriptions, and the organisation details used in structured data.
// Pages are client components (they switch language in the browser), so their
// metadata is exported from a small server layout.js next to each page.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.lakecement.co.tz').replace(/\/$/, '');
export const SITE_NAME = 'Nyati Cement';
export const DEFAULT_OG_IMAGE = '/images/og/nyati-cement-og.jpg';

const PAGES = {
  '/': {
    title: 'Nyati Cement | Strong, Durable Cement Made in Tanzania',
    description:
      'Nyati Cement by Lake Cement Ltd: TBS-certified Super 42, Duramax 42, Premium OPC and Max 32 cement, made at our integrated plant in Kimbiji, Dar es Salaam.',
  },
  '/products': {
    title: 'Super 42, Duramax 42, Max 32 & Premium OPC',
    description:
      'Compare Nyati Super 42, Duramax 42, Premium OPC and Max 32 cement for precast, ready-mix, structural and masonry work in Tanzania, with grade specifications.',
  },
  // /about itself permanently redirects here (next.config.mjs), so it has no entry.
  '/about/about-us': {
    title: 'About Lake Cement Ltd: Story, Mission, Values',
    description:
      'The story, mission, vision and values of Lake Cement Ltd, maker of Nyati Cement, trusted by engineers, contractors and home builders across Tanzania.',
  },
  '/about/plant': {
    title: 'Our Cement Plant in Kimbiji, Dar es Salaam',
    description:
      'Inside the Nyati Cement plant in Kimbiji, Kigamboni: integrated clinker production, vertical roller mill, five-stage preheater and 10 MW captive power plant.',
  },
  '/about/certifications': {
    title: 'ISO, TBS and Cement Test Certificates',
    description:
      'Download Lake Cement ISO 9001, ISO 14001 and ISO 45001 certificates, the TBS licence, current cement test certificates, business licences and the MSDS.',
  },
  '/about/brochure': {
    title: 'Company Brochure (Download)',
    description:
      'Download the Nyati Cement brochure: the Lake Cement Ltd company profile, Kimbiji plant, cement grades and specifications, quality control and certifications.',
  },
  '/about/csr': {
    title: 'Corporate Social Responsibility',
    description:
      'How Lake Cement supports the communities around Kimbiji and Kigamboni through education, health, infrastructure and environmental projects.',
  },
  '/about/code-of-conduct': {
    title: 'Code of Conduct and Business Ethics',
    description:
      'The Lake Cement Ltd Code of Conduct for directors and senior management: conflicts of interest, confidentiality, legal compliance, workplace health and safety.',
  },
  '/quality-control': {
    title: 'Cement Quality Control and Testing',
    description:
      'How every bag of Nyati Cement is tested: XRF analysis, hourly sampling, automated process control and compliance with Tanzania Bureau of Standards requirements.',
  },
  '/distribution': {
    title: 'Find a Dealer or Become a Distributor',
    description:
      'Find Nyati Cement dealers across Tanzania, call our sales hotline, or apply to become an authorised Nyati Cement distributor in your region today.',
  },
  '/sustainability': {
    title: 'Sustainability and Environment',
    description:
      'How Lake Cement cuts energy use and emissions at the Nyati Cement plant: vertical roller mill, five-stage preheater, FBC boiler, bag filters and surface mining.',
  },
  '/careers': {
    title: 'Careers at Lake Cement',
    description:
      'Build your career with Lake Cement Ltd, maker of Nyati Cement, in Dar es Salaam. Learn about our culture and benefits, and send your CV to our recruitment team.',
  },
  '/tenders': {
    title: 'Tenders and Public Notices',
    description:
      'Current tenders, procurement notices and announcements from Lake Cement Ltd, maker of Nyati Cement, with closing dates and documents to download.',
  },
  '/contact': {
    title: 'Contact Lake Cement: Sales and Head Office',
    description:
      'Contact Lake Cement Ltd: head office in Dar es Salaam, the Kimbiji plant, and regional sales contacts for Nyati Cement across Tanzania.',
  },
  '/news': {
    title: 'Lake Cement News and Updates',
    description: 'The latest news from Lake Cement and Nyati Cement: company announcements, community projects, events and product updates.',
  },
  '/news/company': {
    title: 'Company News',
    description:
      'Company announcements, industry events and visits to our Kimbiji plant: the latest corporate news from Lake Cement Ltd, maker of Nyati Cement in Tanzania.',
  },
  '/news/csr': {
    title: 'Community and CSR News',
    description:
      'Stories from Lake Cement community work in Kigamboni and across Tanzania: blood donation drives, school support, tree planting and infrastructure projects.',
  },
  '/news/products': {
    title: 'Product News',
    description: 'Product launches, packaging updates and technical news about Nyati Cement.',
  },
  '/blog': {
    title: 'Construction Guides and Cement Tips',
    description:
      'Practical guides from Nyati Cement on cement grades, concrete curing, water-cement ratio, rainy-season construction and building a durable home.',
  },
};

/** Metadata object for a static route listed in PAGES. */
export function pageMetadata(path) {
  const page = PAGES[path];
  if (!page) throw new Error(`No SEO entry for ${path}`);
  return buildMetadata({ path, ...page, absoluteTitle: path === '/' });
}

/** Shared builder, also used by blog posts and news articles. */
export function buildMetadata({ path, title, description, image, type = 'website', absoluteTitle = false, publishedTime }) {
  const images = [{ url: image || DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: title }];
  // Titles are always absolute: Next only applies the root title template one
  // level down, so nested pages (e.g. /about/plant) would otherwise lose it.
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: SITE_NAME,
      title,
      description,
      images,
      locale: 'en_TZ',
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, images: images.map((i) => i.url) },
  };
}

export const STATIC_ROUTES = Object.keys(PAGES);

export const ORGANIZATION_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Lake Cement Ltd',
      alternateName: 'Nyati Cement',
      url: SITE_URL,
      logo: `${SITE_URL}/images/favicon/web-app-manifest-512x512.png`,
      email: 'info@lakecement.co.tz',
      telephone: '+255 22 2139610',
      slogan: 'HUSHIKA HARAKA HUDUMU ZAIDI',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'First Floor, ATC House, Plot 773/40, Ohio Street',
        postOfficeBoxNumber: '40707',
        addressLocality: 'Dar es Salaam',
        addressCountry: 'TZ',
      },
      sameAs: [
        'https://www.facebook.com/profile.php?id=61577876604777',
        'https://www.instagram.com/lake_cement_ltd',
        'https://www.linkedin.com/company/lake-cement-ltd',
        'https://www.youtube.com/@NyatiCement-LakeCementLtd',
      ],
      contactPoint: [
        { '@type': 'ContactPoint', contactType: 'sales', telephone: '+255 658 888 999', email: 'sales@lakecement.co.tz', areaServed: 'TZ', availableLanguage: ['English', 'Swahili'] },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: ['en', 'sw'],
    },
  ],
};
