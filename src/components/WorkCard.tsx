/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { OutstandingWork } from '../types';
import { BookOpen, Calendar, HelpCircle, X, ChevronRight, Scale, Milestone, MessageCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface WorkCardProps {
  work: OutstandingWork;
  onUpdate: () => void;
}

export default function WorkCard({ work, onUpdate }: WorkCardProps) {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const isLight = theme === 'light';

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Visual Masterpiece Card Grid Item */}
      <div
        id={`work-card-${work.id}`}
        onClick={() => setIsOpen(true)}
        className={`group relative border rounded-2xl overflow-hidden p-5 flex flex-col justify-between transition-all duration-300 shadow-lg cursor-pointer ${
          isLight
            ? 'bg-white border-amber-500/20 hover:border-[#C41E3A]/50 hover:shadow-amber-900/5'
            : 'bg-[#001830] hover:bg-[#002244] border border-white/10 hover:border-[#D4AF37]/50 hover:shadow-[0_0_20px_rgba(212,175,55,0.05)] text-white'
        }`}
      >
        <div className={`absolute top-4 right-4 text-[10px] border px-2.5 py-0.5 rounded-full font-bold z-10 ${
          isLight
            ? 'bg-red-50 border-red-200 text-[#C41E3A]'
            : 'bg-[#C41E3A]/20 border border-[#C41E3A]/40 text-red-300'
        }`}>
          {work.category}
        </div>

        <div>
          {/* Card Banner Cover */}
          <div className={`relative rounded-xl overflow-hidden aspect-[16/9] mb-4 border ${
            isLight ? 'border-amber-500/10' : 'border-white/5'
          }`}>
            <img
              src={work.image}
              alt={work.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent ${
              isLight ? 'from-white' : 'from-[#001830]'
            }`}></div>
          </div>

          <div className={`flex items-center gap-2 text-xs font-bold mb-1 ${
            isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'
          }`}>
            <Calendar size={12} />
            <span>Năm {work.year}</span>
          </div>

          <h3 className={`text-lg font-bold group-hover:text-[#C41E3A] transition-colors line-clamp-1 font-serif ${
            isLight ? 'text-slate-900' : 'text-white group-hover:text-[#D4AF37]'
          }`}>
            {work.title}
          </h3>

          <p className={`text-xs leading-relaxed mt-2 line-clamp-3 ${
            isLight ? 'text-slate-600' : 'text-white/55'
          }`}>
            {work.shortDescription}
          </p>
        </div>

        <button className={`w-full mt-4 py-2.5 text-xs font-bold tracking-wider rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
          isLight
            ? 'bg-amber-50 hover:bg-amber-100/80 border-amber-300 text-[#C41E3A]'
            : 'bg-gradient-to-r from-white/5 to-[#D4AF37]/10 hover:from-[#D4AF37]/25 hover:to-[#D4AF37]/10 border-[#D4AF37]/30 text-[#D4AF37]'
        }`}>
          <span>CHI TIẾT TÁC PHẨM</span>
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Detail Dialog Backdrop Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-4 animate-fade-in">
          <div className={`relative border rounded-2xl sm:rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl scrollbar-thin ${
            isLight
              ? 'bg-[#fcfbf9] border-amber-500/30 text-slate-800'
              : 'bg-[#001529] border border-[#D4AF37]/30 text-white'
          }`}>
            
            {/* Modal Header Cover Banner */}
            <div className={`relative h-44 sm:h-64 border-b ${
              isLight ? 'border-amber-500/10' : 'border-white/10'
            }`}>
              <img src={work.image} alt={work.title} className="w-full h-full object-cover opacity-40" />
              <div className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent ${
                isLight ? 'from-[#fcfbf9]' : 'from-[#001529]'
              }`}></div>
              
              <button
                onClick={handleClose}
                className={`absolute top-3 right-3 p-1.5 rounded-full border transition-colors cursor-pointer z-10 ${
                  isLight
                    ? 'bg-white/85 hover:bg-white border-amber-200 text-slate-700'
                    : 'bg-black/60 hover:bg-black/80 text-white/80 hover:text-white border-white/10'
                }`}
              >
                <X size={18} />
              </button>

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
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Column 1: Historical Context & Main Narrative */}
                <div className="space-y-4">
                  <div className={`p-4 rounded-2xl border ${
                    isLight ? 'bg-white border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-white/5 border border-white/5'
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
                    isLight ? 'bg-white border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-white/5 border border-white/5'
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
                    isLight ? 'bg-white border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-white/5 border border-white/5'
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
                    isLight ? 'bg-white border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-white/5 border border-white/5'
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
                      isLight ? 'bg-white border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-white/5 border border-white/5'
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
            <div className={`border-t px-6 sm:px-8 py-4 rounded-b-3xl flex justify-end ${
              isLight ? 'border-amber-500/15 bg-amber-50/20' : 'border-white/10 bg-[#001020]'
            }`}>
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
        </div>
      )}
    </>
  );
}
