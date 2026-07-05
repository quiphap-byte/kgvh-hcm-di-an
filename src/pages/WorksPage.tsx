/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getWorks } from '../data/db';
import { OutstandingWork } from '../types';
import WorkCard from '../components/WorkCard';
import { BookOpen, Sparkles, HelpCircle, ArrowRight, Library, Search } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function WorksPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [works, setWorks] = useState<OutstandingWork[]>([]);
  const [filter, setFilter] = useState<string>('Tất cả');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const loadWorksData = () => {
    // Load works (including drafts so admin can preview, but standard filters approved)
    const data = getWorks(true);
    setWorks(data);
  };

  useEffect(() => {
    loadWorksData();
    window.addEventListener('hcm-db-synced', loadWorksData);
    return () => window.removeEventListener('hcm-db-synced', loadWorksData);
  }, []);

  const categories = ['Tất cả', 'Chính luận', 'Thơ', 'Văn kiện', 'Lời kêu gọi', 'Di chúc'];
  const isLight = theme === 'light';

  // Filter & search logic
  const filteredWorks = works.filter((w) => {
    const matchesCategory = filter === 'Tất cả' || w.category === filter;
    const matchesSearch = w.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          w.shortDescription.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className={`relative min-h-screen pb-16 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
      isLight ? 'text-slate-800' : 'text-white'
    }`}>
      
      {/* Decorative background vectors */}
      <div className={`absolute top-0 right-1/4 w-[1px] h-full bg-gradient-to-b via-transparent to-transparent pointer-events-none ${
        isLight ? 'from-[#C41E3A]/10' : 'from-[#D4AF37]/10'
      }`}></div>

      {/* Title & Introductory Section */}
      <div className="max-w-7xl mx-auto pt-10 pb-6 text-center sm:text-left">
        <div className="flex items-center justify-center sm:justify-start gap-2 mb-1.5">
          <Library size={18} className={isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'} />
          <span className={`text-xs font-black uppercase tracking-widest ${isLight ? 'text-amber-800' : 'text-[#D4AF37]'}`}>Kệ sách di sản số 3D</span>
        </div>
        <h1 className={`text-3xl sm:text-4xl font-extrabold font-serif ${
          isLight ? 'text-[#C41E3A]' : 'text-white'
        }`}>
          Tác Phẩm Tiêu Biểu Của Chủ Tịch Hồ Chí Minh
        </h1>
        <p className={`text-sm max-w-2xl mt-2 leading-relaxed ${
          isLight ? 'text-slate-600' : 'text-white/60'
        }`}>
          Nghiên cứu kho tàng tác phẩm lý luận, chính trị, văn học nghệ thuật vĩ đại của Người. Mỗi tác phẩm mang tính thời đại vĩnh cửu, soi sáng con đường phát triển bền vững của Tổ quốc Việt Nam.
        </p>
      </div>

      {/* Control Filters & Search Bar */}
      <div className={`max-w-7xl mx-auto mb-8 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between border ${
        isLight ? 'bg-[#FCFBF7] border-amber-500/15 shadow-sm shadow-amber-900/5' : 'bg-[#001c38]/60 border border-white/10'
      }`}>
        {/* Category filter buttons */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-2 text-xs font-bold uppercase rounded-xl transition-all cursor-pointer border ${
                filter === cat
                  ? isLight
                    ? 'bg-[#C41E3A] text-white border-[#C41E3A]'
                    : 'bg-[#D4AF37] text-[#001529] border-[#D4AF37]'
                  : isLight
                    ? 'bg-stone-50 text-slate-700 border-stone-200 hover:bg-stone-100 hover:text-slate-950'
                    : 'bg-white/5 text-white/70 border border-white/5 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            placeholder="Tìm kiếm tác phẩm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full text-sm rounded-xl py-2 pl-9 pr-4 outline-none transition-all border ${
              isLight
                ? 'bg-stone-50 text-slate-800 border-stone-200 focus:border-[#C41E3A]/50 placeholder-slate-400'
                : 'bg-[#001020] text-white border border-white/10 focus:border-[#D4AF37]/50 placeholder-white/30'
            }`}
          />
          <Search className={`absolute left-3 top-2.5 ${isLight ? 'text-slate-400' : 'text-white/30'}`} size={16} />
        </div>
      </div>

      {/* Work Cards Grid */}
      <div className="max-w-7xl mx-auto mb-12">
        {filteredWorks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorks.map((work) => (
              <div key={work.id}>
                <WorkCard
                  work={work}
                  onUpdate={loadWorksData}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className={`text-center py-24 border rounded-3xl ${
            isLight ? 'bg-[#FCFBF7] border-amber-500/15 text-slate-500' : 'bg-[#001020] border border-white/5 text-white/40'
          }`}>
            <BookOpen className={`mx-auto mb-3 ${isLight ? 'text-slate-350' : 'text-white/10'}`} size={48} />
            <p>Không tìm thấy tác phẩm nào phù hợp với từ khóa hoặc danh mục lựa chọn.</p>
          </div>
        )}
      </div>

    </div>
  );
}
