// app/components/sections/stats-strip.js
'use client'

import { useRef, useEffect, useState } from 'react'
import { motion, useInView, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion'
import { useLanguage } from '@/app/contexts/LanguageContext'
import homeEn from '@/app/translations/home-sections-en.json'
import homeSw from '@/app/translations/home-sections-sw.json'

const stats = [
  {
    key: 'grades',
    value: 4,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
  },
  {
    key: 'capacity',
    value: 1500,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
      </svg>
    ),
  },
  {
    key: 'dealers',
    value: 100,
    suffix: '+',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    key: 'years',
    value: 10,
    suffix: '+',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
      </svg>
    ),
  },
]

function AnimatedCounter({ value, suffix, active, delay = 0 }) {
  // Server and first client render always assume motion is enabled, since
  // useReducedMotion() can't read the media query on the server — this
  // avoids a hydration mismatch. The real preference is applied post-mount.
  const reducedMotionPreference = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const prefersReducedMotion = mounted && reducedMotionPreference

  const [display, setDisplay] = useState(0)
  const motionValue = useMotionValue(0)
  const spring = useSpring(motionValue, { duration: 1600, bounce: 0 })

  useEffect(() => {
    if (!active) return
    if (prefersReducedMotion) {
      setDisplay(value)
      return
    }
    const timeout = setTimeout(() => {
      motionValue.set(value)
    }, delay * 1000)
    return () => clearTimeout(timeout)
  }, [active, value, delay, motionValue, prefersReducedMotion])

  useEffect(() => {
    if (prefersReducedMotion) return
    const unsubscribe = spring.on('change', (latest) => {
      setDisplay(Math.round(latest))
    })
    return unsubscribe
  }, [spring, prefersReducedMotion])

  return (
    <span>
      {display.toLocaleString()}
      {suffix}
    </span>
  )
}

export default function StatsStrip() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.25 })
  const reducedMotionPreference = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const prefersReducedMotion = mounted && reducedMotionPreference
  const { language } = useLanguage()
  const copy = (language === 'sw' ? homeSw : homeEn).statsStrip

  return (
    <section ref={ref} className="bg-nyati-navy border-t border-white/10">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-white/10">
          {stats.map((stat, i) => {
            const text = copy[stat.key]
            // Unit suffixes (T/day) are language-specific; '+' is not
            const suffix = text.suffix ?? stat.suffix
            return (
            <motion.div
              key={i}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: prefersReducedMotion ? 0 : i * 0.07 }}
              className="px-6 py-8 lg:py-10 text-left"
            >
              {/* Number */}
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl lg:text-4xl font-bold text-white tabular-nums font-display">
                  <AnimatedCounter value={stat.value} suffix="" active={isInView} delay={i * 0.07} />
                </span>
                {suffix && (
                  <span className="text-nyati-orange text-lg lg:text-xl font-bold">{suffix}</span>
                )}
              </div>

              {/* Label */}
              <div className="text-white font-bold text-sm uppercase tracking-wider mt-3">
                {text.label}
              </div>

              {/* Sub */}
              <div className="text-white/50 text-xs mt-1">{text.sub}</div>
            </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
