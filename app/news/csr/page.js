'use client'
import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import Newsletter from '@/app/components/ui/Newsletter';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { useTranslations } from '@/app/hooks/useTranslations';
import { newsArticles } from '../newsData';
import csrEn from '../../translations/csr-en.json';
import csrSw from '../../translations/csr-sw.json';
import homeEn from '../../translations/home-sections-en.json';
import homeSw from '../../translations/home-sections-sw.json';

// Define CSR pillars const
const csrPillars = [
  { id: 'education', name: 'Education', icon: 'M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z M12 14l-6.16-3.422a12.083 12.083 0 00-.665 6.479A11.952 11.952 0 0112 20.055a11.952 11.952 0 016.824-2.998 12.078 12.078 0 00-.665-6.479L12 14z' },
  { id: 'health', name: 'Healthcare', icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' },
  { id: 'environment', name: 'Environment', icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z' },
  { id: 'community', name: 'Community', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' }
];

// Mock data for CSR news with translation support
const curatedCsrArticles = [
  {
    id: 3,
    titles: {
      en: "Nyati Cement Donates Cement Bags for School Construction",
      sw: "Nyati Cement Yatoa Mifuko ya Saruji kwa Ajili ya Ujenzi wa Shule"
    },
    excerpts: {
      en: "Nyati Cement donated 400 bags of cement to the Bagamoyo District Commissioner for school construction, showing our commitment to CSR and support for education infrastructure development in local communities.",
      sw: "Nyati Cement yatoa mifuko 400 kwa Mkuu wa Wilaya ya Bagamoyo kwa ajili ya ujenzi wa Shule. Ikionyesha dhamira yetu ya CSR na msaada kwa maendeleo ya miundombinu ya elimu katika jamii za ndani."
    },
    date: "2024-01-25",
    image: "/images/news/5.jpg",
    category: "csr",
    pillar: "education",
    featured: true
  },
  {
    id: 5,
    titles: {
      en: "Lake Cement Leads Blood Donation Drive to Save Lives",
      sw: "Lake Cement Yaongoza Kampeni ya Kutoa Damu kuokoa Maisha"
    },
    excerpts: {
      en: "Lake Cement has demonstrated corporate social responsibility through an impactful blood donation drive at our factory. The initiative aims to address the critical shortage of blood supplies in Tanzania's healthcare system and highlights our dedication to community health and wellbeing.",
      sw: "Lake Cement imeonyesha uwajibikaji wa kijamii kupitia kampeni yenye athari ya kutoa damu katika kiwanda chetu. Mpango huu unalenga kushughulikia upungufu mkubwa wa ugavi wa damu katika mfumo wa afya wa Tanzania na kuonyesha dhamira yetu ya afya na ustawi wa jamii."
    },
    date: "2023-05-17",
    image: "/images/news/damu4.webp",
    category: "csr",
    pillar: "health",
    link: "https://www.michuzi.co.tz/2017/05/lake-cement-yachangia-damu-katika.html"
  },
];

// CSR articles published through the admin (category "csr") are added after
// the curated ones above, linking to their own /news/<id> page.
const PILLAR_IDS = csrPillars.map((p) => p.id);
const curatedIds = new Set(curatedCsrArticles.map((a) => a.id));
const csrNewsArticles = [
  ...curatedCsrArticles,
  ...newsArticles
    .filter((a) => a.category === 'csr' && !curatedIds.has(a.id))
    .map((a) => ({
      id: a.id,
      titles: { en: a.title, sw: a.title_sw || a.title },
      excerpts: { en: a.excerpt, sw: a.excerpt_sw || a.excerpt },
      date: a.date,
      image: a.mainImage,
      category: 'csr',
      pillar: PILLAR_IDS.includes(a.pillar) ? a.pillar : 'community',
      featured: !!a.featured,
    })),
].sort((a, b) => String(b.date).localeCompare(String(a.date)));

// Define animation variants
const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      staggerChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5
    }
  }
};

