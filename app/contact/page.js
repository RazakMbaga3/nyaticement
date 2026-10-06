'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/app/contexts/LanguageContext'
import { useTranslations } from '@/app/hooks/useTranslations'
import emailjs from '@emailjs/browser';
import contactEn from '../translations/contact-en.json'
import contactSw from '../translations/contact-sw.json'

export default function ContactPage() {
  // Get language context and general translations
  const { language } = useLanguage()
  const { t } = useTranslations()
  
  // Page-specific translations, statically bundled (no client round-trip, no
  // build-time "missing" false alarms from an async load that hasn't resolved yet)
  const pageTranslations = language === 'sw' ? contactSw : contactEn

  // Helper function to get page translations
  const pt = (key) => {
    if (!key || !pageTranslations) {
      return key // Return the key if it's empty or if there are no translations
    }
    
    // Handle nested keys (e.g., 'contactPage.hero.title')
    const keys = key.split('.')
    let value = pageTranslations
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        console.warn(`Translation key not found: ${key}`)
        return key // Return the key if not found
      }
    }
    
    return value === null || value === undefined ? key : value
  }
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    contactNumber: '',
    email: '',
    firmName: '',
    address: '',
    query: ''
  })

  const [submitStatus, setSubmitStatus] = useState(null)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const form = useRef();

  const validateField = (name, value) => {
    const v = value.trim()
    switch (name) {
      case 'firstName':
      case 'lastName':
      case 'address':
        return v ? '' : pt('contactPage.form.errors.required') || 'This field is required.'
      case 'email':
        if (!v) return pt('contactPage.form.errors.required') || 'This field is required.'
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
          ? ''
          : pt('contactPage.form.errors.email') || 'Enter a valid email address.'
      case 'contactNumber':
        if (!v) return pt('contactPage.form.errors.required') || 'This field is required.'
        return /^[+\d][\d\s()-]{6,}$/.test(v)
          ? ''
          : pt('contactPage.form.errors.phone') || 'Enter a valid phone number.'
      case 'query':
        if (!v) return pt('contactPage.form.errors.required') || 'This field is required.'
        return v.length >= 10
          ? ''
          : pt('contactPage.form.errors.messageTooShort') || 'Please give us a little more detail (at least 10 characters).'
      default:
        return ''
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Only clear a live error as the user fixes it; don't start flagging
    // fields they haven't finished typing in yet.
    setErrors(prev => (prev[name] ? { ...prev, [name]: validateField(name, value) } : prev))
  };

  const handleBlur = (e) => {
    const { name, value } = e.target
    setErrors(prev => ({ ...prev, [name]: validateField(name, value) }))
  };

  const fieldClass = (name) =>
    `w-full px-4 py-2 border transition-all duration-200 focus:outline-none focus:ring-2 ${
      errors[name]
        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
        : 'border-gray-300 focus:ring-nyati-orange/50 focus:border-nyati-orange'
    }`

  const fieldError = (name) =>
    errors[name] ? (
      <p id={`${name}-error`} role="alert" className="mt-1.5 text-sm text-red-600">
        {errors[name]}
      </p>
    ) : null

  const sendEmail = async (e) => {
    e.preventDefault();

    const required = ['firstName', 'lastName', 'contactNumber', 'email', 'address', 'query']
    const nextErrors = {}
    required.forEach(name => {
      const message = validateField(name, formData[name])
      if (message) nextErrors[name] = message
    })

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setSubmitStatus(null)
      // Move focus to the first problem field so keyboard and screen-reader
      // users aren't left guessing why submit did nothing.
      form.current?.querySelector(`[name="${Object.keys(nextErrors)[0]}"]`)?.focus()
      return
    }

    setIsSubmitting(true);

    // Format full name for the template
    const fullName = `${formData.firstName} ${formData.lastName}`;
    
    // Prepare template parameters
    const templateParams = {
      from_name: "Contact Form Submission",
      to_name: "Recipient",
      name: fullName,
      time: new Date().toLocaleString(),
      query: formData.query,
      firmName: formData.firmName,
      contactNumber: formData.contactNumber,
      email: formData.email,
      address: formData.address,
      subject: "New Contact Form Submission",
      message: formData.query
    };

    try {
      await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
        templateParams,
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY
      );

      setSubmitStatus({
        success: true,
        message: pt('contactPage.form.status.success') || 'Your message has been sent successfully! We will get back to you soon.'
      });
      // Reset form after successful submission
      handleReset();
    } catch (error) {
      setSubmitStatus({
        success: false,
        message: pt('contactPage.form.status.error') || 'There was an error sending your message. Please try again later.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      firstName: '',
      lastName: '',
      contactNumber: '',
      email: '',
      firmName: '',
      address: '',
      query: ''
    })
    setErrors({})
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 24 }
    }
  }
  // Get contact information from translations
  const contactInfo = {
    corporate: {
      title: pt('contactPage.offices.locations.corporate.title') || "Corporate Office",
      name: "IPN Pathak",
      position: pt('contactPage.offices.locations.corporate.position') || "Strategic Business Head",
      address: pt('contactPage.offices.locations.corporate.address') || "First Floor, ATC House, Plot 773/40, Ohio Street,\nPO Box-40707, Dar-Es-Salaam, Tanzania",
      phone: pt('contactPage.offices.locations.corporate.phone') || "Tel: +255 22 2139610",
      email: "indra.pathak@lakecement.co.tz"
    },
    plant: {
      title: pt('contactPage.offices.locations.plant.title') || "Plant",
      name: "Pavan Gandhi",
      position: pt('contactPage.offices.locations.plant.position') || "Chief Plant Operations Officer",
      address: pt('contactPage.offices.locations.plant.address') || "Kimbiji, Plot No. 265, Municipal Council - Temeke,\nPO Box-40707, Dar-Es-Salaam, Tanzania",
      phone: pt('contactPage.offices.locations.plant.phone') || "Tel:  +255 777 286 841",
      email: "pavan.gandhi@lakecement.co.tz"
    },
    sales: [
      {
        region: pt('contactPage.offices.sales.regions.0.region') || "Dar Es Salaam | Pwani | Kilimanjaro | Arusha | Tanga - Projects",
        email: "sales@lakecement.co.tz",
        phone: pt('contactPage.offices.sales.regions.0.phone') || "Tel: +255 713 556 004"
      },
      {
        region: pt('contactPage.offices.sales.regions.1.region') || "Morogoro | Dodoma | Singida | Southern Highland",
        email: "ajit.singh@lakecement.co.tz",
        phone: pt('contactPage.offices.sales.regions.1.phone') || "Tel: +255 677 111 083"
      },
      {
        region: pt('contactPage.offices.sales.regions.2.region') || "Tabora | Kigoma | Kahama | Geita | Shinyanga | Mwanza",
        email: "nirav.oza@lakecement.co.tz",
        phone: pt('contactPage.offices.sales.regions.2.phone') || "Tel: +255 677 054 539"
      }
    ]
  }

  return (
    <div className="bg-gray-50">
      {/* Hero Section */}
      <section className="relative min-h-[55vh] lg:min-h-[60vh] overflow-hidden bg-nyati-navy">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/contactus/call.jpg"
            alt="Contact Us"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-nyati-navy via-nyati-navy/85 to-nyati-navy/25"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-nyati-navy/80 via-transparent to-transparent"></div>
        </div>

        <div className="container mx-auto px-4 h-full relative z-10">
          <div className="flex flex-col justify-end h-full max-w-4xl pb-14">
            {/* Breadcrumb Navigation */}
            <nav className="mb-6">
              <ol className="flex items-center space-x-2 text-sm text-white/70">
                <li><Link href="/" className="hover:text-nyati-orange transition-colors">{pt('contactPage.hero.breadcrumbs.home') || 'Home'}</Link></li>
                <li><span className="text-white/40">/</span></li>
                <li><span className="text-white">{pt('contactPage.hero.breadcrumbs.contact') || 'Contact'}</span></li>
              </ol>
            </nav>

            {/* Hero Title & Content */}
            <motion.h1
              className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 leading-[0.98]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {pt('contactPage.hero.title') || 'Get in Touch'}
              <br />
              <span className="text-nyati-orange">{pt('contactPage.hero.titleSpan') || 'With Us'}</span>
            </motion.h1>

            <motion.p
              className="text-lg md:text-xl text-white/75 max-w-2xl mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              {pt('contactPage.hero.description') || 'Have a question or need assistance? Our team is here to help. We aim to respond to all inquiries within 24 hours.'}
            </motion.p>

            {/* Key Metrics */}
            <motion.div
              className="grid grid-cols-2 md:grid-cols-3 gap-px bg-white/10 max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="bg-nyati-navy p-4">
                <div className="text-nyati-orange text-2xl font-bold mb-1">{pt('contactPage.hero.stats.support.value') || '24/7'}</div>
                <div className="text-white text-sm">{pt('contactPage.hero.stats.support.label') || 'Support'}</div>
              </div>
              <div className="bg-nyati-navy p-4">
                <div className="text-nyati-orange text-2xl font-bold mb-1">{pt('contactPage.hero.stats.responseTime.value') || '<1hr'}</div>
                <div className="text-white text-sm">{pt('contactPage.hero.stats.responseTime.label') || 'Response Time'}</div>
              </div>
              <div className="hidden md:block bg-nyati-navy p-4">
                <div className="text-nyati-orange text-2xl font-bold mb-1">{pt('contactPage.hero.stats.customerFocus.value') || '100%'}</div>
                <div className="text-white text-sm">{pt('contactPage.hero.stats.customerFocus.label') || 'Customer Focus'}</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="container max-w-7xl mx-auto px-4 py-12">
        {/* Redesigned Contact Cards Section */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={containerVariants}
          className="mb-16"
        >
          <div className="relative mb-12 flex items-center">
            <div className="flex-grow h-px bg-gray-200"></div>            <h2 className="section-title px-4 mb-0 flex items-center">
              <span className="mr-3 text-nyati-orange">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </span>
              {pt('contactPage.offices.title') || 'Our Offices'}
            </h2>
            <div className="flex-grow h-px bg-gray-200"></div>
          </div>
          
          {/* Two-column layout on desktop, stacked on mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Combined Office & Plant Card */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -3 }}
              className="bg-white border border-gray-200 overflow-hidden"
            >
              <div className="bg-nyati-navy py-3 px-4">
                <h3 className="text-white font-bold text-lg">{pt('contactPage.offices.locations.title') || 'Our Locations'}</h3>
              </div>
              
              <div className="p-5">
                {/* Corporate Office Section */}
                <div className="mb-4 pb-6 border-b border-gray-100">
                  <h4 className="font-bold text-nyati-orange text-lg">Corporate Office</h4>
                  
                  <div className="space-y-0">
                    <div className="flex items-start">
                      <svg className="w-4 h-4 text-nyati-orange mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <p className="text-sm text-gray-600 whitespace-pre-line">{contactInfo.corporate.address}</p>
                    </div>
                    
                    <h5 className="font-medium text-nyati-dark-grey mb-1">{contactInfo.corporate.name}</h5>
                    <p className="text-gray-600 text-sm mb-2">{contactInfo.corporate.position}</p>
                    
                    <div className="flex items-center">
                      <svg className="w-4 h-4 text-nyati-orange mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                      </svg>
                      <p className="text-sm text-gray-600">{contactInfo.corporate.phone}</p>
                    </div>
                    
                    <div className="flex items-center">
                      <svg className="w-4 h-4 text-nyati-orange mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                      </svg>
                      <a href={`mailto:${contactInfo.corporate.email}`} className="text-sm text-nyati-navy hover:text-nyati-orange transition-colors">{contactInfo.corporate.email}</a>
                    </div>
                  </div>
                </div>
                
                {/* Plant Section */}
                <div>
                  <h4 className="font-bold text-nyati-orange text-lg">Plant</h4>
                  
                  <div className="space-y-0">
                    <div className="flex items-start">
                      <svg className="w-4 h-4 text-nyati-orange mt-1 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      </svg>
                      <p className="text-sm text-gray-600 whitespace-pre-line">{contactInfo.plant.address}</p>
                    </div>
                    
                    <h5 className="font-medium text-nyati-dark-grey mb-1">{contactInfo.plant.name}</h5>
                    <p className="text-gray-600 text-sm mb-2">{contactInfo.plant.position}</p>
                    
                    <div className="flex items-center">
                      <svg className="w-4 h-4 text-nyati-orange mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                      </svg>
                      <p className="text-sm text-gray-600">{contactInfo.plant.phone}</p>
                    </div>
                    
                    <div className="flex items-center">
                      <svg className="w-4 h-4 text-nyati-orange mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                      </svg>
                      <a href={`mailto:${contactInfo.plant.email}`} className="text-sm text-nyati-navy hover:text-nyati-orange transition-colors">{contactInfo.plant.email}</a>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Sales and Marketing Card */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -3 }}
              className="bg-white border border-gray-200 overflow-hidden"
            >
              <div className="bg-nyati-navy py-3 px-4">
                <h3 className="text-white font-bold text-base">{pt('contactPage.offices.sales.title') || 'Sales and Marketing'}</h3>
              </div>
              
              <div className="p-5">
                <div className="space-y-3 mt-6">
                  {contactInfo.sales.map((region, index) => (
                    <div key={index} className={`${index !== contactInfo.sales.length - 1 ? 'pb-5 border-b border-gray-100' : ''}`}>
                      <h4 className="font-medium text-nyati-dark-grey mb-3 text-sm">{region.region}</h4>
                      
                      <div className="space-y-0 mb-6">
                        <div className="flex items-center">
                          <svg className="w-4 h-4 text-nyati-orange mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                          </svg>
                          <p className="text-sm text-gray-600">{region.phone}</p>
                        </div>
                        
                        <div className="flex items-center">
                          <svg className="w-4 h-4 text-nyati-orange mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                          </svg>
                          <a href={`mailto:${region.email}`} className="text-sm text-nyati-navy hover:text-nyati-orange transition-colors">{region.email}</a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* Contact Form and Maps Section */}
        <div className="mb-16">
          <div className="relative mb-12 flex items-center">
            <div className="flex-grow h-px bg-gray-200"></div>            <h2 className="section-title px-4 mb-0 flex items-center">
              <span className="mr-3 text-nyati-orange">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </span>
              {pt('contactPage.form.title') || 'Get in Touch'}
            </h2>
            <div className="flex-grow h-px bg-gray-200"></div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-7">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="bg-white border border-gray-200 overflow-hidden"
              >
                <div className="bg-gradient-to-r from-nyati-navy to-nyati-dark-blue p-8 relative overflow-hidden">
                  {/* Decorative elements */}
                  <h3 className="text-white text-2xl mb-2 relative z-10">{pt('contactPage.form.writeToUs.title') || 'Write to Us'}</h3>
                  <p className="text-white/85 text-lg max-w-3xl relative z-10">
                    {pt('contactPage.form.writeToUs.description') || "Get in touch with our team. We're here to help with your questions, requests, and cement needs. Our team will get back to you as soon as possible."}
                  </p>
                </div>                  <form ref={form} onSubmit={sendEmail} noValidate className="p-8">
                  {submitStatus && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      role="status"
                      aria-live="polite"
                      className={`mb-6 p-4 border ${
                        submitStatus.success
                          ? 'bg-green-50 text-green-800 border-green-200'
                          : 'bg-red-50 text-red-800 border-red-200'
                      }`}
                    >
                      {submitStatus.message}
                    </motion.div>
                  )}

                  <motion.div 
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                  >
                    <motion.div className="form-group" variants={itemVariants}>                      <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">{pt('contactPage.form.fields.firstName') || 'First Name'}</label>
                      <input 
                        type="text" 
                        id="firstName" 
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        aria-invalid={!!errors.firstName}
                        aria-describedby={errors.firstName ? 'firstName-error' : undefined}
                        className={fieldClass('firstName')}
                      />
                      {fieldError('firstName')}
                    </motion.div>

                    <motion.div className="form-group" variants={itemVariants}>                      <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">{pt('contactPage.form.fields.lastName') || 'Last Name'}</label>
                      <input 
                        type="text" 
                        id="lastName" 
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        aria-invalid={!!errors.lastName}
                        aria-describedby={errors.lastName ? 'lastName-error' : undefined}
                        className={fieldClass('lastName')}
                      />
                      {fieldError('lastName')}
                    </motion.div>

                    <motion.div className="form-group" variants={itemVariants}>                      <label htmlFor="contactNumber" className="block text-sm font-medium text-gray-700 mb-2">{pt('contactPage.form.fields.contactNumber') || 'Contact Number'}</label>
                      <input 
                        type="tel" 
                        id="contactNumber" 
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        aria-invalid={!!errors.contactNumber}
                        aria-describedby={errors.contactNumber ? 'contactNumber-error' : undefined}
                        className={fieldClass('contactNumber')}
                      />
                      {fieldError('contactNumber')}
                    </motion.div>

                    <motion.div className="form-group" variants={itemVariants}>                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">{pt('contactPage.form.fields.email') || 'Email'}</label>
                      <input 
                        type="email" 
                        id="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? 'email-error' : undefined}
                        className={fieldClass('email')}
                      />
                      {fieldError('email')}
                    </motion.div>

                    <motion.div className="form-group" variants={itemVariants}>                      <label htmlFor="firmName" className="block text-sm font-medium text-gray-700 mb-2">{pt('contactPage.form.fields.firmName') || "Firm's Name"}</label>
                      <input 
                        type="text" 
                        id="firmName" 
                        name="firmName"
                        value={formData.firmName}
                        onChange={handleChange}
                        className={fieldClass('firmName')}
                      />
                    </motion.div>

                    <motion.div className="form-group" variants={itemVariants}>                      <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">{pt('contactPage.form.fields.address') || 'Address'}</label>
                      <input 
                        type="text" 
                        id="address" 
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        aria-invalid={!!errors.address}
                        aria-describedby={errors.address ? 'address-error' : undefined}
                        className={fieldClass('address')}
                      />
                      {fieldError('address')}
                    </motion.div>

                    <motion.div className="form-group md:col-span-2" variants={itemVariants}>                      <label htmlFor="query" className="block text-sm font-medium text-gray-700 mb-2">{pt('contactPage.form.fields.message') || 'Your Message'}</label>
                      <textarea 
                        id="query" 
                        name="query"
                        value={formData.query}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required
                        rows="5"
                        aria-invalid={!!errors.query}
                        aria-describedby={errors.query ? 'query-error' : undefined}
                        className={fieldClass('query')}
                      ></textarea>
                      {fieldError('query')}
                    </motion.div>
                  </motion.div>

                  <div className="flex justify-end space-x-4 mt-8">                    <motion.button 
                      type="button" 
                      onClick={handleReset}
                      className="btn-secondary"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {pt('contactPage.form.buttons.reset') || 'Reset'}
                    </motion.button>
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
                      whileHover={isSubmitting ? undefined : { scale: 1.02 }}
                      whileTap={isSubmitting ? undefined : { scale: 0.98 }}
                    >
                      {isSubmitting
                        ? pt('contactPage.form.buttons.submitting') || 'Sending…'
                        : pt('contactPage.form.buttons.submit') || 'Submit Message'}
                    </motion.button>
                  </div>
                </form>
              </motion.div>
            </div>

            {/* Maps Section */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-gray-200 overflow-hidden h-full">
                <div className="bg-nyati-navy p-4">                  <h3 className="text-white font-bold flex items-center text-lg">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    {pt('contactPage.maps.title') || 'Our Locations'}
                  </h3>
                </div>
                
                <div className="p-4 flex flex-col h-full">
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mb-4 bg-gray-50 p-4 border border-gray-200 flex-1"
                  >
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-nyati-orange mr-2"></div>
                      <h4 className="text-sm font-semibold">{pt('contactPage.maps.headOffice') || 'Lake Cement Head Office'}</h4>
                    </div>
                    <div className="h-60 overflow-hidden border border-gray-200">
                      <iframe 
                        className="w-full h-full"
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3961.6423469008564!2d39.28917679999999!3d-6.813283299999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x185c4b4b0d6422a9%3A0x1683658d6536a34e!2sLake%20Cement%20Limited!5e0!3m2!1sen!2stz!4v1739883254501!5m2!1sen!2stz" 
                        allowFullScreen="" 
                        loading="lazy" 
                        referrerPolicy="no-referrer-when-downgrade"
                        style={{ border: 0 }}
                      ></iframe>
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="bg-gray-50 p-4 border border-gray-200 flex-1"
                  >
                    <div className="flex items-center mb-3">
                      <div className="w-2 h-2 bg-nyati-navy mr-2"></div>
                      <h4 className="text-sm font-semibold">{pt('contactPage.maps.factory') || 'Lake Cement Factory'}</h4>
                    </div>
                    <div className="h-60 overflow-hidden border border-gray-200">
                      <iframe 
                        className="w-full h-full"
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.1024064256535!2d39.52027497524509!3d-6.997220093003958!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x185ddb1e88621cb1%3A0x7f3de8c43fa63494!2sNYATI%20CEMENT-Kimbiji!5e0!3m2!1sen!2stz!4v1739883859956!5m2!1sen!2stz" 
                        allowFullScreen="" 
                        loading="lazy" 
                        referrerPolicy="no-referrer-when-downgrade"
                        style={{ border: 0 }}
                      ></iframe>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>
       
        {/* Bottom decorative element */}
        <div className="flex justify-center mb-8">
          <div className="w-24 h-1 bg-gradient-to-r from-nyati-navy via-nyati-orange to-nyati-navy"></div>
        </div>
      </div>
    </div>
  )
}
