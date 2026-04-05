import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { mockGames, mockNews, mockDiscussions } from '../data/mockData';
import { ChevronRight, ChevronLeft, PlayCircle, MessageSquare, ThumbsUp } from 'lucide-react';

const featuredItems = [
  {
    id: 1,
    title: "Board Games Insider #409: The One About Game Designer Income",
    author: "Stephen Buonocore - Board Games Insider",
    tag: "Podcast",
    image: "https://img1.pic.in.th/images/unnamed-133fd69f8fc3f88da.jpg"
  },
  {
    id: 2,
    title: "Game Stories - The Geek Weekly Issue #609",
    author: "Brad Cummings - The Geek Weekly",
    tag: "News",
    image: "https://picsum.photos/seed/hero2/1200/500"
  },
  {
    id: 3,
    title: "Designer Diary: Knitting Circle",
    author: "Emily Vincent - BoardGameGeek News",
    tag: "Diary",
    image: "https://picsum.photos/seed/hero3/1200/500"
  },
  {
    id: 4,
    title: "The Cult of the New-ish",
    author: "Justin Bell - BoardGameGeek News",
    tag: "Review",
    image: "https://picsum.photos/seed/hero4/1200/500"
  }
];

export default function Home() {
  const hotnessGames = mockGames.filter(g => g.type === 'hotness');
  const bestsellerGames = mockGames.filter(g => g.type === 'bestseller');

  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === featuredItems.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === featuredItems.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? featuredItems.length - 1 : prev - 1));
  };

  return (
    <div className="bg-[#f5f5f5] min-h-screen">
      {/* Hero Section - Carousel */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="relative w-full h-[400px] md:h-[500px] rounded-xl overflow-hidden shadow-lg group">
            
            {/* Slides Container */}
            <div 
              className="flex w-full h-full transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {featuredItems.map((item) => (
                <div key={item.id} className="w-full h-full flex-shrink-0 relative cursor-pointer">
                  <img 
                    src={item.image} 
                    alt={item.title} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-8 md:p-12">
                    <span className="bg-red-600 text-white text-xs font-bold uppercase px-3 py-1 rounded inline-block mb-3 w-max tracking-wider">
                      {item.tag}
                    </span>
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-3 leading-tight max-w-4xl">
                      {item.title}
                    </h2>
                    <p className="text-gray-300 text-sm md:text-base font-medium">
                      by {item.author}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Navigation Arrows */}
            <button 
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button 
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {featuredItems.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    currentSlide === index ? 'bg-white w-8' : 'bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        
        {/* The Hotness */}
        <section>
          <div className="flex items-center justify-between mb-4 border-b border-gray-300 pb-2">
            <h2 className="text-xl font-bold text-gray-900 uppercase tracking-tight">The Hotness</h2>
            <a href="#" className="text-xs font-semibold text-gray-500 hover:text-orange-600 flex items-center uppercase tracking-wider">
              See All <ChevronRight className="w-4 h-4 ml-1" />
            </a>
          </div>
          <p className="text-sm text-gray-500 mb-4">Top 50 trending games today</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {hotnessGames.map((game) => (
              <div key={game.id} className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-200 cursor-pointer group flex flex-col">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={game.image} alt={game.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <div className="absolute top-2 left-2 bg-black/70 text-white text-xs font-bold px-2 py-1 rounded">
                    {game.rank}
                  </div>
                </div>
                <div className="p-3 flex-1 flex flex-col">
                  <h3 className="font-bold text-gray-900 text-sm mb-1 truncate">{game.title}</h3>
                  <p className="text-xs text-gray-600 line-clamp-2 mb-2 flex-1">{game.description}</p>
                  {game.playUrl && (
                    <Link to={game.playUrl} className="mt-auto w-full bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold py-1.5 rounded flex items-center justify-center gap-1 transition-colors">
                      <PlayCircle className="w-3 h-3" /> Play Now
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bestsellers */}
        <section>
          <div className="flex items-center justify-between mb-4 border-b border-gray-300 pb-2">
            <h2 className="text-xl font-bold text-gray-900 uppercase tracking-tight">Bestsellers</h2>
            <a href="#" className="text-xs font-semibold text-gray-500 hover:text-orange-600 flex items-center uppercase tracking-wider">
              See All <ChevronRight className="w-4 h-4 ml-1" />
            </a>
          </div>
          <p className="text-sm text-gray-500 mb-4">Week of Feb 23—Mar 1</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {bestsellerGames.map((game) => (
              <div key={game.id} className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-200 cursor-pointer group">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={game.image} alt={game.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <div className="absolute top-2 left-2 bg-orange-600 text-white text-xs font-bold px-2 py-1 rounded">
                    {game.rank}
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-gray-900 text-sm mb-1 truncate">{game.title}</h3>
                  <p className="text-xs text-gray-600 line-clamp-2">{game.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* News & Discussions Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section>
            <div className="flex items-center justify-between mb-4 border-b border-gray-300 pb-2">
              <h2 className="text-xl font-bold text-gray-900 uppercase tracking-tight">Board Gaming News</h2>
              <a href="#" className="text-xs font-semibold text-gray-500 hover:text-orange-600 flex items-center uppercase tracking-wider">
                See All <ChevronRight className="w-4 h-4 ml-1" />
              </a>
            </div>
            <div className="space-y-4">
              {mockNews.map((news) => (
                <div key={news.id} className="flex gap-4 bg-white p-3 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
                  <img src={news.image} alt={news.title} className="w-16 h-16 object-cover rounded" />
                  <div className="flex flex-col justify-center flex-1">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1">{news.title}</h3>
                    <p className="text-xs text-gray-500 mb-2">{news.author}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {news.comments}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-4 border-b border-gray-300 pb-2">
              <h2 className="text-xl font-bold text-gray-900 uppercase tracking-tight">Hot Discussions</h2>
              <a href="#" className="text-xs font-semibold text-gray-500 hover:text-orange-600 flex items-center uppercase tracking-wider">
                See All <ChevronRight className="w-4 h-4 ml-1" />
              </a>
            </div>
            <div className="space-y-4">
              {mockDiscussions.map((disc) => (
                <div key={disc.id} className="flex gap-4 bg-white p-3 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
                  <img src={disc.image} alt={disc.title} className="w-16 h-16 object-cover rounded-full" />
                  <div className="flex flex-col justify-center flex-1">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1">{disc.title}</h3>
                    <p className="text-xs text-gray-500 mb-2">{disc.author}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3" /> {disc.likes}</span>
                      <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {disc.comments}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
