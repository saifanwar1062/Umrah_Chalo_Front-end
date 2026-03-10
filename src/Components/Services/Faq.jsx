import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const UmrahFAQPage = () => {
  const [openItems, setOpenItems] = useState(new Set());

  const toggleItem = (index) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index);
    } else {
      newOpenItems.add(index);
    }
    setOpenItems(newOpenItems);
  };

  const faqData = [
    {
      question: "What is Umrah and how is it different from Hajj?",
      answer: "Umrah is a pilgrimage to Mecca that can be performed at any time of the year, unlike Hajj which has specific dates. While Hajj is mandatory for all Muslims who are physically and financially able, Umrah is recommended but not obligatory."
    },
    {
      question: "When is the best time to perform Umrah?",
      answer: "Umrah can be performed throughout the year except during the Hajj period (8th-13th Dhul Hijjah). The best times are during Ramadan for spiritual rewards and cooler months (October-March) for comfort."
    },
    {
      question: "What documents are required for Umrah visa?",
      answer: "Required documents include: Valid passport (minimum 6 months validity), completed visa application form, recent photographs, vaccination certificates, confirmed hotel bookings, and return flight tickets."
    },
    {
      question: "How long does it take to get an Umrah visa?",
      answer: "Umrah visa processing typically takes 3-7 working days for online applications. We recommend applying at least 2-3 weeks before your intended travel date."
    },
    {
      question: "What's included in your Umrah packages?",
      answer: "Our packages include: Return flights, Umrah visa processing, accommodation in Mecca and Medina, airport transfers, guided tours to holy sites, and 24/7 support during your journey."
    },
    {
      question: "Are there different package options available?",
      answer: "Yes, we offer Economy (3-star hotels), Standard (4-star hotels), Premium (5-star hotels near Haram), and VIP packages (luxury accommodation with personalized services)."
    },
    {
      question: "How close are the hotels to Masjid al-Haram?",
      answer: "Our hotel selections range from walking distance to shuttle service proximity. Premium packages include hotels within 500 meters of Masjid al-Haram, while economy packages may be 1-2km away with shuttle services."
    },
    {
      question: "Will there be guidance for performing Umrah rituals?",
      answer: "Yes! Our experienced group leaders provide step-by-step guidance for all Umrah rituals including Ihram, Tawaf, Sa'i, and other essential practices. We also conduct pre-departure orientation sessions."
    },
    {
      question: "Can women travel for Umrah without a Mahram?",
      answer: "Women over 45 can travel for Umrah without a Mahram if they are part of an organized group. Women under 45 must be accompanied by a Mahram according to current Saudi regulations."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept credit/debit cards, bank transfers, installment plans, and cash payments at our office. We also offer flexible payment plans leading up to your departure date."
    }
  ];

  return (
    <div className="min-h-screen bg-amber-50 w-full">
      {/* Header - Full Width */}
      <div className="bg-emerald-800 text-white w-full">
        <div className="w-full px-4 py-16">
          {/* Islamic Pattern Border */}
          <div className="border-b-4 border-amber-400 mb-8 pb-2 w-full"></div>
          
          <div className="text-center w-full">
            {/* Arabic Calligraphy Style Decoration */}
            <div className="mb-6 w-full">
              <div className="inline-block w-full">
                <div className="w-16 h-16 mx-auto mb-4 bg-amber-400 rounded-full flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-emerald-800 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-emerald-800 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
            
            <h1 className="text-4xl font-bold mb-4 w-full" style={{ fontFamily: 'serif' }}>
              الأسئلة الشائعة
            </h1>
            <h2 className="text-2xl font-semibold mb-4 w-full">
              Frequently Asked Questions
            </h2>
            <p className="text-emerald-100 w-full mx-auto text-lg text-justify">
              Find answers to common questions about Umrah packages, visas, and travel arrangements.
            </p>
          </div>
          
          {/* Islamic Pattern Border */}
          <div className="border-t-4 border-amber-400 mt-8 pt-2 w-full"></div>
        </div>
      </div>

      {/* FAQ Content - Full Width */}
      <div className="w-full px-4 py-12">
        <div className="space-y-4 w-full">
          {faqData.map((faq, index) => {
            const isOpen = openItems.has(index);
            
            return (
              <div key={index} className="bg-white rounded-lg border-l-4 border-emerald-600 shadow-md overflow-hidden w-full">
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full px-6 py-5 text-left hover:bg-amber-50 focus:outline-none transition-colors"
                >
                  <div className="flex items-center justify-between w-full">
                    <h3 className="text-lg font-semibold text-emerald-900 pr-4 w-full text-justify" style={{ fontFamily: 'serif' }}>
                      {faq.question}
                    </h3>
                    <div className="bg-emerald-100 rounded-full p-1">
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-emerald-700" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-emerald-700" />
                      )}
                    </div>
                  </div>
                </button>
                
                {isOpen && (
                  <div className="px-6 pb-5 bg-amber-50 w-full">
                    <div className="pt-3 border-t border-emerald-200 w-full">
                      <p className="text-emerald-800 leading-relaxed w-full text-justify">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Islamic Footer Decoration - Full Width */}
        <div className="mt-16 text-center w-full">
          <div className="inline-flex items-center space-x-4 text-emerald-700 w-full justify-center">
            <div className="w-8 h-0.5 bg-emerald-300"></div>
            <div className="text-2xl" style={{ fontFamily: 'serif' }}>✦</div>
            <div className="w-8 h-0.5 bg-emerald-300"></div>
          </div>
          <p className="mt-4 text-emerald-700 text-lg w-full" style={{ fontFamily: 'serif' }}>
            وَتَزَوَّدُوا فَإِنَّ خَيْرَ الزَّادِ التَّقْوَىٰ
          </p>
          <p className="text-emerald-600 text-sm mt-2 w-full text-justify">
            "And take provisions, but indeed, the best provision is righteousness"
          </p>
        </div>
      </div>
    </div>
  );
};

export default UmrahFAQPage;