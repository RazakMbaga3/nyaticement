import CertificationsClient from './page-client';
import { getCertificates } from '@/app/lib/content';
import { CERTIFICATE_SECTIONS } from '@/app/lib/content/collections';

// Certificates are edited in the website admin (/admin/certificates) and
// stored in content/certificates.json; their order there is the page order.
export default function CertificationsPage() {
  const certificates = getCertificates();
  const sections = CERTIFICATE_SECTIONS.map((section) => ({
    id: section.value,
    label: section.label,
    label_sw: section.label_sw,
    items: certificates.filter((c) => c.section === section.value),
  })).filter((section) => section.items.length > 0);

  return <CertificationsClient certifications={sections} />;
}
