'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { useLanguage } from '@/app/contexts/LanguageContext';
import SectionHeader from '@/app/components/ui/SectionHeader';
import sustainabilityEn from '../translations/sustainability-en.json';
import sustainabilitySw from '../translations/sustainability-sw.json';

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: 'easeOut' },
};

/** Minor sub-heading: orange rule, left-aligned title, hairline to the edge. */
const SubHeading = ({ children }) => (
  <div className="flex items-center gap-4 mb-8">
    <span className="block w-7 h-0.5 bg-nyati-orange shrink-0" aria-hidden="true" />
    <h2 className="text-xl md:text-2xl font-bold mb-0 text-nyati-navy">{children}</h2>
    <span className="h-px flex-1 bg-gray-200" aria-hidden="true" />
  </div>
);

/** Compact list row with a square thumbnail. */
const ImageRow = ({ item }) => (
  <div className="p-5 flex items-start gap-4">
    <div className="w-14 h-14 relative shrink-0 overflow-hidden border-b-2 border-nyati-green">
      <Image src={item.icon} alt="" fill sizes="56px" className="object-cover" />
    </div>
    <div className="min-w-0">
      <h3 className="font-bold text-base text-nyati-navy mb-1">{item.title}</h3>
      <p className="text-sm text-nyati-dark-grey leading-relaxed mb-0">{item.text}</p>
    </div>
  </div>
);

const TECH_IMAGES = ['/images/sustainability/sus_img1.jpg', '/images/sustainability/sus_img2.jpg', '/images/sustainability/sus_img3.jpg'];
const ENERGY_IMAGES = ['/images/sustainability/sus_img4.jpg', '/images/sustainability/sus_img5.jpg'];
const INITIATIVE_IMAGES = ['/images/sustainability/sus_img6.jpg', '/images/sustainability/sus_img7.jpg'];

const withImages = (items, images) => items.map((item, i) => ({ ...item, icon: images[i] }));

export default function SustainabilityPage() {
  const { language } = useLanguage();

  // Page-specific translations, statically bundled (no client round-trip, no
  // build-time "missing" false alarms from an async load that hasn't resolved yet)
  const s = (language === 'sw' ? sustainabilitySw : sustainabilityEn).sustainabilityPage;

  const pioneeringTechnologies = withImages(s.technologies.items, TECH_IMAGES);
  const energyEfficientSolutions = withImages(s.energy.items, ENERGY_IMAGES);
  const otherInitiatives = withImages(s.initiatives.items, INITIATIVE_IMAGES);

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative min-h-[55vh] lg:min-h-[60vh] overflow-hidden bg-nyati-navy">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/sustainability/banner1.jpg"
            alt="Sustainability at Nyati Cement"
            fill
            priority
            sizes="(max-width: 767px) 200vw, (max-width: 1279px) 150vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-nyati-navy via-nyati-navy/85 to-nyati-navy/25"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-nyati-navy/80 via-transparent to-transparent"></div>
        </div>

        <div className="container mx-auto px-4 max-w-7xl h-full relative z-10">
          <div className="flex flex-col justify-end h-full max-w-4xl pt-12 lg:pt-16 pb-14">
            <motion.h1
              className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 leading-[0.98]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {s.hero.title}
              <br />
              <span className="text-nyati-orange">{s.hero.highlight}</span> {s.hero.titleEnd}
            </motion.h1>

            <motion.p
              className="text-lg md:text-xl text-white/75 max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              {s.hero.description}
            </motion.p>
          </div>
        </div>
      </section>

      {/* Introduction + Policy */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-7xl">
          <SectionHeader
            eyebrow={s.hero.breadcrumb.sustainability}
            title={
              <>
                {s.intro.title} <span className="text-nyati-orange-dark">{s.intro.highlight}</span>
              </>
            }
            intro={s.intro.text}
          />

          <SubHeading>{s.policy.title}</SubHeading>

          <div className="grid md:grid-cols-2 gap-4 md:gap-6">
            {s.policy.cards.map((card, index) => (
              <motion.div
                key={index}
                {...reveal}
                transition={{ ...reveal.transition, delay: index * 0.08 }}
                className="bg-nyati-navy border-l-4 border-nyati-orange p-6"
              >
                <div className="text-2xl font-bold text-nyati-orange mb-3 tabular-nums">{card.number}</div>
                <h3 className="text-xl font-bold text-white mb-2">{card.title}</h3>
                <p className="text-white/80 leading-relaxed mb-0">{card.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Measures + Commitment */}
      <section className="py-16 md:py-20 bg-gray-50 border-y border-gray-200">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid md:grid-cols-2 border border-gray-200 bg-white">
            <motion.div {...reveal} className="p-6 md:p-8">
              <h2 className="text-xl md:text-2xl font-bold mb-3 text-nyati-navy">{s.sustainability.title}</h2>
              <p className="text-nyati-dark-grey leading-relaxed mb-6">{s.sustainability.text}</p>
              <div className="relative h-64">
                <Image
                  src="/images/sustainability/sustinfo.png"
                  alt="Sustainability Infographic"
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-contain"
                />
              </div>
            </motion.div>

            <motion.div
              {...reveal}
              transition={{ ...reveal.transition, delay: 0.1 }}
              className="bg-nyati-green/5 p-6 md:p-8 flex flex-col justify-center border-t md:border-t-0 md:border-l border-gray-200"
            >
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-nyati-navy">{s.commitment.title}</h2>
              <div className="mb-5 relative h-56 overflow-hidden">
                <Image
                  src="/images/news/env.webp"
                  alt="Environmental Initiative"
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <blockquote className="border-l-4 border-nyati-green pl-4 m-0">
                <p className="text-nyati-dark-grey italic mb-2">{s.commitment.quote}</p>
                <footer className="font-bold text-nyati-navy text-sm">{s.commitment.attribution}</footer>
              </blockquote>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Technologies */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-7xl">
          <SectionHeader title={s.technologies.title} />

          <div className="grid md:grid-cols-3 border border-gray-200 divide-y md:divide-y-0 md:divide-x divide-gray-200 mb-16">
            {pioneeringTechnologies.map((tech, index) => (
              <motion.div
                key={index}
                {...reveal}
                transition={{ ...reveal.transition, delay: index * 0.06 }}
                className="p-6"
              >
                {/* Source photos are ~200px, so they stay thumbnail-sized */}
                <div className="relative w-16 h-16 overflow-hidden border-b-2 border-nyati-green mb-4">
                  <Image src={tech.icon} alt="" fill sizes="64px" className="object-cover" />
                </div>
                <h3 className="font-bold text-lg text-nyati-navy mb-2">{tech.title}</h3>
                <p className="text-sm text-nyati-dark-grey leading-relaxed mb-0">{tech.text}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-12 md:gap-8">
            <motion.div {...reveal}>
              <SubHeading>{s.energy.title}</SubHeading>
              <div className="border border-gray-200 divide-y divide-gray-200">
                {energyEfficientSolutions.map((item, index) => (
                  <ImageRow key={index} item={item} />
                ))}
              </div>
            </motion.div>

            <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.1 }}>
              <SubHeading>{s.initiatives.title}</SubHeading>
              <div className="border border-gray-200 divide-y divide-gray-200">
                {otherInitiatives.map((item, index) => (
                  <ImageRow key={index} item={item} />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
