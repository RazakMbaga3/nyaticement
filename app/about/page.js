'use client';

import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';

// Animation variants
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1, 
    transition: { duration: 0.5 } 
  }
};

const slideUp = {
  hidden: { y: 20, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1, 
    transition: { duration: 0.5, ease: "easeOut" }
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.1,
      staggerChildren: 0.1
    }
  }
};

const cardVariant = {
  hidden: { opacity: 0, y: 15 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: 0.4,
      ease: "easeOut" 
    }
  },
  hover: { 
    y: -5, 
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
    transition: { 
      duration: 0.2 
    }
  }
};

// Dynamically import below-the-fold components
const CoreValueCard = dynamic(() => import('@/app/components/ui/CoreValueCard'), {
  loading: () => <div className="bg-white border border-gray-200 overflow-hidden h-32 animate-pulse" />,
  ssr: false // Disable SSR for non-critical components
});

const AdvantageItem = dynamic(() => import('@/app/components/ui/AdvantageItem'), {
  loading: () => <div className="bg-white border border-gray-200 overflow-hidden h-24 animate-pulse" />,
  ssr: false
});

const CompactInfoCard = dynamic(() => import('@/app/components/ui/CompactInfoCard'), {
  loading: () => <div className="bg-white border border-gray-200 overflow-hidden h-48 animate-pulse" />,
  ssr: false
});

