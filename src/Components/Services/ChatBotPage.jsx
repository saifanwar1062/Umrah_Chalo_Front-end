import React, { useState, useRef, useEffect } from 'react';
import { Send, MessageCircle, X, User, Bot, Phone, Mail, MapPin, Calendar, Users, DollarSign } from 'lucide-react';

const UmrahChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: 1,
            text: "السلام علیکم! Welcome to Umrah Chalo. I'm here to help you plan your blessed journey to the Holy Kaaba. How can I assist you today?",
            sender: 'bot',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const quickReplies = [
        "Umrah Packages",
        "Visa Information",
        "Hotel Bookings",
        "Flight Details",
        "Group Packages",
        "Price Inquiry"
    ];

    const botResponses = {
        'umrah packages': {
            text: "We offer various Umrah packages:\n\n🕌 **Economy Package** - ₹95,000\n- 3-star accommodation\n- Shared transport\n- Basic meals\n\n🕌 **Standard Package** - ₹1,45,000\n- 4-star hotels near Haram\n- Private transport\n- Full board meals\n\n🕌 **Premium Package** - ₹2,00,000\n- 5-star luxury hotels\n- VIP transport\n- Gourmet meals\n- Guided tours\n\nWould you like details about any specific package?",
            options: ["Economy Details", "Standard Details", "Premium Details", "Group Discounts"]
        },
        'economy details': {
            text: "🏨 **Economy Package Details - ₹95,000**\n\n**Accommodation:**\n- 3-star hotels in Makkah & Madinah\n- Triple/Quad sharing rooms\n- 500m walking distance to Haram\n\n**Inclusions:**\n✅ Return flights\n✅ Visa processing\n✅ Daily breakfast\n✅ Shared transport\n✅ Airport transfers\n\n**Duration:** 12 days\n**Best for:** First-time pilgrims, Budget travelers",
            options: ["Book Economy", "Compare Packages", "Payment Plans", "Group Booking"]
        },
        'standard details': {
            text: "🏨 **Standard Package Details - ₹1,45,000**\n\n**Accommodation:**\n- 4-star hotels near Haram\n- Double sharing rooms\n- 200m walking distance\n\n**Inclusions:**\n✅ Return flights (good timing)\n✅ Fast visa processing\n✅ All meals included\n✅ Private AC transport\n✅ Ziyarat tours\n✅ Experienced guide\n\n**Duration:** 14 days\n**Best for:** Comfortable journey seekers",
            options: ["Book Standard", "Upgrade to Premium", "Hotel Details", "Meal Menu"]
        },
        'premium details': {
            text: "🏨 **Premium Package Details - ₹2,00,000**\n\n**Accommodation:**\n- 5-star luxury hotels\n- Single/Double rooms\n- Direct Haram view\n- Within 100m of Kaaba\n\n**VIP Services:**\n✅ Business class flights\n✅ VIP visa processing\n✅ 24/7 room service\n✅ Private chauffeur\n✅ Exclusive Ziyarat\n✅ Personal guide\n✅ Laundry service\n\n**Duration:** 15 days",
            options: ["Book Premium", "VIP Services", "Hotel Tour", "Special Requests"]
        },
        'visa information': {
            text: "For Umrah visa, you'll need:\n\n📋 **Required Documents:**\n- Valid passport (6+ months)\n- Recent passport photos (2x2)\n- COVID vaccination certificate\n- Mahram proof (for women)\n- Bank statement (₹2 lakh+)\n- Police verification\n\n⏰ **Processing Time:** 3-7 working days\n💰 **Visa Fee:** ₹12,000 per person\n\nWould you like help with the visa application process?",
            options: ["Document Checklist", "Visa Application", "Mahram Requirements", "Vaccination Info"]
        },
        'document checklist': {
            text: "📋 **Complete Document Checklist:**\n\n**Mandatory Documents:**\n✅ Original passport + 2 copies\n✅ 4 passport size photos (white background)\n✅ Vaccination certificate (Meningitis + COVID)\n✅ Bank statement (last 3 months)\n✅ Employment certificate\n✅ Police verification certificate\n✅ Marriage certificate (for couples)\n✅ Birth certificate (for minors)\n\n**For Women:**\n✅ Mahram relationship proof\n✅ Mahram's documents\n\nNeed help with any specific document?",
            options: ["Vaccination Info", "Mahram Requirements", "Bank Statement", "Police Verification"]
        },
        'hotel bookings': {
            text: "🏨 **Available Hotels:**\n\n**Makkah:**\n- Fairmont Makkah (₹8,000/night)\n- Pullman Zamzam (₹6,500/night)\n- Elaf Kinda (₹4,000/night)\n- Anjum Hotel (₹3,000/night)\n\n**Madinah:**\n- Pullman Madinah (₹5,500/night)\n- Shaza Madinah (₹5,000/night)\n- Taiba Front Hotel (₹3,500/night)\n- Al Eman Royal (₹2,800/night)\n\nAll hotels include shuttle service to Haram. Which city would you like to book for?",
            options: ["Makkah Hotels", "Madinah Hotels", "Package Deal", "Room Types"]
        },
        'flight details': {
            text: "✈️ **Flight Options:**\n\n**Direct Flights:**\n- Air India Express: ₹35,000\n- IndiGo: ₹38,000\n- SpiceJet: ₹33,000\n\n**Connecting Flights:**\n- Emirates (Dubai): ₹45,000\n- Qatar Airways (Doha): ₹42,000\n- Etihad (Abu Dhabi): ₹41,000\n\n**Departure Cities:** Delhi, Mumbai, Kolkata, Chennai, Hyderabad, Bangalore\n\n**Baggage:** 30kg checked + 7kg cabin\n\nWhich departure city works best for you?",
            options: ["Delhi Flights", "Mumbai Flights", "Flight Schedule", "Baggage Info"]
        },
        'group packages': {
            text: "👥 **Group Packages (8+ people):**\n\n🎯 **Benefits:**\n- 15% group discount\n- Dedicated tour guide\n- Group transport\n- Special group activities\n- Flexible payment terms\n\n📋 **Minimum:** 8 people\n💰 **Savings:** Up to ₹25,000 per person\n\n**Group Types:**\n- Family groups\n- Community groups\n- Corporate groups\n- Ladies-only groups\n\nWould you like to create a group booking or join an existing group?",
            options: ["Create Group", "Join Group", "Group Benefits", "Payment Plans"]
        },
        'price inquiry': {
            text: "💰 **Pricing Overview:**\n\n**7-Day Package:** ₹85,000 - ₹1,80,000\n**14-Day Package:** ₹1,25,000 - ₹2,50,000\n**21-Day Package:** ₹1,75,000 - ₹3,50,000\n\n**Included:**\n✅ Visa processing\n✅ Return flights\n✅ Accommodation\n✅ Daily meals\n✅ Transport\n✅ Expert guidance\n\n**Special Discounts:**\n- Early bird: 10% off\n- Group booking: 15% off\n- Senior citizen: 5% off\n\nWhen are you planning to travel?",
            options: ["Ramadan Packages", "Off-Season Deals", "Payment Options", "Compare Packages"]
        },
        'payment options': {
            text: "💳 **Flexible Payment Plans:**\n\n**Option 1 - Full Payment:**\n- 5% additional discount\n- Instant booking confirmation\n\n**Option 2 - Installments:**\n- 30% at booking\n- 40% 30 days before travel\n- 30% 15 days before travel\n\n**Payment Methods:**\n✅ Bank transfer\n✅ Credit/Debit cards\n✅ UPI payments\n✅ EMI available\n✅ Cash at office\n\n**EMI Options:** 6-24 months at 0% interest*\n\nWhich payment option suits you?",
            options: ["EMI Calculator", "Bank Transfer", "Card Payment", "Office Visit"]
        },
        'ramadan packages': {
            text: "🌙 **Special Ramadan Packages:**\n\n**Last 10 Days Package - ₹3,50,000**\n- Premium hotels only\n- Laylat al-Qadr included\n- Special Iftar arrangements\n- Extended stay options\n\n**Full Ramadan Package - ₹2,80,000**\n- 30 days complete stay\n- Suhoor & Iftar included\n- Taraweeh prayer guidance\n- Spiritual programs\n\n**Mid Ramadan Package - ₹1,95,000**\n- 15 days package\n- Best value for money\n- All Ramadan essentials\n\n⚠️ **Book Early:** Limited seats, high demand period",
            options: ["Book Ramadan", "Compare Ramadan", "Iftar Menu", "Prayer Timings"]
        },
        'what is umrah': {
            text: "🕌 **About Umrah - The Lesser Pilgrimage:**\n\n**Definition:**\nUmrah is a pilgrimage to Makkah that can be performed at any time of the year, unlike Hajj which has specific dates.\n\n**Key Rituals:**\n1. **Ihram** - Sacred state of purity\n2. **Tawaf** - Circling the Kaaba 7 times\n3. **Sa'i** - Walking between Safa and Marwa\n4. **Halq/Taqsir** - Hair cutting/trimming\n\n**Spiritual Benefits:**\n- Sins forgiveness\n- Spiritual purification\n- Closeness to Allah\n- Life-changing experience\n\nWould you like to know about the detailed rituals?",
            options: ["Umrah Rituals", "Ihram Rules", "Dua Guide", "Spiritual Preparation"]
        },
        'booking process': {
            text: "📝 **Simple Booking Process:**\n\n**Step 1:** Choose your package\n**Step 2:** Submit required documents\n**Step 3:** Make initial payment (30%)\n**Step 4:** Visa processing begins\n**Step 5:** Flight booking confirmation\n**Step 6:** Hotel reservations\n**Step 7:** Final payment (15 days before)\n**Step 8:** Receive travel kit\n**Step 9:** Airport assistance\n**Step 10:** Depart for holy journey!\n\n⏱️ **Total Time:** 15-20 days from booking\n\n📞 **Need Help?** Our agents are ready to assist you at every step!",
            options: ["Start Booking", "Required Documents", "Payment Schedule", "Call Agent"]
        },
        'travel tips': {
            text: "✈️ **Essential Travel Tips for Umrah:**\n\n**Before Travel:**\n- Learn basic Arabic phrases\n- Pack comfortable walking shoes\n- Carry Saudi Riyals (₹1 = 0.05 SAR approx)\n- Download offline maps\n- Prepare physically (lots of walking)\n\n**During Umrah:**\n- Stay hydrated always\n- Follow your guide's instructions\n- Keep important documents safe\n- Respect local customs\n- Be patient in crowds\n\n**What to Pack:**\n- Ihram cloth (men)\n- Comfortable sandals\n- Unscented toiletries\n- Medicines\n- Power bank\n\nNeed specific packing checklist?",
            options: ["Packing List", "Health Tips", "Currency Guide", "Language Guide"]
        },
        'ziyarat places': {
            text: "🏛️ **Important Ziyarat (Religious Sites):**\n\n**Makkah:**\n- Masjid al-Haram (The Grand Mosque)\n- Jabal al-Nour (Cave of Hira)\n- Jabal Thawr (Cave of Thawr)\n- Jannat al-Mu'alla (Cemetery)\n- Masjid Aisha (Tan'eem)\n\n**Madinah:**\n- Masjid an-Nabawi (Prophet's Mosque)\n- Roza-e-Rasool (Prophet's Grave)\n- Masjid Quba (First Mosque)\n- Masjid Qiblatain (Two Qiblas)\n- Jannat ul-Baqi (Cemetery)\n- Uhud Mountain\n\n**Included in all our packages!**\n\nWould you like historical details about any site?",
            options: ["Makkah Sites", "Madinah Sites", "Historical Info", "Ziyarat Schedule"]
        },
        'food arrangements': {
            text: "🍽️ **Food & Meal Arrangements:**\n\n**Included Meals:**\n- Daily breakfast (Continental + Desi)\n- Lunch (Pakistani/Indian cuisine)\n- Dinner (Local + International)\n- 24/7 room service (Premium packages)\n\n**Special Dietary Options:**\n✅ Vegetarian meals\n✅ Diabetic-friendly food\n✅ Halal certified (obviously!)\n✅ Kids special menu\n✅ Senior citizen soft food\n\n**Popular Local Foods:**\n- Kabsa (Saudi rice dish)\n- Mandi (Grilled meat with rice)\n- Shawarma\n- Fresh dates\n- Zamzam water (unlimited!)\n\nAny dietary restrictions we should know?",
            options: ["Vegetarian Menu", "Kids Menu", "Special Diet", "Local Cuisine"]
        }
    };

    const generateBotResponse = (userMessage) => {
        const message = userMessage.toLowerCase();

        // Check for specific keywords and return appropriate responses
        for (const [key, response] of Object.entries(botResponses)) {
            if (message.includes(key.replace(/\s+/g, '')) ||
                message.split(' ').some(word => key.includes(word)) ||
                key.split(' ').every(word => message.includes(word))) {
                return response;
            }
        }

        // Additional keyword matching
        const keywordMap = {
            'book': 'booking process',
            'reservation': 'booking process',
            'ritual': 'what is umrah',
            'pilgrimage': 'what is umrah',
            'tips': 'travel tips',
            'advice': 'travel tips',
            'food': 'food arrangements',
            'meal': 'food arrangements',
            'eat': 'food arrangements',
            'sites': 'ziyarat places',
            'places': 'ziyarat places',
            'visit': 'ziyarat places'
        };

        for (const [keyword, responseKey] of Object.entries(keywordMap)) {
            if (message.includes(keyword)) {
                return botResponses[responseKey] || generateDefaultResponse();
            }
        }

        // Default responses for common greetings and queries
        if (message.includes('hello') || message.includes('hi') || message.includes('salam') || message.includes('assalam')) {
            return {
                text: "وعلیکم السلام! Welcome to Umrah Chalo. I'm here to help you with your spiritual journey. What would you like to know about our Umrah packages?",
                options: quickReplies
            };
        }

        if (message.includes('price') || message.includes('cost') || message.includes('fee') || message.includes('rate')) {
            return botResponses['price inquiry'];
        }

        if (message.includes('contact') || message.includes('phone') || message.includes('call')) {
            return {
                text: "📞 **Contact Information:**\n\n**Phone:** +91 9876543210\n**WhatsApp:** +91 9876543210\n**Email:** info@umrahchalo.com\n**Office:** Mumbai, Delhi, Kolkata\n\n**Hours:** 9 AM - 8 PM (Mon-Sat)\n**Emergency:** 24/7 support during travel\n\nWould you like me to connect you with an agent right now?",
                options: ["Call Now", "WhatsApp", "Email Us", "Office Visit"]
            };
        }

        if (message.includes('thanks') || message.includes('thank you') || message.includes('jazakallah')) {
            return {
                text: "You're most welcome! جزاک اللہ خیرا It's our pleasure to help you plan your sacred journey. May Allah accept your Umrah and bless you abundantly. Is there anything else I can assist you with?",
                options: ["Book Package", "More Questions", "Contact Agent", "Travel Tips"]
            };
        }

        // Default response
        return generateDefaultResponse();
    };

    const generateDefaultResponse = () => ({
        text: "I understand you're looking for information about Umrah services. Here are some topics I can help you with:",
        options: quickReplies
    });

    const handleSendMessage = (messageText = inputMessage) => {
        if (!messageText.trim()) return;

        const userMessage = {
            id: Date.now(),
            text: messageText,
            sender: 'user',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setIsTyping(true);

        // Simulate bot typing delay
        setTimeout(() => {
            const botResponse = generateBotResponse(messageText);
            const botMessage = {
                id: Date.now() + 1,
                text: botResponse.text,
                sender: 'bot',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                options: botResponse.options
            };

            setMessages(prev => [...prev, botMessage]);
            setIsTyping(false);
        }, 1500);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    };

    return (
        <div className="fixed bottom-4 right-4 z-50">
            {/* Chat Toggle Button */}
            {!isOpen && (
                <div className="fixed bottom-6 right-6 z-50">
                    <button
                        onClick={() => setIsOpen(true)}
                        className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-105"
                    >
                        <svg
                            className="h-6 w-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                            />
                        </svg>
                    </button>
                </div>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="bg-white rounded-2xl shadow-2xl w-80 sm:w-96 h-96 sm:h-[500px] flex flex-col overflow-hidden border border-gray-200 transform transition-all duration-300 animate-in slide-in-from-bottom">
                    {/* Chat Header */}
                    <div className="bg-gradient-to-r from-green-600 via-green-700 to-green-800 text-white p-4 flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <div className="relative">
                                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md">
                                    <span className="text-green-600 font-bold text-lg">🕌</span>
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                            </div>
                            <div>
                                <h3 className="font-semibold text-base">Umrah Chalo Assistant</h3>
                                <p className="text-xs text-green-100 flex items-center">
                                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                                    Online • Ready to help
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-white hover:bg-green-800 rounded-full p-2 transition-all duration-200 hover:scale-110"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Messages Area with custom scrollbar hidden */}
                    <div
                        className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white"
                        style={{
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none',
                            WebkitScrollbar: { display: 'none' }
                        }}
                    >
                        <style jsx>{`
              div::-webkit-scrollbar {
                display: none;
              }
            `}</style>

                        {messages.map((message) => (
                            <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[75%] ${message.sender === 'user' ? 'order-2' : 'order-1'}`}>
                                    <div className={`flex items-start space-x-2 ${message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md ${message.sender === 'user' ? 'bg-gradient-to-r from-blue-500 to-blue-600' : 'bg-gradient-to-r from-green-500 to-green-600'}`}>
                                            {message.sender === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
                                        </div>
                                        <div className="space-y-2">
                                            <div className={`rounded-2xl px-4 py-3 shadow-sm ${message.sender === 'user' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-md' : 'bg-white text-gray-800 border border-gray-100 rounded-bl-md'}`}>
                                                <p className="text-sm leading-relaxed whitespace-pre-line">{message.text}</p>
                                            </div>
                                            <p className={`text-xs text-gray-500 ${message.sender === 'user' ? 'text-right' : 'text-left'}`}>
                                                {message.timestamp}
                                            </p>

                                            {/* Quick Reply Options */}
                                            {message.options && message.sender === 'bot' && (
                                                <div className="space-y-2">
                                                    {message.options.map((option, index) => (
                                                        <button
                                                            key={index}
                                                            onClick={() => handleSendMessage(option)}
                                                            className="block w-full text-left bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 text-green-800 text-sm py-2 px-3 rounded-xl border border-green-200 transition-all duration-200 hover:scale-105 hover:shadow-sm"
                                                        >
                                                            {option}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Typing Indicator */}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="flex items-start space-x-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center shadow-md">
                                        <Bot size={16} className="text-white" />
                                    </div>
                                    <div className="bg-white rounded-2xl rounded-bl-md p-4 border border-gray-100 shadow-sm">
                                        <div className="flex space-x-2">
                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-4 border-t border-gray-200 bg-white">
                        <div className="flex space-x-3">
                            <input
                                type="text"
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Type your message..."
                                className="flex-1 border border-gray-300 text-gray-900 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                            />
                            <button
                                onClick={() => handleSendMessage()}
                                disabled={!inputMessage.trim()}
                                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-xl p-3 transition-all duration-200 hover:scale-105 shadow-md disabled:shadow-none disabled:scale-100"
                            >
                                <Send size={18} />
                            </button>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex flex-wrap gap-2 mt-3">
                            {quickReplies.slice(0, 3).map((reply, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSendMessage(reply)}
                                    className="text-xs bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 px-3 py-2 rounded-full transition-all duration-200 hover:scale-105 shadow-sm"
                                >
                                    {reply}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
        .pulse-ring {
          position: relative;
        }
        
        .pulse-ring::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 100%;
          height: 100%;
          border: 2px solid rgba(34, 197, 94, 0.6);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          animation: pulse-ring 2s ease-out infinite;
        }
        
        @keyframes pulse-ring {
          0% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) scale(1.5);
            opacity: 0;
          }
        }

        @keyframes animate-in {
          from {
            opacity: 0;
            transform: translateY(100%);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-in {
          animation: animate-in 0.3s ease-out;
        }

        .slide-in-from-bottom {
          animation: slide-in-from-bottom 0.3s ease-out;
        }

        @keyframes slide-in-from-bottom {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
        </div>
    );
};

export default UmrahChatbot;