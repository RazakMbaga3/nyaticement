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
      'Nyati Cement by Lake Cement Ltd: TBS-certified Super 42.5R, Duramax 42.5N, Premium OPC and Max 32.5N cement, made at our integrated plant in Kimbiji, Dar es Salaam.',
  },
  '/products': {
    title: 'Cement Products: Super 42.5R, Duramax 42.5N, Premium OPC, Max 32.5N',
    description:
      'Compare Nyati Cement grades and find the right one for precast, ready-mix, structural, masonry and general construction work. Specifications and TBS requirements for each grade.',
  },
  '/about': {
    title: 'About Lake Cement',
    description:
      'Lake Cement Ltd manufactures Nyati Cement at a fully integrated plant in Kimbiji, Dar es Salaam, with its own limestone mines, clinker production and 10 MW captive power plant.',
  },
  '/about/about-us': {
    title: 'About Us: Our Story, Mission and Values',
    description:
      'The story, mission, vision and values of Lake Cement Ltd, maker of Nyati Cement, trusted by engineers, contractors and home builders across Tanzania.',
  },
  '/about/plant': {
    title: 'Our Plant in Kimbiji, Dar es Salaam',
    description:
      'Inside the Nyati Cement plant in Kigamboni: integrated mining, clinkerisation, vertical roller mill with five-stage preheater, 10 MW captive power and automated packing.',
  },
  '/about/certifications': {
    title: 'Certifications, Test Certificates and Awards',
    description:
      'Download Lake Cement ISO 9001, ISO 14001 and ISO 45001 certificates, the TBS licence, current cement test certificates, business licences and the MSDS.',
  },
  '/about/brochure': {
    title: 'Company Brochure',
    description:
      'Download the Nyati Cement brochure: our company, plant, product specifications, quality systems, distribution network and major projects.',
  },
  '/about/csr': {
    title: 'Corporate Social Responsibility',
    description:
      'How Lake Cement supports the communities around Kimbiji and Kigamboni through education, health, infrastructure and environmental projects.',
  },
  '/about/code-of-conduct': {
    title: 'Code of Conduct',
    description:
      'The standards of business conduct that guide Lake Cement Ltd employees, partners and suppliers, and how we ensure legal and ethical compliance.',
  },
  '/quality-control': {
    title: 'Quality Control',
    description:
      'How every bag of Nyati Cement is tested: XRF analysis, hourly sampling, automated process control and compliance with Tanzania Bureau of Standards requirements.',
  },
  '/distribution': {
    title: 'Distribution and Becoming a Dealer',
    description:
      'Find Nyati Cement across Tanzania, order bulk cement by bulker for large projects, or apply to become an authorised Nyati Cement distributor.',
  },
  '/sustainability': {
    title: 'Sustainability',
    description:
      'Lake Cement’s commitments to energy efficiency, emissions control, tree planting and responsible quarrying at the Nyati Cement plant.',
  },
  '/careers': {
    title: 'Careers at Lake Cement',
    description: 'Build your career with Lake Cement Ltd, maker of Nyati Cement. Explore our culture, benefits and current openings.',
  },
  '/contact': {
    title: 'Contact Us',
    description:
      'Contact Lake Cement Ltd: head office in Dar es Salaam, the Kimbiji plant, and regional sales contacts for Nyati Cement across Tanzania.',
  },
  '/news': {
    title: 'News and Updates',
    description: 'The latest news from Lake Cement and Nyati Cement: company announcements, community projects, events and product updates.',
  },
  '/news/company': {
    title: 'Company News',
    description: 'Company announcements and corporate updates from Lake Cement Ltd, maker of Nyati Cement.',
  },
  '/news/csr': {
    title: 'Community and CSR News',
    description: 'Stories from Lake Cement’s community and corporate social responsibility work in Kigamboni and across Tanzania.',
  },
  '/news/products': {
    title: 'Product News',
    description: 'Product launches, packaging updates and technical news about Nyati Cement.',
  },
  '/blog': {
    title: 'Construction Knowledge Base',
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
      slogan: 'Hushika Haraka, Hudumu Zaidi',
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
