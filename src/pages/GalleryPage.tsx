/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { getDailyEvents } from '../data/db';
import { DailyEvent } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Search, Calendar, Image, Info, X, Quote } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function GalleryPage() {
  const { theme } = useTheme();
  const [galleryItems, setGalleryItems] = useState<DailyEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('Tất cả');
  const [activeItem, setActiveItem] = useState<DailyEvent | null>(null);

  const isLight = theme === 'light';

  useEffect(() => {
    const events = getDailyEvents(false);
    // Filter events that have valid images
    const itemsWithImages = events.filter((ev) => ev.imageUrl && ev.imageUrl.trim() !== '');
    setGalleryItems(itemsWithImages);
  }, []);

  const months = ['Tất cả', ...Array.from({ length: 12 }, (_, i) => `Tháng ${i + 1}`)];

  const filteredItems = galleryItems.filter((item) => {
    // Month filter matching
    const itemMonthStr = `Tháng ${item.month}`;
    const matchesMonth = selectedMonth === 'Tất cả' || itemMonthStr === selectedMonth;

    // Search query matching
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      item.title.toLowerCase().includes(query) ||
      item.event.toLowerCase().includes(query) ||
      (item.imageCaption && item.imageCaption.toLowerCase().includes(query)) ||
      (item.quote && item.quote.toLowerCase().includes(query));

    return matchesMonth && matchesSearch;
  });

  return (
    <div id="gallery-page-container" className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 relative z-10">
      
      {/* Page Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <span className={`text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-full border ${
          isLight ? 'bg-red-50 border-red-200 text-[#C41E3A]' : 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#D4AF37]'
        }`}>
          Kho tư liệu hình ảnh di sản
        </span>
        <h1 className={`text-3xl sm:text-4xl font-serif font-black tracking-tight ${
          isLight ? 'text-slate-900' : 'text-white'
        }`}>
          Thư viện Ảnh Chủ tịch Hồ Chí Minh
        </h1>
        <p className={`text-xs sm:text-sm leading-relaxed transition-colors ${
          isLight ? 'text-slate-700 font-medium' : 'text-white/60'
        }`}>
          Không gian số hóa trưng bày những bức ảnh tư liệu lịch sử vô giá về Bác Hồ được lấy từ cơ sở dữ liệu lịch sử 365 ngày sự kiện. Hệ thống cho phép tra cứu linh hoạt theo mốc thời gian sự kiện.
        </p>
      </div>

      {/* Filter and Search Bar controls */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Month Dropdown / Picker */}
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold uppercase flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              <Calendar size={14} />
              <span>Thời gian:</span>
            </span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className={`border rounded-xl py-2 px-3 text-xs font-black outline-none cursor-pointer transition-all ${
                isLight 
                  ? 'bg-white border-stone-300 text-slate-800' 
                  : 'bg-[#001020] border-white/10 text-white focus:border-[#D4AF37]'
              }`}
            >
              {months.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Search text query */}
          <div className="relative w-full md:w-80">
            <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${isLight ? 'text-slate-400' : 'text-white/40'}`} size={16} />
            <input
              type="text"
              placeholder="Tìm theo chủ đề, bối cảnh, câu nói..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none border transition-all ${
                isLight
                  ? 'bg-white border-stone-200 text-slate-800 focus:border-[#C41E3A]/40'
                  : 'bg-white/5 border-transparent text-white focus:border-[#D4AF37]/40 focus:bg-white/10'
              }`}
            />
          </div>

        </div>
      </div>

      {/* Grid displaying images */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <motion.div
              layout
              key={item.id}
              className={`group border rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer transition-all duration-300 shadow-md ${
                isLight
                  ? 'bg-white border-stone-200 hover:border-[#C41E3A]/30 hover:shadow-lg'
                  : 'bg-gradient-to-b from-[#002244] to-[#001020] border border-white/10 hover:border-[#D4AF37]/40 hover:shadow-2xl'
              }`}
              onClick={() => setActiveItem(item)}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-stone-900">
                <img
                  src={item.imageUrl}
                  alt={item.imageCaption || item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                
                {/* Date overlay indicator */}
                <div className="absolute top-3 left-3">
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded shadow ${
                    isLight ? 'bg-white text-slate-900' : 'bg-black/80 text-white border border-[#D4AF37]/20'
                  }`}>
                    Tháng {item.month}
                  </span>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <span className="text-white text-[10px] font-extrabold flex items-center gap-1">
                    <Info size={12} className="text-[#D4AF37]" />
                    <span>Xem bối cảnh lịch sử</span>
                  </span>
                </div>
              </div>

              {/* Caption footer details */}
              <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className={`font-serif font-black text-xs leading-tight line-clamp-1 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}>
                    {item.title}
                  </h3>
                  <p className={`text-[11px] line-clamp-2 mt-1 leading-snug italic ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                    {item.imageCaption || "Ảnh tư liệu Chủ tịch Hồ Chí Minh"}
                  </p>
                </div>
                
                {/* Date sub-header */}
                <div className="pt-2 border-t border-stone-100 dark:border-white/5 flex items-center justify-between text-[10px] font-bold">
                  <span className={isLight ? 'text-slate-500' : 'text-white/40'}>Ngày sự kiện:</span>
                  <span className={isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}>Ngày {item.day}/{item.month}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className={`text-center py-20 border rounded-3xl transition-all ${
          isLight ? 'bg-white border-stone-200 shadow-sm text-slate-400' : 'bg-[#001020] border-white/5 text-white/40'
        }`}>
          <Image className={`mx-auto mb-3 opacity-30`} size={48} />
          <p className="font-extrabold text-sm">Không tìm thấy ảnh tư liệu nào khớp với điều kiện tra cứu.</p>
        </div>
      )}

      {/* Immersive Photo Details Lightbox Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className={`w-full max-w-4xl rounded-3xl overflow-hidden border flex flex-col md:flex-row shadow-2xl my-8 ${
                isLight ? 'bg-white border-stone-200' : 'bg-[#001020] border-white/10'
              }`}
            >
              
              {/* Left Side: Large Photo Frame */}
              <div className="flex-1 bg-stone-950 flex flex-col justify-center relative min-h-[300px] md:min-h-[450px]">
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.imageCaption || activeItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
                
                {/* Image caption overlay at bottom of frame */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black to-black/20 p-4 text-center">
                  <p className="text-white text-xs font-black italic tracking-wide">
                    {activeItem.imageCaption || "Ảnh tư liệu cách mạng của Chủ tịch Hồ Chí Minh"}
                  </p>
                </div>

                <div className="absolute top-4 left-4">
                  <span className="bg-[#C41E3A] text-white text-[9px] uppercase font-black px-2.5 py-1 rounded-md shadow">
                    Ngày di sản: {activeItem.day} tháng {activeItem.month}
                  </span>
                </div>
              </div>

              {/* Right Side: Detailed Narrative Context content */}
              <div className={`w-full md:w-[380px] p-6 flex flex-col justify-between space-y-4 ${
                isLight ? 'bg-stone-50 text-slate-800' : 'bg-[#000d1a] text-white'
              }`}>
                <div className="space-y-4">
                  
                  {/* Close and Category Header */}
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded tracking-wider ${
                      isLight ? 'bg-[#C41E3A]/15 text-[#C41E3A]' : 'bg-[#D4AF37]/15 text-[#D4AF37]'
                    }`}>
                      Ảnh tư liệu ngày {activeItem.day}/{activeItem.month}
                    </span>
                    <button
                      onClick={() => setActiveItem(null)}
                      className={`p-1 rounded-full cursor-pointer hover:bg-white/10 ${isLight ? 'text-slate-800 hover:bg-stone-200' : 'text-white'}`}
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Context Title */}
                  <div className="space-y-1">
                    <h3 className={`font-serif font-black text-lg sm:text-xl tracking-tight leading-tight ${
                      isLight ? 'text-[#C41E3A]' : 'text-white'
                    }`}>
                      {activeItem.title}
                    </h3>
                  </div>

                  {/* Context Text Description */}
                  <div className="max-h-[200px] overflow-y-auto scrollbar-thin pr-1 space-y-3">
                    <p className={`text-xs leading-relaxed text-justify ${isLight ? 'text-slate-700 font-medium' : 'text-white/80'}`}>
                      {activeItem.event}
                    </p>

                    {/* Bác's Outstanding Quote in Modal */}
                    {activeItem.quote && (
                      <div className={`p-3 rounded-xl border relative shadow-inner overflow-hidden my-2 ${
                        isLight ? 'bg-amber-50/50 border-amber-500/20 shadow-stone-100' : 'bg-[#D4AF37]/5 border-[#D4AF37]/20 shadow-black/10'
                      }`}>
                        <Quote size={24} className={`absolute -top-1 -left-1 opacity-10 ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`} />
                        <p className={`text-[11px] italic font-extrabold relative z-10 pl-4 leading-relaxed ${isLight ? 'text-slate-800' : 'text-yellow-100/90'}`}>
                          "{activeItem.quote}"
                        </p>
                      </div>
                    )}

                    {/* Suggested Reflection in Modal */}
                    {activeItem.reflection && (
                      <div className={`p-3 rounded-xl border-l-4 ${
                        isLight ? 'bg-stone-100/50 border-[#C41E3A]' : 'bg-[#D4AF37]/5 border-[#D4AF37]/30'
                      }`}>
                        <h5 className={`text-[8px] uppercase font-black tracking-widest ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
                          Suy ngẫm cho tuổi trẻ:
                        </h5>
                        <p className={`text-[11px] italic mt-0.5 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
                          {activeItem.reflection}
                        </p>
                      </div>
                    )}
                  </div>

                </div>

                {/* Close Button at bottom of details panel */}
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
