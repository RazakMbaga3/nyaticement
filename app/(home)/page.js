// app/page.js
'use client'

import Hero from '@/app/components/sections/hero'
import StatsStrip from '@/app/components/sections/stats-strip'
import ProductsSlider from '@/app/components/sections/products-slider'
import FeaturesGrid from '@/app/components/sections/features-grid'
import VideoSection from '@/app/components/sections/video-section'
import BlogHighlights from '@/app/components/sections/blog-highlights'
import CTABanner from '@/app/components/sections/cta-banner'

export default function Home() {
  return (
    <main className="overflow-hidden">
      <Hero />
      <StatsStrip />
      <ProductsSlider />
      <FeaturesGrid />
      <VideoSection />
      <BlogHighlights />
      <CTABanner />
    </main>
  )
}