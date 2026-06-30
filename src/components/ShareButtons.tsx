/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Facebook, Share2, Check, Copy, MessageCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ShareButtons({ title = "Không gian Văn hoá Hồ Chí Minh số" }: { title?: string }) {
  const [copied, setCopied] = useState(false);
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const getShareUrl = () => {
    return window.location.href;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getShareUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getShareUrl())}`, '_blank');
  };

  const shareZalo = () => {
    // Standard Zalo share via official web window
    window.open(`https://sp.zalo.me/share_to_zalo?url=${encodeURIComponent(getShareUrl())}&title=${encodeURIComponent(title)}`, '_blank');
  };

  const shareWhatsApp = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(title + ": " + getShareUrl())}`, '_blank');
  };

  return (
    <div className={`flex flex-col sm:flex-row items-center gap-3 border p-3 sm:p-4 rounded-2xl w-full max-w-lg mx-auto transition-all ${
      isLight 
        ? 'bg-stone-50 border-stone-200 text-slate-800' 
        : 'bg-white/5 border-white/10 text-white'
    }`}>
      <div className={`flex items-center gap-2 text-xs sm:text-sm font-semibold ${isLight ? 'text-slate-700' : 'text-white/80'}`}>
        <Share2 size={16} className={isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'} />
        <span>Chia sẻ không gian di sản này:</span>
      </div>
      <div className="flex flex-wrap items-center gap-2 justify-center">
        {/* Zalo Button */}
        <button
          onClick={shareZalo}
          title="Chia sẻ qua Zalo"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0068ff] hover:bg-[#005cd3] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
        >
          <span className="font-extrabold tracking-tighter">Zalo</span>
        </button>

        {/* Facebook Button */}
        <button
          onClick={shareFacebook}
          title="Chia sẻ Facebook"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1877f2] hover:bg-[#166fe5] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
        >
          <Facebook size={14} fill="currentColor" />
          <span>Facebook</span>
        </button>

        {/* WhatsApp Button */}
        <button
          onClick={shareWhatsApp}
          title="Chia sẻ WhatsApp"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#25d366] hover:bg-[#20ba5a] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
        >
          <MessageCircle size={14} fill="currentColor" />
          <span>WhatsApp</span>
        </button>

        {/* Copy Link Button */}
        <button
          onClick={handleCopy}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
            copied
              ? isLight
                ? 'bg-green-50 text-green-700 border-green-200'
                : 'bg-green-950/40 text-green-400 border-green-500/50'
              : isLight
                ? 'bg-white hover:bg-stone-100 text-slate-700 border-stone-200'
                : 'bg-white/5 hover:bg-white/10 text-white/90 border-white/10'
          }`}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? 'Đã sao chép!' : 'Sao chép liên kết'}</span>
        </button>
      </div>
    </div>
  );
}

// Inline Helper for General Disclaimer Widget in Card form
export function DisclaimerWidget() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div className={`border rounded-2xl p-4 text-xs max-w-xl mx-auto text-center leading-relaxed transition-all ${
      isLight 
        ? 'bg-red-50/50 border-red-200 text-slate-600' 
        : 'bg-[#C41E3A]/5 border border-[#C41E3A]/25 text-white/70'
    }`}>
      <span className="font-bold text-[#C41E3A] uppercase tracking-wider block mb-1">Thông tin nguồn dữ liệu</span>
      Nội dung tư liệu lịch sử được lấy từ các nguồn biên soạn chính thống phục vụ mục đích giáo dục, nghiên cứu và minh họa trải nghiệm số hóa di sản Hồ Chí Minh.
    </div>
  );
}
