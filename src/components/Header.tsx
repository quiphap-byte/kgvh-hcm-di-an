/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Landmark, Compass, BookOpen, Calendar, ShieldAlert, Video, Image, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from './ThemeToggle';
import AccessibilityControl from './AccessibilityControl';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { theme } = useTheme();
  const location = useLocation();

  const mainNavItems = [
    { to: '/', label: 'Trang chủ', icon: Landmark },
    { to: '/journey', label: 'Hành trình 30 năm', icon: Compass },
    { to: '/works', label: 'Tác phẩm tiêu biểu', icon: BookOpen },
    { to: '/events', label: 'Sự kiện & Câu nói', icon: Calendar },
  ];

  const mobileNavItems = [
    { to: '/', label: 'Trang chủ', icon: Landmark },
    { to: '/journey', label: 'Hành trình 30 năm', icon: Compass },
    { to: '/works', label: 'Tác phẩm tiêu biểu', icon: BookOpen },
    { to: '/events', label: 'Sự kiện & Câu nói', icon: Calendar },
    { to: '/videos', label: 'Thư viện Video', icon: Video },
    { to: '/gallery', label: 'Thư viện Ảnh', icon: Image },
    { to: '/admin', label: 'Trang Admin', icon: ShieldAlert, isAdmin: true },
  ];

  const isLight = theme === 'light';
  const isLibraryActive = location.pathname === '/videos' || location.pathname === '/gallery';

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
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? isLight
                          ? 'bg-[#D4AF37]/20 text-[#9E1B32] border border-[#D4AF37]/60 shadow-sm'
                          : 'bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40'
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

            {/* Dropdown for Thư viện (Videos & Gallery) */}
            <div 
              className="relative group"
              onMouseEnter={() => setIsDropdownOpen(true)}
              onMouseLeave={() => setIsDropdownOpen(false)}
            >
              <button
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isLibraryActive
                    ? isLight
                      ? 'bg-[#D4AF37]/20 text-[#9E1B32] border border-[#D4AF37]/60 shadow-sm'
                      : 'bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40'
                    : isLight
                      ? 'text-slate-700 hover:text-[#C41E3A] hover:bg-slate-100'
                      : 'text-white/80 hover:text-[#D4AF37] hover:bg-white/5'
                }`}
              >
                <Video size={14} />
                <span>Thư viện</span>
                <ChevronDown size={12} className="opacity-60 group-hover:rotate-180 transition-transform duration-300" />
              </button>
              
              {/* Dropdown Menu Panel */}
              <div className={`absolute top-full left-0 mt-1 w-48 rounded-2xl border p-2 shadow-xl transition-all duration-300 scale-95 opacity-0 pointer-events-none group-hover:scale-100 group-hover:opacity-100 group-hover:pointer-events-auto ${
                isLight 
                  ? 'bg-white border-[#D4AF37]/30 text-slate-800' 
                  : 'bg-[#001c38] border-white/10 text-white'
              }`}>
                <NavLink
                  to="/videos"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? isLight
                          ? 'bg-[#D4AF37]/20 text-[#9E1B32]'
                          : 'bg-[#D4AF37]/15 text-[#D4AF37]'
                        : isLight
                          ? 'text-slate-700 hover:bg-[#C41E3A]/5 hover:text-[#C41E3A]'
                          : 'text-white/80 hover:bg-white/5 hover:text-[#D4AF37]'
                    }`
                  }
                >
                  <Video size={14} />
                  <span>Thư viện Video</span>
                </NavLink>
                
                <NavLink
                  to="/gallery"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 mt-1 ${
                      isActive
                        ? isLight
                          ? 'bg-[#D4AF37]/20 text-[#9E1B32]'
                          : 'bg-[#D4AF37]/15 text-[#D4AF37]'
                        : isLight
                          ? 'text-slate-700 hover:bg-[#C41E3A]/5 hover:text-[#C41E3A]'
                          : 'text-white/80 hover:bg-white/5 hover:text-[#D4AF37]'
                    }`
                  }
                >
                  <Image size={14} />
                  <span>Thư viện Ảnh</span>
                </NavLink>
              </div>
            </div>

            {/* Accessibility & Theme Controls + Admin Link */}
            <div className="ml-2 pl-2 border-l border-slate-200 dark:border-white/10 flex items-center gap-2">
              <AccessibilityControl />
              <ThemeToggle />

              {/* Unique styled Admin button on the right */}
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 border ${
                    isActive
                      ? isLight
                        ? 'bg-red-50 text-[#C41E3A] border-red-300 shadow-sm'
                        : 'bg-red-950/50 text-[#C41E3A] border-[#C41E3A]/40'
                      : isLight
                        ? 'text-red-600 bg-red-50/50 hover:bg-red-50 border-red-100 hover:border-red-200'
                        : 'text-red-400 bg-red-950/20 hover:bg-red-950/40 border-red-900/30 hover:border-[#C41E3A]/30'
                  }`
                }
              >
                <ShieldAlert size={14} />
                <span>Trang Admin</span>
              </NavLink>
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
          {mobileNavItems.map((item) => {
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
