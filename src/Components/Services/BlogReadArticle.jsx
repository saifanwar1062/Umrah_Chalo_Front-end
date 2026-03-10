import { Clock, Calendar, User, Share2, Bookmark, ArrowLeft, ChevronRight, Star, BookOpen, MapPin, Heart } from 'lucide-react';
import { useState } from 'react';

export default function UmrahArticlePage() {
  const [isBookmarked, setIsBookmarked] = useState(false);
  
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        
      </nav>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-green-100 via-green-200 to-emerald-100 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" className="text-gray-500" />
          </svg>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-20 lg:py-32">
          <div className="max-w-4xl text-left">
            {/* Category Tags */}
            <div className="flex flex-wrap gap-3 mb-8 justify-start">
              <span className="inline-flex items-center px-4 py-2 bg-green-200/60 border border-green-400/40 rounded-full text-green-800 text-sm font-medium backdrop-blur-sm">
                <BookOpen className="w-4 h-4 mr-2" />
                Spiritual Guide
              </span>
              <span className="inline-flex items-center px-4 py-2 bg-blue-200/60 border border-blue-400/40 rounded-full text-blue-800 text-sm font-medium backdrop-blur-sm">
                <MapPin className="w-4 h-4 mr-2" />
                Pilgrimage
              </span>
              <span className="inline-flex items-center px-4 py-2 bg-amber-200/60 border border-amber-400/40 rounded-full text-amber-800 text-sm font-medium backdrop-blur-sm">
                <Star className="w-4 h-4 mr-2" />
                Essential Reading
              </span>
            </div>

            <h1 className="text-4xl lg:text-6xl xl:text-7xl font-bold text-gray-800 mb-8 leading-tight tracking-tight text-left">
              Complete Guide to
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-green-600 via-emerald-600 to-green-700">
                First-Time Umrah
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-gray-700 mb-10 leading-relaxed max-w-3xl text-left text-justify">
              Discover the essential steps, spiritual preparations, and practical wisdom for your first sacred journey to the holy cities of Makkah and Madinah.
            </p>

            {/* Quick Stats */}
            <div className="flex flex-wrap items-center gap-6 text-gray-600 justify-start">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                <span className="text-sm font-medium">Comprehensive Guide</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-emerald-600 rounded-full"></div>
                <span className="text-sm font-medium">Expert Insights</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-700 rounded-full"></div>
                <span className="text-sm font-medium">Practical Tips</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Article Container */}
      <div className="max-w-5xl mx-auto px-6 lg:px-8 py-16">
        {/* Article Meta */}
        <div className="mb-12">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-300 rounded-full border-2 border-white flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Sheikh Abdullah Rahman</h3>
                  <p className="text-gray-600">Islamic Scholar & Hajj Guide</p>
                  <div className="flex items-center space-x-1 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                    ))}
                    <span className="text-xs text-gray-500 ml-2">Verified Expert</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-8 text-gray-600">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-emerald-600" />
                  <span className="font-medium">August 1, 2024</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">8 min read</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Heart className="w-5 h-5 text-rose-500" />
                  <span className="font-medium">1.2k</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Table of Contents */}
        <div className="mb-12">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl border border-gray-200 p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <BookOpen className="w-6 h-6 text-emerald-600 mr-3" />
              Table of Contents
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                'Understanding Umrah: The Lesser Pilgrimage',
                'Spiritual Preparation: Purifying Heart and Mind',
                'Essential Steps of Umrah',
                'Practical Tips for First-Time Pilgrims',
                'What to Expect in Makkah and Madinah',
                'Common Mistakes to Avoid'
              ].map((item, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 hover:bg-white rounded-lg transition-colors duration-200 cursor-pointer group">
                  <div className="w-8 h-8 bg-emerald-100 group-hover:bg-emerald-200 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors">
                    <span className="text-emerald-600 font-semibold text-sm">{index + 1}</span>
                  </div>
                  <span className="text-gray-700 group-hover:text-gray-900 font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Article Content */}
        <article className="space-y-12">
          {/* Section 1 */}
          <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 px-8 py-6">
              <h2 className="text-2xl lg:text-3xl font-bold text-white flex items-center">
                <span className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                  <span className="text-white font-bold">1</span>
                </span>
                Understanding Umrah: The Lesser Pilgrimage
              </h2>
            </div>
            <div className="p-8">
              <p className="text-lg text-gray-700 mb-6 leading-relaxed text-justify">
                Umrah, often referred to as the "lesser pilgrimage," is a sacred journey to the holy city of Makkah that can be performed at any time of the year. Unlike Hajj, which has specific dates, Umrah offers flexibility and serves as a profound spiritual experience that brings Muslims closer to Allah (SWT).
              </p>
              <p className="text-lg text-gray-700 mb-6 leading-relaxed text-justify">
                The word "Umrah" comes from the Arabic root meaning "to visit a populated place." For millions of Muslims worldwide, this pilgrimage represents a once-in-a-lifetime opportunity to walk in the footsteps of Prophet Muhammad (PBUH) and experience the spiritual transformation that comes with this sacred journey.
              </p>
              <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-xl p-6 border-l-4 border-emerald-400">
                <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                  <Heart className="w-5 h-5 text-emerald-600 mr-2" />
                  Why Umrah Matters
                </h4>
                <p className="text-gray-700 italic text-justify">
                  "Umrah is an expiation for the sins committed between it and the next, and Hajj which is accepted will receive no other reward than Paradise."
                  <span className="block text-sm text-gray-600 mt-2">- Prophet Muhammad (PBUH)</span>
                </p>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-6">
              <h2 className="text-2xl lg:text-3xl font-bold text-white flex items-center">
                <span className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                  <span className="text-white font-bold">2</span>
                </span>
                Spiritual Preparation: Purifying Heart and Mind
              </h2>
            </div>
            <div className="p-8">
              <p className="text-lg text-gray-700 mb-6 leading-relaxed text-justify">
                Before embarking on your physical journey, the spiritual preparation is paramount. Begin by seeking forgiveness (Istighfar) and making sincere repentance (Tawbah) for all past sins. This inner purification is the foundation of a meaningful Umrah experience.
              </p>
              
              <div className="grid lg:grid-cols-2 gap-6 mb-8">
                <div className="space-y-4">
                  <h4 className="font-bold text-gray-900 text-lg mb-4">Pre-Journey Checklist</h4>
                  {[
                    'Increase daily prayers and Quran recitation',
                    'Learn specific duas for each ritual',
                    'Settle all debts and seek forgiveness',
                    'Fast voluntarily to strengthen discipline'
                  ].map((item, index) => (
                    <div key={index} className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                      <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <ChevronRight className="w-4 h-4 text-emerald-600" />
                      </div>
                      <span className="text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
                
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
                  <h4 className="font-bold text-blue-900 mb-4">Essential Duas to Learn</h4>
                  <div className="space-y-3 text-sm">
                    <div className="bg-white/60 rounded-lg p-3">
                      <div className="font-semibold text-blue-800">Talbiyah</div>
                      <div className="text-blue-700 italic">لَبَّيْكَ اللَّهُمَّ لَبَّيْك</div>
                    </div>
                    <div className="bg-white/60 rounded-lg p-3">
                      <div className="font-semibold text-blue-800">Before Tawaf</div>
                      <div className="text-blue-700 italic">بِسْمِ اللَّهِ وَاللَّهُ أَكْبَر</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3 - Steps of Umrah */}
          <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-8 py-6">
              <h2 className="text-2xl lg:text-3xl font-bold text-white flex items-center">
                <span className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                  <span className="text-white font-bold">3</span>
                </span>
                Essential Steps of Umrah
              </h2>
            </div>
            <div className="p-8">
              <p className="text-lg text-gray-700 mb-8 leading-relaxed text-justify">
                Umrah consists of four main rituals that must be performed in sequence. Each step carries deep spiritual significance and connects you to the rich history of Islam.
              </p>
              
              <div className="grid gap-6">
                {[
                  {
                    number: '1',
                    title: 'Ihram',
                    description: 'Enter the sacred state by wearing special garments and making the intention (Niyyah) for Umrah.',
                    details: 'Put on the white seamless garments and recite the Talbiyah prayer while crossing the Miqat.',
                    color: 'emerald'
                  },
                  {
                    number: '2', 
                    title: 'Tawaf',
                    description: 'Circumambulate the Kaaba seven times in a counter-clockwise direction, starting from the Black Stone.',
                    details: 'Begin each circuit by pointing towards the Black Stone and saying "Bismillahi Allahu Akbar".',
                    color: 'blue'
                  },
                  {
                    number: '3',
                    title: "Sa'i",
                    description: "Walk seven times between the hills of Safa and Marwah, commemorating Hagar's search for water.",
                    details: 'Start at Safa, walk to Marwah, then return. This counts as two lengths. Complete seven lengths total.',
                    color: 'purple'
                  },
                  {
                    number: '4',
                    title: 'Tahallul',
                    description: 'Exit the state of Ihram by cutting or shaving the hair, completing your Umrah pilgrimage.',
                    details: 'Men should shave or trim hair. Women should cut a small portion of their hair.',
                    color: 'amber'
                  }
                ].map((step, index) => (
                  <div key={index} className={`bg-gradient-to-r from-${step.color}-50 to-${step.color}-100 rounded-xl border border-${step.color}-200 overflow-hidden`}>
                    <div className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className={`w-12 h-12 bg-${step.color}-500 rounded-xl flex items-center justify-center flex-shrink-0`}>
                          <span className="text-white font-bold text-lg">{step.number}</span>
                        </div>
                        <div className="flex-1">
                          <h3 className={`text-xl font-bold text-${step.color}-900 mb-2`}>{step.title}</h3>
                          <p className={`text-lg text-${step.color}-800 mb-3 leading-relaxed text-justify`}>{step.description}</p>
                          <p className={`text-sm text-${step.color}-700 bg-white/60 rounded-lg p-3 italic text-justify`}>
                            💡 <strong>Tip:</strong> {step.details}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 4 - Practical Tips */}
          <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-rose-500 to-rose-600 px-8 py-6">
              <h2 className="text-2xl lg:text-3xl font-bold text-white flex items-center">
                <span className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                  <span className="text-white font-bold">4</span>
                </span>
                Practical Tips for First-Time Pilgrims
              </h2>
            </div>
            <div className="p-8">
              <p className="text-lg text-gray-700 mb-8 leading-relaxed text-justify">
                Practical preparation is just as important as spiritual readiness. These expert tips will help ensure your journey is smooth and focused on worship rather than logistical concerns.
              </p>
              
              <div className="grid lg:grid-cols-3 gap-6">
                {[
                  {
                    icon: '📋',
                    title: 'Documentation & Travel',
                    items: [
                      'Passport valid for 6+ months',
                      'Umrah visa through authorized agents',
                      'Flight bookings and confirmations',
                      'Travel insurance documentation'
                    ]
                  },
                  {
                    icon: '🏥',
                    title: 'Health & Safety',
                    items: [
                      'Required vaccinations (Meningitis)',
                      'Personal medications in original containers',
                      'Emergency contact information',
                      'Health insurance coverage'
                    ]
                  },
                  {
                    icon: '💰',
                    title: 'Financial Planning',
                    items: [
                      'Budget for accommodation & meals',
                      'Emergency funds easily accessible',
                      'Multiple payment methods',
                      'Currency exchange arrangements'
                    ]
                  }
                ].map((category, index) => (
                  <div key={index} className="bg-gradient-to-b from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200">
                    <div className="text-center mb-4">
                      <div className="text-3xl mb-2">{category.icon}</div>
                      <h4 className="font-bold text-gray-900">{category.title}</h4>
                    </div>
                    <ul className="space-y-3">
                      {category.items.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex items-start space-x-2 text-sm text-gray-700">
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Conclusion */}
          <section className="bg-gradient-to-br from-slate-800 via-emerald-800 to-slate-900 rounded-2xl shadow-2xl text-white overflow-hidden">
            <div className="p-8 lg:p-12">
              <h2 className="text-3xl lg:text-4xl font-bold mb-6 text-center">Your Sacred Journey Awaits</h2>
              <div className="max-w-3xl mx-auto text-center">
                <p className="text-xl text-gray-300 mb-6 leading-relaxed text-justify">
                  Embarking on your first Umrah is a profound spiritual milestone that will transform your relationship with Allah and deepen your faith. Remember that this journey is not just about completing rituals, but about sincere worship, reflection, and spiritual growth.
                </p>
                <p className="text-lg text-emerald-200 mb-8 leading-relaxed text-justify">
                  May Allah accept your Umrah and grant you a safe, blessed, and spiritually fulfilling journey.
                </p>
                <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-blue-300">
                  "لَبَّيْكَ اللَّهُمَّ لَبَّيْك"
                </div>
                <div className="text-emerald-300 mt-2 italic">
                  Here I am, O Allah, here I am
                </div>
              </div>
            </div>
          </section>
        </article>

        {/* Author Bio */}
        <div className="mt-16 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 border-b border-gray-200">
            <h3 className="text-xl font-bold text-gray-900">About the Author</h3>
          </div>
          <div className="p-8">
            <div className="flex flex-col lg:flex-row items-start space-y-6 lg:space-y-0 lg:space-x-8">
              <div className="relative flex-shrink-0">
                <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <User className="w-12 h-12 text-white" />
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-300 rounded-full border-3 border-white flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
              </div>
              
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Sheikh Abdullah Rahman</h3>
                <p className="text-lg text-gray-600 mb-6 leading-relaxed text-justify">
                  Islamic Scholar and experienced Hajj & Umrah guide with over 15 years of experience helping pilgrims prepare for their sacred journeys. He has authored several books on Islamic spirituality and pilgrimage, and holds a PhD in Islamic Studies from Al-Azhar University.
                </p>
                
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center space-x-3">
                    <BookOpen className="w-5 h-5 text-emerald-600" />
                    <span className="text-gray-700">Author of 8 Islamic books</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Star className="w-5 h-5 text-amber-500" />
                    <span className="text-gray-700">15+ years experience</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    <span className="text-gray-700">Led 200+ pilgrimages</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Heart className="w-5 h-5 text-rose-500" />
                    <span className="text-gray-700">50k+ students guided</span>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <span className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                    Islamic Studies PhD
                  </span>
                  <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    Certified Hajj Guide
                  </span>
                  <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                    Al-Azhar Graduate
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}