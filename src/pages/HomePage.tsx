/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Compass, 
  BookOpen, 
  Calendar, 
  ArrowRight, 
  Trophy, 
  Quote, 
  AlertCircle, 
  Copy, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles,
  Clock,
  RefreshCw
} from 'lucide-react';
import { getDailyEvents, getBadges, getScores } from '../data/db';
import { DailyEvent, Badge } from '../types';
import ShareButtons, { DisclaimerWidget } from '../components/ShareButtons';
import BadgeCard from '../components/BadgeCard';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'motion/react';

const RANDOM_PHOTOS = [
  {
    url: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Nguyen_Tat_Thanh_in_1911.jpg",
    caption: "Anh Văn Ba (Nguyễn Tất Thành) lúc tìm đường cứu nước"
  },
  {
    url: "https://upload.wikimedia.org/wikipedia/commons/3/30/Portrait_of_Nguyen_Ai_Quoc_in_Paris_1921.jpg",
    caption: "Lãnh tụ Nguyễn Ái Quốc tại Thủ đô Paris, Pháp"
  },
  {
    url: "https://upload.wikimedia.org/wikipedia/commons/b/b8/Ho_Chi_Minh_reading_the_Declaration_of_Independence_1945.jpg",
    caption: "Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập năm 1945"
  },
  {
    url: "https://upload.wikimedia.org/wikipedia/commons/0/02/Ho_Chi_Minh_in_the_border_campaign_1950.jpg",
    caption: "Bác Hồ trực tiếp chỉ đạo Chiến dịch Biên giới Thu Đông 1950"
  },
  {
    url: "https://upload.wikimedia.org/wikipedia/commons/4/44/Ho_Chi_Minh_writing_at_his_desk.jpg",
    caption: "Bác Hồ làm việc miệt mài bên bàn viết tại ngôi nhà sàn"
  },
  {
    url: "https://upload.wikimedia.org/wikipedia/commons/0/09/Ho_Chi_Minh_portrait_1946.jpg",
    caption: "Chân dung Chủ tịch Hồ Chí Minh kính yêu"
  }
];

const RANDOM_QUOTES = [
  "Không có gì quý hơn độc lập, tự do.",
  "Nước Việt Nam là một, dân tộc Việt Nam là một. Sông có thể cạn núi có thể mòn, song chân lý ấy không bao giờ thay đổi.",
  "Dân ta phải biết sử ta, cho tường gốc tích nước nhà Việt Nam.",
  "Vì lợi ích mười năm thì phải trồng cây, vì lợi ích trăm năm thì phải trồng người.",
  "Đoàn kết, đoàn kết, đại đoàn kết. Thành công, thành công, đại thành công.",
  "Mỗi người tốt, mỗi việc tốt là một bông hoa đẹp, cả dân tộc ta là một rừng hoa đẹp.",
  "Cần, Kiệm, Liêm, Chính, Chí công vô tư.",
  "Việc gì có lợi cho dân, ta phải hết sức làm. Việc gì có hại cho dân, ta phải hết sức tránh."
];

