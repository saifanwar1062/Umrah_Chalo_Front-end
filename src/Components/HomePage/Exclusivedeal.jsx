import React from 'react';
import { Play, CheckCircle, Users, Calendar, MapPin, Star, ArrowRight, ArrowDown } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      id: 1,
      title: "Select your package",
      subtitle: "& tell us your preferences",
      icon: (
        <div className="relative bg-white rounded-lg p-3 sm:p-4 shadow-lg w-16 h-12 sm:w-20 sm:h-16">
          <div className="flex items-center space-x-1 sm:space-x-2">
            <div className="w-4 h-4 sm:w-6 sm:h-6 bg-yellow-100 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 sm:w-3 sm:h-3 bg-yellow-400 rounded-full"></div>
            </div>
            <div className="w-6 h-0.5 sm:w-8 sm:h-1 bg-gray-200 rounded"></div>
          </div>
          <div className="mt-0.5 sm:mt-1 w-8 h-0.5 sm:w-10 sm:h-1 bg-gray-200 rounded"></div>
          <div className="mt-0.5 sm:mt-1 w-6 h-0.5 sm:w-8 sm:h-1 bg-gray-200 rounded"></div>
          <div className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-3 h-3 sm:w-4 sm:h-4 bg-teal-500 rounded-full flex items-center justify-center">
            <CheckCircle className="w-2 h-2 sm:w-3 sm:h-3 text-white" />
          </div>
        </div>
      )
    },
    {
      id: 2,
      title: "Get multiple free quotes",
      subtitle: "from verified travel experts",
      icon: (
        <div className="relative bg-white rounded-lg p-3 sm:p-4 shadow-lg w-16 h-12 sm:w-20 sm:h-16">
          <div className="flex items-center space-x-1 sm:space-x-2">
            <div className="w-4 h-4 sm:w-6 sm:h-6 bg-teal-100 rounded-full flex items-center justify-center">
              <Users className="w-2 h-2 sm:w-3 sm:h-3 text-teal-600" />
            </div>
            <div className="text-sm sm:text-lg font-bold text-teal-600">₹</div>
          </div>
          <div className="mt-0.5 sm:mt-1 flex space-x-1">
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-200 rounded"></div>
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-teal-100 rounded"></div>
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-200 rounded"></div>
          </div>
          <div className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-bold">3</span>
          </div>
        </div>
      )
    },
    {
      id: 3,
      title: "Customize & book",
      subtitle: "a perfect holiday experience",
      icon: (
        <div className="relative bg-white rounded-lg p-3 sm:p-4 shadow-lg w-16 h-12 sm:w-20 sm:h-16">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 sm:w-5 sm:h-5 bg-green-100 rounded-full flex items-center justify-center">
              <MapPin className="w-2 h-2 sm:w-3 sm:h-3 text-green-600" />
            </div>
            <div className="w-3 h-3 sm:w-5 sm:h-5 bg-blue-100 rounded-full flex items-center justify-center">
              <Calendar className="w-2 h-2 sm:w-3 sm:h-3 text-blue-600" />
            </div>
          </div>
          <div className="mt-0.5 sm:mt-1 flex items-center space-x-0.5 sm:space-x-1">
            <Star className="w-1.5 h-1.5 sm:w-2 sm:h-2 text-yellow-400 fill-current" />
            <Star className="w-1.5 h-1.5 sm:w-2 sm:h-2 text-yellow-400 fill-current" />
            <Star className="w-1.5 h-1.5 sm:w-2 sm:h-2 text-yellow-400 fill-current" />
            <Star className="w-1.5 h-1.5 sm:w-2 sm:h-2 text-yellow-400 fill-current" />
            <Star className="w-1.5 h-1.5 sm:w-2 sm:h-2 text-yellow-400 fill-current" />
          </div>
          <div className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-3 h-3 sm:w-4 sm:h-4 bg-purple-500 rounded-full flex items-center justify-center">
            <CheckCircle className="w-2 h-2 sm:w-3 sm:h-3 text-white" />
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="bg-gradient-to-r from-gray-50 to-gray-100 py-8 sm:py-12 lg:py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
          
          {/* Mobile and Tablet Layout */}
          <div className="block lg:hidden">
            {/* Header Section */}
            <div className="text-center mb-8 sm:mb-10">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-700 mb-3 sm:mb-4">
                How it works
              </h2>
              
              <div className="mb-4 sm:mb-6">
                <p className="text-teal-600 font-semibold text-base sm:text-lg mb-2">
                  Customize & Book
                </p>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 leading-tight mb-2">
                  Amazing
                </h1>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 leading-tight mb-3">
                  Holiday Packages
                </h1>
                <p className="text-base sm:text-lg text-teal-600 font-medium">
                  in <span className="font-bold">3 Simple Steps</span>
                </p>
              </div>

              {/* Watch Video Button */}
              <button className="inline-flex items-center space-x-3 text-blue-600 hover:text-blue-700 transition-colors group mb-8 sm:mb-10">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 ml-1" />
                </div>
                <span className="text-base sm:text-lg font-semibold">Watch Video</span>
              </button>
            </div>

            {/* Steps - Vertical Layout */}
            <div className="space-y-6 sm:space-y-8">
              {steps.map((step, index) => (
                <div key={step.id} className="flex flex-col items-center">
                  {/* Step Content */}
                  <div className="text-center w-full">
                    {/* Icon */}
                    <div className="mb-3 sm:mb-4 flex justify-center">
                      {step.icon}
                    </div>

                    {/* Title and Subtitle */}
                    <div className="px-4">
                      <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        {step.title}
                      </h3>
                      <p className="text-gray-600 text-sm sm:text-base">
                        {step.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Arrow Down (except for last step) */}
                  {index < steps.length - 1 && (
                    <div className="mt-4 sm:mt-6">
                      <div className="w-6 h-6 sm:w-8 sm:h-8 bg-teal-500 rounded-full flex items-center justify-center shadow-lg">
                        <ArrowDown className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Desktop Layout */}
          <div className="hidden lg:flex items-center justify-between gap-8">
            {/* Left Section - Text Content */}
            <div className="lg:w-1/3">
              <h2 className="text-2xl font-bold text-gray-700 mb-4">
                How it works
              </h2>
              
              <div className="mb-6">
                <p className="text-teal-600 font-semibold text-lg mb-2">
                  Customize & Book
                </p>
                <h1 className="text-4xl font-bold text-gray-800 leading-tight mb-2">
                  Amazing
                </h1>
                <h1 className="text-4xl font-bold text-gray-800 leading-tight mb-3">
                  Holiday Packages
                </h1>
                <p className="text-lg text-teal-600 font-medium">
                  in <span className="font-bold">3 Simple Steps</span>
                </p>
              </div>

              {/* Watch Video Button */}
              <button className="flex items-center space-x-3 text-blue-600 hover:text-blue-700 transition-colors group">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <Play className="w-5 h-5 text-blue-600 ml-1" />
                </div>
                <span className="text-lg font-semibold">Watch Video</span>
              </button>
            </div>

            {/* Right Section - Steps - Horizontal Layout */}
            <div className="lg:w-2/3 flex items-center justify-center">
              <div className="flex items-center space-x-8 xl:space-x-12">
                {steps.map((step, index) => (
                  <div key={step.id} className="flex items-center">
                    {/* Step Content */}
                    <div className="text-center">
                      {/* Icon */}
                      <div className="mb-4 flex justify-center">
                        {step.icon}
                      </div>

                      {/* Title and Subtitle */}
                      <div>
                        <h3 className="text-lg font-bold text-gray-800 mb-1">
                          {step.title}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          {step.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Arrow Right (except for last step) */}
                    {index < steps.length - 1 && (
                      <div className="mx-6 xl:mx-8">
                        <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center shadow-lg">
                          <ArrowRight className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;