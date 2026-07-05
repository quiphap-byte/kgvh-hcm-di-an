/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDailyEvents } from '../data/db';
import { DailyEvent } from '../types';
import { Calendar, RefreshCw, Sparkles, HelpCircle, ArrowRight, Quote } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function DailyEventPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [events, setEvents] = useState<DailyEvent[]>([]);
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDate());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [activeEvent, setActiveEvent] = useState<DailyEvent | null>(null);
  const [isFallbackRandom, setIsFallbackRandom] = useState<boolean>(false);

  // Load events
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
      setIsFallbackRandom(false);
    } else if (list.length > 0) {
      // Khi ngày hiện tại không có sự kiện nào thì cho ảnh và nội dung chạy random (bản chất chọn ngẫu nhiên ổn định từ danh sách có sẵn)
      const pseudoRandomIndex = (day * 7 + month * 13) % list.length;
      const fallbackEvent = list[pseudoRandomIndex];
      setActiveEvent(fallbackEvent);
      setIsFallbackRandom(true);
    } else {
      setActiveEvent(null);
      setIsFallbackRandom(false);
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

  // Get total days in currently selected month (standard helper)
  const getDaysInMonth = (month: number) => {
    // We use a non-leap year 2025 as baseline for historical days
    return new Date(2025, month, 0).getDate();
  };

  const totalDays = getDaysInMonth(selectedMonth);

  return (
    <div className={`relative min-h-screen pb-20 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
      isLight ? 'bg-[#FAF8F2] text-slate-800' : 'bg-[#000a12] text-white'
    }`}>
      
      {/* Dynamic Background subtle overlay */}
      <div className={`absolute inset-0 bg-radial-gradient from-transparent to-black/5 pointer-events-none`} />

      {/* Hero Title Header */}
      <div className="max-w-7xl mx-auto pt-10 pb-8 text-center sm:text-left">
        <h1 className={`text-3xl sm:text-4xl font-black font-serif tracking-tight ${
          isLight ? 'text-slate-900' : 'text-white'
        }`}>
          Thời Gian và Lịch Sử Ngày Này
        </h1>
        <p className={`text-xs sm:text-sm max-w-3xl mt-2 leading-relaxed font-medium ${
          isLight ? 'text-slate-500' : 'text-white/60'
        }`}>
          Tra cứu nhanh các sự kiện vĩ đại, tư liệu lịch sử quý giá và những danh ngôn sâu sắc của Chủ tịch Hồ Chí Minh theo từng ngày trong năm.
        </p>
      </div>

      {/* Main Grid Layout */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
        
        {/* LEFT COLUMN: Controls & Date Selector (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Card 1: Chọn ngày & tháng */}
          <div className={`border rounded-[2rem] p-6 shadow-xl transition-all ${
            isLight 
              ? 'bg-white border-amber-500/10 shadow-amber-900/5' 
              : 'bg-[#001c38]/80 border border-white/10'
          }`}>
            <h3 className="text-sm font-black uppercase tracking-wider mb-4 flex items-center gap-2 text-[#C41E3A]">
              <Calendar size={16} />
              <span>Chọn Ngày & Tháng</span>
            </h3>

            <div className="space-y-4">
              {/* Month Picker Selection */}
              <div>
                <label className={`block text-[10px] font-black uppercase tracking-wider mb-1 ${
                  isLight ? 'text-slate-500' : 'text-white/50'
                }`}>
                  Tháng
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => handleDateChange(Math.min(selectedDay, getDaysInMonth(Number(e.target.value))), Number(e.target.value))}
                  className={`w-full border rounded-xl py-2.5 px-3.5 text-xs font-bold outline-none cursor-pointer transition-colors ${
                    isLight 
                      ? 'bg-stone-50 border-stone-200 text-slate-800 focus:border-[#C41E3A] focus:bg-white' 
                      : 'bg-[#001020] border border-white/10 focus:border-[#D4AF37] text-white'
                  }`}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>Tháng {m}</option>
                  ))}
                </select>
              </div>

              {/* Day Picker Grid */}
              <div>
                <label className={`block text-[10px] font-black uppercase tracking-wider mb-2 ${
                  isLight ? 'text-slate-500' : 'text-white/50'
                }`}>
                  Ngày
                </label>
                <div className="grid grid-cols-6 gap-1.5">
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
                    const isDayDisabled = d > totalDays;
                    return (
                      <button
                        key={d}
                        disabled={isDayDisabled}
                        onClick={() => handleDateChange(d, selectedMonth)}
                        className={`h-11 w-full rounded-xl text-xs font-black transition-all cursor-pointer border flex items-center justify-center ${
                          isDayDisabled
                            ? 'opacity-20 cursor-not-allowed bg-transparent border-transparent'
                            : selectedDay === d
                              ? 'bg-[#C41E3A] text-white shadow-lg border-[#C41E3A]'
                              : isLight
                                ? 'bg-[#FCFBF7] text-slate-800 border-stone-200/80 hover:bg-stone-100 hover:text-slate-900'
                                : 'bg-white/5 text-white/80 hover:bg-white/10 hover:text-white border-transparent'
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Random explore button */}
              <button
                onClick={handleRandomExplore}
                className="w-full mt-4 py-3 border rounded-xl text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer bg-[#FFFDF0] hover:bg-[#FFFAD9] text-[#C41E3A] border-amber-300"
              >
                <Sparkles size={14} className="text-[#C41E3A]" />
                <span>Khám phá ngẫu nhiên</span>
              </button>
            </div>
          </div>

          {/* Card 2: Các sự kiện tiêu biểu khác */}
          <div className={`border rounded-[2rem] p-5 transition-all ${
            isLight ? 'bg-white border-amber-500/10 shadow-sm' : 'bg-[#001020]/80 border border-white/5'
          }`}>
            <h4 className="text-xs uppercase font-black tracking-widest mb-3 text-[#C41E3A]">
              Các sự kiện tiêu biểu khác
            </h4>
            <div className="space-y-2 max-h-[300px] overflow-y-auto scrollbar-thin pr-1">
              {events.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => handleDateChange(ev.day, ev.month)}
                  className={`w-full text-left p-3 rounded-xl text-xs transition-all border block ${
                    selectedDay === ev.day && selectedMonth === ev.month
                      ? 'bg-[#C41E3A]/10 border-[#C41E3A]/35 text-[#C41E3A] font-bold'
                      : isLight
                        ? 'bg-[#FCFBF7] border-stone-100 text-slate-600 hover:bg-[#C41E3A]/5 hover:text-slate-900 hover:border-red-200'
                        : 'bg-white/5 border-transparent text-white/60 hover:bg-white/10'
                  }`}
                >
                  <p className={`font-extrabold ${isLight ? 'text-slate-800' : 'text-white/80'}`}>
                    Ngày {ev.day}/{ev.month}
                  </p>
                  <p className="truncate mt-1 text-[11px] opacity-85">{ev.title}</p>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Event Display Masterpiece Panel (8 cols) */}
        <div className="lg:col-span-8">
          {activeEvent ? (
            <div className={`border rounded-[2.5rem] p-6 sm:p-8 lg:p-10 shadow-2xl transition-all ${
              isLight 
                ? 'bg-white border-amber-500/15' 
                : 'bg-gradient-to-b from-[#002244] to-[#001020] border border-white/10'
            }`}>
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                
                {/* Left Side within Display Card: Photo Column (5 cols) */}
                <div className="md:col-span-5 flex flex-col items-center w-full">
                  <div className={`relative rounded-[2rem] overflow-hidden border transition-all duration-500 w-full h-auto min-h-[220px] shadow-lg flex items-center justify-center ${
                    isLight ? 'bg-stone-100 border-amber-500/15' : 'bg-slate-950 border border-white/5'
                  }`}>
                    <img
                      src={activeEvent.imageUrl || "https://upload.wikimedia.org/wikipedia/commons/5/55/Ho_Chi_Minh_portrait_1950s.jpg"}
                      alt={activeEvent.imageCaption || activeEvent.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-auto max-h-[320px] sm:max-h-[420px] object-contain transition-all duration-700"
                    />
                    
                    {/* Badge Overlay */}
                    <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 items-start">
                      <span className="bg-[#C41E3A] text-white text-[9px] font-black px-3 py-1.5 rounded-lg tracking-wider shadow-md uppercase">
                        Ảnh tư liệu lịch sử
                      </span>
                      {isFallbackRandom && (
                        <span className="bg-amber-500 text-slate-900 text-[9px] font-black px-3 py-1.5 rounded-lg tracking-wider shadow-md uppercase animate-pulse">
                          Gợi ý ngẫu nhiên
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Image caption text underneath */}
                  <div className="text-center mt-4 px-1.5 w-full">
                    <h4 className="text-xs sm:text-sm font-black text-[#C41E3A] leading-snug">
                      {activeEvent.imageCaption || "Chân dung Chủ tịch Hồ Chí Minh vĩ đại - Vị cha già kính yêu của dân tộc"}
                    </h4>
                    <p className={`text-[10px] sm:text-[11px] mt-1.5 italic ${isLight ? 'text-slate-400' : 'text-white/40'}`}>
                      Lời dạy của Chủ tịch Hồ Chí Minh
                    </p>
                  </div>
                </div>

                {/* Right Side within Display Card: Historical Details (7 cols) */}
                <div className="md:col-span-7 space-y-5">
                  
                  {/* Header metadata row */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <span className="text-[#C41E3A] text-[10px] font-black tracking-widest uppercase block">
                        {isFallbackRandom 
                          ? `GỢI Ý NGẪU NHIÊN CHO NGÀY ${selectedDay}/${selectedMonth} (Sự kiện gốc: Ngày ${activeEvent.day}/${activeEvent.month})`
                          : `KỶ NIỆM NGÀY: ${selectedDay} THÁNG ${selectedMonth}`
                        }
                      </span>
                      <h2 className={`font-serif font-black text-xl sm:text-2xl lg:text-3xl tracking-tight leading-tight ${
                        isLight ? 'text-[#002447]' : 'text-white'
                      }`}>
                        {activeEvent.title}
                      </h2>
                    </div>
                    
                    {/* Beautiful red round date badge */}
                    <div className="bg-[#C41E3A] text-white py-2.5 px-3 rounded-[1.25rem] shadow-md w-14 sm:w-16 text-center flex flex-col justify-center items-center flex-shrink-0 relative border-b-4 border-[#851224] hover:scale-105 transition-transform">
                      <span className="text-xl sm:text-2xl font-sans font-black tracking-tight leading-none">
                        {isFallbackRandom ? activeEvent.day : selectedDay}
                      </span>
                      <span className="text-[7px] tracking-wider uppercase font-black opacity-90 block mt-1 leading-none whitespace-nowrap">
                        THÁNG {isFallbackRandom ? activeEvent.month : selectedMonth}
                      </span>
                    </div>
                  </div>

                  {/* Thin dotted line separator */}
                  <div className="border-b border-dotted border-stone-300 dark:border-white/10"></div>

                  {/* Narrative details block */}
                  <div className="space-y-3">
                    <span className="text-[#C41E3A] text-[10px] font-black tracking-widest block uppercase">
                      CHI TIẾT SỰ KIỆN LỰCH SỬ
                    </span>

                    <div className={`border rounded-2xl p-5 shadow-inner transition-all ${
                      isLight 
                        ? 'bg-[#FCFBF7] border-stone-200 text-slate-800' 
                        : 'bg-white/5 border-white/5 text-white/90'
                    }`}>
                      <p className="text-xs sm:text-sm leading-relaxed text-justify font-medium">
                        {activeEvent.event}
                      </p>
                    </div>
                  </div>

                  {/* Outstanding quote card */}
                  {activeEvent.quote && (
                    <div className="p-5 rounded-2xl border relative overflow-hidden transition-all bg-[#FFFDF5] border-amber-500/25 shadow-sm">
                      <span className="text-5xl font-serif absolute -top-1 -left-1 select-none opacity-10 text-[#C41E3A]">“</span>
                      <p className="text-xs sm:text-sm italic font-black relative z-10 pl-4 leading-relaxed text-slate-800">
                        {activeEvent.quote}
                      </p>
                      <p className="text-[9px] text-right mt-2.5 font-black tracking-widest uppercase text-slate-500">
                        — CHỦ TỊCH HỒ CHÍ MINH
                      </p>
                    </div>
                  )}

                  {/* Lesson reflection with vertical red bar */}
                  {activeEvent.reflection && (
                    <div className="border-l-4 border-[#C41E3A] pl-3.5 space-y-1.5 mt-2">
                      <span className="text-[10px] uppercase font-black tracking-widest block text-[#C41E3A]">
                        BÀI HỌC SUY NGẪM CHO MỖI CHÚNG TA
                      </span>
                      <p className={`text-xs sm:text-sm italic leading-relaxed text-justify ${
                        isLight ? 'text-slate-700 font-medium' : 'text-white/75'
                      }`}>
                        {activeEvent.reflection}
                      </p>
                    </div>
                  )}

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
