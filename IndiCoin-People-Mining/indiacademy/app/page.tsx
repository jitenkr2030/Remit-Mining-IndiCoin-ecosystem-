import { Hero } from '@/components/Hero'
import { CourseGrid } from '@/components/CourseGrid'
import { StatsSection } from '@/components/StatsSection'
import { Testimonials } from '@/components/Testimonials'
import { CTASection } from '@/components/CTASection'
import { LanguageSelector } from '@/components/LanguageSelector'
import { FeaturedCourses } from '@/components/FeaturedCourses'
import { CommunitySection } from '@/components/CommunitySection'

export default function Home() {
  return (
    <div className="w-full">
      {/* Language Selector */}
      <div className="bg-white border-b border-gray-200 py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LanguageSelector />
        </div>
      </div>

      {/* Hero Section */}
      <Hero />

      {/* Stats Section */}
      <StatsSection />

      {/* Featured Courses */}
      <FeaturedCourses />

      {/* Course Grid */}
      <CourseGrid />

      {/* Community Section */}
      <CommunitySection />

      {/* Testimonials */}
      <Testimonials />

      {/* Call to Action */}
      <CTASection />
    </div>
  )
}