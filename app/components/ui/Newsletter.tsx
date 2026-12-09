'use client'

import { useId, useState } from 'react'
import { useLanguage } from '@/app/contexts/LanguageContext'
import { useTranslations } from '@/app/hooks/useTranslations'
import csrEn from '@/app/translations/csr-en.json'
import csrSw from '@/app/translations/csr-sw.json'

interface SubscribeStatus {
  success: boolean;
  message: string;
}

export default function Newsletter() {
  const emailId = useId();
  const [email, setEmail] = useState('');
  const [subscribeStatus, setSubscribeStatus] = useState<SubscribeStatus | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { language } = useLanguage();
  const { t } = useTranslations();
  // Page-specific translations, statically bundled (no client round-trip, no
  // build-time "missing" false alarms from an async load that hasn't resolved yet)
  const pageTranslations: Record<string, any> = language === 'sw' ? csrSw : csrEn;

  // Helper function to get translated content from page translations or fallback to global translations
  const getTranslation = (key: string) => {
    // Check if we have the key in page-specific translations
    if (pageTranslations && pageTranslations.newsletter) {
      const keys = key.split('.');
      if (keys.length === 2 && keys[0] === 'newsletter') {
        const newsletterKey = keys[1];
        if (pageTranslations.newsletter[newsletterKey]) {
          return pageTranslations.newsletter[newsletterKey];
        }
      }
    }
    // Fallback to global translations
    return t(key);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // In a real implementation, you would send the email to your backend
      // For now, we'll simulate a successful subscription
      await new Promise(resolve => setTimeout(resolve, 1000));

      setSubscribeStatus({
        success: true,
        message: getTranslation('newsletter.successMessage')
      });
      setEmail('');
    } catch (error) {
      setSubscribeStatus({
        success: false,
        message: getTranslation('newsletter.errorMessage')
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <section className="bg-nyati-navy text-white py-8 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-2xl md:text-3xl text-nyati-light-orange font-bold mb-4">
          {getTranslation('newsletter.title')}
        </h2>
        <p className="mb-8">{getTranslation('newsletter.subtitle')}</p>

        {subscribeStatus && (
          <div className={`mb-6 p-4 text-left ${subscribeStatus.success ? 'bg-nyati-green/10 text-nyati-green' : 'bg-nyati-navy/10 text-white'}`}>
            {subscribeStatus.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
          <label htmlFor={emailId} className="sr-only">
            {language === 'sw' ? 'Anwani ya barua pepe' : 'Email address'}
          </label>
          <input
            id={emailId}
            type="email"
            autoComplete="email"
            placeholder={getTranslation('newsletter.inputPlaceholder')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 px-4 py-3 bg-nyati-navy/20 text-white placeholder-nyati-orange border border-nyati-navy/30 focus:outline-none focus:ring-2 focus:ring-nyati-orange"
            required
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-nyati-orange text-white font-medium hover:bg-nyati-navy transition-colors duration-300 disabled:opacity-50"
          >
            {isSubmitting ? getTranslation('newsletter.subscribingButton') : getTranslation('newsletter.subscribeButton')}
          </button>
        </form>
      </div>
    </section>
  )
}