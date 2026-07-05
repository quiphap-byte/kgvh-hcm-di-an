/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { getVideos } from '../data/db';
import { VideoItem } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Search, Play, Film, BookOpen, Music, X, Video } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function VideosPage() {
  const { theme } = useTheme();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const isLight = theme === 'light';

  const loadVideosData = () => {
    setVideos(getVideos());
  };

  useEffect(() => {
    loadVideosData();
    window.addEventListener('hcm-db-synced', loadVideosData);
    return () => window.removeEventListener('hcm-db-synced', loadVideosData);
  }, []);

  // Extract YouTube ID for embeds and high-quality thumbnails
  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const categories = ['Tất cả', 'Phim tư liệu', 'Kể chuyện về Bác', 'Bài hát về Bác'];

  const filteredVideos = videos.filter((video) => {
    const matchesCategory = selectedCategory === 'Tất cả' || video.category === selectedCategory;
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          video.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Phim tư liệu': return <Film size={16} />;
      case 'Kể chuyện về Bác': return <BookOpen size={16} />;
      case 'Bài hát về Bác': return <Music size={16} />;
      default: return <Video size={16} />;
    }
  };

  return (
    <div id="videos-page-container" className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 relative z-10">
      
      {/* Page Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <span className={`text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-full border ${
          isLight ? 'bg-red-50 border-red-200 text-[#C41E3A]' : 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#D4AF37]'
        }`}>
          Góc Tư Liệu Điện Ảnh
        </span>
        <h1 className={`text-3xl sm:text-4xl font-serif font-black tracking-tight ${
          isLight ? 'text-slate-900' : 'text-white'
        }`}>
          Thư viện Video về Bác Hồ
        </h1>
        <p className={`text-xs sm:text-sm leading-relaxed transition-colors ${
          isLight ? 'text-slate-700 font-medium' : 'text-white/60'
        }`}>
          Hệ thống lưu trữ và phát sóng những thước phim tài liệu lịch sử quý giá, những câu chuyện kể cảm động và những ca khúc bất hủ viết về cuộc đời cứu nước của Chủ tịch Hồ Chí Minh vĩ đại.
        </p>
      </div>

      {/* Control Bar: Search & Category Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                    isSelected
                      ? isLight
                        ? 'bg-[#C41E3A] border-[#C41E3A] text-white shadow-md shadow-red-950/20'
                        : 'bg-[#D4AF37] border-[#D4AF37] text-[#001020] font-black shadow-lg shadow-yellow-950/20'
                      : isLight
                        ? 'bg-[#FCFBF7] hover:bg-stone-50 text-slate-700 border-stone-200'
                        : 'bg-white/5 hover:bg-white/10 text-white/80 border-transparent'
                  }`}
                >
                  {getCategoryIcon(cat)}
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          {/* Search Inputs */}
          <div className="relative w-full md:w-80">
            <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${isLight ? 'text-slate-400' : 'text-white/40'}`} size={16} />
            <input
              type="text"
              placeholder="Tìm kiếm tiêu đề, nội dung video..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none border transition-all ${
                isLight
                  ? 'bg-[#FCFBF7] border-stone-200 text-slate-800 focus:border-[#C41E3A]/40'
                  : 'bg-white/5 border-transparent text-white focus:border-[#D4AF37]/40 focus:bg-white/10'
              }`}
            />
          </div>

        </div>
      </div>

      {/* Videos Grid */}
      {filteredVideos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredVideos.map((video) => {
            const ytId = getYouTubeId(video.youtubeUrl);
            const thumbUrl = ytId 
              ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
              : "https://images.unsplash.com/photo-1542204172-3c1f39f66b02?auto=format&fit=crop&q=80&w=600";

            return (
              <motion.div
                layout
                key={video.id}
                className={`group border rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-md ${
                  isLight
                    ? 'bg-[#FCFBF7] border-stone-200 hover:border-[#C41E3A]/30 hover:shadow-lg'
                    : 'bg-gradient-to-b from-[#002244] to-[#001020] border-white/10 hover:border-[#D4AF37]/40 hover:shadow-2xl'
                }`}
              >
                <div>
                  {/* Thumbnail Container */}
                  <div className="relative aspect-[16/9] overflow-hidden cursor-pointer" onClick={() => setActiveVideo(video)}>
                    <img
                      src={thumbUrl}
                      alt={video.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <div className={`p-3.5 rounded-full shadow-lg transform scale-90 group-hover:scale-100 transition-all ${
                        isLight ? 'bg-[#C41E3A] text-white' : 'bg-[#D4AF37] text-[#001020]'
                      }`}>
                        <Play size={20} fill="currentColor" />
                      </div>
                    </div>
                    
                    {/* Category Label Overlay */}
                    <div className="absolute top-3 left-3">
                      <span className={`text-[9px] uppercase font-black tracking-wider px-2 py-0.5 rounded shadow ${
                        isLight ? 'bg-[#FCFBF7] text-slate-800' : 'bg-[#001020] text-white'
                      }`}>
                        {video.category}
                      </span>
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-4 space-y-2">
                    <h3
                      onClick={() => setActiveVideo(video)}
                      className={`font-serif font-black text-sm leading-tight cursor-pointer hover:underline line-clamp-2 transition-all ${
                        isLight ? 'text-slate-900 hover:text-[#C41E3A]' : 'text-white hover:text-[#D4AF37]'
                      }`}
                    >
                      {video.title}
                    </h3>
                    <p className={`text-xs line-clamp-3 leading-relaxed ${isLight ? 'text-slate-600' : 'text-white/50'}`}>
                      {video.description}
                    </p>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="px-4 pb-4 pt-1">
                  <button
                    onClick={() => setActiveVideo(video)}
                    className={`w-full py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                      isLight
                        ? 'border-[#C41E3A]/40 text-[#C41E3A] hover:bg-[#C41E3A]/5 bg-transparent'
                        : 'border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37]/5 bg-transparent'
                    }`}
                  >
                    <span>XEM NGAY</span>
                    <Play size={12} fill="currentColor" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className={`text-center py-20 border rounded-3xl transition-all ${
          isLight ? 'bg-[#FCFBF7] border-stone-200 shadow-sm text-slate-400' : 'bg-[#001020] border-white/5 text-white/40'
        }`}>
          <Video className={`mx-auto mb-3 opacity-30`} size={48} />
          <p className="font-extrabold text-sm">Không tìm thấy video nào khớp với điều kiện tìm kiếm.</p>
        </div>
      )}

      {/* Video Theater Lightbox Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className={`w-full max-w-4xl rounded-3xl overflow-hidden border flex flex-col shadow-2xl ${
                isLight ? 'bg-[#FCFBF7] border-stone-200' : 'bg-[#001020] border-white/10'
              }`}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black/20">
                <div>
                  <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded tracking-widest ${
                    isLight ? 'bg-[#C41E3A]/15 text-[#C41E3A]' : 'bg-[#D4AF37]/15 text-[#D4AF37]'
                  }`}>
                    {activeVideo.category}
                  </span>
                  <h3 className={`text-base font-serif font-black mt-1 leading-snug line-clamp-1 ${isLight ? 'text-slate-950' : 'text-white'}`}>
                    {activeVideo.title}
                  </h3>
                </div>
                <button
                  onClick={() => setActiveVideo(null)}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white cursor-pointer transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Theater Video Player Screen */}
              <div className="relative aspect-[16/9] w-full bg-black">
                {(() => {
                  const id = getYouTubeId(activeVideo.youtubeUrl);
                  if (id) {
                    return (
                      <iframe
                        src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0`}
                        title={activeVideo.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full border-0"
                      ></iframe>
                    );
                  } else {
                    return (
                      <div className="absolute inset-0 flex items-center justify-center text-white/50 text-xs font-bold p-6">
                        Không thể phân giải ID YouTube. Đường dẫn: {activeVideo.youtubeUrl}
                      </div>
                    );
                  }
                })()}
              </div>

              {/* Video Information description footer */}
              <div className={`p-6 space-y-2 ${isLight ? 'bg-stone-50' : 'bg-[#000d1a]'}`}>
                <h4 className={`text-[10px] font-black uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                  Mô tả tư liệu lịch sử
                </h4>
                <p className={`text-xs leading-relaxed text-justify ${isLight ? 'text-slate-700 font-medium' : 'text-white/80'}`}>
                  {activeVideo.description}
                </p>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
