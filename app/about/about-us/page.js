'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import CoreValueCard from '@/app/components/ui/CoreValueCard';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { useTranslations } from '@/app/hooks/useTranslations';
import aboutUsEn from '../../translations/about-us-en.json';
import aboutUsSw from '../../translations/about-us-sw.json';

// The one About page. /about permanently redirects here (next.config.mjs).

// Sections fade up once as they scroll into view
const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5, ease: 'easeOut' },
};

const INFO_CARD_IMAGES = ['/images/aboutus/img1.jpg', '/images/aboutus/img2.jpg', '/images/aboutus/img3.jpg'];

// Inline orange-rule section heading used across the About pages
function SectionTitle({ children }) {
  return (
    <div className="flex items-center gap-4 mb-8">
      <span className="block w-7 h-0.5 bg-nyati-orange shrink-0" aria-hidden="true" />
      <h2 className="text-nyati-navy text-xl md:text-2xl font-bold mb-0">{children}</h2>
      <div className="h-px flex-grow bg-gray-200" />
    </div>
  );
}

function InfoCard({ title, imageSrc, description, linkPath, linkLabel }) {
  return (
    <div className="bg-white border border-gray-200 overflow-hidden flex flex-col h-full transition-colors hover:border-nyati-orange">
      <div className="relative h-32 overflow-hidden">
        <Image src={imageSrc} alt={title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-nyati-navy/80 to-transparent">
          <div className="absolute bottom-3 left-3">
            <h3 className="text-white font-bold text-lg mb-0">{title}</h3>
          </div>
        </div>
      </div>
      <div className="p-4 flex-grow flex flex-col">
        <p className="text-sm text-gray-700 flex-grow">{description}</p>
        <Link
          href={linkPath}
          className="mt-2 text-nyati-navy text-sm font-semibold inline-block hover:text-nyati-orange-dark transition-colors"
        >
          {linkLabel} &rarr;
        </Link>
      </div>
    </div>
  );
}

function AdvantageItem({ title, description, index }) {
  return (
    <div className="bg-white border border-gray-200 flex items-stretch h-full">
      <div className="bg-nyati-orange w-1 shrink-0" aria-hidden="true" />
      <div className="w-12 flex items-start justify-center pt-3 shrink-0">
        <span className="text-nyati-orange-dark text-lg font-bold">{index + 1}</span>
      </div>
      <div className="py-3 pr-4">
        <h3 className="text-base text-nyati-navy font-bold mb-1">{title}</h3>
        <p className="text-sm text-gray-600 mb-0">{description}</p>
      </div>
    </div>
  );
}

export default function AboutUsPage() {
  const { language } = useLanguage();
  const { t } = useTranslations();

  // Page-specific translations, statically bundled
  const page = (language === 'sw' ? aboutUsSw : aboutUsEn).aboutUsPage;
  const { hero, aboutSection, missionVision, coreValues, advantage, infoCards } = page;

  // Bold the brand name wherever it appears in the intro paragraphs
  const withBrand = (paragraph) =>
    paragraph.split(aboutSection.brandName).flatMap((part, i) =>
      i === 0
        ? [part]
        : [
            <strong key={i} className="text-nyati-navy">
              {aboutSection.brandName}
            </strong>,
            part,
          ]
    );

  return (
    <div className="bg-gray-50">
      {/* Hero */}
      <section className="relative min-h-[55vh] lg:min-h-[60vh] overflow-hidden bg-nyati-navy flex">
        <div className="absolute inset-0 z-0">
          <Image src="/images/aboutus/group1.jpg" alt="Lake Cement team" fill priority sizes="(max-width: 767px) 200vw, (max-width: 1279px) 150vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-nyati-navy via-nyati-navy/85 to-nyati-navy/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-nyati-navy/80 via-transparent to-transparent" />
        </div>

        <div className="container mx-auto px-4 relative z-10 flex">
          <div className="flex flex-col justify-end max-w-4xl pt-12 lg:pt-16 pb-14">
            <motion.h1
              className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 leading-[0.98]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {hero.title}
              <br />
              <span className="text-nyati-orange">{hero.highlight}</span>
            </motion.h1>
            <motion.p
              className="text-lg md:text-xl text-white/75 max-w-2xl mb-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              {hero.description}
            </motion.p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16 md:py-20">
        <div className="max-w-6xl mx-auto">
          {/* Who we are */}
          <motion.section {...reveal} className="mb-12">
            <SectionTitle>{aboutSection.title}</SectionTitle>
            <div className="space-y-3 bg-white p-6 border border-gray-200">
              {aboutSection.paragraphs.map((paragraph, index) => (
                <p key={index} className="text-sm md:text-base mb-0">
                  {withBrand(paragraph)}
                </p>
              ))}
            </div>
          </motion.section>

          {/* Mission & vision */}
          <motion.section {...reveal} className="mb-12 grid md:grid-cols-2 gap-6">
            <div className="bg-nyati-navy border-t-2 border-nyati-orange p-6">
              <h2 className="font-bold text-xl mb-2 text-nyati-orange">{missionVision.mission.title}</h2>
              <p className="text-sm text-white/85 mb-0">{missionVision.mission.description}</p>
            </div>
            <div className="bg-white border border-gray-200 border-t-2 border-t-nyati-orange p-6">
              <h2 className="font-bold text-xl mb-2 text-nyati-navy">{missionVision.vision.title}</h2>
              <p className="text-sm text-gray-700 mb-0">{missionVision.vision.description}</p>
            </div>
          </motion.section>

          {/* Core values */}
          <motion.section {...reveal} className="mb-12">
            <SectionTitle>{coreValues.title}</SectionTitle>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {coreValues.values.map((value, index) => (
                <CoreValueCard key={index} index={index} title={value.title} description={value.description} />
              ))}
            </div>
          </motion.section>

          {/* The Lake Cement advantage */}
          <motion.section {...reveal} className="mb-12">
            <div className="bg-nyati-navy p-6 border-t-2 border-nyati-orange mb-6">
              <h2 className="text-xl font-bold text-white mb-1">{advantage.title}</h2>
              <p className="text-white/80 text-sm mb-0">{advantage.description}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-3">
              {advantage.advantages.map((item, index) => (
                <AdvantageItem key={index} index={index} title={item.title} description={item.description} />
              ))}
            </div>
          </motion.section>

          {/* Links on to the plant, CSR and code of conduct */}
          <motion.section {...reveal} className="grid md:grid-cols-3 gap-4">
            {infoCards.map((card, index) => (
              <InfoCard
                key={card.linkPath}
                title={card.title}
                imageSrc={INFO_CARD_IMAGES[index]}
                description={card.description}
                linkPath={card.linkPath}
                linkLabel={t('quality.learnMore')}
              />
            ))}
          </motion.section>
        </div>
      </div>
    </div>
  );
}
