import React, { useState } from 'react';
import { 
  Users, Calendar, Trophy, MapPin, Star, Shield, 
  ThumbsUp, MessageCircle, Share2, Plus, Search 
} from 'lucide-react';

export default function Community() {
  const [activeTab, setActiveTab] = useState('feed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Community</h1>
        <button className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-md font-medium flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" /> สร้างโพสต์ / หาตี้
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: Profile & Groups */}
        <div className="space-y-6">
          {/* 1. โปรไฟล์ผู้ใช้งาน (User Profiles) */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold text-xl">
                ME
              </div>
              <div>
                <h2 className="font-bold text-lg">My Profile</h2>
                <p className="text-sm text-gray-500">ผู้เชี่ยวชาญเกมกลยุทธ์</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4 text-center">
              <div className="bg-gray-50 p-2 rounded">
                <div className="font-bold text-gray-900">124</div>
                <div className="text-xs text-gray-500">เกมที่มี</div>
              </div>
              <div className="bg-gray-50 p-2 rounded">
                <div className="font-bold text-gray-900">342</div>
                <div className="text-xs text-gray-500">ครั้งที่เล่น</div>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Badges & Achievements</h3>
              <div className="flex gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full font-medium">
                  <Star className="w-3 h-3" /> นักรีวิวระดับทอง
                </span>
                <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">
                  <Shield className="w-3 h-3" /> สายปาร์ตี้
                </span>
              </div>
            </div>

            <div className="flex justify-between text-sm border-t pt-3">
              <span className="text-gray-600"><strong>45</strong> Followers</span>
              <span className="text-gray-600"><strong>62</strong> Following</span>
            </div>
          </div>

          {/* 2. กลุ่มหรือกิลด์ (Groups & Guilds) */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-orange-500" /> Groups & Guilds
              </h2>
              <button className="text-orange-600 text-sm hover:underline">ดูทั้งหมด</button>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-md transition-colors cursor-pointer">
                <div>
                  <div className="font-medium text-sm">ชาวบอร์ดเกมเชียงใหม่</div>
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> พื้นที่ • สมาชิก 1.2k
                  </div>
                </div>
                <button className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded font-medium">Joined</button>
              </div>
              
              <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-md transition-colors cursor-pointer">
                <div>
                  <div className="font-medium text-sm">คนรักเกมค่าย Stonemaier</div>
                  <div className="text-xs text-gray-500">ประเภทเกม • สมาชิก 850</div>
                </div>
                <button className="text-xs bg-orange-100 text-orange-700 hover:bg-orange-200 px-2 py-1 rounded font-medium">Join</button>
              </div>

              <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-md transition-colors cursor-pointer">
                <div>
                  <div className="font-medium text-sm">กลุ่มนัดเล่นแถวสยาม</div>
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> พื้นที่ • สมาชิก 430
                  </div>
                </div>
                <button className="text-xs bg-orange-100 text-orange-700 hover:bg-orange-200 px-2 py-1 rounded font-medium">Join</button>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Column: Activity Feed */}
        <div className="lg:col-span-2 space-y-6">
          {/* 4. ฟีดความเคลื่อนไหว (Activity Feed) */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex-shrink-0"></div>
              <input 
                type="text" 
                placeholder="แบ่งปันเรื่องราว, รีวิวเกม, หรือหาคนเล่นด้วยกัน..." 
                className="w-full bg-gray-50 border border-gray-200 rounded-full px-4 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Feed Item 1: LFG */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                  TK
                </div>
                <div>
                  <div className="font-medium text-sm">Tonkla Boardgamer</div>
                  <div className="text-xs text-gray-500">2 ชั่วโมงที่แล้ว • Looking For Group (LFG)</div>
                </div>
              </div>
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-medium">เปิดรับคน</span>
            </div>
            <p className="text-gray-800 mb-3">
              วันเสาร์นี้มีใครสนใจมาเล่น <strong>Scythe</strong> ด้วยกันไหมครับ? ตอนนี้มี 3 คน ขาดอีก 2 คนครับ สอนเล่นให้ได้ครับ
            </p>
            <div className="bg-gray-50 p-3 rounded-md mb-4 text-sm">
              <div className="flex items-center gap-2 mb-1"><MapPin className="w-4 h-4 text-gray-400" /> ร้าน More Than a Game Cafe (สยาม)</div>
              <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-400" /> เสาร์ที่ 28 ต.ค. เวลา 13:00 น.</div>
            </div>
            <div className="flex items-center gap-6 border-t pt-3 text-gray-500">
              <button className="flex items-center gap-1 hover:text-orange-600 transition-colors text-sm"><ThumbsUp className="w-4 h-4" /> 12</button>
              <button className="flex items-center gap-1 hover:text-orange-600 transition-colors text-sm"><MessageCircle className="w-4 h-4" /> 4</button>
              <button className="flex items-center gap-1 hover:text-orange-600 transition-colors text-sm"><Share2 className="w-4 h-4" /> แชร์</button>
            </div>
          </div>

          {/* Feed Item 2: Review */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold">
                JN
              </div>
              <div>
                <div className="font-medium text-sm">Jane Plays</div>
                <div className="text-xs text-gray-500">5 ชั่วโมงที่แล้ว • รีวิวเกมใหม่</div>
              </div>
            </div>
            <p className="text-gray-800 mb-3">
              เพิ่งได้ลอง <strong>Ark Nova</strong> สนุกมาก! ระบบการสร้างสวนสัตว์ทำออกมาได้ลึกและน่าติดตามสุดๆ ใครชอบ Terraforming Mars น่าจะชอบเกมนี้ ให้คะแนน 9/10 เลย 🐘🦒
            </p>
            <div className="h-48 bg-gray-200 rounded-md mb-4 flex items-center justify-center text-gray-400">
              [ รูปภาพเกม Ark Nova ]
            </div>
            <div className="flex items-center gap-6 border-t pt-3 text-gray-500">
              <button className="flex items-center gap-1 hover:text-orange-600 transition-colors text-sm"><ThumbsUp className="w-4 h-4" /> 45</button>
              <button className="flex items-center gap-1 hover:text-orange-600 transition-colors text-sm"><MessageCircle className="w-4 h-4" /> 12</button>
              <button className="flex items-center gap-1 hover:text-orange-600 transition-colors text-sm"><Share2 className="w-4 h-4" /> แชร์</button>
            </div>
          </div>
        </div>

        {/* Right Column: Events & Leaderboards */}
        <div className="space-y-6">
          {/* 3. ระบบนัดเล่นและกิจกรรม (Events & Meetups) */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-500" /> Upcoming Events
              </h2>
            </div>
            
            <div className="space-y-4">
              <div className="border-l-4 border-orange-500 pl-3">
                <div className="text-xs font-bold text-orange-600 mb-1">พรุ่งนี้ • 18:00</div>
                <div className="font-medium text-sm">Catan Tournament 2026</div>
                <div className="text-xs text-gray-500 mt-1">ร้าน Board Game Academy</div>
                <div className="mt-2 flex gap-2">
                  <button className="text-xs bg-orange-600 text-white px-3 py-1 rounded font-medium hover:bg-orange-500">RSVP: ไป</button>
                  <button className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded font-medium hover:bg-gray-200">ไม่ไป</button>
                </div>
              </div>

              <div className="border-l-4 border-gray-300 pl-3">
                <div className="text-xs font-bold text-gray-500 mb-1">25 ต.ค. • 10:00</div>
                <div className="font-medium text-sm">งานเปิดตัวเกมแปลไทยใหม่</div>
                <div className="text-xs text-gray-500 mt-1">ศูนย์สิริกิติ์</div>
                <div className="mt-2 text-xs text-gray-500">
                  มีผู้ลงชื่อเข้าร่วมแล้ว 120 คน
                </div>
              </div>
            </div>
            <button className="w-full mt-4 text-sm text-center text-orange-600 hover:underline">ดูปฏิทินทั้งหมด</button>
          </div>

          {/* 5. กระดานผู้นำและการจัดอันดับ (Leaderboards & Rankings) */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" /> Leaderboards
              </h2>
            </div>

            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Top Contributors (สัปดาห์นี้)</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-yellow-500 w-4">1</span>
                    <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
                    <span>BoardGameGeek_TH</span>
                  </div>
                  <span className="font-medium text-gray-600">450 pts</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-400 w-4">2</span>
                    <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
                    <span>MeeplesLover</span>
                  </div>
                  <span className="font-medium text-gray-600">320 pts</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-orange-400 w-4">3</span>
                    <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
                    <span>DiceRoller</span>
                  </div>
                  <span className="font-medium text-gray-600">280 pts</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Tournament Rankings (Elo)</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
                    <span>ProGamer99</span>
                  </div>
                  <span className="font-medium text-blue-600">Elo 2150</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
                    <span>StrategyMaster</span>
                  </div>
                  <span className="font-medium text-blue-600">Elo 2080</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
