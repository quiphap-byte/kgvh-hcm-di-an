/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NavLink } from 'react-router-dom';
import { Menu, X, Landmark, Compass, BookOpen, Calendar, ShieldAlert, Video, Image } from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from './ThemeToggle';
import AccessibilityControl from './AccessibilityControl';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme } = useTheme();

  const navItems = [
    { to: '/', label: 'Trang chủ', icon: Landmark },
    { to: '/journey', label: 'Hành trình 30 năm', icon: Compass },
    { to: '/works', label: 'Tác phẩm tiêu biểu', icon: BookOpen },
    { to: '/events', label: 'Sự kiện & Câu nói', icon: Calendar },
    { to: '/videos', label: 'Thư viện Video', icon: Video },
    { to: '/gallery', label: 'Thư viện Ảnh', icon: Image },
    { to: '/admin', label: 'Trang Admin', icon: ShieldAlert, isAdmin: true },
  ];

  const isLight = theme === 'light';

  return (
    <header className={`relative z-50 border-b transition-all duration-300 ${
      isLight 
        ? 'border-[#D4AF37]/40 bg-white/95 backdrop-blur-md shadow-sm text-[#0e2238]' 
        : 'border-[#D4AF37]/30 bg-[#001529]/90 backdrop-blur-md text-white'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Brand */}
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 bg-[#C41E3A] rounded-full flex items-center justify-center border-2 border-[#D4AF37] shadow-lg group-hover:scale-105 transition-transform duration-300 flex-shrink-0">
              <span className="text-[#D4AF37] font-extrabold text-lg tracking-wider">HCM</span>
            </div>
            <div className="hidden sm:block flex-shrink-0 min-w-0">
              <h1 className="text-xs sm:text-sm md:text-base font-black tracking-wider text-[#C41E3A] dark:text-[#D4AF37] uppercase font-serif leading-none whitespace-nowrap">
                Không gian Văn hoá
              </h1>
              <p className={`text-[9px] sm:text-[10px] tracking-widest uppercase mt-0.5 font-bold whitespace-nowrap transition-colors ${
                isLight ? 'text-slate-500' : 'text-white/70'
              }`}>
                Hồ Chí Minh Số
              </p>
            </div>
          </NavLink>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? item.isAdmin 
                          ? isLight
                            ? 'bg-red-50 text-red-600 border border-red-200'
                            : 'bg-red-950/50 text-[#C41E3A] border border-[#C41E3A]/40'
                          : isLight
                            ? 'bg-[#D4AF37]/20 text-[#9E1B32] border border-[#D4AF37]/60 shadow-sm'
                            : 'bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40'
                        : item.isAdmin
                          ? isLight
                            ? 'text-slate-600 hover:text-red-600 hover:bg-red-50'
                            : 'text-white/60 hover:text-red-400 hover:bg-red-950/20'
                          : isLight
                            ? 'text-slate-700 hover:text-[#C41E3A] hover:bg-slate-100'
                            : 'text-white/80 hover:text-[#D4AF37] hover:bg-white/5'
                    }`
                  }
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            {/* Accessibility & Theme Controls */}
            <div className="ml-2 pl-2 border-l border-slate-200 dark:border-white/10 flex items-center gap-2">
              <AccessibilityControl />
              <ThemeToggle />
            </div>
          </nav>

          {/* Mobile Actions: Accessibility, Theme Toggle + Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <AccessibilityControl />
            <ThemeToggle />
            
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`p-2 rounded-xl transition-colors ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-white/80 hover:text-[#D4AF37] hover:bg-white/5'
              }`}
              aria-label="Toggle Menu"
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className={`lg:hidden border-b px-4 pt-2 pb-6 space-y-2 absolute top-20 left-0 w-full z-40 shadow-2xl animate-fade-in ${
          isLight 
            ? 'bg-white border-[#D4AF37]/30 text-slate-800' 
            : 'bg-[#001529] border-[#D4AF37]/20 text-white'
        }`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? item.isAdmin
                        ? isLight
                          ? 'bg-red-50 text-red-600 border border-red-200'
                          : 'bg-red-950/60 text-[#C41E3A] border border-[#C41E3A]/30'
                        : isLight
                          ? 'bg-[#D4AF37]/20 text-[#9E1B32] border border-[#D4AF37]/40'
                          : 'bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30'
                      : isLight
                        ? 'text-slate-700 hover:text-[#C41E3A] hover:bg-slate-100'
                        : 'text-white/80 hover:text-[#D4AF37] hover:bg-white/5'
                  }`
                }
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}
    </header>
  );
}