export default function HomePage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  
  // Real-time ticking clock
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Selected date for "Sự kiện ngày này"
  const today = new Date();
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);
  const [currentEvent, setCurrentEvent] = useState<DailyEvent | null>(null);
  
  // List of all events from db
  const [eventsList, setEventsList] = useState<DailyEvent[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [scores, setScores] = useState<any[]>([]);
  
  const [copied, setCopied] = useState(false);

  // Tick the clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const loadHomeData = () => {
    const events = getDailyEvents(false);
    setEventsList(events);
    setBadges(getBadges());
    setScores(getScores());
  };

  // Load database on mount
  useEffect(() => {
    loadHomeData();
    
    // Default to current date
    const currentDay = today.getDate();
    const currentMonth = today.getMonth() + 1;
    setSelectedDay(currentDay);
    setSelectedMonth(currentMonth);

    window.addEventListener('hcm-db-synced', loadHomeData);
    return () => window.removeEventListener('hcm-db-synced', loadHomeData);
  }, []);

  // Update current event when selected date or eventsList changes
  useEffect(() => {
    if (eventsList.length > 0) {
      const match = eventsList.find(e => e.day === selectedDay && e.month === selectedMonth);
      setCurrentEvent(match || null);
    }
  }, [selectedDay, selectedMonth, eventsList]);

  const totalUnlockedBadges = badges.filter(b => !!b.unlockedAt).length;
  const isLight = theme === 'light';

  // Get photo of Uncle Ho based on the event year
  const getUncleHoPhotoForEvent = (event: DailyEvent | null) => {
    if (!event) {
      return {
        url: "https://upload.wikimedia.org/wikipedia/commons/5/55/Ho_Chi_Minh_portrait_1950s.jpg",
        caption: "Chủ tịch Hồ Chí Minh vĩ đại",
        period: "Thời kỳ kháng chiến và xây dựng đất nước"
      };
    }
    
    const eventText = event.event || '';
    const titleText = event.title || '';
    
    // Extract year from eventText or titleText or look for four digit numbers
    const allText = `${titleText} ${eventText}`;
    const yearMatch = allText.match(/\b\d{4}\b/);
    
    if (yearMatch) {
      const year = parseInt(yearMatch[0], 10);
      if (year <= 1919) {
        return {
          url: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Nguyen_Tat_Thanh_in_1911.jpg",
          caption: "Anh Văn Ba (Nguyễn Tất Thành)",
          period: "Bắt đầu hành trình tìm đường cứu nước (1911)"
        };
      }
      if (year <= 1940) {
        return {
          url: "https://upload.wikimedia.org/wikipedia/commons/3/30/Nguyen_Ai_Quoc_at_the_Tours_Congress.jpg",
          caption: "Lãnh tụ Nguyễn Ái Quốc",
          period: "Đấu tranh và truyền bá lý luận giải phóng dân tộc (1920-1940)"
        };
      }
      if (year <= 1954) {
        return {
          url: "https://upload.wikimedia.org/wikipedia/commons/2/26/Ho_Chi_Minh_1946.jpg",
          caption: "Chủ tịch Hồ Chí Minh (1946)",
          period: "Đọc Tuyên ngôn Độc lập & Kháng chiến chống thực dân Pháp"
        };
      }
      return {
        url: "https://upload.wikimedia.org/wikipedia/commons/5/55/Ho_Chi_Minh_portrait_1950s.jpg",
        caption: "Bác Hồ kính yêu",
        period: "Xây dựng Xã hội Chủ nghĩa miền Bắc & Thống nhất đất nước (1955-1969)"
      };
    }
    
    // Default fallback
    return {
      url: "https://upload.wikimedia.org/wikipedia/commons/5/55/Ho_Chi_Minh_portrait_1950s.jpg",
      caption: "Bác Hồ kính yêu",
      period: "Trọn cuộc đời dâng hiến cho độc lập, tự do của Tổ quốc"
    };
  };

  const currentPhoto = getUncleHoPhotoForEvent(currentEvent);

  // Navigation handlers for date
  const handlePrevDay = () => {
    // Basic day arithmetic
    let d = selectedDay - 1;
    let m = selectedMonth;
    if (d < 1) {
      m = m - 1;
      if (m < 1) m = 12;
      // Get max days of the previous month
      d = new Date(2026, m, 0).getDate();
    }
    setSelectedDay(d);
    setSelectedMonth(m);
  };

  const handleNextDay = () => {
    let d = selectedDay + 1;
    let m = selectedMonth;
    const maxDays = new Date(2026, m, 0).getDate();
    if (d > maxDays) {
      d = 1;
      m = m + 1;
      if (m > 12) m = 1;
    }
    setSelectedDay(d);
    setSelectedMonth(m);
  };

  const handleGoToToday = () => {
    setSelectedDay(today.getDate());
    setSelectedMonth(today.getMonth() + 1);
  };

  // Copy Quote/Content to clipboard
  const copyToClipboard = () => {
    if (!currentEvent) return;
    const textToCopy = currentEvent.quote 
      ? `"${currentEvent.quote}" — Chủ tịch Hồ Chí Minh (Ngày ${selectedDay}/${selectedMonth}: ${currentEvent.title})`
      : `${currentEvent.title} (Ngày ${selectedDay}/${selectedMonth}): ${currentEvent.event}`;
      
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Human-readable date string in Vietnamese
  const getVietnameseDateStr = (dayNum: number, monthNum: number) => {
    const daysOfWeek = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    const tempDate = new Date(2026, monthNum - 1, dayNum);
    const dayOfWeek = daysOfWeek[tempDate.getDay()];
    return `${dayOfWeek}, ngày ${dayNum} tháng ${monthNum} năm 2026`;
  };

  const handleDateChange = (day: number, month: number) => {
    setSelectedDay(day);
    setSelectedMonth(month);
  };

  const handleRandomExplore = () => {
    if (eventsList.length === 0) return;
    const randomIndex = Math.floor(Math.random() * eventsList.length);
    const chosen = eventsList[randomIndex];
    setSelectedDay(chosen.day);
    setSelectedMonth(chosen.month);
    setCurrentEvent(chosen);
  };

  return (
    <div className={`relative min-h-screen pb-12 overflow-hidden transition-colors duration-300 ${
      isLight ? 'text-slate-800 bg-stone-50' : 'text-white bg-[#000a14]'
    }`}>
      
      {/* Background Decorative Lines & Beams */}
      <div className={`absolute top-0 left-1/4 w-[1px] h-full bg-gradient-to-b to-transparent pointer-events-none ${
        isLight ? 'from-[#C41E3A]/10 via-[#C41E3A]/5' : 'from-[#D4AF37]/15 via-[#D4AF37]/5'
      }`}></div>
      <div className={`absolute top-0 right-1/4 w-[1px] h-full bg-gradient-to-b to-transparent pointer-events-none ${
        isLight ? 'from-[#C41E3A]/10 via-[#C41E3A]/5' : 'from-[#D4AF37]/15 via-[#D4AF37]/5'
      }`}></div>

      {/* Hero Header Space */}
      <section className="relative z-10 max-w-7xl mx-auto pt-10 pb-4 px-4 sm:px-6 lg:px-8 text-center">
        <div className={`inline-block px-4 py-1.5 mb-4 border rounded-full text-[11px] uppercase tracking-widest font-black ${
          isLight
            ? 'border-[#C41E3A]/20 bg-amber-50 text-[#C41E3A]'
            : 'border-[#D4AF37]/40 bg-[#D4AF37]/5 text-[#D4AF37] shadow-sm shadow-[#D4AF37]/10'
        }`}>
          <span className="flex items-center gap-1.5 justify-center">
            <Sparkles size={11} className="animate-pulse" />
            Không gian Văn hoá Hồ Chí Minh Số
          </span>
        </div>
      </section>

      {/* CORE FEATURE: REAL-TIME BIÊN NIÊN SỰ KIỆN DASHBOARD */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        
        {/* Upper Dashboard: Live Clock & Date Controls */}
        <div className={`border rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden transition-all duration-500 mb-8 ${
          isLight
            ? 'bg-white border-amber-500/20 shadow-amber-900/5'
            : 'bg-gradient-to-b from-[#001c38] to-[#000d1a] border border-[#D4AF37]/25'
        }`}>
          {/* Decorative Corner Star Emblem */}
          <div className={`absolute top-0 right-0 w-32 h-32 opacity-5 pointer-events-none bg-contain bg-no-repeat rotate-12 transition-all ${
            isLight ? 'text-red-600' : 'text-[#D4AF37]'
          }`}></div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Live Clock & Calendar Widget (Left Side) */}
            <div className="lg:col-span-7 flex flex-col md:flex-row items-center gap-4 text-center md:text-left justify-center md:justify-start">
              <div className={`p-4 rounded-2xl flex items-center justify-center border transition-all ${
                isLight ? 'bg-amber-50/50 border-amber-300/30' : 'bg-black/35 border-white/5'
              }`}>
                <Clock className={`animate-spin-slow ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`} size={32} />
              </div>
              <div>
                <div className="flex flex-col md:flex-row items-center gap-3">
                  <span className={`text-2xl sm:text-3xl font-bold tracking-tight font-mono ${
                    isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37] drop-shadow-[0_0_12px_rgba(212,175,55,0.2)]'
                  }`}>
                    {currentTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
                <p className={`text-sm mt-1 font-extrabold ${isLight ? 'text-slate-700' : 'text-white/80'}`}>
                  {getVietnameseDateStr(selectedDay, selectedMonth)}
                </p>
              </div>
            </div>

            {/* Date Chronology Navigation Picker (Right Side) */}
            <div className="lg:col-span-5 flex flex-wrap items-center justify-center lg:justify-end gap-2">
              <div className="flex gap-1.5 mr-2">
                <select
                  value={selectedDay}
                  onChange={(e) => { setSelectedDay(parseInt(e.target.value, 10)); }}
                  className={`border rounded-xl py-2 px-3 text-xs font-black outline-none cursor-pointer ${
                    isLight ? 'bg-white border-stone-300 text-slate-800' : 'bg-[#001020] border border-white/15 text-white'
                  }`}
                >
                  {Array.from({ length: new Date(2026, selectedMonth, 0).getDate() }, (_, i) => i + 1).map(d => (
                    <option key={d} value={d}>Ngày {d}</option>
                  ))}
                </select>

                <select
                  value={selectedMonth}
                  onChange={(e) => { setSelectedMonth(parseInt(e.target.value, 10)); setSelectedDay(1); }}
                  className={`border rounded-xl py-2 px-3 text-xs font-black outline-none cursor-pointer ${
                    isLight ? 'bg-white border-stone-300 text-slate-800' : 'bg-[#001020] border border-white/15 text-white'
                  }`}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                    <option key={m} value={m}>Tháng {m}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handlePrevDay}
                className={`p-2.5 rounded-xl border transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-1 cursor-pointer text-xs font-bold ${
                  isLight 
                    ? 'bg-stone-100 hover:bg-stone-200 text-slate-800 border-stone-300' 
                    : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'
                }`}
                title="Quay lại ngày trước"
              >
                <ChevronLeft size={16} />
                <span>Trước</span>
              </button>

              <button
                onClick={handleGoToToday}
                className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all hover:scale-105 cursor-pointer flex items-center gap-1.5 ${
                  isLight
                    ? 'bg-[#C41E3A] text-white shadow-md hover:bg-[#A31830]'
                    : 'bg-[#D4AF37] text-[#001020] shadow-lg hover:bg-[#ffe180]'
                }`}
              >
                <span>Nay</span>
              </button>

              <button
                onClick={handleNextDay}
                className={`p-2.5 rounded-xl border transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-1 cursor-pointer text-xs font-bold ${
                  isLight 
                    ? 'bg-stone-100 hover:bg-stone-200 text-slate-800 border-stone-300' 
                    : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'
                }`}
                title="Tiến sang ngày sau"
              >
                <span>Sau</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Expanded Single Panel Event Display */}
        <div className="w-full">
          {(() => {
            const fallbackPhoto = RANDOM_PHOTOS[(selectedDay + selectedMonth) % RANDOM_PHOTOS.length];
            const fallbackQuote = RANDOM_QUOTES[(selectedDay * selectedMonth) % RANDOM_QUOTES.length];
            const displayEvent = currentEvent || {
              id: `placeholder-${selectedDay}-${selectedMonth}`,
              day: selectedDay,
              month: selectedMonth,
              title: `Danh ngôn Hồ Chí Minh`,
              event: `Ngày ${selectedDay} tháng ${selectedMonth} trong cuộc hành trình cách mạng vĩ đại của đất nước. Từng mốc thời gian trôi qua, những lời dạy và tư tưởng của Chủ tịch Hồ Chí Minh vẫn giữ nguyên giá trị lý luận và thực tiễn sâu sắc, là ngọn đuốc soi đường cho các thế hệ trẻ noi theo và rèn luyện bản lĩnh chính trị.`,
              quote: fallbackQuote,
              imageUrl: fallbackPhoto.url,
              imageCaption: fallbackPhoto.caption,
              reflection: `Tư tưởng "${fallbackQuote}" nhắc nhở chúng ta về trách nhiệm của bản thân đối với gia đình, cộng đồng và xã hội, luôn đặt lợi ích chung lên trên hết.`
            };

            return (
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
                        src={displayEvent.imageUrl || currentPhoto.url}
                        alt={displayEvent.imageCaption || currentPhoto.caption}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-all duration-700"
                      />
                      {/* Top-left Overlay Badge */}
                      <div className="absolute top-5 left-5 z-10">
                        <span className="bg-[#C41E3A] text-white text-[10px] sm:text-xs font-black px-3.5 py-1.5 rounded-xl tracking-wider shadow-lg uppercase">
                          Ảnh tư liệu lịch sử
                        </span>
                      </div>
                    </div>
                    
                    {/* Image Caption below */}
                    <div className="text-center mt-5 px-2 w-full">
                      <h4 className="text-sm sm:text-base font-bold text-[#C41E3A] dark:text-[#D4AF37] leading-snug">
                        {displayEvent.imageCaption || currentPhoto.caption}
                      </h4>
                      <p className={`text-[11px] sm:text-xs mt-1.5 italic ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                        {displayEvent.title}
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Historical details, quote, reflection (7 cols) */}
                  <div className="lg:col-span-7 space-y-6">
                    <div>
                      {/* Header row with date and red calendar badge */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1.5 flex-1">
                          <span className="text-[#C41E3A] dark:text-[#D4AF37] text-xs font-black tracking-widest uppercase block">
                            KỶ NIỆM NGÀY: {selectedDay} THÁNG {selectedMonth}
                          </span>
                          <h3 className={`font-serif font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight leading-tight ${
                            isLight ? 'text-[#002447]' : 'text-white'
                          }`}>
                            {displayEvent.title}
                          </h3>
                        </div>

                        {/* Beautiful Red Calendar Badge on the right */}
                        <div className="bg-[#C41E3A] text-white py-3 px-4 rounded-[1.25rem] sm:rounded-[1.75rem] shadow-xl w-16 sm:w-20 text-center flex flex-col justify-center items-center flex-shrink-0 relative border-b-4 border-[#851224] transition-transform hover:scale-105">
                          <span className="text-2xl sm:text-3xl font-sans font-black tracking-tighter leading-none">
                            {selectedDay}
                          </span>
                          <span className="text-[8px] sm:text-[9px] tracking-widest uppercase font-black opacity-90 block mt-1.5 leading-none whitespace-nowrap">
                            THÁNG {selectedMonth}
                          </span>
                        </div>
                      </div>

                      {/* Thin dashed divider line */}
                      <div className="border-b border-dashed border-stone-200 dark:border-white/10 my-4 sm:my-5"></div>

                      {/* "CHI TIẾT SỰ KIỆN LỊCH SỬ" label */}
                      <span className="text-[#C41E3A] dark:text-[#D4AF37] text-xs font-black tracking-widest block uppercase mb-3">
                        CHI TIẾT SỰ KIỆN LỊCH SỬ
                      </span>

                      {/* Narration Description inside clean box */}
                      <div className={`border rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-6 shadow-sm transition-all mb-5 ${
                        isLight ? 'bg-white border-stone-200 text-slate-800' : 'bg-white/5 border-white/5 text-white/90'
                      }`}>
                        <p className="text-xs sm:text-sm leading-relaxed text-justify font-medium">
                          {displayEvent.event}
                        </p>
                      </div>

                      {/* Bác's Outstanding Quote Callout if exists */}
                      {displayEvent.quote && (
                        <div className={`p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border relative overflow-hidden shadow-inner transition-all ${
                          isLight 
                            ? 'bg-amber-50/30 border-amber-500/20 shadow-stone-100' 
                            : 'bg-gradient-to-r from-[#D4AF37]/5 to-[#D4AF37]/0 border-[#D4AF37]/20 shadow-black/20'
                        }`}>
                          {/* Large open quotation mark */}
                          <span className={`text-6xl font-serif absolute -top-2 -left-2 select-none opacity-15 ${
                            isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
                          }`}>“</span>
                          
                          <p className={`text-xs sm:text-sm italic font-extrabold relative z-10 pl-6 leading-relaxed ${
                            isLight ? 'text-slate-800' : 'text-yellow-100/95'
                          }`}>
                            {displayEvent.quote}
                          </p>
                          <p className={`text-[9px] text-right mt-3 font-black tracking-widest uppercase ${
                            isLight ? 'text-slate-600' : 'text-[#D4AF37]/75'
                          }`}>
                            — CHỦ TỊCH HỒ CHÍ MINH
                          </p>
                        </div>
                      )}

                      {/* Suggested Reflection */}
                      {displayEvent.reflection && (
                        <div className={`border-l-4 p-4 rounded-r-2xl mt-5 ${
                          isLight ? 'bg-stone-100/80 border-[#C41E3A]' : 'bg-[#D4AF37]/5 border-[#D4AF37]/40'
                        }`}>
                          <span className={`text-[9px] uppercase font-black tracking-widest block mb-1 ${
                            isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
                          }`}>
                            Gợi ý suy ngẫm cho tuổi trẻ
                          </span>
                          <p className={`text-xs sm:text-sm italic leading-relaxed text-justify ${
                            isLight ? 'text-slate-700 font-medium' : 'text-white/70'
                          }`}>
                            {displayEvent.reflection}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Interactive Tool Actions */}
                    <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-dashed border-stone-200 dark:border-white/10">
                      <button
                        onClick={() => {
                          const textToCopy = displayEvent.quote 
                            ? `"${displayEvent.quote}" — Chủ tịch Hồ Chí Minh (Ngày ${selectedDay}/${selectedMonth}: ${displayEvent.title})`
                            : `${displayEvent.title} (Ngày ${selectedDay}/${selectedMonth}): ${displayEvent.event}`;
                            
                          navigator.clipboard.writeText(textToCopy);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        }}
                        className={`px-5 py-3 rounded-xl text-xs font-black tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer ${
                          copied
                            ? 'bg-green-600 text-white shadow-sm'
                            : isLight
                              ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-sm'
                              : 'bg-[#D4AF37] text-[#001529] hover:bg-[#ffe180] shadow-sm font-extrabold'
                        }`}
                      >
                        {copied ? <Check size={16} /> : <Copy size={16} />}
                        <span>{copied ? 'ĐÃ SAO CHÉP!' : 'SAO CHÉP LỜI DẠY / SỰ KIỆN'}</span>
                      </button>

                      {/* Dynamic explore button inside panel */}
                      <button
                        onClick={handleRandomExplore}
                        className={`px-5 py-3 border rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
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

                </div>

              </div>
            );
          })()}
        </div>

      </section>

      {/* Hero Interactive Pitch Banner - Preservation of Heritage */}
      <section className="relative z-10 max-w-7xl mx-auto pb-6 px-4 sm:px-6 lg:px-8 text-center">
        <h2 className={`text-xl sm:text-3xl font-extrabold mb-3 italic font-serif leading-tight ${
          isLight ? 'text-[#C41E3A]' : 'bg-gradient-to-r from-white via-[#D4AF37] to-white bg-clip-text text-transparent'
        }`}>
          Tương tác với di sản bằng trải nghiệm hiện đại
        </h2>
        <p className={`max-w-3xl mx-auto text-xs sm:text-sm leading-relaxed mb-6 transition-colors ${
          isLight ? 'text-slate-700 font-medium' : 'text-white/60'
        }`}>
          Nền tảng số hóa di sản Hồ Chí Minh kết hợp công nghệ tương tác trực quan 3D và bản đồ lịch sử sinh động. Đồng hành cùng thế hệ trẻ nghiên cứu và gìn giữ tinh hoa dân tộc.
        </p>
      </section>

      {/* Main 3 Navigation Categories Cards Grid */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        
        {/* Card 1: Journey */}
        <div className={`group relative border rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 shadow-xl ${
          isLight
            ? 'bg-white border-amber-500/20 hover:border-[#C41E3A]/40 hover:shadow-amber-900/5'
            : 'bg-gradient-to-b from-[#00284d] to-[#001529] border border-white/10 hover:border-[#D4AF37]/50'
        }`}>
          <div className={`absolute top-4 right-6 text-5xl font-black font-serif transition-colors ${
            isLight ? 'text-stone-200/60 group-hover:text-amber-500/15' : 'text-[#D4AF37]/10 group-hover:text-[#D4AF37]/25'
          }`}>01</div>
          <div>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 border transition-all ${
              isLight ? 'bg-amber-50 border-amber-200' : 'bg-[#D4AF37]/10 border border-[#D4AF37]/20 group-hover:scale-105'
            }`}>
              <Compass size={28} className={isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'} />
            </div>
            <h3 className={`text-xl sm:text-2xl font-bold mb-3 font-serif transition-colors ${
              isLight ? 'text-slate-900 group-hover:text-[#C41E3A]' : 'text-white group-hover:text-[#D4AF37]'
            }`}>
              Hành trình 30 năm
            </h3>
            <p className={`text-xs sm:text-sm leading-relaxed text-justify mb-6 transition-colors ${
              isLight ? 'text-slate-700 font-medium' : 'text-white/50'
            }`}>
              Khám phá bản đồ HUD tương tác, tái hiện sinh động con đường cứu nước của người thanh niên yêu nước Nguyễn Tất Thành qua các đại dương, châu lục từ 1911 đến 1941.
            </p>
          </div>
          <button
            onClick={() => navigate('/journey')}
            className={`w-full py-3.5 font-black rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              isLight
                ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-md'
                : 'bg-[#D4AF37] text-[#001529] hover:bg-[#ffe180] shadow-lg shadow-yellow-950/20 active:scale-95'
            }`}
          >
            <span>KHÁM PHÁ BẢN ĐỒ</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Card 2: Works */}
        <div className={`group relative border rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 shadow-xl ${
          isLight
            ? 'bg-white border-amber-500/20 hover:border-[#C41E3A]/40 hover:shadow-amber-900/5'
            : 'bg-gradient-to-b from-[#00284d] to-[#001529] border border-white/10 hover:border-[#D4AF37]/50'
        }`}>
          <div className={`absolute top-4 right-6 text-5xl font-black font-serif transition-colors ${
            isLight ? 'text-stone-200/60 group-hover:text-amber-500/15' : 'text-[#D4AF37]/10 group-hover:text-[#D4AF37]/25'
          }`}>02</div>
          <div>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 border transition-all ${
              isLight ? 'bg-amber-50 border-amber-200' : 'bg-[#D4AF37]/10 border border-[#D4AF37]/20 group-hover:scale-105'
            }`}>
              <BookOpen size={28} className={isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'} />
            </div>
            <h3 className={`text-xl sm:text-2xl font-bold mb-3 font-serif transition-colors ${
              isLight ? 'text-slate-900 group-hover:text-[#C41E3A]' : 'text-white group-hover:text-[#D4AF37]'
            }`}>
              Tác phẩm tiêu biểu
            </h3>
            <p className={`text-xs sm:text-sm leading-relaxed text-justify mb-6 transition-colors ${
              isLight ? 'text-slate-700 font-medium' : 'text-white/50'
            }`}>
              Kho tàng chính luận bất hủ, các tập thơ cách mạng thiêng liêng và di chúc lịch sử được số hóa hoàn toàn. Tích hợp AI thông minh để phân tích và tóm tắt sâu sắc.
            </p>
          </div>
          <button
            onClick={() => navigate('/works')}
            className={`w-full py-3.5 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
              isLight
                ? 'border-[#C41E3A] text-[#C41E3A] hover:bg-[#C41E3A]/10 bg-white shadow-sm'
                : 'border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10 bg-transparent'
            }`}
          >
            <span>XEM THƯ VIỆN</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Card 3: Events */}
        <div className={`group relative border rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 shadow-xl ${
          isLight
            ? 'bg-white border-amber-500/20 hover:border-[#C41E3A]/40 hover:shadow-amber-900/5'
            : 'bg-gradient-to-b from-[#00284d] to-[#001529] border border-white/10 hover:border-[#D4AF37]/50'
        }`}>
          <div className={`absolute top-4 right-6 text-5xl font-black font-serif transition-colors ${
            isLight ? 'text-stone-200/60 group-hover:text-amber-500/15' : 'text-[#D4AF37]/10 group-hover:text-[#D4AF37]/25'
          }`}>03</div>
          <div>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 border transition-all ${
              isLight ? 'bg-amber-50 border-amber-200' : 'bg-[#D4AF37]/10 border border-[#D4AF37]/20 group-hover:scale-105'
            }`}>
              <Calendar size={28} className={isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'} />
            </div>
            <h3 className={`text-xl sm:text-2xl font-bold mb-3 font-serif transition-colors ${
              isLight ? 'text-slate-900 group-hover:text-[#C41E3A]' : 'text-white group-hover:text-[#D4AF37]'
            }`}>
              Sự kiện ngày này
            </h3>
            <p className={`text-xs sm:text-sm leading-relaxed text-justify mb-6 transition-colors ${
              isLight ? 'text-slate-700 font-medium' : 'text-white/50'
            }`}>
              Tra cứu nhanh chóng toàn diện 365 ngày sự kiện lịch sử vĩ đại và những câu nói bất hủ của Bác gắn với từng ngày trong năm. Hãy khám phá và học tập những lời răn của Người.
            </p>
          </div>
          <button
            onClick={() => navigate('/events')}
            className={`w-full py-3.5 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
              isLight
                ? 'border-[#C41E3A] text-[#C41E3A] hover:bg-[#C41E3A]/10 bg-white shadow-sm'
                : 'border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10 bg-transparent'
            }`}
          >
            <span>CHI TIẾT 365 NGÀY</span>
            <ArrowRight size={14} />
          </button>
        </div>

      </main>

      {/* Social buttons */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 mb-8">
        <ShareButtons title="Không gian Văn hoá Hồ Chí Minh Số - Trải nghiệm di sản tương tác thông minh" />
      </section>

    </div>
  );
}
