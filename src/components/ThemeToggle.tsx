/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-center cursor-pointer ${
        theme === 'light'
          ? 'bg-amber-100/80 border-amber-400 text-amber-600 hover:bg-amber-200/90 shadow-sm'
          : 'bg-[#001c38] border-[#D4AF37]/30 text-[#D4AF37] hover:bg-white/5 hover:text-white'
      }`}
      aria-label="Đổi giao diện"
      title={theme === 'light' ? 'Chuyển sang Giao diện Tối' : 'Chuyển sang Giao diện Sáng'}
    >
      <div className="relative w-5 h-5 flex items-center justify-center overflow-hidden">
        {theme === 'light' ? (
          <Sun className="w-5 h-5 animate-spin-slow text-amber-500" style={{ animationDuration: '8s' }} />
        ) : (
          <Moon className="w-5 h-5 text-[#D4AF37]" />
        )}
      </div>
    </button>
  );
}
