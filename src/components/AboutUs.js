import React from 'react';
import { X, Info, Download, ExternalLink, Calendar, Users, Target, Award } from 'lucide-react';

const AboutUsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden transform transition-all duration-300 scale-100">
        
        {/* Header */}
        <div className="relative bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:text-orange-100 transition-colors duration-200 p-2 hover:bg-white/10 rounded-full"
          >
            <X size={24} />
          </button>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <Info size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">About myBOQ</h1>
              <p className="text-orange-100 text-lg">Estimations Simplified with PWD SSR Precision</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
              <Calendar size={16} />
              <span>Version 1.1.0</span>
            </div>
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
              <Award size={16} />
              <span>Last Updated: August 2025</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          
          {/* Mission Section */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Target size={24} className="text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Our Mission</h2>
            </div>
            <p className="text-gray-600 leading-relaxed text-lg">
              myBOQ revolutionizes construction estimation by providing accurate, PWD SSR-compliant tools 
              that help professionals prepare estimates, tenders, and bills faster without missing any 
              compliance details. We bridge the gap between traditional estimation methods and modern 
              digital precision.
            </p>
          </div>

          {/* Features Grid */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Award size={24} className="text-orange-600" />
              </div>
              Key Features
            </h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border border-orange-200">
                <h3 className="font-semibold text-gray-800 mb-2">PWD SSR Compliance</h3>
                <p className="text-gray-600 text-sm">
                  Built with official PWD Schedule of Rates ensuring 100% compliance with government standards.
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border border-orange-200">
                <h3 className="font-semibold text-gray-800 mb-2">Automated Calculations</h3>
                <p className="text-gray-600 text-sm">
                  Smart algorithms that eliminate manual errors and ensure precision in every estimate.
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border border-orange-200">
                <h3 className="font-semibold text-gray-800 mb-2">Template Management</h3>
                <p className="text-gray-600 text-sm">
                  Create, save, and reuse estimation templates for faster project setup and consistency.
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border border-orange-200">
                <h3 className="font-semibold text-gray-800 mb-2">Professional Reports</h3>
                <p className="text-gray-600 text-sm">
                  Generate detailed, professional reports ready for submission to clients and authorities.
                </p>
              </div>
            </div>
          </div>

          {/* Version History */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Calendar size={24} className="text-orange-600" />
              </div>
              Version History
            </h2>
            
            <div className="space-y-4">
              <div className="bg-white border border-orange-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-800">Version 1.1.0</span>
                  <span className="text-sm text-gray-500 bg-green-100 text-green-700 px-2 py-1 rounded-full">Current</span>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Enhanced PWD SSR database with latest rates</li>
                  <li>• Improved user interface and experience</li>
                  <li>• Added template marketplace functionality</li>
                  <li>• Performance optimizations and bug fixes</li>
                </ul>
              </div>
              
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-600">Version 1.0.0</span>
                  <span className="text-sm text-gray-500">Initial Release</span>
                </div>
                <ul className="text-sm text-gray-500 space-y-1">
                  <li>• Core estimation engine</li>
                  <li>• Basic PWD SSR integration</li>
                  <li>• User authentication system</li>
                  <li>• PDF report generation</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Contact & Support */}
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-4">Get Started Today</h2>
            <p className="text-orange-100 mb-4">
              Ready to streamline your estimation process? Try our demo or download the brochure to learn more.
            </p>
            
            <div className="flex flex-wrap gap-3">
              <button className="bg-white text-orange-600 px-6 py-2 rounded-lg font-semibold hover:bg-orange-50 transition-colors duration-200 flex items-center gap-2">
                <ExternalLink size={18} />
                Try Demo
                <span className="text-sm bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full ml-2">Coming Soon</span>
              </button>
              
              <button className="bg-white/20 backdrop-blur-sm text-white px-6 py-2 rounded-lg font-semibold hover:bg-white/30 transition-colors duration-200 flex items-center gap-2 border border-white/30">
                <Download size={18} />
                Download Brochure
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AboutUsModal;