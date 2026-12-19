// Content model for everything the /admin panel can edit.
//
// Each collection is one JSON file in /content holding an array of items.
// This file is shared by the admin UI (to draw the forms), the admin API (to
// validate what it saves) and the public pages (for option labels), so it
// must stay free of Node-only imports.
//
// Field options:
//   name      dotted path into the item, e.g. 'fullContent.quote.text'
//   type      text | textarea | markdown | date | number | select | checkbox |
//             url | email | image | images | file | files | lines | refs
//   sw        also edit a Swahili twin stored at '<name>_sw'
//   required  must be filled before saving (English only; Swahili is optional)
//   options   for select: [{ value, label }]
//   help      one line shown under the field
//   section   heading the field is grouped under in the form

export const NEWS_CATEGORIES = [
  { value: 'company', label: 'Company news', label_sw: 'Habari za kampuni' },
  { value: 'csr', label: 'CSR & community', label_sw: 'Jamii (CSR)' },
  { value: 'product', label: 'Products', label_sw: 'Bidhaa' },
];

export const CSR_PILLARS = [
  { value: 'community', label: 'Community', label_sw: 'Jamii' },
  { value: 'education', label: 'Education', label_sw: 'Elimu' },
  { value: 'health', label: 'Healthcare', label_sw: 'Afya' },
  { value: 'environment', label: 'Environment', label_sw: 'Mazingira' },
];

export const BLOG_CATEGORIES = [
  { value: 'technical-knowledge', label: 'Technical Knowledge', label_sw: 'Ujuzi wa Kiufundi' },
  { value: 'construction-best-practices', label: 'Construction Best Practices', label_sw: 'Mbinu Bora za Ujenzi' },
  { value: 'diy-home-building', label: 'DIY & Home Building', label_sw: 'DIY & Ujenzi wa Nyumba' },
  { value: 'sustainability-innovation', label: 'Sustainability & Innovation', label_sw: 'Uendelevu & Ubunifu' },
  { value: 'industry-insights', label: 'Industry Insights', label_sw: 'Ufahamu wa Tasnia' },
  { value: 'application-guides', label: 'Application Guides', label_sw: 'Miongozo ya Matumizi' },
  { value: 'customer-spotlights', label: 'Customer Spotlights', label_sw: 'Taarifa za Wateja' },
];

export const JOB_TYPES = [
  { value: 'full-time', label: 'Full-time', label_sw: 'Ajira ya kudumu' },
  { value: 'contract', label: 'Contract', label_sw: 'Mkataba' },
  { value: 'part-time', label: 'Part-time', label_sw: 'Muda mfupi' },
  { value: 'internship', label: 'Internship', label_sw: 'Mafunzo kwa vitendo' },
];

export const NOTICE_KINDS = [
  { value: 'tender', label: 'Tender', label_sw: 'Zabuni' },
  { value: 'announcement', label: 'Announcement', label_sw: 'Tangazo' },
  { value: 'notice', label: 'Public notice', label_sw: 'Taarifa kwa umma' },
];

export const CERTIFICATE_SECTIONS = [
  { value: 'quality', label: 'Quality Standards', label_sw: 'Viwango vya Ubora' },
  { value: 'internal', label: 'Internal Test Results', label_sw: 'Matokeo ya Vipimo vya Ndani' },
  { value: 'other', label: 'Other Certifications', label_sw: 'Vyeti Vingine' },
];

export const DOCUMENT_CATEGORIES = [
  { value: 'brochure', label: 'Brochure', label_sw: 'Brosha' },
  { value: 'product', label: 'Product sheet', label_sw: 'Taarifa ya bidhaa' },
  { value: 'policy', label: 'Policy', label_sw: 'Sera' },
  { value: 'report', label: 'Report', label_sw: 'Ripoti' },
  { value: 'other', label: 'Other', label_sw: 'Nyingine' },
];

const published = {
  name: 'published', type: 'checkbox', label: 'Published', default: true,
  help: 'Untick to keep this as a draft that is hidden from the website.',
};

