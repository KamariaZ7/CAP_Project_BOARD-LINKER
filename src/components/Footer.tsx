import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-[#2e2e36] text-gray-400 py-12 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center font-bold text-xl text-white">
              BL
            </div>
            <span className="font-bold text-xl tracking-tight text-white">BOARD LINKER</span>
          </div>
          <p className="text-sm">Your ultimate destination for board game news, reviews, and community.</p>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-4 uppercase text-sm tracking-wider">Company</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white">About</a></li>
            <li><a href="#" className="hover:text-white">Contact</a></li>
            <li><a href="#" className="hover:text-white">Advertise</a></li>
            <li><a href="#" className="hover:text-white">Support</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-4 uppercase text-sm tracking-wider">Policies</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white">Community Guidelines</a></li>
            <li><a href="#" className="hover:text-white">Privacy</a></li>
            <li><a href="#" className="hover:text-white">Terms</a></li>
            <li><a href="#" className="hover:text-white">Manage Cookies</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-4 uppercase text-sm tracking-wider">Connect</h3>
          <div className="flex space-x-4 mb-4">
            {/* Social icons placeholders */}
            <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center hover:bg-gray-600 cursor-pointer">f</div>
            <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center hover:bg-gray-600 cursor-pointer">t</div>
            <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center hover:bg-gray-600 cursor-pointer">in</div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-gray-700 text-xs text-center">
        &copy; {new Date().getFullYear()} BOARD LINKER. All rights reserved.
      </div>
    </footer>
  );
}
