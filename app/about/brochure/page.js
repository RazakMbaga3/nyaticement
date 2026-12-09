'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '../../contexts/LanguageContext'
import brochureEn from '../../translations/brochure-en.json'
import brochureSw from '../../translations/brochure-sw.json'
import { getDocuments, pick, formatDate, fileTypeLabel } from '@/app/lib/content'
import { DOCUMENT_CATEGORIES, optionLabel } from '@/app/lib/content/collections'

// Documents are edited in the website admin (/admin/documents). The first one
// ticked "Main brochure" drives the big download button; the rest are listed.
const documents = getDocuments()
const mainBrochure = documents.find((d) => d.featured)
const otherDocuments = documents.filter((d) => d !== mainBrochure)
const BROCHURE_FILE = mainBrochure?.file || '/PDF/Brochure2026.pdf'

const DOWNLOADS_COPY = {
  en: { title: 'Downloads', intro: 'Other documents from Lake Cement.', download: 'Download' },
  sw: { title: 'Nyaraka za Kupakua', intro: 'Nyaraka nyingine kutoka Lake Cement.', download: 'Pakua' },
}

export default function BrochurePage() {
  const { language } = useLanguage();
  // Page-specific translations, statically bundled (no client round-trip, no
  // build-time "missing" false alarms from an async load that hasn't resolved yet)
  const brochureTranslations = language === 'sw' ? brochureSw : brochureEn;
  const lang = language === 'sw' ? 'sw' : 'en';
  const downloadsCopy = DOWNLOADS_COPY[lang];

  return (
    <>
      {/* Brochure Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <motion.div 
              className="flex flex-col lg:flex-row gap-10 items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {/* Brochure Preview */}
              <div className="w-full lg:w-1/2">
                <motion.div 
                  className="relative h-[500px] w-full border border-gray-200 overflow-hidden"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  <Image 
                    src="/images/aboutus/bro.png" 
                    alt={brochureTranslations.brochurePreview}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end">
                    <div className="p-6 text-white">
                      <p className="text-xl font-bold">{brochureTranslations.brochureName}</p>
                    </div>
                  </div>
                </motion.div>
              </div>
              
              {/* Download Info */}
              <div className="w-full lg:w-1/2">
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                >
                  <h1 className="text-3xl font-bold text-nyati-navy mb-6">{brochureTranslations.pageTitle}</h1>
                  <p className="text-gray-700 mb-6 text-lg">
                    {brochureTranslations.pageDescription}
                  </p>
                  
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-start">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-nyati-orange flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>{brochureTranslations.bulletPoints.products}</span>
                    </li>
                    <li className="flex items-start">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-nyati-orange flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>{brochureTranslations.bulletPoints.quality}</span>
                    </li>
                    <li className="flex items-start">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-nyati-orange flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>{brochureTranslations.bulletPoints.sustainability}</span>
                    </li>
                    <li className="flex items-start">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-nyati-orange flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>{brochureTranslations.bulletPoints.history}</span>
                    </li>
                  </ul>
                  
                  {/* Download Button */}
                  <motion.a 
                    href={BROCHURE_FILE} 
                    download
                    className="inline-flex items-center justify-center bg-nyati-orange hover:bg-nyati-navy text-white px-8 py-4 text-lg font-medium transition-colors duration-300 w-full sm:w-auto"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    {brochureTranslations.downloadButton}
                  </motion.a>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      {otherDocuments.length > 0 && (
        <section className="py-16 bg-white border-t border-gray-200" aria-labelledby="downloads-title">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-10 h-0.5 bg-nyati-orange" aria-hidden="true" />
                <h2 id="downloads-title" className="text-2xl md:text-3xl font-bold text-nyati-navy">{downloadsCopy.title}</h2>
              </div>
              <p className="text-gray-600 mb-8">{downloadsCopy.intro}</p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {otherDocuments.map((doc) => {
                  const meta = [optionLabel(DOCUMENT_CATEGORIES, doc.category, lang), formatDate(doc.date, lang)].filter(Boolean)
                  return (
                    <li key={doc.id}>
                      <a
                        href={doc.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start gap-4 h-full border border-gray-200 hover:border-nyati-orange p-5 transition-colors"
                      >
                        <span className="flex-shrink-0 w-12 h-12 bg-nyati-navy text-white text-xs font-bold flex items-center justify-center">
                          {fileTypeLabel(doc.file)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-nyati-navy group-hover:text-nyati-orange-dark transition-colors">
                            {pick(doc, 'title', lang)}
                          </span>
                          {pick(doc, 'description', lang) && (
                            <span className="block text-sm text-gray-600 mt-1">{pick(doc, 'description', lang)}</span>
                          )}
                          {meta.length > 0 && <span className="block text-xs text-gray-500 mt-2">{meta.join(' · ')}</span>}
                        </span>
                        <span className="sr-only">{downloadsCopy.download}</span>
                        <svg aria-hidden="true" className="flex-shrink-0 h-5 w-5 text-nyati-navy mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </section>
      )}

        {/* Additional Resources Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-3xl font-bold text-nyati-navy mb-4">{brochureTranslations.additionalResources.title}</h2>
            <motion.div
              className="h-1.5 w-0 bg-nyati-orange mx-auto mb-6"
              initial={{ width: 0 }}
              whileInView={{ width: '100px' }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
            />
            <p className="text-gray-600 max-w-3xl mx-auto">
              {brochureTranslations.additionalResources.description}
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Product Catalog */}
            <motion.div 
              className="bg-white border border-gray-200 overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              whileHover={{ y: -4 }}
            >
              <Link href="/products" className="block">
                <div className="p-6">
                  <div className="w-16 h-16 bg-nyati-orange/10 flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-nyati-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-nyati-navy mb-2">{brochureTranslations.additionalResources.resources.catalog.title}</h3>
                  <p className="text-gray-600 mb-4">
                    {brochureTranslations.additionalResources.resources.catalog.description}
                  </p>
                  <div className="flex items-center text-nyati-orange-dark font-medium">
                    <span>{brochureTranslations.additionalResources.resources.catalog.linkText}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </Link>
            </motion.div>
            
            {/* Certifications */}
            <motion.div 
              className="bg-white border border-gray-200 overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              whileHover={{ y: -4 }}
            >
              <Link href="/about/certifications" className="block">
                <div className="p-6">
                  <div className="w-16 h-16 bg-nyati-orange/10 flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-nyati-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-nyati-navy mb-2">{brochureTranslations.additionalResources.resources.certifications.title}</h3>
                  <p className="text-gray-600 mb-4">
                    {brochureTranslations.additionalResources.resources.certifications.description}
                  </p>
                  <div className="flex items-center text-nyati-orange-dark font-medium">
                    <span>{brochureTranslations.additionalResources.resources.certifications.linkText}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </Link>
            </motion.div>
            
            {/* Contact Sales */}
            <motion.div 
              className="bg-white border border-gray-200 overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              whileHover={{ y: -4 }}
            >
              <Link href="/contact" className="block">
                <div className="p-6">
                  <div className="w-16 h-16 bg-nyati-orange/10 flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-nyati-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-nyati-navy mb-2">{brochureTranslations.additionalResources.resources.contact.title}</h3>
                  <p className="text-gray-600 mb-4">
                    {brochureTranslations.additionalResources.resources.contact.description}
                  </p>
                  <div className="flex items-center text-nyati-orange-dark font-medium">
                    <span>{brochureTranslations.additionalResources.resources.contact.linkText}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  )
}