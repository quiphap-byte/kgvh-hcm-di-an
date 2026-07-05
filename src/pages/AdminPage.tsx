/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  getMilestones, saveMilestones, 
  getWorks, saveWorks, 
  getDailyEvents, saveDailyEvents, 
  getQuizzes, saveQuizzes,
  getVideos, saveVideos,
  getGallery, saveGallery,
  resetAllData 
} from '../data/db';
import { JourneyMilestone, OutstandingWork, DailyEvent, QuizQuestion, VideoItem, GalleryTimelineItem } from '../types';
import { 
  ShieldAlert, RefreshCw, Trash2, Edit3, Plus, Check, X, Search,
  Sparkles, FileText, HelpCircle, AudioLines, CheckCircle, 
  AlertTriangle, Calendar, Compass, BookOpen, Video, Image as ImageIcon
} from 'lucide-react';
import { resolveCoordinates } from '../utils/geocoding';
import { useTheme } from '../context/ThemeContext';

export default function AdminPage() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // Authentication state
  const [isAuthorized, setIsAuthorized] = useState<boolean>(() => {
    return localStorage.getItem('hcm_admin_logged_in') === 'true';
  });
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameInput === 'admin' && passwordInput === 'Ph@pneo141161') {
      setIsAuthorized(true);
      localStorage.setItem('hcm_admin_logged_in', 'true');
      setLoginError('');
    } else {
      setLoginError('Tài khoản hoặc mật khẩu không chính xác!');
    }
  };

  const handleLogout = () => {
    setIsAuthorized(false);
    localStorage.removeItem('hcm_admin_logged_in');
    setUsernameInput('');
    setPasswordInput('');
  };

  // Current tab
  const [activeTab, setActiveTab] = useState<'journey' | 'works' | 'events' | 'videos' | 'gallery'>('journey');

  // Database lists (including drafts)
  const [milestones, setMilestones] = useState<JourneyMilestone[]>([]);
  const [works, setWorks] = useState<OutstandingWork[]>([]);
  const [events, setEvents] = useState<DailyEvent[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [gallery, setGallery] = useState<GalleryTimelineItem[]>([]);

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState<boolean>(false);

  // Filter queries
  const [journeySearch, setJourneySearch] = useState<string>('');
  const [worksSearch, setWorksSearch] = useState<string>('');
  const [eventsSearch, setEventsSearch] = useState<string>('');
  const [videosSearch, setVideosSearch] = useState<string>('');
  const [gallerySearch, setGallerySearch] = useState<string>('');

  // Auto-scroll to top when starting edit or add
  useEffect(() => {
    if (editingId || isAddingNew) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [editingId, isAddingNew]);
  
  // Generic forms state (holds temporary edited values)
  const [milestoneForm, setMilestoneForm] = useState<Partial<JourneyMilestone>>({});
  const [workForm, setWorkForm] = useState<Partial<OutstandingWork>>({});
  const [eventForm, setEventForm] = useState<Partial<DailyEvent>>({});
  const [videoForm, setVideoForm] = useState<Partial<VideoItem>>({});
  const [galleryForm, setGalleryForm] = useState<Partial<GalleryTimelineItem>>({});

  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [isGeocoding, setIsGeocoding] = useState<boolean>(false);

  const handleAutoGeocode = async () => {
    const name = milestoneForm.coordinates?.name || milestoneForm.location?.split(',')[0];
    const fullLoc = milestoneForm.location;
    if (!name && !fullLoc) {
      alert("Vui lòng nhập Địa điểm đầy đủ hoặc Tọa độ tên để hệ thống định vị vệ tinh.");
      return;
    }
    setIsGeocoding(true);
    try {
      const coords = await resolveCoordinates(name || '', fullLoc || '');
      setMilestoneForm(prev => ({
        ...prev,
        coordinates: {
          ...prev.coordinates,
          name: name || prev.coordinates?.name || '',
          x: prev.coordinates?.x ?? 50,
          y: prev.coordinates?.y ?? 50,
          lat: coords.lat,
          lng: coords.lng
        } as any
      }));
      showFeedback(`Định vị thành công: Vĩ độ ${coords.lat}, Kinh độ ${coords.lng}!`);
    } catch (err) {
      console.error(err);
      alert("Không tìm thấy tọa độ địa danh này. Hãy thử nhập tên rõ ràng hơn.");
    } finally {
      setIsGeocoding(false);
    }
  };

  useEffect(() => {
    loadAllData();
    window.addEventListener('hcm-db-synced', loadAllData);
    return () => window.removeEventListener('hcm-db-synced', loadAllData);
  }, []);

  const loadAllData = () => {
    setMilestones(getMilestones(true));
    setWorks(getWorks(true));
    setEvents(getDailyEvents(true));
    setVideos(getVideos(true));
    setGallery(getGallery(true));
  };

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleResetData = () => {
    if (window.confirm("Bạn có chắc chắn muốn khôi phục toàn bộ cơ sở dữ liệu ban đầu? Mọi dữ liệu tự thêm hoặc bản nháp sẽ bị xóa.")) {
      resetAllData();
      loadAllData();
      showFeedback("Đã khôi phục dữ liệu ban đầu thành công!");
    }
  };

  const handleSaveVideo = () => {
    if (!videoForm.title || !videoForm.youtubeUrl || !videoForm.category) {
      alert("Vui lòng điền đầy đủ các thông tin: Tiêu đề, Link YouTube và Chuyên mục.");
      return;
    }
    
    let updated: VideoItem[];
    if (editingId) {
      updated = videos.map(v => v.id === editingId ? { ...v, ...videoForm } as VideoItem : v);
      showFeedback("Đã cập nhật thông tin video thành công!");
    } else {
      const newVideo: VideoItem = {
        id: `vid-${Date.now()}`,
        title: videoForm.title,
        description: videoForm.description || '',
        youtubeUrl: videoForm.youtubeUrl,
        category: videoForm.category,
        createdAt: new Date().toISOString(),
        status: 'approved'
      };
      updated = [newVideo, ...videos];
      showFeedback("Đã thêm video tư liệu mới thành công!");
    }
    
    saveVideos(updated);
    setVideos(updated);
    setEditingId(null);
    setIsAddingNew(false);
    setVideoForm({});
  };

  const handleDeleteVideo = (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa video tư liệu này không?")) {
      const updated = videos.filter(v => v.id !== id);
      saveVideos(updated);
      setVideos(updated);
      showFeedback("Đã xóa video tư liệu thành công!");
    }
  };

  // CRUD Milestones
  const handleAddMilestone = async () => {
    if (!milestoneForm.year || !milestoneForm.location || !milestoneForm.event) {
      alert("Vui lòng nhập đầy đủ Năm, Địa điểm và Sự kiện.");
      return;
    }
    setIsGeocoding(true);
    const name = milestoneForm.coordinates?.name || milestoneForm.location.split(',')[0];
    let lat = milestoneForm.coordinates?.lat;
    let lng = milestoneForm.coordinates?.lng;

    if (lat === undefined || lng === undefined) {
      const coords = await resolveCoordinates(name, milestoneForm.location);
      lat = coords.lat;
      lng = coords.lng;
    }

    const newMilestone: JourneyMilestone = {
      id: `m_custom_${Date.now()}`,
      year: Number(milestoneForm.year),
      date: milestoneForm.date || `${new Date().toLocaleDateString('vi-VN')}`,
      location: milestoneForm.location,
      event: milestoneForm.event,
      significance: milestoneForm.significance || "Đang nghiên cứu đánh giá ý nghĩa...",
      image: milestoneForm.image || "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=800&q=80",
      coordinates: {
        x: Number(milestoneForm.coordinates?.x || 50),
        y: Number(milestoneForm.coordinates?.y || 50),
        name: name,
        lat: lat,
        lng: lng,
      },
      status: 'approved',
    };

    const updated = [...milestones, newMilestone];
    saveMilestones(updated);
    setMilestones(updated);
    setIsAddingNew(false);
    setMilestoneForm({});
    setIsGeocoding(false);
    showFeedback("Thêm mốc hành trình mới và tự động định vị thành công!");
  };

  const handleSaveEditMilestone = async () => {
    setIsGeocoding(true);
    const name = milestoneForm.coordinates?.name || milestoneForm.location?.split(',')[0] || '';
    let lat = milestoneForm.coordinates?.lat;
    let lng = milestoneForm.coordinates?.lng;

    if (lat === undefined || lng === undefined) {
      const coords = await resolveCoordinates(name, milestoneForm.location || '');
      lat = coords.lat;
      lng = coords.lng;
    }

    const updated = milestones.map(m => {
      if (m.id === editingId) {
        return {
          ...m,
          ...milestoneForm,
          year: Number(milestoneForm.year),
          coordinates: {
            ...m.coordinates,
            x: Number(milestoneForm.coordinates?.x || m.coordinates.x),
            y: Number(milestoneForm.coordinates?.y || m.coordinates.y),
            name: name || m.coordinates.name,
            lat: lat,
            lng: lng,
          }
        };
      }
      return m;
    });
    saveMilestones(updated);
    setMilestones(updated);
    setEditingId(null);
    setMilestoneForm({});
    setIsGeocoding(false);
    showFeedback("Cập nhật mốc hành trình thành công!");
  };

  const handleDeleteMilestone = (id: string) => {
    if (window.confirm("Bạn có muốn xóa mốc hành trình này khỏi database?")) {
      const updated = milestones.filter(m => m.id !== id);
      saveMilestones(updated);
      setMilestones(updated);
      showFeedback("Đã xóa mốc hành trình!");
    }
  };

  // CRUD Works
  const handleAddWork = () => {
    const finalCategory = workForm.category || 'Chính luận';
    if (!workForm.title || !workForm.year || !finalCategory || !workForm.mainContent) {
      alert("Vui lòng điền đủ Tên tác phẩm, Năm sáng tác, Thể loại và Nội dung chính.");
      return;
    }
    const newWork: OutstandingWork = {
      id: `w_custom_${Date.now()}`,
      title: workForm.title,
      year: workForm.year,
      category: finalCategory as any,
      shortDescription: workForm.shortDescription || "Đang cập nhật tóm tắt ngắn...",
      context: workForm.context || "Đang cập nhật bối cảnh ra đời...",
      mainContent: workForm.mainContent,
      historicalValue: workForm.historicalValue || "Đang nghiên cứu đánh giá giá trị lịch sử...",
      ideologicalValue: workForm.ideologicalValue || "Đang nghiên cứu đánh giá tư tưởng...",
      reflectionQuestions: workForm.reflectionQuestions || "Bạn cảm nhận thế nào về tác phẩm này?",
      image: workForm.image || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
      stbookLink: workForm.stbookLink || "",
      status: 'approved',
    };

    const updated = [...works, newWork];
    saveWorks(updated);
    setWorks(updated);
    setIsAddingNew(false);
    setWorkForm({});
    showFeedback("Thêm tác phẩm mới thành công!");
  };

  const handleSaveEditWork = () => {
    const updated = works.map(w => {
      if (w.id === editingId) {
        return { ...w, ...workForm };
      }
      return w;
    });
    saveWorks(updated);
    setWorks(updated);
    setEditingId(null);
    setWorkForm({});
    showFeedback("Cập nhật tác phẩm thành công!");
  };

  const handleDeleteWork = (id: string) => {
    if (window.confirm("Bạn có muốn xóa tác phẩm này?")) {
      const updated = works.filter(w => w.id !== id);
      saveWorks(updated);
      setWorks(updated);
      showFeedback("Đã xóa tác phẩm!");
    }
  };

  // CRUD Events
  const handleAddEvent = () => {
    if (!eventForm.title || !eventForm.day || !eventForm.month || !eventForm.event) {
      alert("Vui lòng điền đủ Tiêu đề sự kiện, Ngày, Tháng và Mô tả chi tiết.");
      return;
    }
    const newEvent: DailyEvent = {
      id: `e_custom_${Date.now()}`,
      day: Number(eventForm.day),
      month: Number(eventForm.month),
      year: eventForm.year || "",
      title: eventForm.title,
      event: eventForm.event,
      quote: eventForm.quote || "",
      reflection: eventForm.reflection || "Suy ngẫm về sự cống hiến cách mạng ngày hôm nay.",
      imageUrl: eventForm.imageUrl || "",
      imageCaption: eventForm.imageCaption || "",
      status: 'approved',
    };

    const updated = [...events, newEvent];
    saveDailyEvents(updated);
    setEvents(updated);
    setIsAddingNew(false);
    setEventForm({});
    showFeedback("Thêm sự kiện ngày thành công!");
  };

  const handleSaveEditEvent = () => {
    const updated = events.map(e => {
      if (e.id === editingId) {
        return {
          ...e,
          ...eventForm,
          day: Number(eventForm.day),
          month: Number(eventForm.month)
        };
      }
      return e;
    });
    saveDailyEvents(updated);
    setEvents(updated);
    setEditingId(null);
    setEventForm({});
    showFeedback("Cập nhật sự kiện thành công!");
  };

  const handleDeleteEvent = (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa sự kiện ngày này?")) {
      const updated = events.filter(e => e.id !== id);
      saveDailyEvents(updated);
      setEvents(updated);
      showFeedback("Đã xóa sự kiện!");
    }
  };

  // CRUD Gallery
  const handleAddGallery = () => {
    if (!galleryForm.title || !galleryForm.year || !galleryForm.imageUrl || !galleryForm.period) {
      alert("Vui lòng điền đầy đủ Tiêu đề, Năm, Giai đoạn lịch sử và Link ảnh hiển thị.");
      return;
    }
    const newGalleryItem: GalleryTimelineItem = {
      id: `g_custom_${Date.now()}`,
      year: galleryForm.year,
      title: galleryForm.title,
      description: galleryForm.description || "Đang cập nhật bối cảnh lịch sử...",
      imageUrl: galleryForm.imageUrl,
      period: galleryForm.period,
      status: galleryForm.status || 'approved',
      createdAt: new Date().toISOString()
    };

    const updated = [newGalleryItem, ...gallery];
    saveGallery(updated);
    setGallery(updated);
    setIsAddingNew(false);
    setGalleryForm({});
    showFeedback("Thêm tư liệu ảnh timeline mới thành công!");
  };

  const handleSaveEditGallery = () => {
    if (!galleryForm.title || !galleryForm.year || !galleryForm.imageUrl || !galleryForm.period) {
      alert("Vui lòng điền đầy đủ Tiêu đề, Năm, Giai đoạn lịch sử và Link ảnh hiển thị.");
      return;
    }
    const updated = gallery.map(item => {
      if (item.id === editingId) {
        return { ...item, ...galleryForm } as GalleryTimelineItem;
      }
      return item;
    });
    saveGallery(updated);
    setGallery(updated);
    setEditingId(null);
    setGalleryForm({});
    showFeedback("Cập nhật thông tin ảnh tư liệu thành công!");
  };

  const handleDeleteGallery = (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa ảnh tư liệu này?")) {
      const updated = gallery.filter(item => item.id !== id);
      saveGallery(updated);
      setGallery(updated);
      showFeedback("Đã xóa ảnh tư liệu thành công!");
    }
  };



  if (!isAuthorized) {
    return (
      <div className={`relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isLight ? 'text-slate-800' : 'text-white'
      }`}>
        <div className={`w-full max-w-md p-8 rounded-3xl border shadow-2xl transition-all duration-300 ${
          isLight
            ? 'bg-white border-amber-500/25 text-slate-800 shadow-stone-200/50'
            : 'bg-[#001830] border-white/10 text-white shadow-black/80'
        }`}>
          <div className="flex flex-col items-center text-center mb-8">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
              isLight ? 'bg-red-50 border border-red-200' : 'bg-[#C41E3A]/20 border border-[#C41E3A]'
            }`}>
              <ShieldAlert className="text-[#C41E3A]" size={36} />
            </div>
            <h1 className="text-2xl font-serif font-black tracking-wide">Đăng nhập Quản trị</h1>
            <p className={`text-xs mt-1.5 font-semibold ${isLight ? 'text-slate-500' : 'text-[#D4AF37]'}`}>
              Không gian Văn hoá Hồ Chí Minh Số
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {loginError && (
              <div className="p-3.5 rounded-xl text-xs font-bold bg-red-500/10 border border-red-500/20 text-red-500 text-center">
                ⚠ {loginError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className={`text-[10px] font-extrabold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                Tài khoản quản trị (ID)
              </label>
              <input
                type="text"
                required
                placeholder="Nhập tên đăng nhập..."
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className={`w-full p-3 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                  isLight
                    ? 'bg-stone-50 border-stone-200 text-slate-800 focus:border-[#C41E3A] focus:bg-white'
                    : 'bg-[#001020] border-white/10 text-white focus:border-[#D4AF37]'
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className={`text-[10px] font-extrabold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                Mật khẩu (Password)
              </label>
              <input
                type="password"
                required
                placeholder="Nhập mật khẩu..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className={`w-full p-3 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                  isLight
                    ? 'bg-stone-50 border-stone-200 text-slate-800 focus:border-[#C41E3A] focus:bg-white'
                    : 'bg-[#001020] border-white/10 text-white focus:border-[#D4AF37]'
                }`}
              />
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center gap-2 shadow-md ${
                isLight
                  ? 'bg-[#C41E3A] hover:bg-[#A31830] text-white shadow-[#C41E3A]/20'
                  : 'bg-[#D4AF37] hover:bg-[#ffe180] text-[#001529] shadow-[#D4AF37]/10'
              }`}
            >
              <span>Xác thực & Đăng nhập</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative min-h-screen pb-16 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
      isLight ? 'text-slate-800' : 'text-white'
    }`}>
      <div className="max-w-6xl mx-auto pt-10">
        
        {/* Admin Header Cover */}
        <div className={`border rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6 mb-8 relative transition-all duration-300 ${
          isLight 
            ? 'bg-white border-amber-500/25 shadow-amber-900/5' 
            : 'bg-gradient-to-r from-[#002244] to-[#001020] border border-[#D4AF37]/40'
        }`}>
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
              isLight ? 'bg-red-50 border border-red-200' : 'bg-[#C41E3A]/20 border border-[#C41E3A]'
            }`}>
              <ShieldAlert className="text-[#C41E3A]" size={32} />
            </div>
            <div>
              <h1 className={`text-2xl sm:text-3xl font-serif font-black ${isLight ? 'text-[#C41E3A]' : 'text-white'}`}>Bảng Quản Trị Hệ Thống</h1>
              <p className={`text-xs sm:text-sm font-semibold mt-0.5 ${isLight ? 'text-slate-600' : 'text-[#D4AF37]'}`}>Không gian Văn hoá Hồ Chí Minh Số</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleResetData}
              className={`px-5 py-3 rounded-xl text-xs font-bold uppercase flex items-center gap-2 transition-all cursor-pointer border ${
                isLight
                  ? 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-slate-700'
                  : 'bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-[#D4AF37]/50'
              }`}
            >
              <RefreshCw size={14} />
              <span>Reset dữ liệu gốc</span>
            </button>

            <button
              onClick={handleLogout}
              className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer border ${
                isLight
                  ? 'bg-red-50 hover:bg-red-100 border-red-200 text-red-600'
                  : 'bg-[#C41E3A]/10 hover:bg-[#C41E3A]/20 text-[#C41E3A] border-[#C41E3A]/25'
              }`}
            >
              <X size={14} />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>

        {feedbackMsg && (
          <div className={`border text-xs font-bold p-3 rounded-2xl mb-6 text-center animate-pulse ${
            isLight ? 'bg-amber-50 border-amber-300 text-[#C41E3A]' : 'bg-[#D4AF37]/20 border border-[#D4AF37]'
          }`}>
            ✓ {feedbackMsg}
          </div>
        )}

        {/* Tab Controls */}
        <div className={`flex flex-wrap gap-2 border-b pb-4 mb-6 transition-colors ${
          isLight ? 'border-stone-150' : 'border-white/10'
        }`}>


          <button
            onClick={() => { setActiveTab('journey'); setIsAddingNew(false); setEditingId(null); }}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer border flex items-center gap-2 transition-all ${
              activeTab === 'journey'
                ? isLight
                  ? 'bg-[#C41E3A] text-white border-[#C41E3A] shadow-md'
                  : 'bg-[#D4AF37] text-[#001529] border-[#D4AF37]'
                : isLight
                  ? 'bg-white text-slate-600 border-stone-200 hover:bg-stone-50'
                  : 'bg-white/5 text-white/70 border-transparent hover:bg-white/10'
            }`}
          >
            <Compass size={14} />
            <span>Mốc Hành Trình ({milestones.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('works'); setIsAddingNew(false); setEditingId(null); }}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer border flex items-center gap-2 transition-all ${
              activeTab === 'works'
                ? isLight
                  ? 'bg-[#C41E3A] text-white border-[#C41E3A] shadow-md'
                  : 'bg-[#D4AF37] text-[#001529] border-[#D4AF37]'
                : isLight
                  ? 'bg-white text-slate-600 border-stone-200 hover:bg-stone-50'
                  : 'bg-white/5 text-white/70 border-transparent hover:bg-white/10'
            }`}
          >
            <BookOpen size={14} />
            <span>Tác Phẩm Tiêu Biểu ({works.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('events'); setIsAddingNew(false); setEditingId(null); }}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer border flex items-center gap-2 transition-all ${
              activeTab === 'events'
                ? isLight
                  ? 'bg-[#C41E3A] text-white border-[#C41E3A] shadow-md'
                  : 'bg-[#D4AF37] text-[#001529] border-[#D4AF37]'
                : isLight
                  ? 'bg-white text-slate-600 border-stone-200 hover:bg-stone-50'
                  : 'bg-white/5 text-white/70 border-transparent hover:bg-white/10'
            }`}
          >
            <Calendar size={14} />
            <span>Sự Kiện Theo Ngày ({events.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('videos'); setIsAddingNew(false); setEditingId(null); }}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer border flex items-center gap-2 transition-all ${
              activeTab === 'videos'
                ? isLight
                  ? 'bg-[#C41E3A] text-white border-[#C41E3A] shadow-md'
                  : 'bg-[#D4AF37] text-[#001529] border-[#D4AF37]'
                : isLight
                  ? 'bg-white text-slate-600 border-stone-200 hover:bg-stone-50'
                  : 'bg-white/5 text-white/70 border-transparent hover:bg-white/10'
            }`}
          >
            <Video size={14} />
            <span>Thư Viện Video ({videos.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('gallery'); setIsAddingNew(false); setEditingId(null); }}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer border flex items-center gap-2 transition-all ${
              activeTab === 'gallery'
                ? isLight
                  ? 'bg-[#C41E3A] text-white border-[#C41E3A] shadow-md'
                  : 'bg-[#D4AF37] text-[#001529] border-[#D4AF37]'
                : isLight
                  ? 'bg-white text-slate-600 border-stone-200 hover:bg-stone-50'
                  : 'bg-white/5 text-white/70 border-transparent hover:bg-white/10'
            }`}
          >
            <ImageIcon size={14} />
            <span>Thư Viện Ảnh Timeline ({gallery.length})</span>
          </button>
        </div>

        {/* TAB 2: MILESTONES CRUD EDITOR */}
        {activeTab === 'journey' && (
          <div className="space-y-6">
            <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all ${
              isLight ? 'bg-amber-50/50 border-amber-200' : 'bg-[#001c38]/60 border border-white/5'
            }`}>
              <div>
                <h3 className={`text-sm font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>Danh sách Mốc hành trình 1911-1941</h3>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/50'}`}>Quản lý sơ đồ các điểm dừng chân cứu nước của Bác.</p>
              </div>
              {!isAddingNew && !editingId && (
                <button
                  onClick={() => { setIsAddingNew(true); setMilestoneForm({}); }}
                  className={`px-4 py-2 font-black rounded-xl text-xs uppercase tracking-wider flex items-center gap-1 cursor-pointer shadow-md ${
                    isLight ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white' : 'bg-[#D4AF37] text-[#001529]'
                  }`}
                >
                  <Plus size={14} />
                  <span>Thêm mốc mới</span>
                </button>
              )}
            </div>

            {/* Form Editor for adding / editing */}
            {(isAddingNew || editingId) && (
              <div className={`border rounded-3xl p-6 space-y-4 shadow-xl transition-all ${
                isLight ? 'bg-white border-amber-500/25 text-slate-800' : 'bg-[#002244] border border-[#D4AF37]/40 text-white'
              }`}>
                <h4 className={`text-base font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
                  {editingId ? "Cập nhật mốc hành trình" : "Thêm mốc hành trình mới"}
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Năm (Ví dụ: 1911)</label>
                    <input
                      type="number"
                      value={milestoneForm.year || ''}
                      onChange={(e) => setMilestoneForm({ ...milestoneForm, year: Number(e.target.value) })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Ngày diễn ra (Ví dụ: 05/06/1911)</label>
                    <input
                      type="text"
                      value={milestoneForm.date || ''}
                      onChange={(e) => setMilestoneForm({ ...milestoneForm, date: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Tọa độ tên (Ví dụ: Sài Gòn)</label>
                    <input
                      type="text"
                      value={milestoneForm.coordinates?.name || ''}
                      onChange={(e) => setMilestoneForm({ 
                        ...milestoneForm, 
                        coordinates: { ...milestoneForm.coordinates, name: e.target.value } as any 
                      })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Địa điểm đầy đủ (Ví dụ: Bến Nhà Rồng, Sài Gòn)</label>
                    <input
                      type="text"
                      value={milestoneForm.location || ''}
                      onChange={(e) => setMilestoneForm({ ...milestoneForm, location: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Ảnh bìa (URL)</label>
                    <input
                      type="text"
                      value={milestoneForm.image || ''}
                      onChange={(e) => setMilestoneForm({ ...milestoneForm, image: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Vĩ độ (Latitude) - Hệ thống tự động tìm kiếm</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="Ví dụ: 10.7716"
                      value={milestoneForm.coordinates?.lat ?? ''}
                      onChange={(e) => setMilestoneForm({ 
                        ...milestoneForm, 
                        coordinates: { ...milestoneForm.coordinates, lat: e.target.value === '' ? undefined : Number(e.target.value) } as any 
                      })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Kinh độ (Longitude) - Hệ thống tự động tìm kiếm</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="Ví dụ: 106.7067"
                      value={milestoneForm.coordinates?.lng ?? ''}
                      onChange={(e) => setMilestoneForm({ 
                        ...milestoneForm, 
                        coordinates: { ...milestoneForm.coordinates, lng: e.target.value === '' ? undefined : Number(e.target.value) } as any 
                      })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={handleAutoGeocode}
                    disabled={isGeocoding}
                    className={`px-4 py-2 font-black rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                      isLight ? 'bg-cyan-600 text-white hover:bg-cyan-700 shadow-sm' : 'bg-[#D4AF37] hover:bg-yellow-400 text-[#001529]'
                    }`}
                  >
                    {isGeocoding ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Compass size={14} />
                    )}
                    <span>Tự động định vị bản đồ số</span>
                  </button>
                  <p className={`text-[11px] italic ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
                    Chỉ cần nhập tên địa danh (Ví dụ: London, Sài Gòn, Moscow) rồi bấm nút này, mốc sẽ tự cắm đúng trên bản đồ thực tế!
                  </p>
                </div>

                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Chi tiết sự kiện chính</label>
                  <textarea
                    value={milestoneForm.event || ''}
                    rows={3}
                    onChange={(e) => setMilestoneForm({ ...milestoneForm, event: e.target.value })}
                    className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                      isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Ý nghĩa lịch sử</label>
                  <textarea
                    value={milestoneForm.significance || ''}
                    rows={2}
                    onChange={(e) => setMilestoneForm({ ...milestoneForm, significance: e.target.value })}
                    className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                      isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                    }`}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => { setIsAddingNew(false); setEditingId(null); setMilestoneForm({}); }}
                    className={`px-4 py-2 border rounded-xl text-xs font-bold ${
                      isLight ? 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-slate-700' : 'bg-white/5 border border-white/10 text-white'
                    }`}
                  >
                    Hủy
                  </button>
                  <button
                    onClick={editingId ? handleSaveEditMilestone : handleAddMilestone}
                    disabled={isGeocoding}
                    className={`px-5 py-2 font-black rounded-xl text-xs uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                      isLight ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-sm' : 'bg-[#D4AF37] hover:bg-yellow-400 text-[#001529]'
                    }`}
                  >
                    {isGeocoding ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Check size={14} />
                    )}
                    <span>Lưu thông tin</span>
                  </button>
                </div>
              </div>
            )}

            {/* Search Box */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400 pointer-events-none">
                <Search size={15} />
              </span>
              <input
                type="text"
                value={journeySearch}
                onChange={(e) => setJourneySearch(e.target.value)}
                placeholder="Tìm kiếm mốc hành trình theo năm, địa điểm, sự kiện chính..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                  isLight
                    ? 'bg-white border-stone-200 text-slate-800 placeholder-stone-400 focus:border-[#C41E3A]'
                    : 'bg-[#001020] border-white/10 text-white placeholder-white/30 focus:border-[#D4AF37]'
                }`}
              />
            </div>

            {/* List Table */}
            {(() => {
              const filtered = milestones.filter(m => {
                const q = journeySearch.toLowerCase().trim();
                if (!q) return true;
                return (
                  m.year.toString().includes(q) ||
                  m.location.toLowerCase().includes(q) ||
                  m.event.toLowerCase().includes(q) ||
                  (m.coordinates?.name && m.coordinates.name.toLowerCase().includes(q)) ||
                  (m.significance && m.significance.toLowerCase().includes(q))
                );
              });

              return (
                <div className={`border rounded-2xl overflow-x-auto shadow-sm transition-all ${
                  isLight ? 'bg-white border-stone-200' : 'bg-[#001020] border border-white/10'
                }`}>
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className={`border-b font-bold uppercase transition-colors ${
                        isLight ? 'border-stone-200 bg-stone-50 text-[#C41E3A]' : 'border-white/10 bg-[#001c38]/50 text-[#D4AF37]'
                      }`}>
                        <th className="p-4">Năm</th>
                        <th className="p-4">Tọa độ</th>
                        <th className="p-4">Địa điểm</th>
                        <th className="p-4">Sự kiện chính</th>
                        <th className="p-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length > 0 ? (
                        filtered.map((m) => (
                          <tr key={m.id} className={`border-b transition-colors ${
                            isLight ? 'border-stone-100 hover:bg-stone-50/50' : 'border-white/5 hover:bg-white/5'
                          }`}>
                            <td className="p-4 font-black">{m.year}</td>
                            <td className="p-4">
                              <span className={`font-bold ${isLight ? 'text-slate-800' : 'text-white'}`}>{m.coordinates.name}</span>
                              {m.coordinates.lat !== undefined && m.coordinates.lng !== undefined ? (
                                <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                                  {m.coordinates.lat.toFixed(4)}, {m.coordinates.lng.toFixed(4)}
                                </div>
                              ) : (
                                <div className="text-[10px] text-yellow-500/60 mt-0.5 italic">
                                  Chưa cắm mốc vệ tinh
                                </div>
                              )}
                            </td>
                            <td className="p-4 font-semibold">{m.location}</td>
                            <td className={`p-4 max-w-xs truncate ${isLight ? 'text-slate-600' : 'text-white/60'}`}>{m.event}</td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => { setEditingId(m.id); setMilestoneForm(m); }}
                                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                                    isLight ? 'bg-stone-100 hover:bg-stone-200 text-slate-700' : 'bg-white/5 hover:bg-white/10 text-white'
                                  }`}
                                  title="Sửa"
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteMilestone(m.id)}
                                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                                    isLight ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-red-950/40 text-red-400 hover:bg-red-900/40'
                                  }`}
                                  title="Xóa"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-stone-400 font-bold">
                            Không tìm thấy mốc hành trình phù hợp với từ khóa tìm kiếm.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 3: WORKS CRUD EDITOR */}
        {activeTab === 'works' && (
          <div className="space-y-6">
            <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all ${
              isLight ? 'bg-amber-50/50 border-amber-200' : 'bg-[#001c38]/60 border border-white/5'
            }`}>
              <div>
                <h3 className={`text-sm font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>Danh sách Tác phẩm</h3>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/50'}`}>Quản lý thông tin thư viện văn kiện và thi ca di sản.</p>
              </div>
              {!isAddingNew && !editingId && (
                <button
                  onClick={() => { setIsAddingNew(true); setWorkForm({ category: 'Chính luận' }); }}
                  className={`px-4 py-2 font-black rounded-xl text-xs uppercase tracking-wider flex items-center gap-1 cursor-pointer shadow-md ${
                    isLight ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white' : 'bg-[#D4AF37] text-[#001529]'
                  }`}
                >
                  <Plus size={14} />
                  <span>Thêm tác phẩm</span>
                </button>
              )}
            </div>

            {/* Form Editor for adding / editing */}
            {(isAddingNew || editingId) && (
              <div className={`border rounded-3xl p-6 space-y-4 shadow-xl transition-all ${
                isLight ? 'bg-white border-amber-500/25 text-slate-800' : 'bg-[#002244] border border-[#D4AF37]/40 text-white'
              }`}>
                <h4 className={`text-base font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
                  {editingId ? "Cập nhật tác phẩm" : "Thêm tác phẩm mới"}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Tên tác phẩm</label>
                    <input
                      type="text"
                      value={workForm.title || ''}
                      onChange={(e) => setWorkForm({ ...workForm, title: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Thể loại</label>
                    <select
                      value={workForm.category || 'Chính luận'}
                      onChange={(e) => setWorkForm({ ...workForm, category: e.target.value as any })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    >
                      <option value="Chính luận">Chính luận</option>
                      <option value="Thơ">Thơ</option>
                      <option value="Văn kiện">Văn kiện</option>
                      <option value="Lời kêu gọi">Lời kêu gọi</option>
                      <option value="Di chúc">Di chúc</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Năm sáng tác (Ví dụ: 1925 hoặc 1942 - 1943)</label>
                    <input
                      type="text"
                      value={workForm.year || ''}
                      onChange={(e) => setWorkForm({ ...workForm, year: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>URL ảnh đại diện</label>
                    <input
                      type="text"
                      value={workForm.image || ''}
                      onChange={(e) => setWorkForm({ ...workForm, image: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Tóm tắt ngắn gọn</label>
                  <input
                    type="text"
                    value={workForm.shortDescription || ''}
                    onChange={(e) => setWorkForm({ ...workForm, shortDescription: e.target.value })}
                    className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                      isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Link đọc sách online (Ví dụ: tại stbook.vn hoặc Thư viện số)</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: https://stbook.vn/hochiminh"
                    value={workForm.stbookLink || ''}
                    onChange={(e) => setWorkForm({ ...workForm, stbookLink: e.target.value })}
                    className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                      isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Bối cảnh ra đời</label>
                    <textarea
                      value={workForm.context || ''}
                      rows={3}
                      onChange={(e) => setWorkForm({ ...workForm, context: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Nội dung cốt lõi</label>
                    <textarea
                      value={workForm.mainContent || ''}
                      rows={3}
                      onChange={(e) => setWorkForm({ ...workForm, mainContent: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Giá trị lịch sử</label>
                    <textarea
                      value={workForm.historicalValue || ''}
                      rows={2}
                      onChange={(e) => setWorkForm({ ...workForm, historicalValue: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Giá trị tư tưởng</label>
                    <textarea
                      value={workForm.ideologicalValue || ''}
                      rows={2}
                      onChange={(e) => setWorkForm({ ...workForm, ideologicalValue: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => { setIsAddingNew(false); setEditingId(null); setWorkForm({}); }}
                    className={`px-4 py-2 border rounded-xl text-xs font-bold ${
                      isLight ? 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-slate-700' : 'bg-white/5 border border-white/10 text-white'
                    }`}
                  >
                    Hủy
                  </button>
                  <button
                    onClick={editingId ? handleSaveEditWork : handleAddWork}
                    className={`px-5 py-2 font-black rounded-xl text-xs uppercase flex items-center gap-1.5 cursor-pointer ${
                      isLight ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-sm' : 'bg-[#D4AF37] text-[#001529]'
                    }`}
                  >
                    <Check size={14} />
                    <span>Lưu thông tin</span>
                  </button>
                </div>
              </div>
            )}

            {/* Search Box */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400 pointer-events-none">
                <Search size={15} />
              </span>
              <input
                type="text"
                value={worksSearch}
                onChange={(e) => setWorksSearch(e.target.value)}
                placeholder="Tìm kiếm tác phẩm theo tên, thể loại, năm sáng tác, nội dung..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                  isLight
                    ? 'bg-white border-stone-200 text-slate-800 placeholder-stone-400 focus:border-[#C41E3A]'
                    : 'bg-[#001020] border-white/10 text-white placeholder-white/30 focus:border-[#D4AF37]'
                }`}
              />
            </div>

            {/* Works List Table */}
            {(() => {
              const filtered = works.filter(w => {
                const q = worksSearch.toLowerCase().trim();
                if (!q) return true;
                return (
                  w.title.toLowerCase().includes(q) ||
                  w.category.toLowerCase().includes(q) ||
                  w.year.toLowerCase().includes(q) ||
                  w.shortDescription.toLowerCase().includes(q) ||
                  w.mainContent.toLowerCase().includes(q) ||
                  (w.historicalValue && w.historicalValue.toLowerCase().includes(q)) ||
                  (w.ideologicalValue && w.ideologicalValue.toLowerCase().includes(q))
                );
              });

              return (
                <div className={`border rounded-2xl overflow-x-auto shadow-sm transition-all ${
                  isLight ? 'bg-white border-stone-200' : 'bg-[#001020] border border-white/10'
                }`}>
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className={`border-b font-bold uppercase transition-colors ${
                        isLight ? 'border-stone-200 bg-stone-50 text-[#C41E3A]' : 'border-white/10 bg-[#001c38]/50 text-[#D4AF37]'
                      }`}>
                        <th className="p-4">Tác phẩm</th>
                        <th className="p-4">Thể loại</th>
                        <th className="p-4">Năm</th>
                        <th className="p-4">Tóm tắt ngắn</th>
                        <th className="p-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length > 0 ? (
                        filtered.map((w) => (
                          <tr key={w.id} className={`border-b transition-colors ${
                            isLight ? 'border-stone-100 hover:bg-stone-50/50' : 'border-white/5 hover:bg-white/5'
                          }`}>
                            <td className={`p-4 font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>{w.title}</td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                isLight 
                                  ? 'bg-red-50 text-[#C41E3A] border-red-200' 
                                  : 'bg-red-950/40 text-red-300 border border-red-900/35'
                              }`}>
                                {w.category}
                              </span>
                            </td>
                            <td className={`p-4 ${isLight ? 'text-slate-700 font-medium' : 'text-white/70'}`}>{w.year}</td>
                            <td className={`p-4 max-w-xs truncate ${isLight ? 'text-slate-600' : 'text-white/50'}`}>{w.shortDescription}</td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => { setEditingId(w.id); setWorkForm(w); }}
                                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                                    isLight ? 'bg-stone-100 hover:bg-stone-200 text-slate-700' : 'bg-white/5 hover:bg-white/10 text-white'
                                  }`}
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteWork(w.id)}
                                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                                    isLight ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-red-950/40 text-red-400 hover:bg-red-900/40'
                                  }`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-stone-400 font-bold">
                            Không tìm thấy tác phẩm phù hợp với từ khóa tìm kiếm.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 4: DAILY EVENTS CRUD EDITOR */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all ${
              isLight ? 'bg-amber-50/50 border-amber-200' : 'bg-[#001c38]/60 border border-white/5'
            }`}>
              <div>
                <h3 className={`text-sm font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>Danh sách Sự kiện / Danh ngôn theo ngày</h3>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/50'}`}>Cập nhật sự kiện biên niên lịch sử vây quanh các ngày trong năm.</p>
              </div>
              {!isAddingNew && !editingId && (
                <button
                  onClick={() => { setIsAddingNew(true); setEventForm({}); }}
                  className={`px-4 py-2 font-black rounded-xl text-xs uppercase tracking-wider flex items-center gap-1 cursor-pointer shadow-md ${
                    isLight ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white' : 'bg-[#D4AF37] text-[#001529]'
                  }`}
                >
                  <Plus size={14} />
                  <span>Thêm sự kiện</span>
                </button>
              )}
            </div>

            {/* Form Editor for adding / editing */}
            {(isAddingNew || editingId) && (
              <div className={`border rounded-3xl p-6 space-y-4 shadow-xl transition-all ${
                isLight ? 'bg-white border-amber-500/25 text-slate-800' : 'bg-[#002244] border border-[#D4AF37]/40 text-white'
              }`}>
                <h4 className={`text-base font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
                  {editingId ? "Cập nhật sự kiện" : "Thêm sự kiện mới"}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Ngày (Ví dụ: 19)</label>
                    <input
                      type="number"
                      value={eventForm.day || ''}
                      onChange={(e) => setEventForm({ ...eventForm, day: Number(e.target.value) })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Tháng (Ví dụ: 5)</label>
                    <input
                      type="number"
                      value={eventForm.month || ''}
                      onChange={(e) => setEventForm({ ...eventForm, month: Number(e.target.value) })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Năm (Ví dụ: 1945)</label>
                    <input
                      type="text"
                      placeholder="Có thể bỏ trống"
                      value={eventForm.year || ''}
                      onChange={(e) => setEventForm({ ...eventForm, year: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Tiêu đề ngắn gọn</label>
                    <input
                      type="text"
                      value={eventForm.title || ''}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Dán link hình ảnh tư liệu liên quan (URL)</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: https://upload.wikimedia.org/.../ho_chi_minh.jpg"
                      value={eventForm.imageUrl || ''}
                      onChange={(e) => setEventForm({ ...eventForm, imageUrl: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Chú thích hình ảnh liên đới (Nếu có)</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Bác Hồ tại Chiến dịch Biên giới Thu Đông 1950"
                      value={eventForm.imageCaption || ''}
                      onChange={(e) => setEventForm({ ...eventForm, imageCaption: e.target.value })}
                      className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Mô tả sự kiện chi tiết</label>
                  <textarea
                    value={eventForm.event || ''}
                    rows={3}
                    onChange={(e) => setEventForm({ ...eventForm, event: e.target.value })}
                    className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                      isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Danh ngôn / Câu nói liên đới</label>
                  <textarea
                    value={eventForm.quote || ''}
                    rows={2}
                    onChange={(e) => setEventForm({ ...eventForm, quote: e.target.value })}
                    className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                      isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Câu hỏi thảo luận / Suy ngẫm</label>
                  <textarea
                    value={eventForm.reflection || ''}
                    rows={2}
                    onChange={(e) => setEventForm({ ...eventForm, reflection: e.target.value })}
                    className={`w-full border rounded-xl py-2 px-3 text-sm outline-none ${
                      isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                    }`}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => { setIsAddingNew(false); setEditingId(null); setEventForm({}); }}
                    className={`px-4 py-2 border rounded-xl text-xs font-bold ${
                      isLight ? 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-slate-700' : 'bg-white/5 border border-white/10 text-white'
                    }`}
                  >
                    Hủy
                  </button>
                  <button
                    onClick={editingId ? handleSaveEditEvent : handleAddEvent}
                    className={`px-5 py-2 font-black rounded-xl text-xs uppercase flex items-center gap-1.5 cursor-pointer ${
                      isLight ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-sm' : 'bg-[#D4AF37] text-[#001529]'
                    }`}
                  >
                    <Check size={14} />
                    <span>Lưu thông tin</span>
                  </button>
                </div>
              </div>
            )}

            {/* Search Box */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400 pointer-events-none">
                <Search size={15} />
              </span>
              <input
                type="text"
                value={eventsSearch}
                onChange={(e) => setEventsSearch(e.target.value)}
                placeholder="Tìm kiếm sự kiện hoặc danh ngôn (Ví dụ: Ngày 5/7, 'đoàn kết', 'độc lập')..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                  isLight
                    ? 'bg-white border-stone-200 text-slate-800 placeholder-slate-400 focus:border-[#C41E3A]'
                    : 'bg-[#001020] border-white/10 text-white placeholder-white/30 focus:border-[#D4AF37]'
                }`}
              />
            </div>

            {/* Events list */}
            {(() => {
              const filtered = events.filter(e => {
                const q = eventsSearch.toLowerCase().trim();
                if (!q) return true;
                const dateStr1 = `ngày ${e.day}/${e.month}`;
                const dateStr2 = `${e.day}/${e.month}`;
                const dateStr3 = `tháng ${e.month}`;
                return (
                  e.title.toLowerCase().includes(q) ||
                  e.event.toLowerCase().includes(q) ||
                  (e.quote && e.quote.toLowerCase().includes(q)) ||
                  (e.reflection && e.reflection.toLowerCase().includes(q)) ||
                  dateStr1.includes(q) ||
                  dateStr2.includes(q) ||
                  dateStr3.includes(q)
                );
              });

              return (
                <div className={`border rounded-2xl overflow-x-auto shadow-sm transition-all ${
                  isLight ? 'bg-white border-stone-200' : 'bg-[#001020] border border-white/10'
                }`}>
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className={`border-b font-bold uppercase transition-colors ${
                        isLight ? 'border-stone-200 bg-stone-50 text-[#C41E3A]' : 'border-white/10 bg-[#001c38]/50 text-[#D4AF37]'
                      }`}>
                        <th className="p-4">Ngày / Tháng</th>
                        <th className="p-4">Tiêu đề</th>
                        <th className="p-4">Danh ngôn nổi bật</th>
                        <th className="p-4">Sự kiện chính</th>
                        <th className="p-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length > 0 ? (
                        filtered.map((e) => (
                          <tr key={e.id} className={`border-b transition-colors ${
                            isLight ? 'border-stone-100 hover:bg-stone-50/50' : 'border-white/5 hover:bg-white/5'
                          }`}>
                            <td className={`p-4 font-black ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
                              Ngày {e.day}/{e.month}
                              {e.year && (
                                <div className="text-[10px] font-bold text-stone-500 dark:text-white/40 mt-0.5">
                                  Năm {e.year}
                                </div>
                              )}
                            </td>
                            <td className={`p-4 font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{e.title}</td>
                            <td className={`p-4 italic max-w-xs truncate ${isLight ? 'text-slate-600' : 'text-yellow-100/70'}`}>{e.quote || 'Không có'}</td>
                            <td className={`p-4 max-w-xs truncate ${isLight ? 'text-slate-500 font-medium' : 'text-white/50'}`}>{e.event}</td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => { setEditingId(e.id); setEventForm(e); }}
                                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                                    isLight ? 'bg-stone-100 hover:bg-stone-200 text-slate-700' : 'bg-white/5 hover:bg-white/10 text-white'
                                  }`}
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteEvent(e.id)}
                                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                                    isLight ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-red-950/40 text-red-400 hover:bg-red-900/40'
                                  }`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-stone-400 font-bold">
                            Không tìm thấy sự kiện nào phù hợp với từ khóa tìm kiếm.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 5: VIDEOS CRUD EDITOR */}
        {activeTab === 'videos' && (
          <div className="space-y-6 animate-fadeIn">
            <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all ${
              isLight ? 'bg-amber-50/50 border-amber-200' : 'bg-[#001c38]/60 border border-white/5'
            }`}>
              <div>
                <h3 className={`text-sm font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>Danh sách Video tư liệu Hồ Chí Minh</h3>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/50'}`}>Thêm, sửa, hoặc xóa các liên kết phim tư liệu, ca khúc và kể chuyện về Bác.</p>
              </div>
              {!isAddingNew && !editingId && (
                <button
                  onClick={() => { setIsAddingNew(true); setEditingId(null); setVideoForm({ category: 'Phim tư liệu' }); }}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all flex items-center gap-1.5 ${
                    isLight
                      ? 'bg-[#C41E3A] hover:bg-[#A31830] text-white shadow-md'
                      : 'bg-[#D4AF37] hover:bg-[#ffe180] text-[#001529]'
                  }`}
                >
                  <Plus size={14} />
                  <span>Thêm Video mới</span>
                </button>
              )}
            </div>

            {/* Video edit / add form */}
            {(isAddingNew || editingId) && (
              <div className={`border p-6 rounded-2xl shadow-xl space-y-4 transition-all ${
                isLight ? 'bg-white border-stone-200' : 'bg-[#001830]/90 border border-white/10'
              }`}>
                <div className="flex items-center justify-between border-b pb-3 border-stone-200 dark:border-white/5">
                  <h4 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {editingId ? 'Cập nhật Video tư liệu' : 'Thêm mới liên kết Video'}
                  </h4>
                  <button
                    onClick={() => { setIsAddingNew(false); setEditingId(null); setVideoForm({}); }}
                    className={`p-1 rounded-full cursor-pointer hover:bg-stone-100 dark:hover:bg-white/10 ${
                      isLight ? 'text-slate-500' : 'text-white/60'
                    }`}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Title */}
                  <div className="space-y-1">
                    <label className={`text-[10px] font-bold uppercase ${isLight ? 'text-slate-500' : 'text-white/40'}`}>Tiêu đề Video</label>
                    <input
                      type="text"
                      placeholder="Nhập tiêu đề video..."
                      value={videoForm.title || ''}
                      onChange={(e) => setVideoForm(prev => ({ ...prev, title: e.target.value }))}
                      className={`w-full p-2.5 rounded-xl text-xs border outline-none ${
                        isLight ? 'bg-white border-stone-200 text-slate-800' : 'bg-white/5 border-transparent text-white focus:border-[#D4AF37]'
                      }`}
                    />
                  </div>

                  {/* YouTube URL */}
                  <div className="space-y-1">
                    <label className={`text-[10px] font-bold uppercase ${isLight ? 'text-slate-500' : 'text-white/40'}`}>Đường dẫn YouTube (URL)</label>
                    <input
                      type="text"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={videoForm.youtubeUrl || ''}
                      onChange={(e) => setVideoForm(prev => ({ ...prev, youtubeUrl: e.target.value }))}
                      className={`w-full p-2.5 rounded-xl text-xs border outline-none ${
                        isLight ? 'bg-white border-stone-200 text-slate-800' : 'bg-white/5 border-transparent text-white focus:border-[#D4AF37]'
                      }`}
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <label className={`text-[10px] font-bold uppercase ${isLight ? 'text-slate-500' : 'text-white/40'}`}>Chuyên mục</label>
                    <select
                      value={videoForm.category || 'Phim tư liệu'}
                      onChange={(e) => setVideoForm(prev => ({ ...prev, category: e.target.value }))}
                      className={`w-full p-2.5 rounded-xl text-xs border outline-none cursor-pointer ${
                        isLight ? 'bg-white border-stone-200 text-slate-800' : 'bg-[#001020] border-transparent text-white focus:border-[#D4AF37]'
                      }`}
                    >
                      <option value="Phim tư liệu">Phim tư liệu</option>
                      <option value="Kể chuyện về Bác">Kể chuyện về Bác</option>
                      <option value="Bài hát về Bác">Bài hát về Bác</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className={`text-[10px] font-bold uppercase ${isLight ? 'text-slate-500' : 'text-white/40'}`}>Nội dung mô tả tóm tắt</label>
                  <textarea
                    rows={3}
                    placeholder="Nhập mô tả tóm tắt nội dung thước phim để hỗ trợ tìm kiếm..."
                    value={videoForm.description || ''}
                    onChange={(e) => setVideoForm(prev => ({ ...prev, description: e.target.value }))}
                    className={`w-full p-2.5 rounded-xl text-xs border outline-none resize-none ${
                      isLight ? 'bg-white border-stone-200 text-slate-800' : 'bg-white/5 border-transparent text-white focus:border-[#D4AF37]'
                    }`}
                  ></textarea>
                </div>

                {/* Submit Controls */}
                <div className="flex justify-end gap-2 pt-2 border-t border-stone-200 dark:border-white/5">
                  <button
                    onClick={() => { setIsAddingNew(false); setEditingId(null); setVideoForm({}); }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      isLight ? 'bg-white border-stone-200 text-slate-600 hover:bg-stone-50' : 'bg-white/5 border-transparent text-white/80 hover:bg-white/10'
                    }`}
                  >
                    Hủy bỏ
                  </button>
                  <button
                    onClick={handleSaveVideo}
                    className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer flex items-center gap-1.5 ${
                      isLight
                        ? 'bg-[#C41E3A] hover:bg-[#A31830] text-white shadow-md'
                        : 'bg-[#D4AF37] hover:bg-[#ffe180] text-[#001529]'
                    }`}
                  >
                    <Check size={14} />
                    <span>Lưu lại</span>
                  </button>
                </div>
              </div>
            )}

            {/* Search Box */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400 pointer-events-none">
                <Search size={15} />
              </span>
              <input
                type="text"
                value={videosSearch}
                onChange={(e) => setVideosSearch(e.target.value)}
                placeholder="Tìm kiếm video theo tiêu đề, chuyên mục, mô tả tóm tắt..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                  isLight
                    ? 'bg-white border-stone-200 text-slate-800 placeholder-slate-400 focus:border-[#C41E3A]'
                    : 'bg-[#001020] border-white/10 text-white placeholder-white/30 focus:border-[#D4AF37]'
                }`}
              />
            </div>

            {/* Videos List table view */}
            {(() => {
              const filtered = videos.filter(v => {
                const q = videosSearch.toLowerCase().trim();
                if (!q) return true;
                return (
                  v.title.toLowerCase().includes(q) ||
                  v.category.toLowerCase().includes(q) ||
                  (v.description && v.description.toLowerCase().includes(q))
                );
              });

              return (
                <div className={`border rounded-2xl overflow-x-auto shadow-sm transition-all ${
                  isLight ? 'bg-white border-stone-200' : 'bg-[#001020] border border-white/10'
                }`}>
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className={`border-b font-bold uppercase transition-colors ${
                        isLight ? 'border-stone-200 bg-stone-50 text-[#C41E3A]' : 'border-white/10 bg-[#001c38]/50 text-[#D4AF37]'
                      }`}>
                        <th className="p-4">Chuyên mục</th>
                        <th className="p-4">Tiêu đề Video</th>
                        <th className="p-4">Mô tả tư liệu</th>
                        <th className="p-4">Đường dẫn YouTube</th>
                        <th className="p-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length > 0 ? (
                        filtered.map((v) => (
                          <tr key={v.id} className={`border-b transition-colors ${
                            isLight ? 'border-stone-100 hover:bg-stone-50/50' : 'border-white/5 hover:bg-white/5'
                          }`}>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${
                                isLight ? 'bg-stone-100 text-slate-700' : 'bg-white/5 text-white/80'
                              }`}>
                                {v.category}
                              </span>
                            </td>
                            <td className={`p-4 font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{v.title}</td>
                            <td className={`p-4 max-w-xs truncate ${isLight ? 'text-slate-500 font-medium' : 'text-white/50'}`}>{v.description || 'Không có mô tả'}</td>
                            <td className="p-4 font-mono text-[10px] text-blue-500 hover:underline max-w-[200px] truncate">
                              <a href={v.youtubeUrl} target="_blank" rel="noopener noreferrer">{v.youtubeUrl}</a>
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => { setEditingId(v.id); setVideoForm(v); setIsAddingNew(false); }}
                                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                                    isLight ? 'bg-stone-100 hover:bg-stone-200 text-slate-700' : 'bg-white/5 hover:bg-white/10 text-white'
                                  }`}
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteVideo(v.id)}
                                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                                    isLight ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-red-950/40 text-red-400 hover:bg-red-900/40'
                                  }`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-stone-400 font-bold">
                            Không tìm thấy video nào phù hợp với từ khóa tìm kiếm.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 6: GALLERY TIMELINE CRUD EDITOR */}
        {activeTab === 'gallery' && (
          <div className="space-y-6 animate-fadeIn">
            <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all ${
              isLight ? 'bg-amber-50/50 border-amber-200' : 'bg-[#001c38]/60 border border-white/5'
            }`}>
              <div>
                <h3 className={`text-sm font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>Danh sách Ảnh Tư Liệu Timeline</h3>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-white/50'}`}>Quản lý ảnh tư liệu lịch sử liên kết với từng thời kỳ hoạt động cách mạng của Bác.</p>
              </div>
              {!isAddingNew && !editingId && (
                <button
                  onClick={() => { setIsAddingNew(true); setGalleryForm({ period: 'Thời niên thiếu (1890 - 1911)', status: 'approved' }); }}
                  className={`px-4 py-2 font-black rounded-xl text-xs uppercase tracking-wider flex items-center gap-1 cursor-pointer shadow-md ${
                    isLight ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white' : 'bg-[#D4AF37] text-[#001529]'
                  }`}
                >
                  <Plus size={14} />
                  <span>Thêm Ảnh Mới</span>
                </button>
              )}
            </div>

            {/* Form Editor for adding / editing */}
            {(isAddingNew || editingId) && (
              <div className={`border rounded-3xl p-6 space-y-4 shadow-xl transition-all ${
                isLight ? 'bg-white border-amber-500/25 text-slate-800' : 'bg-[#002244] border border-[#D4AF37]/40 text-white'
              }`}>
                <h4 className={`text-base font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
                  {editingId ? "Cập nhật tư liệu ảnh" : "Thêm ảnh tư liệu mới"}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Tiêu đề ảnh / Sự kiện gắn liền</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Bác Hồ đọc Tuyên ngôn Độc lập"
                      value={galleryForm.title || ''}
                      onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                      className={`w-full border rounded-xl py-2.5 px-3 text-xs outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Năm (Ví dụ: 1945)</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: 1945"
                      value={galleryForm.year || ''}
                      onChange={(e) => setGalleryForm({ ...galleryForm, year: e.target.value })}
                      className={`w-full border rounded-xl py-2.5 px-3 text-xs outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Thời kỳ lịch sử</label>
                    <select
                      value={galleryForm.period || 'Thời niên thiếu (1890 - 1911)'}
                      onChange={(e) => setGalleryForm({ ...galleryForm, period: e.target.value })}
                      className={`w-full border rounded-xl py-2.5 px-3 text-xs outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    >
                      <option value="Thời niên thiếu (1890 - 1911)">Thời niên thiếu (1890 - 1911)</option>
                      <option value="Tìm đường cứu nước (1911 - 1920)">Tìm đường cứu nước (1911 - 1920)</option>
                      <option value="Hoạt động quốc tế (1920 - 1941)">Hoạt động quốc tế (1920 - 1941)</option>
                      <option value="Kháng chiến & Độc lập (1941 - 1954)">Kháng chiến & Độc lập (1941 - 1954)</option>
                      <option value="Xây dựng Tổ quốc (1954 - 1969)">Xây dựng Tổ quốc (1954 - 1969)</option>
                    </select>
                  </div>
                  <div>
                    <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Link ảnh tư liệu hiển thị (URL)</label>
                    <input
                      type="text"
                      placeholder="Dán link ảnh từ Unsplash hoặc Wikipedia..."
                      value={galleryForm.imageUrl || ''}
                      onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
                      className={`w-full border rounded-xl py-2.5 px-3 text-xs outline-none ${
                        isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>Mô tả bối cảnh lịch sử chi tiết</label>
                  <textarea
                    placeholder="Nhập bối cảnh, ý nghĩa, nội dung chi tiết xung quanh bức ảnh..."
                    value={galleryForm.description || ''}
                    rows={4}
                    onChange={(e) => setGalleryForm({ ...galleryForm, description: e.target.value })}
                    className={`w-full border rounded-xl py-2.5 px-3 text-xs outline-none ${
                      isLight ? 'bg-stone-50 border-stone-200 text-slate-800 focus:bg-white focus:border-[#C41E3A]' : 'bg-[#001020] border-white/10 text-white'
                    }`}
                  />
                </div>

                {/* Submit / Cancel form action */}
                <div className="flex justify-end gap-2 pt-2 border-t border-stone-200 dark:border-white/5">
                  <button
                    onClick={() => { setIsAddingNew(false); setEditingId(null); setGalleryForm({}); }}
                    className={`px-4 py-2 border rounded-xl text-xs font-bold ${
                      isLight ? 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-slate-700' : 'bg-white/5 border border-white/10 text-white'
                    }`}
                  >
                    Hủy bỏ
                  </button>
                  <button
                    onClick={editingId ? handleSaveEditGallery : handleAddGallery}
                    className={`px-5 py-2 font-black rounded-xl text-xs uppercase flex items-center gap-1.5 cursor-pointer ${
                      isLight ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-sm' : 'bg-[#D4AF37] hover:bg-yellow-400 text-[#001529]'
                    }`}
                  >
                    <Check size={14} />
                    <span>Lưu ảnh tư liệu</span>
                  </button>
                </div>
              </div>
            )}

            {/* Search Box */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400 pointer-events-none">
                <Search size={15} />
              </span>
              <input
                type="text"
                value={gallerySearch}
                onChange={(e) => setGallerySearch(e.target.value)}
                placeholder="Tìm kiếm ảnh tư liệu theo năm, thời kỳ lịch sử, sự kiện..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                  isLight
                    ? 'bg-white border-stone-200 text-slate-800 placeholder-slate-400 focus:border-[#C41E3A]'
                    : 'bg-[#001020] border-white/10 text-white placeholder-white/30 focus:border-[#D4AF37]'
                }`}
              />
            </div>

            {/* Photo List table */}
            {(() => {
              const filtered = gallery.filter(item => {
                const q = gallerySearch.toLowerCase().trim();
                if (!q) return true;
                return (
                  item.title.toLowerCase().includes(q) ||
                  item.year.toLowerCase().includes(q) ||
                  item.period.toLowerCase().includes(q) ||
                  item.description.toLowerCase().includes(q)
                );
              });

              return (
                <div className={`border rounded-2xl overflow-x-auto shadow-sm transition-all ${
                  isLight ? 'bg-white border-stone-200' : 'bg-[#001020] border border-white/10'
                }`}>
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className={`border-b font-bold uppercase transition-colors ${
                        isLight ? 'border-stone-200 bg-stone-50 text-[#C41E3A]' : 'border-white/10 bg-[#001c38]/50 text-[#D4AF37]'
                      }`}>
                        <th className="p-4 w-20">Ảnh</th>
                        <th className="p-4 w-16">Năm</th>
                        <th className="p-4">Thời kỳ lịch sử</th>
                        <th className="p-4">Tiêu đề ảnh / Sự kiện</th>
                        <th className="p-4">Bối cảnh lịch sử</th>
                        <th className="p-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length > 0 ? (
                        filtered.map((item) => (
                          <tr key={item.id} className={`border-b transition-colors ${
                            isLight ? 'border-stone-100 hover:bg-stone-50/50' : 'border-white/5 hover:bg-white/5'
                          }`}>
                            <td className="p-4">
                              <div className="w-12 h-12 rounded-lg overflow-hidden bg-black/10 border border-stone-200 dark:border-white/5">
                                <img
                                  src={item.imageUrl}
                                  alt={item.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </td>
                            <td className="p-4 font-black text-slate-900 dark:text-white">{item.year}</td>
                            <td className="p-4">
                              <span className={`px-2.5 py-0.5 text-[9px] font-black uppercase rounded ${
                                isLight ? 'bg-amber-100 text-amber-800' : 'bg-[#D4AF37]/15 text-[#D4AF37]'
                              }`}>
                                {item.period.split(' (')[0]}
                              </span>
                            </td>
                            <td className={`p-4 font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{item.title}</td>
                            <td className={`p-4 max-w-xs truncate ${isLight ? 'text-slate-500 font-medium' : 'text-white/50'}`}>{item.description}</td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => { setEditingId(item.id); setGalleryForm(item); setIsAddingNew(false); }}
                                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                                    isLight ? 'bg-stone-100 hover:bg-stone-200 text-slate-700' : 'bg-white/5 hover:bg-white/10 text-white'
                                  }`}
                                  title="Chỉnh sửa"
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteGallery(item.id)}
                                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                                    isLight ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-red-950/40 text-red-400 hover:bg-red-900/40'
                                  }`}
                                  title="Xóa"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-stone-400 font-bold">
                            Không tìm thấy ảnh tư liệu nào phù hợp với từ khóa tìm kiếm.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        )}

      </div>
    </div>
  );
}
