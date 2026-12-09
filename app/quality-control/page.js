"use client";

import Image from 'next/image';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useLanguage } from '@/app/contexts/LanguageContext';
import SectionHeader from '@/app/components/ui/SectionHeader';
import qualityEn from '../translations/quality-control-en.json';
import qualitySw from '../translations/quality-control-sw.json';

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: 'easeOut' },
};

/** Strips a legacy "01. " prefix from step titles; the number is rendered separately. */
const stepTitle = (title) => String(title).replace(/^\d+\.\s*/, '');

export default function QualityControlPage() {
  const { language } = useLanguage();

  // Page copy is statically bundled so arrays (policies, features, steps) are
  // available in both languages; the global t() helper cannot return arrays.
  const q = (language === 'sw' ? qualitySw : qualityEn).quality;

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative min-h-[55vh] lg:min-h-[60vh] overflow-hidden bg-nyati-navy">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/quality/QC.jpg"
            alt="Our Manufacturing Plant"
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
              {q.hero.title}
              <br />
              <span className="text-nyati-orange">{q.hero.highlight}</span>
            </motion.h1>

            <motion.p
              className="text-lg md:text-xl text-white/75 max-w-2xl mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              {q.hero.description}
            </motion.p>

            <motion.div
              className="grid grid-cols-2 md:grid-cols-3 gap-px bg-white/10 max-w-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="bg-nyati-navy p-4">
                <div className="text-nyati-orange text-2xl font-bold mb-1">{q.hero.stats.iso}</div>
                <div className="text-white text-sm">{q.hero.stats.certified}</div>
              </div>
              <div className="bg-nyati-navy p-4">
                <div className="text-nyati-orange text-2xl font-bold mb-1">{q.hero.stats.tbs}</div>
                <div className="text-white text-sm">{q.hero.stats.approved}</div>
              </div>
              <div className="hidden md:block bg-nyati-navy p-4">
                <div className="text-nyati-orange text-2xl font-bold mb-1">{q.hero.stats.quality}</div>
                <div className="text-white text-sm">{q.hero.stats.assured}</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Quality Policy + plant technologies */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-7xl">
          <SectionHeader eyebrow={q.eyebrow} title={q.policy.title} intro={q.intro} />

          <div className="grid md:grid-cols-2 gap-4 md:gap-6 mb-16">
            {q.policy.policies.map((card, index) => (
              <motion.div
                key={index}
                {...reveal}
                transition={{ ...reveal.transition, delay: index * 0.08 }}
                className="bg-nyati-navy border-l-4 border-nyati-orange p-6 flex items-start gap-5"
              >
                <div className="shrink-0 text-4xl font-bold text-nyati-orange leading-none tabular-nums">
                  {String(card.number).padStart(2, '0')}
                </div>
                <p className="text-white/90 text-base leading-relaxed mb-0">{card.text}</p>
              </motion.div>
            ))}
          </div>

          <div className="flex items-center gap-4 mb-4">
            <span className="block w-7 h-0.5 bg-nyati-orange shrink-0" aria-hidden="true" />
            <h2 className="text-xl md:text-2xl font-bold mb-0 text-nyati-navy">{q.technologiesTitle}</h2>
            <span className="h-px flex-1 bg-gray-200" aria-hidden="true" />
          </div>
          <p className="text-base text-nyati-dark-grey max-w-3xl mb-8">{q.technologies}</p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {q.features.map((feature, index) => (
              <motion.div
                key={index}
                {...reveal}
                transition={{ ...reveal.transition, delay: index * 0.06 }}
                className="bg-white border border-gray-200 flex flex-col"
              >
                <div className="relative h-32 w-full flex justify-center items-center bg-gray-50">
                  <Image
                    src={feature.image}
                    alt=""
                    width={100}
                    height={100}
                    className="object-contain p-2"
                  />
                </div>
                <div className="p-5 flex-grow border-t-2 border-nyati-orange">
                  <p
                    className="text-sm text-nyati-dark-grey leading-relaxed mb-0"
                    dangerouslySetInnerHTML={{ __html: feature.text }}
                  ></p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quality commitment (lab photo + copy) */}
      <section className="py-16 md:py-20 bg-gray-50 border-y border-gray-200">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <motion.div {...reveal} className="relative w-full aspect-[4/3] border border-gray-200 overflow-hidden">
              <Image
                src="/images/quality/qcteam.jpg"
                alt="Quality Control Laboratory"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </motion.div>

            <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.1 }}>
              <SectionHeader title={q.commitment.title} />
              <p className="text-base text-nyati-dark-grey leading-relaxed mb-4">{q.commitment.paragraph1}</p>
              <p className="text-base text-nyati-dark-grey leading-relaxed mb-6">{q.commitment.paragraph2}</p>
              <div className="flex flex-wrap gap-2">
                {['iso', 'tbs', 'quality'].map((key) => (
                  <Link
                    key={key}
                    href="/about/certifications"
                    className="bg-white text-nyati-navy text-xs font-semibold px-3 py-1.5 border border-gray-200 hover:border-nyati-orange transition-colors"
                  >
                    {q.commitment.tags[key]}
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Quality assurance process: compact numbered timeline.
          Vertical on mobile/tablet, horizontal 5-up on desktop. */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-7xl">
          <SectionHeader title={q.process.title} />

          <ol className="relative grid gap-8 lg:gap-6 lg:grid-cols-5 list-none p-0 m-0">
            {/* connecting rail */}
            <span className="absolute left-5 top-5 bottom-5 w-px bg-gray-200 lg:hidden" aria-hidden="true" />
            <span className="hidden lg:block absolute top-5 left-5 right-5 h-px bg-gray-200" aria-hidden="true" />

            {q.process.steps.map((step, i) => (
              <motion.li
                key={i}
                {...reveal}
                transition={{ ...reveal.transition, delay: i * 0.06 }}
                className="relative pl-16 lg:pl-0 lg:pt-16 min-w-0"
              >
                <span
                  className="absolute left-0 top-0 flex items-center justify-center w-10 h-10 bg-nyati-navy text-white text-sm font-bold tabular-nums"
                  aria-hidden="true"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="text-lg font-bold text-nyati-navy mb-2 leading-snug">{stepTitle(step.title)}</h3>
                <p className="text-sm text-nyati-dark-grey leading-relaxed mb-0">{step.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing banner */}
      <section className="py-16 md:py-20 bg-nyati-navy border-t-2 border-nyati-orange">
        <div className="container mx-auto px-4 max-w-7xl">
          <motion.div {...reveal} className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="block w-7 h-0.5 bg-nyati-orange" aria-hidden="true" />
                <span className="text-xs font-bold tracking-[0.18em] uppercase text-white/80">{q.eyebrow}</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold leading-tight tracking-tight text-white mb-4">
                {q.banner.title}
              </h2>
              <p className="text-base md:text-lg text-white/75 leading-relaxed mb-0">{q.banner.text}</p>
            </div>
            <Link
              href="/contact"
              className="shrink-0 inline-flex items-center justify-center bg-nyati-orange text-white font-semibold px-6 py-3 hover:bg-nyati-orange/90 transition-colors"
            >
              {q.banner.cta}
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
