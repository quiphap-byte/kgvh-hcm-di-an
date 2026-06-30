/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useTheme } from '../context/ThemeContext';
import { Type } from 'lucide-react';

export default function AccessibilityControl() {
  const { theme, fontSize, setFontSize } = useTheme();
  const isLight = theme === 'light';

  return (
    <div className="relative flex items-center gap-2">
      {/* Font Size Group Widget */}
      <div className={`flex items-center rounded-xl border p-1 ${
        isLight ? 'bg-stone-50 border-stone-200' : 'bg-black/35 border-white/10'
      }`}>
        <div className={`p-1 text-slate-400 hidden sm:inline-block`} title="Cỡ chữ">
          <Type size={14} />
        </div>
        
        {/* Normal Font Size Button */}
        <button
          id="btn-font-normal"
          onClick={() => setFontSize('normal')}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            fontSize === 'normal'
              ? isLight
                ? 'bg-[#C41E3A] text-white'
                : 'bg-[#D4AF37] text-[#001020]'
              : isLight
                ? 'text-slate-600 hover:bg-stone-200'
                : 'text-white/70 hover:bg-white/5'
          }`}
          title="Cỡ chữ thường"
        >
          A
        </button>

        {/* Large Font Size Button */}
        <button
          id="btn-font-large"
          onClick={() => setFontSize('large')}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            fontSize === 'large'
              ? isLight
                ? 'bg-[#C41E3A] text-white font-extrabold'
                : 'bg-[#D4AF37] text-[#001020] font-extrabold'
              : isLight
                ? 'text-slate-600 hover:bg-stone-200'
                : 'text-white/70 hover:bg-white/5'
          }`}
          title="Cỡ chữ lớn (Người già & Trẻ em)"
        >
          A+
        </button>

        {/* Extra Large Font Size Button */}
        <button
          id="btn-font-extra-large"
          onClick={() => setFontSize('extra-large')}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            fontSize === 'extra-large'
              ? isLight
                ? 'bg-[#C41E3A] text-white font-black scale-105'
                : 'bg-[#D4AF37] text-[#001020] font-black scale-105'
              : isLight
                ? 'text-slate-600 hover:bg-stone-200'
                : 'text-white/70 hover:bg-white/5'
          }`}
          title="Cỡ chữ rất lớn (Kính lão hỗ trợ)"
        >
          A++
        </button>
      </div>
    </div>
  );
}