export const COLLECTIONS = {
  news: {
    label: 'News',
    singular: 'news article',
    description: 'Articles on /news, with their own page at /news/<number>.',
    file: 'content/news.json',
    idType: 'number',
    sortBy: 'date',
    publicPath: (item) => `/news/${item.id}`,
    columns: ['category', 'date'],
    fields: [
      { name: 'title', type: 'text', label: 'Headline', sw: true, required: true, section: 'Basics' },
      { name: 'seoTitle', type: 'text', label: 'Short title for Google', help: 'Optional. Under 60 characters; used in the browser tab and search results.' },
      { name: 'excerpt', type: 'textarea', label: 'Summary', sw: true, required: true, help: 'Two or three sentences shown on the news list.' },
      { name: 'date', type: 'date', label: 'Date', required: true },
      { name: 'category', type: 'select', label: 'Category', options: NEWS_CATEGORIES, required: true, default: 'company' },
      { name: 'pillar', type: 'select', label: 'CSR focus area', options: CSR_PILLARS, default: 'community', help: 'Only used for CSR articles: the filter on /news/csr.' },
      { name: 'tag', type: 'text', label: 'Tag', help: 'Optional label on the card, e.g. "Industry Event".' },
      { name: 'author', type: 'text', label: 'Author', sw: true, default: 'Lake Cement Communications Team', default_sw: 'Timu ya Mawasiliano ya Lake Cement' },
      { name: 'featured', type: 'checkbox', label: 'Featured', help: 'Show in the featured slider at the top of /news.' },
      published,
      { name: 'mainImage', type: 'image', label: 'Main photo', required: true, section: 'Photos' },
      { name: 'gallery', type: 'images', label: 'Gallery', help: 'Extra photos shown at the end of the article.' },
      { name: 'fullContent.intro', type: 'textarea', label: 'Opening paragraph', sw: true, required: true, section: 'Article' },
      { name: 'fullContent.paragraphs', type: 'lines', label: 'Body paragraphs', sw: true },
      { name: 'fullContent.quote.text', type: 'textarea', label: 'Quote', sw: true, help: 'Optional pull quote.' },
      { name: 'fullContent.quote.author', type: 'text', label: 'Quote by', sw: true },
      { name: 'fullContent.additionalContent', type: 'lines', label: 'More paragraphs (after the quote)', sw: true },
      { name: 'fullContent.conclusion', type: 'textarea', label: 'Closing paragraph', sw: true },
      { name: 'externalLink', type: 'url', label: 'Press coverage link', section: 'Links', help: 'Optional link to the story in the press.' },
      { name: 'relatedArticles', type: 'refs', label: 'Related articles', help: 'Up to three. Leave empty to pick from the same category.' },
    ],
  },

  jobs: {
    label: 'Job postings',
    singular: 'job posting',
    description: 'Openings listed on /careers, each with a page at /careers/<id>.',
    file: 'content/jobs.json',
    idType: 'slug',
    idFrom: 'title',
    sortBy: 'postedDate',
    publicPath: (item) => `/careers/${item.id}`,
    columns: ['department', 'closingDate'],
    fields: [
      { name: 'title', type: 'text', label: 'Job title', sw: true, required: true, section: 'Basics' },
      { name: 'reference', type: 'text', label: 'Reference number', help: 'Optional. Added to the email subject, e.g. LCL/HR/2026/03.' },
      { name: 'department', type: 'text', label: 'Department', sw: true },
      { name: 'location', type: 'text', label: 'Location', default: 'Kimbiji Plant, Dar es Salaam' },
      { name: 'employmentType', type: 'select', label: 'Type', options: JOB_TYPES, default: 'full-time' },
      { name: 'positions', type: 'number', label: 'Number of positions', default: 1 },
      { name: 'postedDate', type: 'date', label: 'Posted on', required: true },
      { name: 'closingDate', type: 'date', label: 'Applications close', required: true, help: 'The posting disappears from /careers after this date.' },
      published,
      { name: 'summary', type: 'textarea', label: 'Short summary', sw: true, required: true, section: 'Description', help: 'One or two sentences shown in the list of openings.' },
      { name: 'body', type: 'markdown', label: 'Full description', sw: true, required: true, help: 'Responsibilities, qualifications, what we offer.' },
      { name: 'applyEmail', type: 'email', label: 'Send applications to', help: 'Separate several addresses with commas.', default: 'career@lakecement.co.tz', section: 'How to apply' },
      { name: 'applyUrl', type: 'url', label: 'Or apply online at', help: 'Optional. A link to an application form.' },
      { name: 'howToApply', type: 'markdown', label: 'Application instructions', sw: true, help: 'Optional. What to include, reference number, etc.' },
      { name: 'attachment', type: 'file', label: 'Job advert (PDF)', help: 'Optional. The official advert to download.' },
    ],
  },

  blog: {
    label: 'Blog posts',
    singular: 'blog post',
    description: 'Guides on /blog. New posts get a page at /blog/<id>.',
    file: 'content/blog.json',
    idType: 'slug',
    idFrom: 'title',
    sortBy: 'date',
    publicPath: (item) => `/blog/${item.slug || item.id}`,
    columns: ['category', 'date'],
    fields: [
      { name: 'title', type: 'text', label: 'Title', sw: true, required: true, section: 'Basics' },
      { name: 'excerpt', type: 'textarea', label: 'Summary', sw: true, required: true },
      { name: 'date', type: 'date', label: 'Date', required: true },
      { name: 'category', type: 'select', label: 'Category', options: BLOG_CATEGORIES, required: true, default: 'technical-knowledge' },
      { name: 'author', type: 'text', label: 'Author', default: 'Nyati Cement Technical Team' },
      { name: 'readTime', type: 'number', label: 'Reading time (minutes)', default: 5 },
      published,
      { name: 'image', type: 'image', label: 'Cover photo', required: true, section: 'Photo' },
      { name: 'body', type: 'markdown', label: 'Post', sw: true, required: true, section: 'Post', builtInHidden: true },
    ],
  },

  tenders: {
    label: 'Tenders & notices',
    singular: 'tender or notice',
    description: 'Tenders, announcements and public notices on /tenders.',
    file: 'content/tenders.json',
    idType: 'slug',
    idFrom: 'title',
    sortBy: 'date',
    publicPath: (item) => `/tenders#${item.id}`,
    columns: ['kind', 'closingDate'],
    fields: [
      { name: 'title', type: 'text', label: 'Title', sw: true, required: true, section: 'Basics' },
      { name: 'kind', type: 'select', label: 'Type', options: NOTICE_KINDS, default: 'tender' },
      { name: 'reference', type: 'text', label: 'Reference number', help: 'e.g. LCL/PROC/2026/014' },
      { name: 'date', type: 'date', label: 'Published on', required: true },
      { name: 'closingDate', type: 'date', label: 'Closing date', help: 'Optional. After this date it is shown as closed.' },
      published,
      { name: 'summary', type: 'textarea', label: 'Summary', sw: true, required: true, section: 'Details' },
      { name: 'body', type: 'markdown', label: 'Full details', sw: true },
      { name: 'attachments', type: 'files', label: 'Documents', help: 'Tender documents, forms, etc.' },
    ],
  },

  certificates: {
    label: 'Certificates',
    singular: 'certificate',
    description: 'Certificates and licences on /about/certifications, in this order.',
    file: 'content/certificates.json',
    idType: 'slug',
    idFrom: 'title',
    ordered: true,
    publicPath: () => '/about/certifications',
    columns: ['section'],
    fields: [
      { name: 'title', type: 'text', label: 'Name', sw: true, required: true },
      { name: 'section', type: 'select', label: 'Section', options: CERTIFICATE_SECTIONS, required: true, default: 'quality' },
      { name: 'file', type: 'file', label: 'Certificate file (PDF or image)', required: true },
      { name: 'image', type: 'image', label: 'Logo', help: 'Optional. e.g. the ISO or TBS mark.' },
      { name: 'alt', type: 'text', label: 'Logo description', help: 'For screen readers, e.g. "ISO 9001 logo".' },
      published,
    ],
  },

  documents: {
    label: 'Documents',
    singular: 'document',
    description: 'Brochures and other downloads on /about/brochure, in this order.',
    file: 'content/documents.json',
    idType: 'slug',
    idFrom: 'title',
    ordered: true,
    publicPath: () => '/about/brochure',
    columns: ['category', 'date'],
    fields: [
      { name: 'title', type: 'text', label: 'Title', sw: true, required: true },
      { name: 'description', type: 'textarea', label: 'Description', sw: true },
      { name: 'category', type: 'select', label: 'Category', options: DOCUMENT_CATEGORIES, default: 'other' },
      { name: 'file', type: 'file', label: 'File', required: true },
      { name: 'date', type: 'date', label: 'Date' },
      { name: 'featured', type: 'checkbox', label: 'Main brochure', help: 'The big "Download brochure" button uses the first document ticked here.' },
      published,
    ],
  },
};