export default function AboutPage() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0.5]);
  
  const [activeVisionMission, setActiveVisionMission] = useState(null);

  const advantages = [
    {
      title: "Integrated Manufacturing",
      description: "Full control over production process ensures consistent quality and reliability."
    },
    {
      title: "Own Power for Uninterrupted Production",
      description: "10MW thermal power plant guarantees continuous operations independent of grid issues."
    },
    {
      title: "Own Clinker",
      description: "In-house clinker production maintains quality control from raw materials to final product."
    },
    {
      title: "Consistent Quality",
      description: "Rigorous testing at every stage ensures our cement meets the highest standards every time."
    },
    {
      title: "Better Energy-Efficiency",
      description: "Modern equipment and processes minimize energy consumption and reduce environmental impact."
    },
    {
      title: "Enhanced Sustainability",
      description: "Commitment to sustainable practices in production and community engagement."
    }
  ];

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      className="bg-gray-50"
    >
      {/* Compact Banner with Parallax Effect */}
      <div className="relative h-128 md:h-128 w-auto overflow-hidden" ref={ref}>
        <motion.div
          style={{ y, opacity }}
          className="absolute inset-0 w-full h-full"
        >
          <Image 
            src="/images/aboutus/group.webp" 
            alt="About-us Banner"
            fill 
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-nyati-navy/80 via-nyati-navy/40 to-transparent flex items-center">
            <div className="container mx-auto px-4">
              <h1 className="text-white text-4xl md:text-5xl lg:text-6xl font-black max-w-lg">Building Tanzania with Excellence</h1>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={fadeIn}
            className="mb-8"
          >
            <motion.div className="flex items-center gap-4 mb-8">
              <span className="block w-7 h-0.5 bg-nyati-orange shrink-0" aria-hidden="true" />
              <motion.h2
                variants={slideUp}
                className="text-nyati-navy text-xl md:text-2xl font-bold mb-0"
              >
                About Us
              </motion.h2>
              <div className="h-px flex-grow bg-gray-200"></div>
            </motion.div>
            
            <motion.div 
              variants={staggerContainer}
              className="space-y-2 mb-8 bg-white p-6 border border-gray-200"
            >
              <motion.p 
                variants={slideUp}
                className="text-sm md:text-base"
              >
                Lake Cement Ltd is a specialist in cement manufacturing with a state-of-the-art fully integrated cement plant, with a captive 10MW thermal power plant. Our plant is located in the Kigamboni district of Dar es Salaam and has an installed capacity of 1,000,000 MT per annum.
              </motion.p>
              <motion.p 
                variants={slideUp}
                className="text-sm md:text-base"
              >
                We produce consistent high quality cement for which we have leveraged best-in-class technologies and extensive sectoral experience. We started production in 2014 under the <strong className="text-nyati-navy">Nyati Cement</strong> brand. <strong className="text-nyati-navy">Nyati Cement</strong> is now the leading cement brand not only in Tanzania, but also has prominence in Rwanda, Burundi and other neighboring countries.
              </motion.p>
            </motion.div>

            {/* Enhanced Mission & Vision Section */}
            <motion.div 
              variants={fadeIn}
              className="mb-12"
            >
              <div className="grid md:grid-cols-2 gap-6">
                <motion.div 
                  variants={cardVariant}
                  whileHover="hover"
                  onMouseEnter={() => setActiveVisionMission('mission')}
                  onMouseLeave={() => setActiveVisionMission(null)}
                  className={`transition-all duration-300 border overflow-hidden ${activeVisionMission === 'mission' ? 'bg-nyati-navy border-nyati-navy' : 'bg-white border-gray-200'}`}
                >
                  <div className="p-6">
                    <h2 className={`font-black text-xl mb-3 ${activeVisionMission === 'mission' ? 'text-nyati-orange' : 'text-nyati-navy'}`}>
                      OUR MISSION
                    </h2>
                    <p className={`text-sm transition-colors duration-300 ${activeVisionMission === 'mission' ? 'text-white' : 'text-gray-700'}`}> 
                      To become the leading cement manufacturer in Tanzania, by delivering consistent high quality cement to our customers with service beyond our customers' expectations
                    </p>
                  </div>
                </motion.div>
                <motion.div 
                  variants={cardVariant}
                  whileHover="hover"
                  onMouseEnter={() => setActiveVisionMission('vision')}
                  onMouseLeave={() => setActiveVisionMission(null)}
                  className={`transition-all duration-300 border overflow-hidden ${activeVisionMission === 'vision' ? 'bg-nyati-orange border-nyati-orange' : 'bg-white border-gray-200'}`}
                >
                  <div className="p-6">
                    <h2 className={`font-black text-xl mb-3 ${activeVisionMission === 'vision' ? 'text-white' : 'text-nyati-navy'}`}>
                      OUR VISION
                    </h2>
                    <p className={`text-sm transition-colors duration-300 ${activeVisionMission === 'vision' ? 'text-white' : 'text-gray-700'}`}>
                      To become a key driver in Tanzania's growth by creating value for our customers, employees, business partners and shareholders - through fundamentally sound governance and policies
                    </p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
            
            {/* Core Values Section */}
            <motion.div
              variants={fadeIn}
              className="mb-12"
            >
              <div className="flex items-center gap-4 mb-8">
                <span className="block w-7 h-0.5 bg-nyati-orange shrink-0" aria-hidden="true" />
                <h2 className="text-xl md:text-2xl font-bold text-nyati-navy mb-0">Our Core Values</h2>
                <div className="h-px flex-grow bg-gray-200" />
              </div>
              
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <CoreValueCard 
                  index={0}
                  title="Integrity"
                  description="Honest and accurate reporting of performance, both internally and externally, creating an environment conducive to proper business conduct."
                />
                <CoreValueCard 
                  index={1}
                  title="Responsibility"
                  description="Protecting our stakeholders' interests is our responsibility, making it the core of all our policies and management decisions."
                />
                <CoreValueCard 
                  index={2}
                  title="Trust"
                  description="We are the trustees of the trust reposed on us by our stakeholders, guiding our actions and decisions at every level."
                />
                <CoreValueCard 
                  index={3}
                  title="Cooperative Effort"
                  description="We recognize that our society and surrounding communities are important stakeholders, making us responsible to practice good corporate citizenship."
                />
              </div>
            </motion.div>
            
            {/* Lake Cement Advantage Section */}
            <motion.div
              variants={fadeIn}
              className="mb-12"
            >
              <div className="bg-nyati-navy p-6 border-t-2 border-nyati-orange mb-6">
                <h2 className="text-2xl font-black text-white mb-1">THE LAKE CEMENT ADVANTAGE</h2>
                <p className="text-white/80 text-sm">Our commitment to excellence and innovation creates distinct advantages that benefit our customers and partners.</p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-3">
                {advantages.map((advantage, index) => (
                  <AdvantageItem 
                    key={index}
                    title={advantage.title}
                    description={advantage.description}
                    index={index}
                  />
                ))}
              </div>
            </motion.div>

            {/* Info Cards Section - Compact Grid */}
            <motion.div 
              variants={staggerContainer}
              className="grid md:grid-cols-3 gap-4"
            >
              <CompactInfoCard 
                title="THE PLANT"
                imageSrc="/images/aboutus/img1.jpg"
                description="Our integrated cement manufacturing unit, spread in an area of over 100 hectares, is the most modern, fully automated and energy-efficient plant of its kind in East Africa."
                linkPath="/about/plant"
                index={0}
              />
              
              <CompactInfoCard 
                title="CSR"
                imageSrc="/images/aboutus/img2.jpg"
                description="In addition to being a profitable corporate entity, we also strive to be a responsible corporate citizen. Our CSR initiatives traverse a wide spectrum of stakeholders."
                linkPath="/about/csr"
                index={1}
              />
              
              <CompactInfoCard 
                title="CODE OF CONDUCT"
                imageSrc="/images/aboutus/img3.jpg"
                description="Our Code of Conduct helps maintain the standard of business conduct at Lake Cement and ensures compliance with legal requirements."
                linkPath="/about/code-of-conduct"
                index={2}
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}