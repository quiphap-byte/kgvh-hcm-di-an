/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Compass, BookOpen, CalendarRange, Lock } from 'lucide-react';
import { Badge } from '../types';
import { useTheme } from '../context/ThemeContext';

interface BadgeCardProps {
  badge: Badge;
}

export default function BadgeCard({ badge }: BadgeCardProps) {
  const { theme } = useTheme();
  const isUnlocked = !!badge.unlockedAt;
  const isLight = theme === 'light';

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Compass':
        return <Compass className={isUnlocked ? (isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]') : (isLight ? 'text-slate-300' : 'text-white/30')} size={32} />;
      case 'BookOpen':
        return <BookOpen className={isUnlocked ? (isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]') : (isLight ? 'text-slate-300' : 'text-white/30')} size={32} />;
      case 'CalendarRange':
        return <CalendarRange className={isUnlocked ? (isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]') : (isLight ? 'text-slate-300' : 'text-white/30')} size={32} />;
      default:
        return <Compass className={isUnlocked ? (isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]') : (isLight ? 'text-slate-300' : 'text-white/30')} size={32} />;
    }
  };

  return (
    <div
      className={`relative group border rounded-2xl p-5 flex items-center gap-4 transition-all duration-300 ${
        isLight
          ? isUnlocked
            ? 'bg-white border-amber-500/20 shadow-md shadow-amber-900/5 hover:border-[#C41E3A]/40'
            : 'bg-stone-50 border-stone-200 opacity-60 hover:opacity-80'
          : isUnlocked
            ? 'bg-gradient-to-b from-[#00284d]/60 to-[#001529]/90 border-[#D4AF37]/40 shadow-[0_0_15px_rgba(212,175,55,0.1)] hover:border-[#D4AF37]/80 text-white'
            : 'bg-gradient-to-b from-[#00284d]/60 to-[#001529]/90 border-white/5 opacity-60 hover:opacity-80 text-white'
      }`}
    >
      <div
        className={`w-16 h-16 rounded-xl flex items-center justify-center border transition-all ${
          isUnlocked
            ? isLight
              ? 'bg-amber-50 border-amber-200 group-hover:scale-105'
              : 'bg-[#D4AF37]/10 border-[#D4AF37]/30 group-hover:scale-105'
            : isLight
              ? 'bg-stone-100 border-stone-200'
              : 'bg-white/5 border-white/10'
        }`}
      >
        {isUnlocked ? getIcon(badge.icon) : <Lock className={isLight ? "text-slate-300" : "text-white/20"} size={24} />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className={`font-bold text-sm sm:text-base ${isUnlocked ? (isLight ? 'text-slate-900' : 'text-white') : (isLight ? 'text-slate-400' : 'text-white/50')}`}>
            {badge.title}
          </h3>
          {isUnlocked && (
            <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
              isLight
                ? 'bg-red-50 text-red-600 border-red-100'
                : 'bg-[#D4AF37]/20 text-[#D4AF37] border-[#D4AF37]/30'
            }`}>
              Đã mở khóa
            </span>
          )}
        </div>
        <p className={`text-xs leading-relaxed mt-1 line-clamp-2 ${isLight ? 'text-slate-600' : 'text-white/50'}`}>
          {badge.description}
        </p>
        {isUnlocked && badge.unlockedAt && (
          <p className={`text-[10px] mt-1.5 italic ${
            isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]/60'
          }`}>
            Mở khóa lúc: {new Date(badge.unlockedAt).toLocaleDateString('vi-VN')}
          </p>
        )}
      </div>

      {/* Glow decorative beam if unlocked */}
      {isUnlocked && (
        <div className={`absolute -bottom-px left-1/4 right-1/4 h-px ${
          isLight
            ? 'bg-gradient-to-r from-transparent via-[#C41E3A]/40 to-transparent'
            : 'bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-transparent'
        }`}></div>
      )}
    </div>
  );
}
