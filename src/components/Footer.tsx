/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useTheme } from '../context/ThemeContext';

export default function Footer() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <footer className={`relative z-10 border-t transition-all duration-300 ${
      isLight 
        ? 'border-stone-200 bg-stone-50 text-slate-800' 
        : 'border-[#D4AF37]/20 bg-[#000a14] text-white'
    } py-6 px-4`}>
      <div className="max-w-7xl mx-auto text-center font-bold text-xs tracking-wider">
        Không gian văn hóa Hồ Chí Minh số - Phường Dĩ An
      </div>
    </footer>
  );
}
