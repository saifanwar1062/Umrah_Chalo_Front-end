import React, { useState } from 'react';
import { 
  MapPin, 
  Heart, 
  Book, 
  Luggage, 
  Shield, 
  Clock, 
  Users, 
  Star,
  Plane,
  Home,
  Utensils,
  Camera,
  Phone,
  AlertTriangle,
  CheckCircle,
  Moon,
  Sun
} from 'lucide-react';

const UmrahTravelTips = () => {
  const [activeTab, setActiveTab] = useState('spiritual');

  const tips = {
    spiritual: [
      {
        title: "Make Sincere Intention (Niyyah)",
        description: "Begin your journey with a pure intention to perform Umrah solely for Allah's pleasure.",
        icon: <Heart className="w-5 h-5" />,
        details: "Recite: 'Allahumma innee ureedal-Umrata fayas-sirhaa lee wa taqabbalhaa minnee'"
      },
      {
        title: "Learn Essential Duas",
        description: "Memorize key supplications for Tawaf, Sa'i, and other rituals.",
        icon: <Book className="w-5 h-5" />,
        details: "Download our comprehensive dua booklet with Arabic, transliteration, and translations"
      },
      {
        title: "Understand the Rituals",
        description: "Study the proper way to perform Tawaf, Sa'i, and other Umrah rites.",
        icon: <Star className="w-5 h-5" />,
        details: "Watch our step-by-step video guides before departure"
      },
      {
        title: "Prepare Mentally & Spiritually",
        description: "Engage in extra prayers, dhikr, and seek forgiveness before traveling.",
        icon: <Moon className="w-5 h-5" />,
        details: "Increase voluntary prayers, read Quran daily, and make istighfar regularly"
      }
    ],
    practical: [
      {
        title: "Visa Requirements",
        description: "Ensure your Umrah visa is valid and passport has 6+ months validity.",
        icon: <Shield className="w-5 h-5" />,
        details: "Apply through authorized agents only. Keep digital and physical copies"
      },
      {
        title: "Vaccination Certificates",
        description: "Obtain required vaccinations including meningitis and COVID-19.",
        icon: <CheckCircle className="w-5 h-5" />,
        details: "Yellow fever vaccination required if traveling from endemic areas"
      },
      {
        title: "Travel Insurance",
        description: "Purchase comprehensive travel insurance covering medical emergencies.",
        icon: <Plane className="w-5 h-5" />,
        details: "Ensure coverage includes repatriation and trip cancellation"
      },
      {
        title: "Flight Bookings",
        description: "Book flights early and confirm your departure from Jeddah or Riyadh.",
        icon: <Clock className="w-5 h-5" />,
        details: "Jeddah is closer to Makkah (1 hour drive) than Riyadh (10 hours)"
      }
    ],
    packing: [
      {
        title: "Ihram Clothing",
        description: "Pack 2-3 sets of Ihram (men) and modest clothing (women).",
        icon: <Luggage className="w-5 h-5" />,
        details: "Men: 2 unstitched white sheets, belt. Women: Loose, modest clothing covering entire body"
      },
      {
        title: "Comfortable Footwear",
        description: "Bring sturdy, comfortable shoes for extensive walking.",
        icon: <Users className="w-5 h-5" />,
        details: "Avoid brand new shoes. Break them in before travel. Pack slippers for hotel"
      },
      {
        title: "Personal Care Items",
        description: "Pack unscented toiletries and medications.",
        icon: <Heart className="w-5 h-5" />,
        details: "No perfumes, scented soaps while in Ihram. Bring own towels and prayer mats"
      },
      {
        title: "Islamic Books & Tasbih",
        description: "Carry Quran, dua books, and prayer beads for spiritual engagement.",
        icon: <Book className="w-5 h-5" />,
        details: "Download Islamic apps as backup. Bring extra batteries for electronic devices"
      }
    ],
    health: [
      {
        title: "Physical Fitness",
        description: "Prepare your body for extensive walking and standing.",
        icon: <Sun className="w-5 h-5" />,
        details: "Start walking regularly 2 months before travel. Build stamina gradually"
      },
      {
        title: "Hydration",
        description: "Drink plenty of water, especially during Tawaf and Sa'i.",
        icon: <Utensils className="w-5 h-5" />,
        details: "Carry a refillable water bottle. Zamzam water stations available throughout Haram"
      },
      {
        title: "Sun Protection",
        description: "Use sunscreen, umbrella, and protective clothing in hot weather.",
        icon: <Shield className="w-5 h-5" />,
        details: "Saudi sun is intense. SPF 50+ recommended. Avoid peak sun hours (10 AM - 4 PM)"
      },
      {
        title: "Emergency Contacts",
        description: "Keep emergency numbers and medical information accessible.",
        icon: <Phone className="w-5 h-5" />,
        details: "Save local emergency numbers: Police 999, Ambulance 997, Civil Defense 998"
      }
    ]
  };

  const essentialPhrases = [
    { arabic: "السلام عليكم", transliteration: "As-salamu alaykum", english: "Peace be upon you (greeting)" },
    { arabic: "جزاك الله خيراً", transliteration: "Jazakallahu khayran", english: "May Allah reward you with good" },
    { arabic: "أين الحرم؟", transliteration: "Ayna al-Haram?", english: "Where is the Haram?" },
    { arabic: "كم الثمن؟", transliteration: "Kam ath-thaman?", english: "How much does it cost?" },
    { arabic: "لا أتكلم العربية", transliteration: "La atakallam al-arabiyya", english: "I don't speak Arabic" },
    { arabic: "أحتاج مساعدة", transliteration: "Uhtaju musa'ada", english: "I need help" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 w-full">
      {/* Header Section - Full width */}
      <div className="relative bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-800 text-white w-full overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10 w-full"></div>
        <div className="absolute inset-0 w-full" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20zm0 0c0 11.046 8.954 20 20 20s20-8.954 20-20-8.954-20-20-20-20 8.954-20 20z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }}></div>
        
        <div className="relative w-full px-4 py-16">
          <div className="text-center w-full">
            <div className="mb-6 w-full">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-amber-400 rounded-full mb-4">
                <MapPin className="w-10 h-10 text-emerald-800" />
              </div>
            </div>
            <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-amber-100 w-full">
              Umrah Travel Tips
            </h1>
            <p className="text-emerald-100 w-full mx-auto text-xl leading-relaxed mb-4 text-justify">
              Complete guidance for your sacred journey to the Holy Cities of Makkah and Madinah
            </p>
            <div className="text-amber-200 text-sm w-full text-justify">
              "And proclaim to mankind the Hajj pilgrimage. They will come to you on foot and on every lean camel; they will come from every distant pass." - Quran 22:27
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Full width */}
      <div className="w-full px-4 py-8">
        {/* Navigation Tabs - Full width */}
        <div className="bg-white rounded-xl shadow-lg p-2 mb-8 w-full">
          <div className="flex flex-wrap justify-center gap-2 w-full">
            {[
              { key: 'spiritual', label: 'Spiritual Preparation', icon: <Heart className="w-4 h-4" /> },
              { key: 'practical', label: 'Travel Essentials', icon: <Plane className="w-4 h-4" /> },
              { key: 'packing', label: 'Packing Guide', icon: <Luggage className="w-4 h-4" /> },
              { key: 'health', label: 'Health & Safety', icon: <Shield className="w-4 h-4" /> }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 w-full sm:w-auto ${
                  activeTab === tab.key
                    ? 'bg-emerald-600 text-white shadow-lg transform scale-105'
                    : 'text-gray-600 hover:bg-emerald-50 hover:text-emerald-600'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tips Content - Full width */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12 w-full">
          {tips[activeTab].map((tip, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 w-full">
              <div className="p-6 w-full">
                <div className="flex items-start space-x-4 w-full">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center text-white">
                      {tip.icon}
                    </div>
                  </div>
                  <div className="flex-1 w-full">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 w-full text-justify">{tip.title}</h3>
                    <p className="text-gray-700 leading-relaxed mb-3 w-full text-justify">{tip.description}</p>
                    <div className="bg-emerald-50 rounded-lg p-4 w-full">
                      <p className="text-emerald-800 text-sm leading-relaxed w-full text-justify">{tip.details}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Essential Arabic Phrases - Full width */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12 w-full">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8 flex items-center justify-center w-full">
            <Book className="w-8 h-8 text-emerald-600 mr-3" />
            Essential Arabic Phrases
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            {essentialPhrases.map((phrase, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-6 hover:border-emerald-300 transition-colors w-full">
                <div className="text-center w-full">
                  <div className="text-2xl font-bold text-emerald-800 mb-2 w-full" dir="rtl">{phrase.arabic}</div>
                  <div className="text-lg text-gray-700 mb-1 italic w-full text-justify">{phrase.transliteration}</div>
                  <div className="text-sm text-gray-600 w-full text-justify">{phrase.english}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Important Reminders - Full width */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 w-full">
          {/* Do's */}
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-8 w-full">
            <h3 className="text-2xl font-bold text-emerald-800 mb-6 flex items-center w-full">
              <CheckCircle className="w-6 h-6 mr-2" />
              Essential Do's
            </h3>
            <ul className="space-y-4 w-full">
              {[
                "Maintain Wudu (ablution) as much as possible",
                "Keep your voice low in the Haram",
                "Be patient and courteous with other pilgrims",
                "Follow the guidance of your group leader",
                "Drink Zamzam water regularly",
                "Make dua for yourself, family, and Ummah",
                "Respect local customs and traditions",
                "Keep important documents secure"
              ].map((item, index) => (
                <li key={index} className="flex items-start space-x-3 w-full">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <span className="text-emerald-800 w-full text-justify">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Don'ts */}
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-8 w-full">
            <h3 className="text-2xl font-bold text-red-800 mb-6 flex items-center w-full">
              <AlertTriangle className="w-6 h-6 mr-2" />
              Important Don'ts
            </h3>
            <ul className="space-y-4 w-full">
              {[
                "Don't use perfume or scented products in Ihram",
                "Don't cut hair or nails while in Ihram",
                "Don't engage in arguments or disputes",
                "Don't take photos inside the Kaaba",
                "Don't push or rush during Tawaf",
                "Don't point feet towards the Kaaba",
                "Don't eat or drink while walking in Haram",
                "Don't carry large bags during peak times"
              ].map((item, index) => (
                <li key={index} className="flex items-start space-x-3 w-full">
                  <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <span className="text-red-800 w-full text-justify">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Weather Guide - Full width */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-8 mb-12 w-full">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8 flex items-center justify-center w-full">
            <Sun className="w-8 h-8 text-amber-600 mr-3" />
            Weather & Climate Guide
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            <div className="bg-white rounded-lg p-6 text-center w-full">
              <Sun className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2 w-full text-justify">Summer (June-September)</h3>
              <p className="text-gray-600 text-sm mb-2 w-full text-justify">Very Hot: 35-50°C (95-122°F)</p>
              <p className="text-yellow-700 text-sm w-full text-justify">Bring: Light, loose clothing, sun protection, extra water</p>
            </div>
            <div className="bg-white rounded-lg p-6 text-center w-full">
              <Clock className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2 w-full text-justify">Winter (December-February)</h3>
              <p className="text-gray-600 text-sm mb-2 w-full text-justify">Mild: 15-30°C (59-86°F)</p>
              <p className="text-green-700 text-sm w-full text-justify">Bring: Light jacket, comfortable walking clothes</p>
            </div>
            <div className="bg-white rounded-lg p-6 text-center w-full">
              <Users className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2 w-full text-justify">Spring/Fall</h3>
              <p className="text-gray-600 text-sm mb-2 w-full text-justify">Pleasant: 20-35°C (68-95°F)</p>
              <p className="text-blue-700 text-sm w-full text-justify">Best time for Umrah with comfortable temperatures</p>
            </div>
          </div>
        </div>

        {/* Emergency Information - Full width */}
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 w-full">
          <h2 className="text-2xl font-bold text-red-800 mb-6 flex items-center justify-center w-full">
            <Phone className="w-6 h-6 mr-2" />
            Emergency Contacts & Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            <div className="bg-white rounded-lg p-4 w-full">
              <h3 className="font-bold text-gray-900 mb-2 w-full text-justify">Police Emergency</h3>
              <p className="text-2xl font-bold text-red-600 w-full text-justify">999</p>
            </div>
            <div className="bg-white rounded-lg p-4 w-full">
              <h3 className="font-bold text-gray-900 mb-2 w-full text-justify">Medical Emergency</h3>
              <p className="text-2xl font-bold text-red-600 w-full text-justify">997</p>
            </div>
            <div className="bg-white rounded-lg p-4 w-full">
              <h3 className="font-bold text-gray-900 mb-2 w-full text-justify">Civil Defense</h3>
              <p className="text-2xl font-bold text-red-600 w-full text-justify">998</p>
            </div>
          </div>
          <div className="mt-6 text-center w-full">
            <p className="text-red-700 text-sm w-full text-justify">
              <strong>Important:</strong> Keep your embassy contact information and travel insurance details readily available.
              Register with your embassy upon arrival if staying for extended periods.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UmrahTravelTips;