export const COLLECTION_KEYS = Object.keys(COLLECTIONS);

// ---- Helpers shared by the admin and the site -------------------------------

export function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

export function setPath(obj, path, value) {
  const keys = path.split('.');
  const out = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  let cur = out;
  keys.forEach((k, i) => {
    if (i === keys.length - 1) {
      if (value === undefined) delete cur[k];
      else cur[k] = value;
    } else {
      cur[k] = { ...(cur[k] || {}) };
      cur = cur[k];
    }
  });
  return out;
}

export const swPath = (path) => `${path}_sw`;

export function isEmpty(value) {
  if (value == null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

export function slugify(text = '') {
  return String(text)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function optionLabel(options, value, lang = 'en') {
  const o = options.find((x) => x.value === value);
  if (!o) return value || '';
  return (lang === 'sw' && o.label_sw) || o.label;
}

/** Items are public unless explicitly unpublished. */
export const isPublished = (item) => item && item.published !== false;

/** Returns the list of problems with an item, or [] if it can be saved. */
export function validateItem(key, item) {
  const col = COLLECTIONS[key];
  const errors = [];
  if (!item || typeof item !== 'object') return ['Nothing to save.'];
  if (col.idType === 'number') {
    if (!Number.isInteger(item.id) || item.id < 1) errors.push('ID must be a positive whole number.');
  } else if (typeof item.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id)) {
    errors.push('ID may only contain lowercase letters, numbers and dashes.');
  }
  for (const f of col.fields) {
    if (f.builtInHidden && item.builtIn) continue;
    const v = getPath(item, f.name);
    if (f.required && isEmpty(v)) errors.push(`${f.label} is required.`);
    if (!isEmpty(v)) {
      if (f.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) errors.push(`${f.label} must be a date.`);
      if (f.type === 'url' && !/^https?:\/\//i.test(v)) errors.push(`${f.label} must start with http:// or https://.`);
      if (f.type === 'email' && !String(v).split(',').every((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim()))) errors.push(`${f.label} must be an email address (separate several with commas).`);
      if ((f.type === 'image' || f.type === 'file') && !/^(\/|https?:\/\/)/.test(v)) errors.push(`${f.label} must be an uploaded file or a link.`);
      if (f.type === 'select' && !f.options.some((o) => o.value === v)) errors.push(`${f.label} has an unknown value.`);
    }
  }
  if (key === 'jobs' && item.postedDate && item.closingDate && item.closingDate < item.postedDate) {
    errors.push('Applications cannot close before the job is posted.');
  }
  return errors;
}

/** A blank item with each field's default filled in. */
export function blankItem(key) {
  const col = COLLECTIONS[key];
  let item = {};
  for (const f of col.fields) {
    if (f.default !== undefined) item = setPath(item, f.name, f.default);
    if (f.sw && f.default_sw !== undefined) item = setPath(item, swPath(f.name), f.default_sw);
    if (f.type === 'date' && f.required && f.name !== 'closingDate') {
      item = setPath(item, f.name, new Date().toISOString().slice(0, 10));
    }
  }
  return item;
}
