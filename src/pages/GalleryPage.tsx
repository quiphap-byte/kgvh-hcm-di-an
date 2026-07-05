/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { getGallery } from '../data/db';
import { GalleryTimelineItem } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Search, Calendar, Image as ImageIcon, Info, X, Clock, ArrowRight, ArrowDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function GalleryPage() {
  const { theme } = useTheme();
  const [timelineItems, setTimelineItems] = useState<GalleryTimelineItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('Tất cả');
  const [activeItem, setActiveItem] = useState<GalleryTimelineItem | null>(null);

  const isLight = theme === 'light';

  const loadGalleryData = () => {
    // Only fetch approved images for public gallery
    const items = getGallery(false);
    // Sort items chronologically by year
    const sorted = [...items].sort((a, b) => parseInt(a.year) - parseInt(b.year));
    setTimelineItems(sorted);
  };

  useEffect(() => {
    loadGalleryData();
    window.addEventListener('hcm-db-synced', loadGalleryData);
    return () => window.removeEventListener('hcm-db-synced', loadGalleryData);
  }, []);

  const periods = [
    'Tất cả',
    'Thời niên thiếu (1890 - 1911)',
    'Tìm đường cứu nước (1911 - 1920)',
    'Hoạt động quốc tế (1920 - 1941)',
    'Kháng chiến & Độc lập (1941 - 1954)',
    'Xây dựng Tổ quốc (1954 - 1969)'
  ];

  const filteredItems = timelineItems.filter((item) => {
    const matchesPeriod = selectedPeriod === 'Tất cả' || item.period === selectedPeriod;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.year.includes(query);

    return matchesPeriod && matchesSearch;
  });

  return (
    <div id="gallery-page-container" className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 relative z-10">
      
      {/* Page Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <span className={`text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-full border ${
          isLight ? 'bg-red-50 border-red-200 text-[#C41E3A]' : 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#D4AF37]'
        }`}>
          Hành trình di sản qua ống kính tư liệu
        </span>
        <h1 className={`text-3xl sm:text-4xl font-serif font-extrabold tracking-tight ${
          isLight ? 'text-slate-900' : 'text-white'
        }`}>
          Thư Viện Ảnh Lịch Sử Theo Timeline
        </h1>
        <p className={`text-xs sm:text-sm leading-relaxed transition-colors ${
          isLight ? 'text-slate-600' : 'text-white/60'
        }`}>
          Khám phá những mốc lịch sử vĩ đại trong cuộc đời Chủ tịch Hồ Chí Minh qua những bức ảnh tư liệu quý giá được sắp xếp theo trình tự thời gian của từng thời kỳ hoạt động cách mạng.
        </p>
      </div>

      {/* Filter and Search controls */}
      <div className={`p-5 rounded-2xl border transition-all ${
        isLight ? 'bg-[#FCFBF7] border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-[#001c38]/60 border border-white/10'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Period slider/picker */}
          <div className="flex flex-col gap-2">
            <span className={`text-[10px] font-black uppercase flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              <Clock size={12} />
              <span>Thời kỳ lịch sử:</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {periods.map((p) => (
                <button
                  key={p}
                  onClick={() => setSelectedPeriod(p)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] sm:text-xs font-bold transition-all cursor-pointer border ${
                    selectedPeriod === p
                      ? isLight
                        ? 'bg-[#C41E3A] text-white border-[#C41E3A]'
                        : 'bg-[#D4AF37] text-[#001529] border-[#D4AF37]'
                      : isLight
                        ? 'bg-white text-slate-700 border-stone-200 hover:bg-stone-50'
                        : 'bg-white/5 text-white/70 border border-white/5 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {p.includes('(') ? p.split(' (')[0] : p}
                </button>
              ))}
            </div>
          </div>

          {/* Search bar */}
          <div className="relative w-full lg:w-80 self-end">
            <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${isLight ? 'text-slate-400' : 'text-white/40'}`} size={16} />
            <input
              type="text"
              placeholder="Tìm năm, bối cảnh, sự kiện..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none border transition-all ${
                isLight
                  ? 'bg-white border-stone-200 text-slate-800 focus:border-[#C41E3A]/40'
                  : 'bg-[#001020] border-white/10 text-white focus:border-[#D4AF37]/40 focus:bg-[#001c38]'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Timeline view */}
      {filteredItems.length > 0 ? (
        <div className="relative max-w-5xl mx-auto py-10 px-2 sm:px-6">
          {/* Central Vertical Line (hidden on very small screens, displayed left-aligned or center-aligned) */}
          <div className={`absolute left-4 md:left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 ${
            isLight ? 'bg-gradient-to-b from-[#C41E3A]/30 via-[#C41E3A]/10 to-[#C41E3A]/30' : 'bg-gradient-to-b from-[#D4AF37]/30 via-[#D4AF37]/10 to-[#D4AF37]/30'
          }`}></div>

          {/* Timeline Nodes container */}
          <div className="space-y-16">
            {filteredItems.map((item, index) => {
              const isEven = index % 2 === 0;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.3) }}
                  className={`relative flex flex-col md:flex-row items-stretch gap-8 ${
                    isEven ? 'md:flex-row-reverse' : ''
                  }`}
                >
                  
                  {/* Circle Year Indicator Node on line */}
                  <div className="absolute left-4 md:left-1/2 top-10 w-8 h-8 rounded-full -translate-x-1/2 flex items-center justify-center z-20 shadow-lg border-2 bg-stone-900 border-[#D4AF37] text-[#D4AF37]">
                    <span className="text-[10px] font-black tracking-tighter">{item.year}</span>
                  </div>

                  {/* Left or Right Box Container */}
                  <div className="w-full md:w-[calc(50%-2rem)] pl-10 md:pl-0 flex flex-col">
                    <div
                      onClick={() => setActiveItem(item)}
                      className={`group border rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.01] shadow-md flex flex-col h-full ${
                        isLight
                          ? 'bg-[#FCFBF7] border-amber-500/10 hover:border-[#C41E3A]/30 hover:shadow-lg'
                          : 'bg-gradient-to-b from-[#002244] to-[#001020] border border-white/5 hover:border-[#D4AF37]/30 hover:shadow-2xl'
                      }`}
                    >
                      {/* Photo Frame with subtle filter overlay */}
                      <div className="relative aspect-[16/10] overflow-hidden bg-black/40">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent"></div>
                        
                        {/* Period Stamp Overlay */}
                        <div className="absolute top-4 left-4">
                          <span className={`text-[8px] sm:text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded shadow ${
                            isLight ? 'bg-[#FCFBF7] text-slate-900' : 'bg-black/80 text-white border border-[#D4AF37]/20'
                          }`}>
                            {item.period.split(' (')[0]}
                          </span>
                        </div>

                        {/* Interactive trigger indicator */}
                        <div className="absolute bottom-4 right-4 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-white/90 group-hover:text-white transition-colors">
                          <span>Xem sự kiện</span>
                          <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>

                      {/* Photo Information & Details Context body */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className={`text-[10px] font-black font-serif ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
                              Năm {item.year}
                            </span>
                            <span className={`text-[9px] font-semibold ${isLight ? 'text-slate-400' : 'text-white/30'}`}>
                              Lịch sử Đảng Cộng sản
                            </span>
                          </div>
                          
                          <h3 className={`font-serif font-black text-sm sm:text-base leading-snug line-clamp-1 ${
                            isLight ? 'text-slate-900' : 'text-white'
                          }`}>
                            {item.title}
                          </h3>
                          
                          <p className={`text-[11px] sm:text-xs leading-relaxed line-clamp-3 ${
                            isLight ? 'text-slate-500' : 'text-white/50'
                          }`}>
                            {item.description}
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Empty Spacer Side container (just to hold alignment balance on desktop) */}
                  <div className="hidden md:block w-[calc(50%-2rem)]"></div>

                </motion.div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className={`text-center py-24 border rounded-3xl transition-all ${
          isLight ? 'bg-[#FCFBF7] border-stone-200 shadow-sm text-slate-400' : 'bg-[#001020] border-white/5 text-white/40'
        }`}>
          <ImageIcon className="mx-auto mb-3 opacity-30" size={48} />
          <p className="font-extrabold text-sm">Không tìm thấy tư liệu ảnh lịch sử nào trong giai đoạn lựa chọn.</p>
        </div>
      )}

      {/* Immersive Photo Details Lightbox Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-[9999] flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className={`w-full max-w-4xl rounded-3xl overflow-hidden border flex flex-col md:flex-row shadow-2xl my-8 ${
                isLight ? 'bg-[#FCFBF7] border-amber-500/10' : 'bg-[#001020] border-white/10'
              }`}
            >
              
              {/* Left Side: Photo Frame Container */}
              <div className="flex-1 bg-stone-950 flex flex-col justify-center relative min-h-[300px] md:min-h-[460px]">
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
                
                {/* Year Badge */}
                <div className="absolute top-4 left-4">
                  <span className="bg-gradient-to-r from-red-600 to-red-700 text-white text-[10px] font-black uppercase px-3 py-1 rounded-lg shadow-lg">
                    Mốc năm {activeItem.year}
                  </span>
                </div>
              </div>

              {/* Right Side: Historical Context Column */}
              <div className={`w-full md:w-[380px] p-6 flex flex-col justify-between space-y-4 ${
                isLight ? 'bg-stone-50 text-slate-800' : 'bg-[#000d1a] text-white'
              }`}>
                <div className="space-y-4">
                  
                  {/* Modal Header */}
                  <div className="flex items-center justify-between">
                    <span className={`text-[8px] sm:text-[9px] uppercase font-black px-2 py-0.5 rounded tracking-widest ${
                      isLight ? 'bg-[#C41E3A]/10 text-[#C41E3A]' : 'bg-[#D4AF37]/15 text-[#D4AF37]'
                    }`}>
                      {activeItem.period}
                    </span>
                    <button
                      onClick={() => setActiveItem(null)}
                      className={`p-1 rounded-full cursor-pointer hover:bg-white/10 ${isLight ? 'text-slate-800 hover:bg-stone-200' : 'text-white'}`}
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Title */}
                  <div className="space-y-1">
                    <h3 className={`font-serif font-black text-lg sm:text-xl leading-tight ${
                      isLight ? 'text-[#C41E3A]' : 'text-white'
                    }`}>
                      {activeItem.title}
                    </h3>
                  </div>

                  {/* Description Context Text */}
                  <div className="max-h-[220px] overflow-y-auto scrollbar-thin pr-1">
                    <p className={`text-xs sm:text-sm leading-relaxed text-justify ${isLight ? 'text-slate-700 font-medium' : 'text-white/80'}`}>
                      {activeItem.description}
                    </p>
                  </div>

                </div>

                {/* Footer buttons */}
                <div className="pt-4 border-t border-stone-200 dark:border-white/10">
                  <button
                    onClick={() => setActiveItem(null)}
                    className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      isLight
                        ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-md'
                        : 'bg-[#D4AF37] text-[#001529] hover:bg-[#ffe180] shadow-lg shadow-yellow-950/10'
                    }`}
                  >
                    Đóng cửa sổ ảnh
                  </button>
                </div>

              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
