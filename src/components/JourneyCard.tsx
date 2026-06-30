/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JourneyMilestone } from '../types';
import { Calendar, MapPin } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface JourneyCardProps {
  milestone: JourneyMilestone;
  onUpdate: () => void;
}

export default function JourneyCard({ milestone, onUpdate }: JourneyCardProps) {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div className={`border rounded-3xl overflow-hidden shadow-xl flex flex-col md:flex-row gap-6 p-6 sm:p-8 transition-all duration-300 ${
      isLight
        ? 'bg-white border-amber-500/20 shadow-amber-900/5 text-slate-800'
        : 'bg-gradient-to-b from-[#002244] to-[#001020] border border-white/10 text-white'
    }`}>
      
      {/* Image Gallery Column */}
      <div className="w-full md:w-1/3 flex-shrink-0">
        <div className={`relative rounded-2xl overflow-hidden aspect-[4/3] border group ${
          isLight ? 'border-amber-500/25' : 'border-white/10'
        }`}>
          <img
            src={milestone.image}
            alt={milestone.location}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 bg-[#C41E3A] border border-[#D4AF37]/50 text-white font-serif font-bold text-sm px-3 py-1 rounded-lg">
            Năm {milestone.year}
          </div>
        </div>
        
        {/* Quick details */}
        <div className="mt-4 space-y-2">
          <div className={`flex items-center gap-2 text-xs p-2.5 rounded-xl border transition-colors ${
            isLight
              ? 'text-slate-600 bg-stone-50 border-stone-200'
              : 'text-white/70 bg-white/5 border-white/5'
          }`}>
            <Calendar size={14} className={isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'} />
            <span className="font-semibold">Mốc thời gian:</span> {milestone.date}
          </div>
          <div className={`flex items-center gap-2 text-xs p-2.5 rounded-xl border transition-colors ${
            isLight
              ? 'text-slate-600 bg-stone-50 border-stone-200'
              : 'text-white/70 bg-white/5 border-white/5'
          }`}>
            <MapPin size={14} className={isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'} />
            <span className="font-semibold">Địa điểm:</span> {milestone.location}
          </div>
        </div>
      </div>

      {/* Content details Column */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap gap-2 mb-3">
            {milestone.chapter && (
              <span className="inline-block px-3 py-1 bg-[#C41E3A]/20 border border-[#C41E3A]/40 rounded-full text-[10px] text-[#C41E3A] dark:text-white uppercase tracking-wider font-extrabold">
                Chặng {milestone.chapter} / 10
              </span>
            )}
            {milestone.alias && (
              <span className={`inline-block px-3 py-1 border rounded-full text-[10px] uppercase tracking-wider font-bold ${
                isLight
                  ? 'bg-stone-100 border-stone-300 text-stone-600'
                  : 'bg-yellow-950/40 border border-[#D4AF37]/40 text-[#D4AF37]'
              }`}>
                Bí danh: {milestone.alias}
              </span>
            )}
          </div>
          
          <h2 className={`text-xl sm:text-2xl font-serif font-bold mb-3 transition-colors ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}>
            Hành trình tại {milestone.coordinates.name} ({milestone.year})
          </h2>

          <div className="space-y-4">
            <div>
              <h4 className={`text-xs uppercase tracking-wider font-bold mb-1 ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>Sự kiện lịch sử</h4>
              <p className={`text-sm leading-relaxed text-justify p-3 rounded-xl border transition-colors ${
                isLight
                  ? 'text-slate-700 bg-stone-50 border-stone-200'
                  : 'text-white/80 bg-white/5 border-white/5'
              }`}>
                {milestone.event}
              </p>
            </div>

            <div>
              <h4 className={`text-xs uppercase tracking-wider font-bold mb-1 ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>Ý nghĩa & Tác động</h4>
              <p className={`text-sm leading-relaxed text-justify italic transition-colors ${
                isLight ? 'text-slate-600' : 'text-white/70'
              }`}>
                {milestone.significance}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