export default function CSRNewsPage() {  // Get language context and translations
  const { language } = useLanguage();
  const { t } = useTranslations();
  
  // Page-specific translations, statically bundled (no client round-trip, no
  // build-time "missing" false alarms from an async load that hasn't resolved yet)
  const pageTranslations = language === 'sw' ? csrSw : csrEn;
  const copy = (language === 'sw' ? homeSw : homeEn).newsCsr;

  // Helper function to get page translations
  const pt = (key) => {
    if (!key || !pageTranslations) {
      return key; 
    }
    
    // Handle nested keys (e.g., 'csrPage.hero.title')
    const keys = key.split('.');
    let value = pageTranslations;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // If the key is not found in page translations, try using the general translations
        return t(key, key);
      }
    }
    
    // Make sure we're returning a valid string, not an object
    if (value !== null && typeof value === 'object') {
      console.warn(`Translation value is an object, not a string: ${key}`);
      return key;
    }
    
    return value === null || value === undefined ? key : value;
  };

  // State for parallax scrolling effect
  const [scrollY, setScrollY] = useState(0)
  // State for search functionality
  const [searchQuery, setSearchQuery] = useState('')
  // State for active CSR category
  const [activeCategory, setActiveCategory] = useState('all')
  // Ref for scroll animations
  const contentRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: contentRef,
    offset: ["start end", "end start"]
  })

  // Parallax and animation effects
  const y = useTransform(scrollYProgress, [0, 1], [0, -50])
  const opacity = useTransform(scrollYProgress, [0, 0.3, 1], [0.6, 1, 1])

  // Handle scroll for parallax effect
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
    }
    
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Format date for consistency
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const date = new Date(dateString);
    // Use correct locale based on language
    return date.toLocaleDateString(language === 'sw' ? 'sw-TZ' : 'en-US', options);
  };  // Update pillar names based on language
  const localizedPillars = csrPillars.map(pillar => ({
    ...pillar,
    name: pt(`csrPage.pillars.${pillar.id === 'health' ? 'healthcare' : pillar.id}.name`) || pillar.name
  }));

  // Add a helper function to get localized content
  const getLocalizedContent = (content, language) => {
    return content[language] || content['en']; // Fallback to English if translation not available
  };

  // Get filtered articles
  const filteredArticles = csrNewsArticles.filter(article => {
    const title = getLocalizedContent(article.titles, language);
    const excerpt = getLocalizedContent(article.excerpts, language);
    const matchesSearch = searchQuery === '' || 
                         title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || article.pillar === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div ref={contentRef} className="min-h-screen bg-gray-50">
      {/* Hero section with parallax effect */}
      <section className="relative h-60 md:h-72 lg:h-80 overflow-hidden">
        <motion.div 
          className="absolute inset-0 w-full h-full"
          style={{ y }}
        >
          <div className="absolute inset-0 bg-nyati-green opacity-90 z-10"></div>
          <motion.div 
            className="relative container mx-auto px-4 h-full flex items-center z-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div>
              <h1 className="text-white text-4xl md:text-5xl font-bold mb-3 font-display">
                {pt('csrPage.intro.title')}
              </h1>
              <div className="h-1 w-32 bg-nyati-orange mb-4"></div>
              <p className="text-white/90 text-sm md:text-base max-w-xl">
                {pt('csrPage.intro.description')}
              </p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <div className="pt-10 pb-20">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Search and Filter Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white border border-gray-200 p-4 mb-10 flex flex-col md:flex-row justify-between items-center gap-4"
          >
            {/* Search Input */}
            <div className="relative w-full md:w-auto flex-grow max-w-md">
              <input
                type="search"
                aria-label={language === 'sw' ? 'Tafuta habari za CSR' : 'Search CSR news'}
                placeholder={pt('csrPage.search.placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-nyati-green/50"
              />
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            {/* Category Filters */}
            <div className="flex flex-wrap justify-center gap-2">
              {localizedPillars.map((pillar) => (
                <button 
                  key={pillar.id}
                  onClick={() => setActiveCategory(pillar.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center ${
                    activeCategory === pillar.id 
                      ? 'bg-nyati-green text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={pillar.icon} />
                  </svg>
                  {pillar.name}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Articles Grid */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-16"
          >
            <div className="flex items-center gap-4 mb-8">
  <span className="block w-7 h-0.5 bg-nyati-orange shrink-0" aria-hidden="true" />
  <h2 className="text-xl md:text-2xl font-bold text-nyati-navy mb-0">{activeCategory === 'all' ? copy.allInitiatives : pt(`csrPage.pillars.${activeCategory === 'health' ? 'healthcare' : activeCategory}.name`)}</h2>
  <div className="h-px flex-grow bg-gray-200" />
</div>

            {filteredArticles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredArticles.map((article) => (
                  <motion.div 
                    key={article.id}
                    variants={itemVariants}
                    className="bg-white border border-gray-200 overflow-hidden group"
                  >
                    <div className="relative h-52 overflow-hidden">
                      <Image 
                        src={article.image} 
                        alt={getLocalizedContent(article.titles, language)} 
                        fill
                        className="object-cover"
                      />                      <div className="absolute top-0 right-0 m-3">
                        <span className="bg-nyati-green text-white text-xs px-2 py-1 rounded-full uppercase font-semibold tracking-wide">
                          {pt(`csrPage.pillars.${article.pillar === 'health' ? 'healthcare' : article.pillar}.name`)}
                        </span>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="text-xs text-gray-500 mb-2">
                        {formatDate(article.date)}
                      </div>
                      <h3 className="text-lg font-bold mb-2 text-nyati-green group-hover:text-nyati-orange transition-colors">
                        {getLocalizedContent(article.titles, language)}
                      </h3>
                      <p className="text-gray-700 text-sm mb-4 line-clamp-3">
                        {getLocalizedContent(article.excerpts, language)}
                      </p>
                      {article.link ? (
                        <a 
                          href={article.link} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-flex items-center text-nyati-navy font-semibold hover:text-nyati-orange text-sm transition-colors"
                        >
                          {copy.readMore}
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      ) : (
                        <Link 
                          href={`/news/${article.id}`}
                          className="inline-flex items-center text-nyati-navy font-semibold hover:text-nyati-orange text-sm transition-colors"
                        >
                          {copy.readMore}
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </Link>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center p-10 bg-gray-50 border border-gray-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-bold text-gray-700 mb-2">
                  {copy.emptyTitle}
                </h3>
                <p className="text-gray-500">
                  {copy.emptyBody}
                </p>
              </div>
            )}
          </motion.section>
          
          {/* Our Impact Stats Section */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="mb-16"
          >
            <div className="flex items-center gap-4 mb-8">
  <span className="block w-7 h-0.5 bg-nyati-orange shrink-0" aria-hidden="true" />
  <h2 className="text-xl md:text-2xl font-bold text-nyati-navy mb-0">{copy.impactTitle}</h2>
  <div className="h-px flex-grow bg-gray-200" />
</div>
            
            <div className="bg-white border border-gray-200 overflow-hidden p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center p-4">
                  <div className="bg-nyati-green/10 w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-nyati-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-nyati-green mb-2">15+</h3>
                  <p className="text-gray-600">{copy.impact.schools}</p>
                </div>
                
                <div className="text-center p-4">
                  <div className="bg-nyati-green/10 w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-nyati-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-nyati-green mb-2">5,000+</h3>
                  <p className="text-gray-600">{copy.impact.community}</p>
                </div>
                
                <div className="text-center p-4">
                  <div className="bg-nyati-green/10 w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-nyati-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-nyati-green mb-2">500+</h3>
                  <p className="text-gray-600">{copy.impact.blood}</p>
                </div>
                
                <div className="text-center p-4">
                  <div className="bg-nyati-green/10 w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-nyati-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-nyati-green mb-2">10,000+</h3>
                  <p className="text-gray-600">{copy.impact.trees}</p>
                </div>
              </div>
            </div>
          </motion.section>
          
          {/* Get Involved - NEW SECTION */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="mb-16"
          >
            <div className="flex items-center gap-4 mb-8">
  <span className="block w-7 h-0.5 bg-nyati-orange shrink-0" aria-hidden="true" />
  <h2 className="text-xl md:text-2xl font-bold text-nyati-navy mb-0">{copy.getInvolvedTitle}</h2>
  <div className="h-px flex-grow bg-gray-200" />
</div>
            
            <div className="bg-white border border-gray-200 overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="p-8">
                  <h3 className="text-xl font-bold mb-4 text-nyati-green">{copy.partnerTitle}</h3>
                  <p className="text-gray-700 mb-6">
                    {copy.partnerBody}
                  </p>
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="bg-nyati-green/10 p-2 rounded-full mt-1 mr-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-nyati-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-nyati-navy">{copy.partners.community.title}</h4>
                        <p className="text-gray-600 text-sm">{copy.partners.community.body}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="bg-nyati-green/10 p-2 rounded-full mt-1 mr-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-nyati-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-nyati-navy">{copy.partners.education.title}</h4>
                        <p className="text-gray-600 text-sm">{copy.partners.education.body}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="bg-nyati-green/10 p-2 rounded-full mt-1 mr-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-nyati-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-nyati-navy">{copy.partners.government.title}</h4>
                        <p className="text-gray-600 text-sm">{copy.partners.government.body}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-nyati-green/5 p-8">
                  <h3 className="text-xl font-bold mb-4 text-nyati-green">{copy.contactTitle}</h3>
                  <p className="text-gray-700 mb-6">
                    {copy.contactBody}
                  </p>
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="bg-nyati-green/10 p-2 rounded-full mt-1 mr-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-nyati-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-nyati-navy">{copy.emailLabel}</h4>
                        <p className="text-gray-600 text-sm">csr@lakecement.co.tz</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="bg-nyati-green/10 p-2 rounded-full mt-1 mr-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-nyati-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-nyati-navy">{copy.phoneLabel}</h4>
                        <p className="text-gray-600 text-sm">+255 (0) 22 123 4567</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="bg-nyati-green/10 p-2 rounded-full mt-1 mr-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-nyati-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-nyati-navy">{copy.addressLabel}</h4>
                        <p className="text-gray-600 text-sm">{copy.address}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
          
          {/* Newsletter Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-12"
          >
            <Newsletter />
          </motion.div>
          
        </div>
      </div>
    </div>
  )
}