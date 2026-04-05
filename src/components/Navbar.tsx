import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Menu, UserCircle, LogOut, Shield, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-[#2e2e36] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center font-bold text-xl">
                BL
              </div>
              <span className="font-bold text-xl tracking-tight">BOARD LINKER</span>
            </Link>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-1 text-sm font-medium">
                {/* ข้อมูลเกม Dropdown */}
                <div className="relative group">
                  <button className="hover:text-orange-400 px-3 py-2 rounded-md flex items-center gap-1">
                    ข้อมูลเกม
                  </button>
                  <div className="absolute left-0 mt-0 w-72 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 border border-gray-200">
                    <Link to="/top-rated" className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                      <div className="font-semibold">Top Rated</div>
                      <div className="text-xs text-gray-500 font-normal mt-0.5">การจัดอันดับเกมยอดนิยมตามประเภท</div>
                    </Link>
                    <Link to="/hotness" className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                      <div className="font-semibold">Hotness</div>
                      <div className="text-xs text-gray-500 font-normal mt-0.5">เกมที่กำลังเป็นกระแสในขณะนั้น</div>
                    </Link>
                    <Link to="/mechanics-themes" className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                      <div className="font-semibold">Mechanics/Themes</div>
                      <div className="text-xs text-gray-500 font-normal mt-0.5">ค้นหาเกมตามระบบการเล่นหรือตามธีม</div>
                    </Link>
                  </div>
                </div>

                {/* Content Dropdown */}
                <div className="relative group">
                  <button className="hover:text-orange-400 px-3 py-2 rounded-md flex items-center gap-1">
                    Content
                  </button>
                  <div className="absolute left-0 mt-0 w-72 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 border border-gray-200">
                    <Link to="/review-preview" className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                      <div className="font-semibold">Review & Preview</div>
                      <div className="text-xs text-gray-500 font-normal mt-0.5">บทความวิจารณ์จากผู้เล่นหรือทีมงาน</div>
                    </Link>
                    <Link to="/how-to-play" className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                      <div className="font-semibold">How to Play</div>
                      <div className="text-xs text-gray-500 font-normal mt-0.5">วิดีโอสอนเล่นหรือสรุปกฎ</div>
                    </Link>
                    <Link to="/news" className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                      <div className="font-semibold">News</div>
                      <div className="text-xs text-gray-500 font-normal mt-0.5">ข่าวสารโปรเจกต์ใหม่หรือเกมแปลไทย</div>
                    </Link>
                  </div>
                </div>

                <Link to="/" className="hover:text-orange-400 px-3 py-2 rounded-md">GeekLists</Link>
                <Link to="/" className="hover:text-orange-400 px-3 py-2 rounded-md">Shopping</Link>
                <Link to="/community" className="hover:text-orange-400 px-3 py-2 rounded-md">Community</Link>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-1.5 border border-transparent rounded-md leading-5 bg-gray-700 text-gray-300 placeholder-gray-400 focus:outline-none focus:bg-white focus:text-gray-900 sm:text-sm transition duration-150 ease-in-out"
                placeholder="Search"
              />
            </div>

            <Link to="/my-collection" className="text-gray-300 hover:text-orange-400 transition-colors" title="My Collection">
              <Heart className="w-5 h-5" />
            </Link>
            
            {user ? (
              <div className="flex items-center gap-4">
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-orange-400 hover:text-orange-300 flex items-center gap-1 text-sm font-medium">
                    <Shield className="w-4 h-4" /> Admin
                  </Link>
                )}
                <button onClick={logout} className="text-gray-300 hover:text-white flex items-center gap-1 text-sm font-medium">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-sm font-medium">
                <Link to="/login" className="text-gray-300 hover:text-white">Sign In</Link>
                <Link to="/register" className="bg-orange-600 hover:bg-orange-500 text-white px-3 py-1.5 rounded-md transition-colors">Join (It's free!)</Link>
              </div>
            )}
            
            <div className="-mr-2 flex md:hidden">
              <button className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:bg-gray-700 focus:text-white">
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
