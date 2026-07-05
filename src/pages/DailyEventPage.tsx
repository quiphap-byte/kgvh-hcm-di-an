/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDailyEvents } from '../data/db';
import { DailyEvent } from '../types';
import { Calendar, RefreshCw, Quote, ArrowRight, HelpCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function DailyEventPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [events, setEvents] = useState<DailyEvent[]>([]);
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDate());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [activeEvent, setActiveEvent] = useState<DailyEvent | null>(null);

  const loadEventsData = () => {
    const list = getDailyEvents(true);
    setEvents(list);
    return list;
  };

  useEffect(() => {
    const list = loadEventsData();
    findAndSetActiveEvent(selectedDay, selectedMonth, list);

    const onSync = () => {
      const refreshed = loadEventsData();
      setSelectedDay(prevDay => {
        setSelectedMonth(prevMonth => {
          findAndSetActiveEvent(prevDay, prevMonth, refreshed);
          return prevMonth;
        });
        return prevDay;
      });
    };

    window.addEventListener('hcm-db-synced', onSync);
    return () => window.removeEventListener('hcm-db-synced', onSync);
  }, []);

  const findAndSetActiveEvent = (day: number, month: number, list: DailyEvent[]) => {
    const match = list.find((e) => e.day === day && e.month === month);
    if (match) {
      setActiveEvent(match);
    } else {
      // Find the closest event in the same month, or any event
      const monthMatch = list.find((e) => e.month === month);
      setActiveEvent(monthMatch || list[0] || null);
    }
  };

  const handleDateChange = (day: number, month: number) => {
    setSelectedDay(day);
    setSelectedMonth(month);
    findAndSetActiveEvent(day, month, events);
  };

  const handleRandomExplore = () => {
    if (events.length === 0) return;
    const randomIndex = Math.floor(Math.random() * events.length);
    const chosen = events[randomIndex];
    setSelectedDay(chosen.day);
    setSelectedMonth(chosen.month);
    setActiveEvent(chosen);
  };

  return (
    <div className={`relative min-h-screen pb-16 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
      isLight ? 'text-slate-800' : 'text-white'
    }`}>
      
      {/* Decorative vertical divider line */}
      <div className={`absolute top-0 left-1/4 w-[1px] h-full bg-gradient-to-b via-transparent to-transparent pointer-events-none ${
        isLight ? 'from-[#C41E3A]/10' : 'from-[#D4AF37]/10'
      }`}></div>

      {/* Hero Title Header */}
      <div className="max-w-7xl mx-auto pt-10 pb-6 text-center sm:text-left">
        <h1 className={`text-3xl sm:text-4xl font-extrabold font-serif mt-3 ${isLight ? 'text-slate-900' : 'text-white'}`}>
          Thời Gian và Lịch Sử Ngày Này
        </h1>
        <p className={`text-sm max-w-2xl mt-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
          Tra cứu nhanh biên niên sử các sự kiện vĩ đại và những danh ngôn sâu sắc của Chủ tịch Hồ Chí Minh. Sử dụng bộ lịch bên dưới hoặc kích hoạt chức năng khám phá ngẫu nhiên để tìm hiểu thêm.
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        
        {/* Left column: Date Selector calendar panel (4 cols) */}
        <div className="lg:col-span-4 space-y-6 order-2 lg:order-1">
          <div className={`border rounded-3xl p-6 shadow-xl transition-all ${
            isLight ? 'bg-white border-stone-200 shadow-md shadow-amber-900/5' : 'bg-[#001c38]/80 border border-white/10'
          }`}>
            <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${
              isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
            }`}>
              <Calendar size={16} />
              <span>Chọn Ngày & Tháng</span>
            </h3>

            <div className="space-y-4">
              {/* Month Picker Selection */}
              <div>
                <label className={`block text-xs font-bold uppercase mb-1 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>Tháng</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => handleDateChange(selectedDay, Number(e.target.value))}
                  className={`w-full border rounded-xl py-2.5 px-3 text-sm outline-none cursor-pointer transition-colors ${
                    isLight 
                      ? 'bg-stone-50 border-stone-200 text-slate-800 focus:border-[#C41E3A]/50' 
                      : 'bg-[#001020] border border-white/10 focus:border-[#D4AF37]/50 text-white'
                  }`}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>Tháng {m}</option>
                  ))}
                </select>
              </div>

              {/* Day Picker Grid */}
              <div>
                <label className={`block text-xs font-bold uppercase mb-2 ${isLight ? 'text-slate-500' : 'text-white/50'}`}>Ngày</label>
                <div className="grid grid-cols-6 gap-1.5">
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <button
                      key={d}
                      onClick={() => handleDateChange(d, selectedMonth)}
                      className={`h-11 w-full rounded-lg text-sm font-black transition-all cursor-pointer border ${
                        selectedDay === d
                          ? 'bg-[#C41E3A] text-white shadow-md shadow-red-950/40 border-[#D4AF37]/50'
                          : isLight
                            ? 'bg-stone-50 text-slate-700 border-stone-200 hover:bg-stone-100 hover:text-slate-900'
                            : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border-transparent'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Random explore button */}
              <button
                onClick={handleRandomExplore}
                className={`w-full mt-4 py-3 border rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isLight
                    ? 'bg-amber-100/50 hover:bg-amber-100 text-[#C41E3A] border-amber-300'
                    : 'bg-[#D4AF37]/10 hover:bg-[#D4AF37]/25 text-[#D4AF37] border border-[#D4AF37]/40'
                }`}
              >
                <RefreshCw size={14} className="animate-spin" style={{ animationDuration: '4s' }} />
                <span>Khám phá ngẫu nhiên</span>
              </button>
            </div>
          </div>

          {/* Seed list overview */}
          <div className={`border rounded-3xl p-5 transition-all ${
            isLight ? 'bg-white border-stone-200 shadow-sm' : 'bg-[#001020] border border-white/5'
          }`}>
            <h4 className={`text-xs uppercase font-extrabold tracking-wider mb-3 ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>Các sự kiện tiêu biểu khác</h4>
            <div className="space-y-2 max-h-[180px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 pr-1">
              {events.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => handleDateChange(ev.day, ev.month)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs transition-all border block ${
                    activeEvent?.id === ev.id
                      ? 'bg-[#C41E3A]/20 border-[#C41E3A]/40 text-white font-bold'
                      : isLight
                        ? 'bg-stone-50 border-stone-100 text-slate-600 hover:bg-[#C41E3A]/10 hover:text-slate-900 hover:border-red-200'
                        : 'bg-white/5 border-transparent text-white/60 hover:bg-white/10'
                  }`}
                >
                  <p className={`font-semibold ${isLight ? 'text-slate-800' : 'text-white/80'}`}>Ngày {ev.day}/{ev.month}</p>
                  <p className="truncate mt-0.5">{ev.title}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Event Display & AI panel (8 cols) */}
        <div className="lg:col-span-8 space-y-6 order-1 lg:order-2">
          {activeEvent ? (
            <div className={`border rounded-[2.5rem] p-6 sm:p-8 shadow-2xl transition-all ${
              isLight 
                ? 'bg-white border-amber-500/20 shadow-md shadow-amber-900/5' 
                : 'bg-gradient-to-b from-[#002244] to-[#001020] border border-white/10'
            }`}>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Column: Event Image (5 cols) */}
                <div className="lg:col-span-5 flex flex-col items-center w-full">
                  <div className={`relative rounded-[2rem] overflow-hidden border transition-all duration-500 w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-none aspect-[4/5] shadow-xl ${
                    isLight ? 'bg-white border-amber-500/25 shadow-amber-900/5' : 'bg-[#001020] border border-[#D4AF37]/30'
                  }`}>
                    <img
                      src={activeEvent.imageUrl || "https://upload.wikimedia.org/wikipedia/commons/5/55/Ho_Chi_Minh_portrait_1950s.jpg"}
                      alt={activeEvent.imageCaption || activeEvent.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-all duration-700"
                    />
                    <div className="absolute top-5 left-5 z-10">
                      <span className="bg-[#C41E3A] text-white text-[10px] sm:text-xs font-black px-3.5 py-1.5 rounded-xl tracking-wider shadow-lg uppercase">
                        Ảnh tư liệu lịch sử
                      </span>
                    </div>
                  </div>
                  
                  {/* Image Caption below */}
                  <div className="text-center mt-5 px-2 w-full">
                    <h4 className="text-sm sm:text-base font-bold text-[#C41E3A] dark:text-[#D4AF37] leading-snug">
                      {activeEvent.imageCaption || "Chân dung Chủ tịch Hồ Chí Minh vĩ đại - Vị cha già kính yêu của dân tộc"}
                    </h4>
                    <p className={`text-[11px] sm:text-xs mt-1.5 italic ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                      {activeEvent.title}
                    </p>
                  </div>
                </div>

                {/* Right Column: Historical details, quote, reflection (7 cols) */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5 flex-1">
                        <span className="text-[#C41E3A] dark:text-[#D4AF37] text-xs font-black tracking-widest uppercase block">
                          KỶ NIỆM NGÀY: {selectedDay} THÁNG {selectedMonth}
                        </span>
                        <h3 className={`font-serif font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight leading-tight ${
                          isLight ? 'text-[#002447]' : 'text-white'
                        }`}>
                          {activeEvent.title}
                        </h3>
                      </div>
                      
                      {/* Date stamp badge */}
                      <div className="bg-[#C41E3A] text-white py-3 px-4 rounded-[1.25rem] sm:rounded-[1.75rem] shadow-xl w-16 sm:w-20 text-center flex flex-col justify-center items-center flex-shrink-0 relative border-b-4 border-[#851224] transition-transform hover:scale-105">
                        <span className="text-2xl sm:text-3xl font-sans font-black tracking-tighter leading-none">{selectedDay}</span>
                        <span className="text-[8px] sm:text-[9px] tracking-widest uppercase font-black opacity-90 block mt-1.5 leading-none whitespace-nowrap">THÁNG {selectedMonth}</span>
                      </div>
                    </div>

                    {/* Thin dashed divider line */}
                    <div className="border-b border-dashed border-stone-200 dark:border-white/10 my-4 sm:my-5"></div>

                    {/* "CHI TIẾT SỰ KIỆN LỊCH SỬ" label */}
                    <span className="text-[#C41E3A] dark:text-[#D4AF37] text-xs font-black tracking-widest block uppercase mb-3">
                      CHI TIẾT SỰ KIỆN LỊCH SỬ
                    </span>

                    {/* Event detail narrative inside clean box */}
                    <div className={`border rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-6 shadow-sm transition-all mb-5 ${
                      isLight 
                        ? 'bg-white border-stone-200 text-slate-800' 
                        : 'bg-white/5 border-white/5 text-white/90'
                    }`}>
                      <p className="text-xs sm:text-sm leading-relaxed text-justify font-medium">
                        {activeEvent.event}
                      </p>
                    </div>

                    {/* Bác's Outstanding Quote Callout if exists */}
                    {activeEvent.quote && (
                      <div className={`p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border relative overflow-hidden shadow-inner transition-all ${
                        isLight 
                          ? 'bg-amber-50/30 border-amber-500/20 shadow-stone-100' 
                          : 'bg-gradient-to-r from-[#D4AF37]/5 to-[#D4AF37]/0 border-[#D4AF37]/20 shadow-black/20'
                      }`}>
                        <span className={`text-6xl font-serif absolute -top-2 -left-2 select-none opacity-15 ${
                          isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
                        }`}>“</span>
                        
                        <p className={`text-xs sm:text-sm italic font-extrabold relative z-10 pl-6 leading-relaxed ${
                          isLight ? 'text-slate-800' : 'text-yellow-100/95'
                        }`}>
                          {activeEvent.quote}
                        </p>
                        <p className={`text-[9px] text-right mt-3 font-black tracking-widest uppercase ${
                          isLight ? 'text-slate-600' : 'text-[#D4AF37]/75'
                        }`}>
                          — CHỦ TỊCH HỒ CHÍ MINH
                        </p>
                      </div>
                    )}

                    {/* Suggested Reflection */}
                    {activeEvent.reflection && (
                      <div className={`border-l-4 p-4 rounded-r-2xl mt-5 mb-5 ${
                        isLight ? 'bg-stone-100/80 border-[#C41E3A]' : 'bg-[#D4AF37]/5 border-[#D4AF37]/40'
                      }`}>
                        <span className={`text-[9px] uppercase font-black tracking-widest block mb-1 ${
                          isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
                        }`}>
                          Bài học suy ngẫm cho mỗi chúng ta
                        </span>
                        <p className={`text-xs sm:text-sm italic leading-relaxed text-justify ${
                          isLight ? 'text-slate-700 font-medium' : 'text-white/70'
                        }`}>
                          {activeEvent.reflection}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className={`text-center py-24 border rounded-[2.5rem] transition-all ${
              isLight ? 'bg-white border-stone-200 text-slate-400 shadow-sm' : 'bg-[#001020] border-white/5 text-white/40'
            }`}>
              Chưa có dữ liệu sự kiện lịch sử cho ngày này. Hãy thử bấm nút Khám phá ngẫu nhiên.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
