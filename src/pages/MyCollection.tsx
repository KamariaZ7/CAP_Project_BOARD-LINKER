import React, { useState } from 'react';

export default function MyCollection() {
  const [activeTab, setActiveTab] = useState('collection');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-6">My Collection</h1>
      
      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-8">
        <button
          className={`py-2 px-4 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'collection'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
          onClick={() => setActiveTab('collection')}
        >
          My Collection
        </button>
        <button
          className={`py-2 px-4 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'wishlist'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
          onClick={() => setActiveTab('wishlist')}
        >
          Wishlist
        </button>
        <button
          className={`py-2 px-4 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'history'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
          onClick={() => setActiveTab('history')}
        >
          Played History
        </button>
      </div>

      {/* Tab Content */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 min-h-[400px]">
        {activeTab === 'collection' && (
          <div>
            <h2 className="text-xl font-semibold mb-4">รายชื่อเกมที่มีอยู่</h2>
            <p className="text-gray-600 mb-4">หิ้งเกมออนไลน์ของคุณ</p>
            <div className="p-8 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
              Collection Content Coming Soon
            </div>
          </div>
        )}
        
        {activeTab === 'wishlist' && (
          <div>
            <h2 className="text-xl font-semibold mb-4">รายการเกมที่อยากได้</h2>
            <p className="text-gray-600 mb-4">Wishlist ของคุณ</p>
            <div className="p-8 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
              Wishlist Content Coming Soon
            </div>
          </div>
        )}
        
        {activeTab === 'history' && (
          <div>
            <h2 className="text-xl font-semibold mb-4">บันทึกประวัติการเล่น</h2>
            <p className="text-gray-600 mb-4">เล่นวันไหน, ชนะกี่ครั้ง, เล่นกับใคร</p>
            <div className="p-8 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
              Played History Content Coming Soon
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
