'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useTranslations } from '@/app/hooks/useTranslations';
import { useLanguage } from '@/app/contexts/LanguageContext';
import SectionHeader from '@/app/components/ui/SectionHeader';
import distributionEn from '../translations/distribution-en.json';
import distributionSw from '../translations/distribution-sw.json';

// Animation variants
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } }
};

const slideIn = {
  hidden: { x: -50, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { duration: 0.6 } }
};

const slideUp = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.4 } }
};

export default function DistributionForm() {
  // Get language context and general translations
  const { language } = useLanguage();
  const { t } = useTranslations();
  
  // Page-specific translations, statically bundled (no client round-trip, no
  // build-time "missing" false alarms from an async load that hasn't resolved yet)
  const pageTranslations = language === 'sw' ? distributionSw : distributionEn;
    // Helper function to get page translations
  const pt = (key) => {
    if (!key || !pageTranslations) {
      return key; // Return the key if it's empty or if there are no translations
    }
    
    // Handle nested keys (e.g., 'distributionPage.hero.title')
    const keys = key.split('.');
    let value = pageTranslations;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        console.warn(`Translation key not found: ${key}`);
        return key; // Return the key if not found
      }
    }
    
    return value === null || value === undefined ? key : value;
  };
  
  const [formData, setFormData] = useState({
    firmName: '',
    address: '',
    area: '',
    city: '',
    poBox: '',
    contactPerson: '',
    contactNumber: '',
    email: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Send form data to the server endpoint
      const response = await fetch('/api/send-distributor-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          website: e.currentTarget.elements.namedItem('website')?.value || ''
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setSubmitStatus({
          success: true,
          message: pt('distributionPage.form.success')
        });
        // Reset form after successful submission
        setFormData({
          firmName: '', address: '', area: '', city: '', poBox: '', 
          contactPerson: '', contactNumber: '', email: ''
        });
      } else {
        throw new Error(data.message || pt('distributionPage.form.error'));
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus({
        success: false,
        message: pt('distributionPage.form.error')
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      firmName: '', address: '', area: '', city: '', poBox: '', 
      contactPerson: '', contactNumber: '', email: ''
    });
    setSubmitStatus(null);
  };

  return (
    <div className="bg-gray-50">
      {/* Hero Section */}
      <section className="relative min-h-[55vh] lg:min-h-[60vh] flex items-end overflow-hidden bg-nyati-navy">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/distribution/driver.jpg"
            alt="Distribution Network"
            fill
            priority
            sizes="(max-width: 767px) 200vw, (max-width: 1279px) 150vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-nyati-navy via-nyati-navy/85 to-nyati-navy/25"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-nyati-navy/80 via-transparent to-transparent"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10 w-full">
          <div className="flex flex-col justify-end max-w-4xl pt-24 lg:pt-28 pb-14">
            {/* Hero Title & Content */}
            <motion.h1
              className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 leading-[0.98]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {pt('distributionPage.hero.title')}
              <br />
              <span className="text-nyati-orange">{pt('distributionPage.hero.highlight')}</span>
            </motion.h1>

            <motion.p
              className="text-lg md:text-xl text-white/75 max-w-2xl mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              {pt('distributionPage.hero.description')}
            </motion.p>

            {/* Key facts — each figure is stated elsewhere on the site:
                4 products (products page), 3 packaging options (50 kg bags,
                1.5 t jumbo bags, bulk tankers), 3 regional sales teams
                (contact page). */}
            <motion.dl
              className="grid grid-cols-3 max-w-2xl border border-white/15 divide-x divide-white/15"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              {['products', 'packaging', 'salesTeams'].map((key) => (
                // Label first in the DOM (dt before dd), figure shown on top.
                <div key={key} className="flex flex-col-reverse justify-end bg-nyati-navy/60 p-4 md:p-5">
                  <dt className="text-white/80 text-xs md:text-sm leading-snug">
                    {pt(`distributionPage.hero.stats.${key}Text`)}
                  </dt>
                  <dd className="text-nyati-orange text-3xl md:text-4xl font-black leading-none mb-2">
                    {pt(`distributionPage.hero.stats.${key}`)}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </div>
        </div>
      </section>
      {/* Hotline Section */}
      <div className="bg-white py-2 border-b border-gray-200">
        <div className="container mx-auto px-4 flex items-center">
          <div className="flex items-center text-nyati-navy font-medium">
            <span className="mr-2 font-bold">{pt('distributionPage.hotline.title')}:</span>
            <Image 
              src="/images/telephone (2).png" 
              alt="Phone" 
              width={20} 
              height={20} 
              className="mr-2"
            />
            <span className="text-lg font-bold">{pt('distributionPage.hotline.number')}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl py-12 md:py-16">
        <div className="grid md:grid-cols-2 gap-6">          {/* Distribution Section */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={slideUp}
            className="bg-white p-6 border border-gray-200"
          >
            <SectionHeader
              eyebrow={pt('distributionPage.form.eyebrow')}
              title={pt('distributionPage.form.title')}
              intro={pt('distributionPage.form.subtitle')}
              className="!mb-6 !pb-6"
            />
            
            {submitStatus && (
              <div className={`mb-3 p-2 text-sm border ${submitStatus.success ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                {submitStatus.success 
                  ? pt('distributionPage.form.success') 
                  : pt('distributionPage.form.error')}
              </div>
            )}            <form onSubmit={handleSubmit} className="text-sm">
              {/* Honeypot for bots: hidden from people and screen readers */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" defaultValue="" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2"><div className="form-group">
                  <label htmlFor="firmName" className="block text-gray-700 text-xs mb-1">{pt('distributionPage.form.labels.firmName')}</label>
                  <input 
                    type="text" 
                    id="firmName" 
                    name="firmName"
                    value={formData.firmName}
                    onChange={handleChange}
                    className="w-full px-2 py-1 border border-gray-300 text-sm focus:outline-none focus:ring-1 focus:ring-nyati-orange" 
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="address" className="block text-gray-700 text-xs mb-1">{pt('distributionPage.form.labels.address')}</label>
                  <input 
                    type="text" 
                    id="address" 
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-2 py-1 border border-gray-300 text-sm focus:outline-none focus:ring-1 focus:ring-nyati-orange" 
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="area" className="block text-gray-700 text-xs mb-1">{pt('distributionPage.form.labels.area')}</label>
                  <input 
                    type="text" 
                    id="area" 
                    name="area"
                    value={formData.area}
                    onChange={handleChange}
                    className="w-full px-2 py-1 border border-gray-300 text-sm focus:outline-none focus:ring-1 focus:ring-nyati-orange" 
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="city" className="block text-gray-700 text-xs mb-1">{pt('distributionPage.form.labels.city')}</label>
                  <input 
                    type="text" 
                    id="city" 
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-2 py-1 border border-gray-300 text-sm focus:outline-none focus:ring-1 focus:ring-nyati-orange" 
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="poBox" className="block text-gray-700 text-xs mb-1">{pt('distributionPage.form.labels.poBox')}</label>
                  <input 
                    type="text" 
                    id="poBox" 
                    name="poBox"
                    value={formData.poBox}
                    onChange={handleChange}
                    className="w-full px-2 py-1 border border-gray-300 text-sm focus:outline-none focus:ring-1 focus:ring-nyati-orange" 
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="contactPerson" className="block text-gray-700 text-xs mb-1">{pt('distributionPage.form.labels.contactPerson')}</label>
                  <input 
                    type="text" 
                    id="contactPerson" 
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={handleChange}
                    className="w-full px-2 py-1 border border-gray-300 text-sm focus:outline-none focus:ring-1 focus:ring-nyati-orange" 
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="contactNumber" className="block text-gray-700 text-xs mb-1">{pt('distributionPage.form.labels.contactNumber')}</label>
                  <input 
                    type="tel" 
                    id="contactNumber" 
                    name="contactNumber"
                    value={formData.contactNumber}
                    onChange={handleChange}
                    className="w-full px-2 py-1 border border-gray-300 text-sm focus:outline-none focus:ring-1 focus:ring-nyati-orange" 
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="email" className="block text-gray-700 text-xs mb-1">{pt('distributionPage.form.labels.email')}</label>
                  <input 
                    type="email" 
                    id="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-2 py-1 border border-gray-300 text-sm focus:outline-none focus:ring-1 focus:ring-nyati-orange" 
                    required 
                  />
                </div>
              </div>
                <div className="flex space-x-2 mt-3">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="bg-nyati-orange text-white py-1 px-4 text-sm hover:bg-nyati-navy transition-colors duration-300 disabled:opacity-50"
                >
                  {isSubmitting ? pt('distributionPage.form.buttons.submitting') : pt('distributionPage.form.buttons.submit')}
                </button>
                <button 
                  type="button" 
                  onClick={handleReset}
                  className="bg-gray-200 text-gray-800 py-1 px-4 text-sm hover:bg-gray-300 transition-colors duration-300"
                >
                  {pt('distributionPage.form.buttons.reset')}
                </button>
              </div>
            </form>
          </motion.div>
            {/* Service Section */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={slideUp}
            className="bg-white p-6 border border-gray-200"
          >
            <SectionHeader
              eyebrow={pt('distributionPage.service.eyebrow')}
              title={pt('distributionPage.service.title')}
              className="!mb-6 !pb-6"
            />
            
            <div className="grid grid-cols-1 gap-4">              <div className="bg-gray-50 p-3 border border-gray-200">
                <p className="text-sm text-gray-700">
                  {pageTranslations && 
                   pageTranslations.distributionPage && 
                   pageTranslations.distributionPage.service && 
                   Array.isArray(pageTranslations.distributionPage.service.points) && 
                   pageTranslations.distributionPage.service.points[0] 
                    ? pageTranslations.distributionPage.service.points[0] 
                    : "We provide technical support to customers on issues related to architectural, structural and general civil engineering."}
                </p>
              </div>
              
              <div className="bg-gray-50 p-3 border border-gray-200">
                <p className="text-sm text-gray-700">
                  {pageTranslations && 
                   pageTranslations.distributionPage && 
                   pageTranslations.distributionPage.service && 
                   Array.isArray(pageTranslations.distributionPage.service.points) && 
                   pageTranslations.distributionPage.service.points[1] 
                    ? pageTranslations.distributionPage.service.points[1] 
                    : "We educate and train our field staff and the sales force of our business partners regarding our products and their applications."}
                </p>
              </div>
              
              <div className="bg-white">
                <div className="relative h-72 w-full overflow-hidden">
                  <Image 
                    src="/images/distribution/fundis.jpg" 
                    alt="Technical Seminar" 
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />                  <div className="absolute bottom-0 left-0 right-0 bg-nyati-orange text-nyati-navy px-3 py-2 text-sm font-semibold">
                    {pageTranslations && 
                     pageTranslations.distributionPage && 
                     pageTranslations.distributionPage.service && 
                     pageTranslations.distributionPage.service.seminarCaption 
                      ? pageTranslations.distributionPage.service.seminarCaption 
                      : "We conduct technical seminars for masons and block makers"}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}