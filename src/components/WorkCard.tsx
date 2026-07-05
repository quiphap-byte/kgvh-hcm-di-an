/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { OutstandingWork } from '../types';
import { BookOpen, Calendar, HelpCircle, X, ChevronRight, Scale, Milestone, MessageCircle, Eye, Settings, Type } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import AudioReaderButton from './AudioReaderButton';

interface WorkCardProps {
  work: OutstandingWork;
  onUpdate: () => void;
}

export default function WorkCard({ work, onUpdate }: WorkCardProps) {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [readingTheme, setReadingTheme] = useState<'sepia' | 'dark' | 'light'>('sepia');
  const [readingFontSize, setReadingFontSize] = useState<'sm' | 'base' | 'lg' | 'xl' | '2xl'>('base');

  const isLight = theme === 'light';

  const handleClose = () => {
    setIsOpen(false);
    setIsReadingMode(false);
  };

  return (
    <>
      {/* Visual 3D Book & Floating Shelf Item */}
      <div
        id={`work-card-${work.id}`}
        onClick={() => setIsOpen(true)}
        className="group flex flex-col items-center justify-between cursor-pointer relative py-6 px-3 transition-all duration-300 hover:scale-[1.01]"
      >
        {/* 3D Book Stage Container */}
        <div className="w-[180px] h-[240px] relative flex items-center justify-center [perspective:1000px] mb-2 select-none">
          {/* 3D Book Body */}
          <div className="w-[130px] h-[190px] relative [transform-style:preserve-3d] transition-all duration-500 ease-out [transform:rotateY(-24deg)_rotateX(10deg)] group-hover:[transform:rotateY(-5deg)_rotateX(4deg)_translateY(-12px)_translateZ(24px)] shadow-[12px_12px_20px_rgba(0,0,0,0.3)]">
            {/* Front Cover */}
            <div
              className="absolute inset-0 rounded-r-md overflow-hidden bg-cover bg-center [transform:translateZ(10px)] [transform-style:preserve-3d] border-l-2 border-black/25"
              style={{ backgroundImage: `url(${work.image})` }}
            >
              {/* Soft realistic lighting and paper texture */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-white/10 pointer-events-none"></div>
              {/* Book Spine Joint Line */}
              <div className="absolute left-[8px] top-0 bottom-0 w-[2.5px] bg-black/40 shadow-inner"></div>
              <div className="absolute left-[10px] top-0 bottom-0 w-[1px] bg-white/15"></div>

              {/* Gold Ribbon / Title Text on Front Cover */}
              <div className="absolute inset-x-1.5 bottom-2 bg-black/80 backdrop-blur-[2px] p-1.5 rounded border border-white/10 text-center">
                <p className="text-[8px] font-sans font-black uppercase tracking-widest text-[#D4AF37] line-clamp-1">{work.category}</p>
                <p className="text-[9px] font-serif font-extrabold text-white line-clamp-1 mt-0.5">{work.title}</p>
              </div>
            </div>

            {/* Book Spine (Gáy sách) */}
            <div
              className={`absolute top-0 bottom-0 w-[20px] [transform:rotateY(-90deg)_translateZ(1px)] origin-left rounded-l-md bg-gradient-to-r ${
                isLight ? 'from-amber-950 to-amber-800 text-amber-100' : 'from-slate-950 to-slate-800 text-slate-300'
              }`}
              style={{ left: 0 }}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/40"></div>
              {/* Gold ornaments and vertical title text on spine */}
              <div className="h-full w-full py-2.5 flex flex-col justify-between items-center text-[6px] font-serif font-black tracking-widest leading-none [writing-mode:vertical-rl] select-none text-center">
                <span className="opacity-45 text-amber-500">✦</span>
                <span className="uppercase line-clamp-1 max-h-[110px] tracking-wide text-amber-300">{work.title}</span>
                <span className="opacity-45 text-amber-500">{work.year}</span>
              </div>
            </div>

            {/* Pages Side (Mép giấy bên phải) */}
            <div
              className="absolute top-[1.5px] bottom-[1.5px] w-[18px] bg-[#FAF8F5] [transform:rotateY(90deg)_translateZ(119px)] rounded-r-xs"
              style={{ right: 0 }}
            >
              {/* Paper pages simulation lines */}
              <div className="w-full h-full bg-gradient-to-r from-stone-200 via-stone-50 to-stone-200 opacity-90 flex flex-col justify-between py-1 px-[2px]">
                <div className="w-full h-[1px] bg-stone-300/40"></div>
                <div className="w-full h-[1px] bg-stone-300/40"></div>
                <div className="w-full h-[1px] bg-stone-300/40"></div>
                <div className="w-full h-[1px] bg-stone-300/40"></div>
                <div className="w-full h-[1px] bg-stone-300/40"></div>
                <div className="w-full h-[1px] bg-stone-300/40"></div>
              </div>
            </div>

            {/* Back Cover */}
            <div
              className={`absolute inset-0 rounded-r-md [transform:translateZ(-10px)_rotateY(180deg)] ${
                isLight ? 'bg-amber-950 border-l border-white/5' : 'bg-slate-900 border-l border-white/5'
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-l from-black/40 via-transparent to-black/20"></div>
            </div>
          </div>

          {/* Book Bottom Contact Shadow */}
          <div className="absolute w-[120px] h-[12px] bg-black/45 blur-[4px] rounded-full bottom-[10px] left-[25px] [transform:rotateX(90deg)_translateZ(-20px)] group-hover:bg-black/25 group-hover:scale-95 group-hover:blur-[6px] transition-all duration-500"></div>
        </div>

        {/* Minimalist Bookshelf Platform Underneath */}
        <div className="w-full relative px-1">
          {/* Upper wooden/metallic shelf panel */}
          <div className={`h-2.5 rounded-t-xl transition-all duration-300 ${
            isLight
              ? 'bg-gradient-to-b from-amber-200 to-amber-300/80 shadow-inner'
              : 'bg-gradient-to-b from-[#0e2744] to-[#001c38] border-t border-white/10 shadow-inner'
          }`}></div>
          {/* Front slab edge of shelf */}
          <div className={`h-4 rounded-b-xl flex items-center justify-between px-3 transition-all duration-300 shadow-md ${
            isLight
              ? 'bg-gradient-to-b from-amber-800 via-amber-900 to-amber-950 border-t border-amber-600/30'
              : 'bg-gradient-to-b from-[#001c38] via-[#001020] to-[#000510] border-t border-white/5'
          }`}>
            <span className={`text-[6.5px] font-black tracking-widest font-mono uppercase ${
              isLight ? 'text-amber-200/40' : 'text-[#D4AF37]/40'
            }`}>HCM-DI SAN</span>
            <span className={`text-[6.5px] font-extrabold ${
              isLight ? 'text-amber-300/55' : 'text-white/40'
            }`}>NĂM {work.year}</span>
          </div>
          {/* Ambient shelf glow / dropped shadow */}
          <div className="absolute bottom-[-8px] left-3 right-3 h-2 bg-black/35 blur-[4px] rounded-full pointer-events-none"></div>
        </div>

        {/* Book Metadata details & triggers below the shelf */}
        <div className="text-center mt-5 w-full px-1">
          <h3 className={`text-sm sm:text-base font-bold font-serif leading-tight group-hover:text-[#C41E3A] transition-colors line-clamp-1 ${
            isLight ? 'text-slate-900' : 'text-white group-hover:text-[#D4AF37]'
          }`}>
            {work.title}
          </h3>
          <p className={`text-[10px] sm:text-xs leading-relaxed mt-1 line-clamp-2 transition-colors ${
            isLight ? 'text-slate-500' : 'text-white/50'
          }`}>
            {work.shortDescription}
          </p>

          <div className={`mt-2.5 inline-flex items-center gap-1 text-[9px] font-black tracking-wider uppercase group-hover:translate-x-1 transition-transform ${
            isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
          }`}>
            <span>Xem tư liệu</span>
            <ChevronRight size={10} />
          </div>
        </div>
      </div>

      {/* Detail Dialog Backdrop Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-4 animate-fade-in">
          {isReadingMode ? (
            <div className={`relative border rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl scrollbar-thin transition-all duration-300 ${
              readingTheme === 'sepia'
                ? 'bg-[#FAF4E5] border-[#bfa87a]/40 text-[#433016]'
                : readingTheme === 'dark'
                  ? 'bg-[#18120E] border-[#59493f]/40 text-[#EBD5C1]'
                  : 'bg-[#FCFBF9] border-stone-200 text-slate-800'
            }`}>
              
              {/* Reading Mode Sticky Controls Header */}
              <div className={`sticky top-0 z-20 px-4 sm:px-8 py-4 border-b flex flex-wrap gap-4 items-center justify-between ${
                readingTheme === 'sepia'
                  ? 'bg-[#FAF4E5]/95 border-[#bfa87a]/20 text-[#433016]/90'
                  : readingTheme === 'dark'
                    ? 'bg-[#18120E]/95 border-[#59493f]/20 text-[#EBD5C1]/90'
                    : 'bg-[#FCFBF9]/95 border-stone-200 text-slate-700'
              }`}>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsReadingMode(false)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer border ${
                      readingTheme === 'sepia'
                        ? 'bg-[#e3d4b6] hover:bg-[#d6c4a1] border-[#bfa87a]/50 text-[#433016]'
                        : readingTheme === 'dark'
                          ? 'bg-[#2d251f] hover:bg-[#3d322a] border-[#59493f]/50 text-[#EBD5C1]'
                          : 'bg-stone-100 hover:bg-stone-200 border-stone-250 text-slate-800'
                    }`}
                  >
                    ← Thông tin
                  </button>
                  <h3 className="text-xs font-extrabold uppercase tracking-widest hidden md:block">
                    Chế độ đọc tác phẩm
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Speech synthesis controller */}
                  <AudioReaderButton 
                    textToRead={`Tác phẩm: ${work.title}. Bối cảnh ra đời: ${work.context}. Nội dung cốt lõi: ${work.mainContent}. Giá trị lịch sử: ${work.historicalValue}.`} 
                    className="!py-1.5 !px-3"
                  />

                  {/* Font Sizing Controls */}
                  <div className="flex items-center rounded-xl border p-1 overflow-hidden" style={{ borderColor: 'currentColor', opacity: 0.8 }}>
                    <button
                      onClick={() => setReadingFontSize('sm')}
                      className={`px-2 py-1 text-[10px] font-bold rounded-lg transition-all ${
                        readingFontSize === 'sm' ? 'bg-current bg-opacity-20' : 'hover:bg-current hover:bg-opacity-5'
                      }`}
                      title="Cỡ chữ nhỏ"
                    >
                      A-
                    </button>
                    <button
                      onClick={() => setReadingFontSize('base')}
                      className={`px-2 py-1 text-xs font-bold rounded-lg transition-all ${
                        readingFontSize === 'base' ? 'bg-current bg-opacity-20' : 'hover:bg-current hover:bg-opacity-5'
                      }`}
                      title="Cỡ chữ vừa"
                    >
                      A
                    </button>
                    <button
                      onClick={() => setReadingFontSize('lg')}
                      className={`px-2 py-1 text-sm font-bold rounded-lg transition-all ${
                        readingFontSize === 'lg' ? 'bg-current bg-opacity-20' : 'hover:bg-current hover:bg-opacity-5'
                      }`}
                      title="Cỡ chữ lớn"
                    >
                      A+
                    </button>
                    <button
                      onClick={() => setReadingFontSize('xl')}
                      className={`px-2 py-1 text-md font-bold rounded-lg transition-all ${
                        readingFontSize === 'xl' ? 'bg-current bg-opacity-20' : 'hover:bg-current hover:bg-opacity-5'
                      }`}
                      title="Cỡ chữ rất lớn"
                    >
                      A++
                    </button>
                  </div>

                  {/* Theme Selectors */}
                  <div className="flex items-center rounded-xl border p-1" style={{ borderColor: 'currentColor', opacity: 0.8 }}>
                    <button
                      onClick={() => setReadingTheme('sepia')}
                      className={`w-6 h-6 rounded-lg text-[10px] font-bold border flex items-center justify-center transition-all bg-[#FAF4E5] text-[#433016] ${
                        readingTheme === 'sepia' ? 'border-[#433016]' : 'border-transparent hover:scale-105'
                      }`}
                      title="Chế độ đọc giấy cũ Sepia bảo vệ mắt"
                    >
                      Giấy
                    </button>
                    <button
                      onClick={() => setReadingTheme('dark')}
                      className={`w-6 h-6 rounded-lg text-[10px] font-bold border flex items-center justify-center transition-all bg-[#18120E] text-[#EBD5C1] ml-1.5 ${
                        readingTheme === 'dark' ? 'border-[#EBD5C1]' : 'border-transparent hover:scale-105'
                      }`}
                      title="Chế độ đọc tối đêm"
                    >
                      Đêm
                    </button>
                    <button
                      onClick={() => setReadingTheme('light')}
                      className={`w-6 h-6 rounded-lg text-[10px] font-bold border flex items-center justify-center transition-all bg-[#FCFBF9] text-slate-800 ml-1.5 ${
                        readingTheme === 'light' ? 'border-slate-800' : 'border-transparent hover:scale-105'
                      }`}
                      title="Chế độ đọc sáng"
                    >
                      Sáng
                    </button>
                  </div>

                  <button
                    onClick={handleClose}
                    className={`p-1.5 rounded-full border hover:bg-current hover:bg-opacity-10 transition-colors cursor-pointer`}
                    style={{ borderColor: 'currentColor', opacity: 0.7 }}
                    title="Đóng cửa sổ"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Reading Content Canvas */}
              <div className="p-6 sm:p-12 space-y-8 max-w-3xl mx-auto font-serif">
                <div className="text-center pb-8 border-b border-current border-opacity-10 space-y-3">
                  <span className={`inline-block border text-[10px] sm:text-xs px-2.5 py-0.5 rounded-lg ${
                    readingTheme === 'sepia'
                      ? 'bg-[#e3d4b6] border-[#bfa87a] text-[#433016]'
                      : readingTheme === 'dark'
                        ? 'bg-[#2d251f] border-[#59493f] text-[#EBD5C1]'
                        : 'bg-stone-100 border-stone-200 text-slate-800'
                  }`}>
                    {work.category} • Năm {work.year}
                  </span>
                  
                  <h1 className="text-2xl sm:text-4xl font-extrabold font-serif leading-tight">
                    {work.title}
                  </h1>
                </div>

                {/* Main Content Body */}
                <div className={`space-y-6 text-justify ${
                  readingFontSize === 'sm' ? 'text-sm leading-relaxed' :
                  readingFontSize === 'base' ? 'text-base sm:text-lg leading-relaxed' :
                  readingFontSize === 'lg' ? 'text-lg sm:text-xl leading-relaxed' :
                  readingFontSize === 'xl' ? 'text-xl sm:text-2xl leading-relaxed' :
                  'text-2xl sm:text-3xl leading-relaxed'
                }`}>
                  <div className="space-y-3">
                    <h2 className="text-xs uppercase tracking-wider font-extrabold font-sans flex items-center gap-1.5 border-l-4 border-current pl-3 opacity-90">
                      <Milestone size={14} />
                      Bối cảnh ra đời
                    </h2>
                    <p className="indent-8 font-serif leading-relaxed">
                      {work.context}
                    </p>
                  </div>

                  <div className="space-y-3 pt-4">
                    <h2 className="text-xs uppercase tracking-wider font-extrabold font-sans flex items-center gap-1.5 border-l-4 border-current pl-3 opacity-90">
                      <BookOpen size={14} />
                      Nội dung cốt lõi của tác phẩm
                    </h2>
                    <p className="indent-8 font-serif whitespace-pre-line leading-relaxed">
                      {work.mainContent}
                    </p>
                  </div>

                  <div className="space-y-3 pt-4">
                    <h2 className="text-xs uppercase tracking-wider font-extrabold font-sans flex items-center gap-1.5 border-l-4 border-current pl-3 opacity-90">
                      <Scale size={14} />
                      Giá trị lịch sử
                    </h2>
                    <p className="indent-8 font-serif leading-relaxed">
                      {work.historicalValue}
                    </p>
                  </div>

                  <div className="space-y-3 pt-4">
                    <h2 className="text-xs uppercase tracking-wider font-extrabold font-sans flex items-center gap-1.5 border-l-4 border-current pl-3 opacity-90">
                      <MessageCircle size={14} />
                      Giá trị tư tưởng thời đại
                    </h2>
                    <p className="indent-8 font-serif leading-relaxed">
                      {work.ideologicalValue}
                    </p>
                  </div>

                  {work.reflectionQuestions && (
                    <div className={`p-6 rounded-2xl border mt-8 ${
                      readingTheme === 'sepia'
                        ? 'bg-[#e3d4b6]/30 border-[#bfa87a]/40 text-[#433016]/90'
                        : readingTheme === 'dark'
                          ? 'bg-[#2d251f]/30 border-[#59493f]/40 text-[#EBD5C1]/90'
                          : 'bg-stone-50 border-stone-200 text-slate-700'
                    }`}>
                      <h2 className="text-xs uppercase tracking-wider font-extrabold font-sans flex items-center gap-1.5 mb-2">
                        <HelpCircle size={14} />
                        Câu hỏi thảo luận & suy ngẫm
                      </h2>
                      <p className="italic leading-relaxed">
                        {work.reflectionQuestions}
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t border-current border-opacity-10 pt-6 text-center text-xs opacity-60 font-sans">
                  © Không gian Văn hoá Hồ Chí Minh Số • Đọc tư liệu bảo vệ mắt
                </div>
              </div>

            </div>
          ) : (
            <div className={`relative border rounded-2xl sm:rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl scrollbar-thin ${
              isLight
                ? 'bg-[#FCFBF7] border-amber-500/30 text-slate-800'
                : 'bg-[#001529] border border-[#D4AF37]/30 text-white'
            }`}>
              
              {/* Modal Header Cover Banner */}
              <div className={`relative h-44 sm:h-64 border-b ${
                isLight ? 'border-amber-500/10' : 'border-white/10'
              }`}>
                <img src={work.image} alt={work.title} className="w-full h-full object-cover opacity-40" />
                <div className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent ${
                  isLight ? 'from-[#FCFBF7]' : 'from-[#001529]'
                }`}></div>
                
                <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
                  {/* Eye-care reading button in banner */}
                  <button
                    onClick={() => setIsReadingMode(true)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 border transition-all cursor-pointer shadow-sm ${
                      isLight
                        ? 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-[#C41E3A]'
                        : 'bg-[#D4AF37] hover:bg-[#ffe180] border-transparent text-[#001529]'
                    }`}
                    title="Bật Chế độ đọc chuyên nghiệp (bảo vệ mắt)"
                  >
                    <Eye size={14} />
                    <span>Chế Độ Đọc</span>
                  </button>

                  <button
                    onClick={handleClose}
                    className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                      isLight
                        ? 'bg-white/85 hover:bg-white border-amber-200 text-slate-700'
                        : 'bg-black/60 hover:bg-black/80 text-white/80 hover:text-white border-white/10'
                    }`}
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-8 sm:right-8">
                  <span className={`inline-block border font-bold text-[10px] sm:text-xs px-2.5 py-0.5 rounded-lg ${
                    isLight ? 'bg-red-50 border-red-200 text-[#C41E3A]' : 'bg-[#C41E3A] border border-[#D4AF37]/40 text-white'
                  }`}>
                    {work.category} • Năm {work.year}
                  </span>
                  <h2 className={`text-lg sm:text-2xl md:text-3xl font-serif font-bold mt-1.5 sm:mt-3 leading-snug line-clamp-2 pr-6 ${
                    isLight ? 'text-slate-900' : 'text-white drop-shadow'
                  }`}>
                    {work.title}
                  </h2>
                </div>
              </div>

              {/* Modal Body Info Columns */}
              <div className="p-6 sm:p-8 space-y-6">
                
                {/* Embedded speech utility at the top of info body */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200/50 dark:border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C41E3A] dark:bg-[#D4AF37] animate-pulse"></span>
                    <span className="text-xs font-black uppercase tracking-wider opacity-80">Trình thuyết minh tự động</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AudioReaderButton 
                      textToRead={`Tác phẩm: ${work.title}. Bối cảnh ra đời: ${work.context}. Nội dung cốt lõi: ${work.mainContent}.`} 
                      size="sm"
                    />
                    <button
                      onClick={() => setIsReadingMode(true)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1 border transition-colors cursor-pointer ${
                        isLight
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          : 'bg-white/5 hover:bg-white/10 text-[#D4AF37]'
                      }`}
                    >
                      <Eye size={12} />
                      <span>Bảo vệ mắt</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Column 1: Historical Context & Main Narrative */}
                  <div className="space-y-4">
                    <div className={`p-4 rounded-2xl border ${
                      isLight ? 'bg-[#FAF6F0] border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-white/5 border border-white/5'
                    }`}>
                      <h3 className={`text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 mb-2 ${
                        isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
                      }`}>
                        <Milestone size={14} />
                        Bối cảnh ra đời
                      </h3>
                      <p className={`text-xs sm:text-sm leading-relaxed text-justify ${
                        isLight ? 'text-slate-700' : 'text-white/80'
                      }`}>
                        {work.context}
                      </p>
                    </div>

                    <div className={`p-4 rounded-2xl border ${
                      isLight ? 'bg-[#FAF6F0] border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-white/5 border border-white/5'
                    }`}>
                      <h3 className={`text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 mb-2 ${
                        isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
                      }`}>
                        <BookOpen size={14} />
                        Nội dung cốt lõi
                      </h3>
                      <p className={`text-xs sm:text-sm leading-relaxed text-justify whitespace-pre-line ${
                        isLight ? 'text-slate-700' : 'text-white/80'
                      }`}>
                        {work.mainContent}
                      </p>
                    </div>
                  </div>

                  {/* Column 2: Historical & Ideological Value */}
                  <div className="space-y-4">
                    <div className={`p-4 rounded-2xl border ${
                      isLight ? 'bg-[#FAF6F0] border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-white/5 border border-white/5'
                    }`}>
                      <h3 className={`text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 mb-2 ${
                        isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
                      }`}>
                        <Scale size={14} />
                        Giá trị lịch sử
                      </h3>
                      <p className={`text-xs sm:text-sm leading-relaxed text-justify ${
                        isLight ? 'text-slate-700' : 'text-white/80'
                      }`}>
                        {work.historicalValue}
                      </p>
                    </div>

                    <div className={`p-4 rounded-2xl border ${
                      isLight ? 'bg-[#FAF6F0] border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-white/5 border border-white/5'
                    }`}>
                      <h3 className={`text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 mb-2 ${
                        isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
                      }`}>
                        <MessageCircle size={14} />
                        Giá trị tư tưởng thời đại
                      </h3>
                      <p className={`text-xs sm:text-sm leading-relaxed text-justify ${
                        isLight ? 'text-slate-700' : 'text-white/80'
                      }`}>
                        {work.ideologicalValue}
                      </p>
                    </div>

                    {work.reflectionQuestions && (
                      <div className={`p-4 rounded-2xl border ${
                        isLight ? 'bg-[#FAF6F0] border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-white/5 border border-white/5'
                      }`}>
                        <h3 className={`text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 mb-2 ${
                          isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
                        }`}>
                          <HelpCircle size={14} />
                          Câu hỏi thảo luận & suy ngẫm
                        </h3>
                        <p className={`text-xs sm:text-sm italic leading-relaxed ${
                          isLight ? 'text-amber-950 font-medium' : 'text-yellow-100/90'
                        }`}>
                          {work.reflectionQuestions}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {work.stbookLink && (
                  <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 transition-all duration-300 ${
                    isLight 
                      ? 'bg-amber-50/50 border-amber-500/20 shadow-inner hover:bg-amber-100/50' 
                      : 'bg-[#D4AF37]/5 border border-[#D4AF37]/20 shadow-inner hover:bg-[#D4AF37]/10'
                  }`}>
                    <div className="flex items-center gap-3.5">
                      <div className={`p-3 rounded-xl flex items-center justify-center ${
                        isLight ? 'bg-[#C41E3A]/10 text-[#C41E3A]' : 'bg-[#D4AF37]/10 text-[#D4AF37]'
                      }`}>
                        <BookOpen size={22} className="animate-pulse" />
                      </div>
                      <div>
                        <h4 className={`text-sm font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          Đọc Tác Phẩm Điện Tử Chính Thức tại STBook.vn
                        </h4>
                        <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-white/60'}`}>
                          Xem và nghiên cứu tác phẩm gốc trực tuyến trên Thư viện Di sản điện tử của Nhà xuất bản Chính trị quốc gia Sự thật.
                        </p>
                      </div>
                    </div>
                    <a
                      href={work.stbookLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`px-6 py-3 text-xs font-black tracking-wider uppercase rounded-xl transition-all duration-300 flex items-center gap-1.5 cursor-pointer shadow-lg hover:scale-[1.02] ${
                        isLight
                          ? 'bg-[#C41E3A] hover:bg-[#A31830] text-white shadow-red-900/10'
                          : 'bg-[#D4AF37] hover:bg-[#ffe180] text-[#001529] shadow-[#D4AF37]/10'
                      }`}
                    >
                      <span>ĐỌC SÁCH ONLINE</span>
                      <ChevronRight size={14} />
                    </a>
                  </div>
                )}

              </div>

              {/* Modal Footer Controls */}
              <div className={`border-t px-6 sm:px-8 py-4 rounded-b-3xl flex justify-between items-center ${
                isLight ? 'border-amber-500/15 bg-amber-50/20' : 'border-white/10 bg-[#001020]'
              }`}>
                <button
                  onClick={() => setIsReadingMode(true)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-amber-500/20 hover:scale-105 cursor-pointer ${
                    isLight ? 'bg-amber-50 text-[#C41E3A]' : 'bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]/30'
                  }`}
                >
                  <Eye size={12} />
                  <span>Bật chế độ đọc bảo vệ mắt</span>
                </button>

                <button
                  onClick={handleClose}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-colors cursor-pointer border ${
                    isLight ? 'bg-white hover:bg-stone-100 border-stone-300 text-slate-800 shadow-sm' : 'bg-white/5 hover:bg-white/10 border border-white/10 text-white/80'
                  }`}
                >
                  Đóng thông tin
                </button>
              </div>

            </div>
          )}
        </div>
      )}
    </>
  );
}
