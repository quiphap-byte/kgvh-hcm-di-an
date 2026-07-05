/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMilestones } from '../data/db';
import { JourneyMilestone } from '../types';
import JourneyMap from '../components/JourneyMap';
import { Compass, HelpCircle, ArrowRight, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const CHAPTERS_LIST: Array<{ chapter: number | 'all'; label: string; years: string }> = [
  { chapter: 'all', label: 'Tất cả chặng', years: '1911 - 1941' },
  { chapter: 1, label: 'Chặng 1: Khởi hành', years: '1911' },
  { chapter: 2, label: 'Chặng 2: Vượt đại dương', years: '1911 - 1913' },
  { chapter: 3, label: 'Chặng 3: Hoạt động ở Anh', years: '1913 - 1917' },
  { chapter: 4, label: 'Chặng 4: Hoạt động tại Pháp', years: '1917 - 1923' },
  { chapter: 5, label: 'Chặng 5: Tại Liên Xô', years: '1923 - 1924' },
  { chapter: 6, label: 'Chặng 6: Huấn luyện Quảng Châu', years: '1924 - 1927' },
  { chapter: 7, label: 'Chặng 7: Gây dựng ở Thái Lan', years: '1928 - 1929' },
  { chapter: 8, label: 'Chặng 8: Thành lập Đảng', years: '1929 - 1931' },
  { chapter: 9, label: 'Chặng 9: Trở lại Liên Xô', years: '1931 - 1938' },
  { chapter: 10, label: 'Chặng 10: Trở về Tổ quốc', years: '1938 - 1941' },
];

export default function JourneyPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [milestones, setMilestones] = useState<JourneyMilestone[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<number | 'all'>(1); // Mặc định là Chặng 1 như hình
  const [activeId, setActiveId] = useState<string>('m1');
  const [isPopupOpen, setIsPopupOpen] = useState<boolean>(true); // Hiện ngay thông tin chi tiết mốc m1 ban đầu
  const [isAutoplay, setIsAutoplay] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(6000); // ms
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const detailPanelRef = useRef<HTMLDivElement>(null);

  const loadMilestonesData = () => {
    const data = getMilestones(true);
    setMilestones(data);
  };

  useEffect(() => {
    loadMilestonesData();
    window.addEventListener('hcm-db-synced', loadMilestonesData);
    return () => window.removeEventListener('hcm-db-synced', loadMilestonesData);
  }, []);

  // Auto-scroll on mobile screens to the details panel when activeId changes
  useEffect(() => {
    if (activeId && window.innerWidth < 768) {
      const timer = setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [activeId]);

  // Sort chronologically using numeric portion of ID (m1, m2, ..., m85)
  const getMilestoneIdNum = (id: string) => {
    const num = parseInt(id.replace('m', ''), 10);
    return isNaN(num) ? 0 : num;
  };
  const sortedMilestones = [...milestones].sort((a, b) => getMilestoneIdNum(a.id) - getMilestoneIdNum(b.id));

  // Lọc các mốc thuộc chặng hiện tại để hiển thị trên bản đồ
  const activeChapterMilestones = sortedMilestones.filter((m) => {
    if (selectedChapter === 'all') return true;
    return m.chapter === selectedChapter;
  });

  // Handle Autoplay simulation
  useEffect(() => {
    if (isAutoplay && activeChapterMilestones.length > 0) {
      timerRef.current = setInterval(() => {
        const currentIndex = activeChapterMilestones.findIndex(m => m.id === activeId);
        const nextIndex = (currentIndex + 1) % activeChapterMilestones.length;
        setActiveId(activeChapterMilestones[nextIndex].id);
        setIsPopupOpen(true);
      }, playbackSpeed);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isAutoplay, activeId, playbackSpeed, activeChapterMilestones]);

  const handleSelectMilestone = (id: string) => {
    setActiveId(id);
    setIsPopupOpen(true);
    setIsAutoplay(false);
  };

  const handlePrevMilestone = () => {
    if (activeChapterMilestones.length === 0) return;
    const currentIndex = activeChapterMilestones.findIndex(m => m.id === activeId);
    if (currentIndex > 0) {
      setActiveId(activeChapterMilestones[currentIndex - 1].id);
    } else {
      setActiveId(activeChapterMilestones[activeChapterMilestones.length - 1].id);
    }
    setIsPopupOpen(true);
    setIsAutoplay(false);
  };

  const handleNextMilestone = () => {
    if (activeChapterMilestones.length === 0) return;
    const currentIndex = activeChapterMilestones.findIndex(m => m.id === activeId);
    if (currentIndex < activeChapterMilestones.length - 1) {
      setActiveId(activeChapterMilestones[currentIndex + 1].id);
    } else {
      setActiveId(activeChapterMilestones[0].id);
    }
    setIsPopupOpen(true);
    setIsAutoplay(false);
  };

  const handleToggleAutoplay = () => {
    setIsAutoplay(!isAutoplay);
  };

  const handleSelectChapter = (chapter: number | 'all') => {
    setSelectedChapter(chapter);
    setIsAutoplay(false);

    // Tự động kích hoạt mốc đầu tiên của chặng được chọn
    const chapMilestones = sortedMilestones.filter(m => chapter === 'all' || m.chapter === chapter);
    if (chapMilestones.length > 0) {
      setActiveId(chapMilestones[0].id);
      setIsPopupOpen(true);
    }
  };

  const activeMilestone = milestones.find(m => m.id === activeId);
  const isLight = theme === 'light';

  return (
    <div className={`relative min-h-screen pb-16 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
      isLight ? 'text-slate-800' : 'text-white'
    }`}>
      
      {/* Decorative lines */}
      <div className={`absolute top-0 left-1/4 w-[1px] h-full pointer-events-none ${
        isLight ? 'bg-gradient-to-b from-[#C41E3A]/10 via-transparent to-transparent' : 'bg-gradient-to-b from-[#D4AF37]/10 via-transparent to-transparent'
      }`}></div>
      
      {/* Title & Exhibition Description */}
      <div className="max-w-7xl mx-auto pt-10 pb-6 text-center sm:text-left">
        <h1 className={`text-3xl sm:text-4xl font-extrabold font-serif mt-3 transition-colors ${
          isLight ? 'text-slate-900' : 'text-white'
        }`}>
          Hành Trình 30 Năm Tìm Đường Cứu Nước
        </h1>
        <p className={`text-sm max-w-2xl mt-2 leading-relaxed transition-colors ${
          isLight ? 'text-slate-600' : 'text-white/60'
        }`}>
          Tái hiện chặng đường bôn ba lịch sử 30 năm (1911 - 1941) vạn dặm đầy cam go của Nguyễn Ái Quốc. Hãy chọn từng chặng đường ngay dưới đáy bản đồ hoặc bấm vào các địa điểm trên sa bàn để xem chi tiết lịch sử.
        </p>
      </div>

      {/* Main Interactive Map HUD */}
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Unified Map & Popup Container */}
        <div className={`relative w-full border rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 grid grid-cols-1 md:grid-cols-12 ${
          isLight
            ? 'bg-[#faf8f5] border-amber-500/30'
            : 'bg-[#001020] border-[#D4AF37]/30'
        }`}>
          
          {/* Map Column */}
          <div className={`relative w-full transition-all duration-300 ${
            isPopupOpen && activeMilestone
              ? 'col-span-1 md:col-span-7 lg:col-span-8 h-[350px] sm:h-[450px] md:h-[600px]'
              : 'col-span-1 md:col-span-12 h-[450px] sm:h-[550px] md:h-[600px]'
          } overflow-hidden`}>
            {milestones.length > 0 && (
              <JourneyMap
                milestones={milestones}
                activeMilestoneId={activeId}
                onSelectMilestone={handleSelectMilestone}
                isAutoplay={isAutoplay}
                onToggleAutoplay={handleToggleAutoplay}
                playbackSpeed={playbackSpeed}
                onChangeSpeed={setPlaybackSpeed}
                selectedChapter={selectedChapter}
              />
            )}

            {/* Quick Button to open popup again if closed */}
            {!isPopupOpen && activeMilestone && (
              <button
                onClick={() => setIsPopupOpen(true)}
                className={`absolute top-4 left-4 z-[1000] p-2.5 rounded-2xl border shadow-xl cursor-pointer hover:scale-105 transition-all flex items-center gap-1.5 font-bold text-xs ${
                  isLight ? 'bg-white border-amber-500/30 text-slate-800' : 'bg-[#001020]/95 border-[#D4AF37]/30 text-white'
                }`}
              >
                <span>Xem chi tiết</span>
                <ChevronRight size={14} />
              </button>
            )}
          </div>

          {/* Detail Panel Column (Right on desktop, Below on mobile) */}
          {isPopupOpen && activeMilestone && (
            <div 
              ref={detailPanelRef}
              className={`col-span-1 md:col-span-5 lg:col-span-4 border-t md:border-t-0 md:border-l border-dashed border-stone-200 dark:border-white/10 flex flex-col h-[500px] md:h-[600px] overflow-hidden transition-all duration-300 relative ${
                isLight 
                  ? 'bg-white text-slate-800 shadow-amber-900/10' 
                  : 'bg-[#001020] text-white shadow-2xl'
              }`}
            >
              {/* Close button X */}
              <button 
                onClick={() => setIsPopupOpen(false)}
                className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white cursor-pointer transition-colors"
              >
                <X size={14} />
              </button>

              {/* Popup Content */}
              <div className="flex-1 overflow-y-auto p-5 scrollbar-thin space-y-4">
                {/* Location Info */}
                <div>
                  <h2 className={`text-xl font-extrabold font-serif ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {activeMilestone.coordinates.name}
                  </h2>
                  <p className={`text-xs font-bold mt-0.5 ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                    {activeMilestone.location}
                  </p>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 bg-[#C41E3A] text-white rounded-lg text-[9px] font-black uppercase tracking-wider">
                    Chặng {activeMilestone.chapter}
                  </span>
                  <span className={`px-2.5 py-1 text-[9px] font-bold rounded-lg border ${
                    isLight ? 'bg-stone-100 border-stone-200 text-slate-600' : 'bg-white/5 border-white/5 text-white/80'
                  }`}>
                    {activeMilestone.date}
                  </span>
                  {activeMilestone.alias && (
                    <span className={`px-2.5 py-1 text-[9px] font-bold rounded-lg border ${
                      isLight ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#D4AF37]'
                    }`}>
                      Bí danh: {activeMilestone.alias}
                    </span>
                  )}
                </div>

                {/* Interactive Image */}
                <div className={`relative rounded-xl overflow-hidden aspect-[4/3] border shadow-md ${
                  isLight ? 'border-amber-500/10' : 'border-white/5'
                }`}>
                  <img
                    src={activeMilestone.image}
                    alt={activeMilestone.location}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className={`text-[10px] italic text-center mt-1 ${isLight ? 'text-slate-500' : 'text-white/30'}`}>
                  Hình ảnh minh họa: {activeMilestone.location} ({activeMilestone.year})
                </p>

                {/* Historical Description */}
                <div className="space-y-3 pt-2">
                  <div>
                    <h4 className={`text-[10px] uppercase tracking-wider font-extrabold mb-1 ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>Diễn biến lịch sử</h4>
                    <p className={`text-xs leading-relaxed text-justify whitespace-pre-wrap ${isLight ? 'text-slate-700 font-medium' : 'text-white/85'}`}>
                      {activeMilestone.event}
                    </p>
                  </div>

                  {activeMilestone.significance && (
                    <div className={`p-3 rounded-xl border italic ${
                      isLight ? 'bg-amber-50/50 border-amber-100 text-slate-600' : 'bg-white/5 border-white/5 text-white/70'
                    }`}>
                      <h4 className={`text-[9px] uppercase tracking-wider font-extrabold not-italic mb-1 ${isLight ? 'text-slate-800' : 'text-white/90'}`}>Ý nghĩa lịch sử</h4>
                      <p className="text-xs leading-relaxed text-justify">
                        {activeMilestone.significance}
                      </p>
                    </div>
                  )}

                  {/* Navigation Buttons inside detail panel for easy accessibility */}
                  <div className="pt-3 border-t border-dashed border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                    <button
                      onClick={handlePrevMilestone}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black uppercase whitespace-nowrap transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                        isLight
                          ? 'bg-stone-50 hover:bg-stone-100 text-slate-800 border-stone-200 shadow-sm'
                          : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white/90'
                      }`}
                      title="Quay lại mốc sự kiện trước"
                    >
                      <ChevronLeft size={14} />
                      <span>Mốc trước</span>
                    </button>

                    <div className={`text-center font-mono text-xs font-black min-w-[50px] whitespace-nowrap ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                      {activeChapterMilestones.findIndex(m => m.id === activeId) + 1} / {activeChapterMilestones.length}
                    </div>

                    <button
                      onClick={handleNextMilestone}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black uppercase whitespace-nowrap transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                        isLight
                          ? 'bg-[#C41E3A] hover:bg-[#A31830] text-white border-[#C41E3A] shadow-md shadow-red-900/5'
                          : 'bg-[#D4AF37] hover:bg-[#ffe180] text-[#001529] border-[#D4AF37] shadow-lg shadow-[#D4AF37]/5'
                      }`}
                      title="Tiến sang mốc sự kiện tiếp theo"
                    >
                      <span>Mốc sau</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Chapters Controller Panel immediately under Map */}
          <div className={`col-span-1 md:col-span-12 p-4 border-t transition-colors flex flex-col gap-4 ${
            isLight ? 'bg-stone-50 border-amber-500/15' : 'bg-[#000d1a] border-white/10'
          }`}>
            {/* 10 Chapters List */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <h4 className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${
                  isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isLight ? 'bg-[#C41E3A]' : 'bg-[#D4AF37]'}`}></span>
                  PHÂN CHIA CHẶNG ĐƯỜNG HÀNH TRÌNH (1911 - 1941)
                </h4>
                <span className={`text-[9px] italic opacity-60 md:hidden ${isLight ? 'text-slate-500' : 'text-white/60'}`}>
                  (vuốt ngang ↔)
                </span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {CHAPTERS_LIST.map((chap) => {
                  const isChapActive = selectedChapter === chap.chapter;
                  return (
                    <button
                      key={`chap-${chap.chapter}`}
                      onClick={() => handleSelectChapter(chap.chapter)}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all border whitespace-nowrap cursor-pointer text-left flex flex-col justify-between ${
                        isChapActive
                          ? 'bg-[#C41E3A] text-white border-[#C41E3A] shadow-lg shadow-red-900/10'
                          : isLight
                            ? 'bg-white text-slate-600 border-stone-200 hover:bg-stone-100 hover:text-slate-800 shadow-sm'
                            : 'bg-[#00152b] text-white/60 border-white/5 hover:bg-white/5'
                      }`}
                    >
                      <span className="font-extrabold">{chap.label}</span>
                      <span className="text-[9px] opacity-65 block mt-0.5 font-normal">{chap.years}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Milestones inside selected Chapter */}
            {activeChapterMilestones.length > 0 && (
              <div className={`pt-3.5 border-t ${isLight ? 'border-stone-200' : 'border-white/5'}`}>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h4 className={`text-[10px] uppercase tracking-widest font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
                    Danh sách mốc sự kiện trong chặng ({activeChapterMilestones.length} mốc):
                  </h4>
                  <span className={`text-[9px] italic opacity-60 md:hidden ${isLight ? 'text-slate-500' : 'text-white/60'}`}>
                    (vuốt ngang ↔)
                  </span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
                  {activeChapterMilestones.map((m) => (
                    <button
                      key={`btn-${m.id}`}
                      onClick={() => handleSelectMilestone(m.id)}
                      className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        m.id === activeId
                          ? 'bg-[#D4AF37] text-[#001529] border-[#D4AF37] shadow-md font-extrabold'
                          : isLight
                            ? 'bg-white text-slate-700 border-stone-200 hover:bg-stone-100 shadow-sm'
                            : 'bg-[#001c38] text-white/80 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span>{m.year}</span>
                      <ChevronRight size={10} className="opacity-50" />
                      <span className="max-w-[130px] truncate">{m.coordinates.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
