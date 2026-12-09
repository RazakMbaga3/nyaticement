'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useTranslations } from '../../hooks/useTranslations';
import { springUI } from '@/app/lib/motion-presets';

interface Product {
  image?: string;
  fallbackImage?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  features?: string[];
  applications?: string[];
}

interface NewProductCardProps {
  product?: Product;
  index: number;
}

export default function NewProductCard({ product, index }: NewProductCardProps) {
  const { t } = useTranslations();
  const [isExpanded, setIsExpanded] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Extract product details with safe fallbacks
  const {
    image = '',
    fallbackImage = '',
    title = 'Product Title',
    subtitle = '',
    description = 'Product Description',
    features = [],
    applications = []
  } = product || {};

  // Determine which image to show
  const imageToShow = imageError && fallbackImage ? fallbackImage : image;

  return (
    <div className="bg-white border border-gray-200">
      <div className="flex flex-col lg:flex-row">
        {/* Image Container */}
        <div className="lg:w-2/5 p-4 flex items-center justify-center bg-nyati-navy/5 relative overflow-hidden">
          <div className="relative h-80 w-full">
            {/* Next.js Image with Error Handling */}
            <Image
              src={imageToShow}
              alt={title}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 500px"
              priority={true}
              onLoadingComplete={() => setImageLoaded(true)}
              onError={() => {
                console.error(`Error loading image: ${imageToShow}`);
                if (!imageError) {
                  setImageError(true);
                }
              }}
            />

            {/* Show placeholder while loading */}
            {!imageLoaded && !imageError && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                <div className="animate-pulse bg-gray-200 h-48 w-48"></div>
              </div>
            )}

            {/* Fallback if both images fail */}
            {imageError && !fallbackImage && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                <span className="text-gray-500 text-sm">Image not available</span>
              </div>
            )}
          </div>
        </div>

        {/* Content Container */}
        <div className="lg:w-3/5 p-6 border-t lg:border-t-0 lg:border-l border-gray-200">
          {/* Product Title */}
          <h2 className="text-2xl font-bold mb-1 text-nyati-navy">
            {title}
          </h2>
          {subtitle && (
            <h3 className="text-base font-semibold mb-3 text-nyati-orange-dark">
              {subtitle}
            </h3>
          )}

          {/* Product Description */}
          <p className="text-gray-700 mb-6">
            {description}
          </p>

          {/* Features and Applications */}
          <div className="flex flex-col md:flex-row gap-6">
            {/* Features Column */}
            <div className="md:w-1/2">
              <div className="flex items-center mb-3">
                <div className="w-6 h-6 rounded-full bg-nyati-orange flex items-center justify-center mr-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="font-semibold text-lg text-nyati-navy">{t('ui.features', 'Features')}</h3>
              </div>

              {/* Features List */}
              <ul className="space-y-2 mb-6 md:mb-0">
                {features.slice(0, isExpanded ? features.length : 3).map((feature, idx) => (
                  <motion.li
                    key={idx}
                    className="flex items-start"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + (idx * 0.1) }}
                  >
                    <svg className="h-5 w-5 text-nyati-orange mt-0.5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">{feature}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* Applications Column */}
            <div className="md:w-1/2">
              <div className="flex items-center mb-3">
                <div className="w-6 h-6 rounded-full bg-nyati-green flex items-center justify-center mr-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-lg text-nyati-navy">{t('ui.applications', 'Applications')}</h3>
              </div>

              {/* Applications List */}
              <ul className="space-y-2">
                {applications.slice(0, isExpanded ? applications.length : 3).map((application, idx) => (
                  <motion.li
                    key={idx}
                    className="flex items-start"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + (idx * 0.1) }}
                  >
                    <svg className="h-5 w-5 text-nyati-green mt-0.5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">{application}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>

          {/* Show More/Less Button */}
          {((features.length > 3) || (applications.length > 3)) && (
            <motion.button
              className="mt-4 text-nyati-navy text-sm font-semibold flex items-center hover:text-nyati-orange-dark transition-colors duration-300"
              onClick={() => setIsExpanded(!isExpanded)}
              whileTap={{ scale: 0.97, transition: springUI }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              {isExpanded ? (
                <>
                  {t('ui.showLess', 'Show Less')}
                  <svg className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </>
              ) : (
                <>
                  {t('ui.showMore', 'Show More')}
                  <svg className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </>
              )}
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}
