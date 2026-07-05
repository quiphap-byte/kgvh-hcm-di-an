import React, { useState, useEffect, useRef } from 'react';
import { X, Download, Copy, Check, Palette, Type, RotateCcw, AlertCircle, Share2 } from 'lucide-react';

interface QuoteCardGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  defaultQuote: string;
  defaultTitle?: string;
}

type TemplateId = 'classic' | 'revolutionary' | 'teal' | 'charcoal';

interface Template {
  id: TemplateId;
  name: string;
  bgStart: string;
  bgEnd: string;
  textColor: string;
  accentColor: string;
  borderColor: string;
  fontFamily: string;
  quoteColor: string;
  starColor?: string;
  sealColor: string;
}

const TEMPLATES: Template[] = [
  {
    id: 'classic',
    name: 'Giấy bản cổ điển',
    bgStart: '#FDFBF7',
    bgEnd: '#F3EDE0',
    textColor: '#2E2214',
    accentColor: '#C41E3A',
    borderColor: '#C5A880',
    fontFamily: '"Merriweather", "Times New Roman", serif',
    quoteColor: 'rgba(196, 30, 58, 0.12)',
    sealColor: '#C41E3A',
  },
  {
    id: 'revolutionary',
    name: 'Đỏ Cách mạng',
    bgStart: '#A81D26',
    bgEnd: '#780B12',
    textColor: '#FFFBE6',
    accentColor: '#EED06D',
    borderColor: '#D4AF37',
    fontFamily: '"Inter", "Arial", sans-serif',
    quoteColor: 'rgba(238, 208, 109, 0.15)',
    starColor: '#D4AF37',
    sealColor: '#D4AF37',
  },
  {
    id: 'teal',
    name: 'Xanh Thanh bình',
    bgStart: '#0D3B4C',
    bgEnd: '#041E29',
    textColor: '#F5F5F5',
    accentColor: '#4FA8B8',
    borderColor: 'rgba(79, 168, 184, 0.4)',
    fontFamily: '"Inter", "Arial", sans-serif',
    quoteColor: 'rgba(79, 168, 184, 0.15)',
    sealColor: '#4FA8B8',
  },
  {
    id: 'charcoal',
    name: 'Đá phiến trầm ấm',
    bgStart: '#1E252B',
    bgEnd: '#0E1215',
    textColor: '#E2E8F0',
    accentColor: '#E2B13C',
    borderColor: 'rgba(226, 177, 60, 0.4)',
    fontFamily: '"Merriweather", "Times New Roman", serif',
    quoteColor: 'rgba(226, 177, 60, 0.12)',
    sealColor: '#E2B13C',
  }
];

export default function QuoteCardGenerator({ isOpen, onClose, defaultQuote, defaultTitle }: QuoteCardGeneratorProps) {
  const [quote, setQuote] = useState(defaultQuote);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('classic');
  const [fontSize, setFontSize] = useState(38);
  const [showSeal, setShowSeal] = useState(true);
  const [copied, setCopied] = useState(false);
  
  const showSignature = false; // Disable Uncle Ho's signature
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Update quote when default changes
  useEffect(() => {
    setQuote(defaultQuote);
  }, [defaultQuote]);

  // Helper: Wrap text in canvas
  const wrapText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number
  ) => {
    const paragraphs = text.split('\n');
    let currentY = y;

    for (let p = 0; p < paragraphs.length; p++) {
      const words = paragraphs[p].split(' ');
      let line = '';

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;

        if (testWidth > maxWidth && n > 0) {
          ctx.fillText(line.trim(), x, currentY);
          line = words[n] + ' ';
          currentY += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), x, currentY);
      currentY += lineHeight * 1.3; // Extra space between paragraphs
    }
    return currentY;
  };

  // Drawing the Quote Card
  const drawCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const template = TEMPLATES.find((t) => t.id === selectedTemplate) || TEMPLATES[0];

    // Canvas size is 1080x1350 (standard high-res portrait ratio 4:5)
    const width = 1080;
    const height = 1350;
    canvas.width = width;
    canvas.height = height;

    // 1. Draw Background Gradient
    const gradient = ctx.createRadialGradient(width / 2, height / 2, 100, width / 2, height / 2, width * 0.8);
    gradient.addColorStop(0, template.bgStart);
    gradient.addColorStop(1, template.bgEnd);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // 2. Draw Decorative Borders
    ctx.strokeStyle = template.borderColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, width - 80, height - 80);

    ctx.strokeStyle = template.borderColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(55, 55, width - 110, height - 110);

    // Draw Elegant Corner Brackets
    const drawCorners = (offset: number, size: number) => {
      ctx.lineWidth = 4;
      ctx.strokeStyle = template.borderColor;
      
      // Top-Left
      ctx.beginPath();
      ctx.moveTo(offset, offset + size);
      ctx.lineTo(offset, offset);
      ctx.lineTo(offset + size, offset);
      ctx.stroke();

      // Top-Right
      ctx.beginPath();
      ctx.moveTo(width - offset, offset + size);
      ctx.lineTo(width - offset, offset);
      ctx.lineTo(width - offset - size, offset);
      ctx.stroke();

      // Bottom-Left
      ctx.beginPath();
      ctx.moveTo(offset, height - offset - size);
      ctx.lineTo(offset, height - offset);
      ctx.lineTo(offset + size, height - offset);
      ctx.stroke();

      // Bottom-Right
      ctx.beginPath();
      ctx.moveTo(width - offset, height - offset - size);
      ctx.lineTo(width - offset, height - offset);
      ctx.lineTo(width - offset - size, height - offset);
      ctx.stroke();
    };
    drawCorners(70, 40);

    // 3. (Ornaments removed to comply with user request "bỏ logo trên đầu")

    // 4. Draw Header/Metadata text
    ctx.textAlign = 'center';
    ctx.fillStyle = template.accentColor;
    ctx.font = 'bold 15px "Inter", "Arial", sans-serif';
    ctx.fillText('DI SẢN HỒ CHÍ MINH • LỜI DẠY LỊCH SỬ', width / 2, 160);

    // Subtle divider line
    ctx.strokeStyle = template.borderColor;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 150, 185);
    ctx.lineTo(width / 2 + 150, 185);
    ctx.stroke();

    // 5. Large Quote Marks
    ctx.font = 'italic 320px "Merriweather", "Times New Roman", serif';
    ctx.fillStyle = template.quoteColor;
    ctx.textAlign = 'left';
    ctx.fillText('“', 80, 480);

    ctx.font = 'italic 320px "Merriweather", "Times New Roman", serif';
    ctx.textAlign = 'right';
    ctx.fillText('”', width - 80, height - 320);

    // 6. Draw main Quote Text
    ctx.font = `italic ${fontSize}px ${template.fontFamily}`;
    ctx.fillStyle = template.textColor;
    ctx.textAlign = 'center';
    
    // Draw wrapped text inside container
    const wrapWidth = 780;
    const lineHt = fontSize * 1.5;
    const textStartY = 380;
    const finalY = wrapText(ctx, quote, width / 2, textStartY, wrapWidth, lineHt);

    // 7. Author label
    ctx.textAlign = 'center';
    ctx.fillStyle = template.textColor;
    ctx.font = 'bold 16px "Inter", "Arial", sans-serif';
    ctx.fillText('— CHỦ TỊCH HỒ CHÍ MINH —', width / 2, finalY + 40);

    // 8. Uncle Ho's Signature (removed to comply with user request "bỏ dấu tích 'bút tích chủ tịch hồ chí minh'")

    // 9. Red Circular Stamp (Không gian Văn hóa Hồ Chí Minh)
    if (showSeal) {
      const sealX = width - 160;
      const sealY = height - 160;
      const radius = 65;
      
      ctx.strokeStyle = template.sealColor;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(sealX, sealY, radius, 0, 2 * Math.PI);
      ctx.stroke();

      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sealX, sealY, radius - 8, 0, 2 * Math.PI);
      ctx.stroke();

      // Outer Circular text "KHÔNG GIAN VĂN HÓA HỒ CHÍ MINH"
      ctx.font = 'bold 8.5px "Inter", "Arial", sans-serif';
      ctx.fillStyle = template.sealColor;
      ctx.textAlign = 'center';
      
      const textSeal = "KHÔNG GIAN VĂN HÓA HỒ CHÍ MINH";
      const characters = textSeal.split("");
      const startAngle = -Math.PI; // start at top left
      const totalArc = Math.PI * 1.85;
      const anglePerChar = totalArc / characters.length;
      
      characters.forEach((char, index) => {
        const charAngle = startAngle + index * anglePerChar;
        ctx.save();
        ctx.translate(sealX, sealY);
        ctx.rotate(charAngle);
        ctx.fillText(char, 0, -(radius - 18));
        ctx.restore();
      });

      // Star in center
      const drawMiniStar = (cx: number, cy: number, outer: number, inner: number) => {
        let rot = (Math.PI / 2) * 3;
        let step = Math.PI / 5;
        ctx.beginPath();
        ctx.moveTo(cx, cy - outer);
        for (let i = 0; i < 5; i++) {
          ctx.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
          rot += step;
          ctx.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner);
          rot += step;
        }
        ctx.closePath();
        ctx.fillStyle = template.sealColor;
        ctx.fill();
      };
      drawMiniStar(sealX, sealY, 14, 6);
    }

    // 10. (Footer Disclaimer removed to comply with user request "bỏ cái footer 'độc lập - tự do - hạnh phúc'")
  };

  // Re-draw canvas whenever state modifies
  useEffect(() => {
    if (isOpen) {
      // Delay slightly to ensure canvas is mounted and font files could be rendering
      const timer = setTimeout(() => {
        drawCard();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen, quote, selectedTemplate, fontSize, showSignature, showSeal]);

  // Handle download function
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `loi_day_bac_ho_${new Date().getTime()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error generating image download:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div 
        id="quote-card-modal"
        className="relative bg-[#FAF6F0] dark:bg-slate-900 border border-amber-500/10 dark:border-white/10 rounded-[2rem] shadow-2xl w-full max-w-6xl overflow-hidden flex flex-col lg:flex-row h-auto max-h-[92vh]"
      >
        {/* Main interactive title */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-slate-900/10 hover:bg-slate-900/20 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-white transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* LEFT COMPONENT: Canvas Live Preview (62% weight for larger thumbnail) */}
        <div className="lg:w-[62%] bg-stone-900/40 dark:bg-black/40 p-6 sm:p-8 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-white/5 overflow-y-auto">
          <div className="text-center mb-4">
            <span className="text-[10px] bg-red-600 text-white font-black px-3 py-1 rounded-full uppercase tracking-wider">
              Bản xem trước sắc nét 4:5 (Độ phân giải tải xuống 1080x1350)
            </span>
          </div>
          
          {/* Card preview wrapping (Increased width to lg:max-w-xl for better visibility) */}
          <div className="w-full max-w-sm sm:max-w-md lg:max-w-xl aspect-[4/5] bg-[#FCFBF8] rounded-2xl shadow-2xl overflow-hidden border border-white/10 relative">
            <canvas 
              ref={canvasRef} 
              className="w-full h-full object-contain block transition-transform hover:scale-[1.01]" 
            />
          </div>

          <p className="text-[10px] text-stone-400 dark:text-white/40 mt-4 italic text-center max-w-md">
            * Nhấp vào nút "Tải ảnh về máy" để xuất ảnh PNG chất lượng cao, sắc nét, thích hợp để gửi Zalo hoặc đăng Facebook.
          </p>
        </div>

        {/* RIGHT COMPONENT: Designer Controls (38% weight) */}
        <div className="lg:w-[38%] p-6 sm:p-8 flex flex-col justify-between h-full overflow-y-auto">
          <div className="space-y-6">
            <div>
              <h2 className="font-serif font-black text-xl sm:text-2xl text-[#C41E3A] dark:text-amber-500 flex items-center gap-2">
                <Palette className="animate-pulse" size={24} />
                <span>Thiết Kế Ảnh Câu Nói</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-white/60 mt-1">
                Tự tay tạo ra bức ảnh lưu niệm, danh ngôn đẹp đẽ và sâu sắc nhất của Bác.
              </p>
            </div>

            {/* Template select options */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-white/70 block">
                Mẫu giao diện thiết kế
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTemplate(t.id)}
                    className={`p-3 border rounded-xl text-xs text-left transition-all font-bold cursor-pointer flex items-center gap-2.5 ${
                      selectedTemplate === t.id
                        ? 'border-red-600 bg-red-500/10 text-red-700 dark:text-amber-400 dark:border-amber-500 dark:bg-amber-500/10 shadow-sm'
                        : 'border-stone-200 dark:border-white/10 hover:bg-stone-50 dark:hover:bg-white/5 text-slate-800 dark:text-white/80'
                    }`}
                  >
                    <span 
                      className="w-4 h-4 rounded-full border border-white flex-shrink-0" 
                      style={{ background: `linear-gradient(135deg, ${t.bgStart}, ${t.bgEnd})` }} 
                    />
                    <span>{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Content Input Editor */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-white/70 block flex justify-between">
                <span>Nội dung câu nói nổi tiếng</span>
                <span className="text-[10px] text-slate-400 capitalize">Chỉnh sửa trực tiếp</span>
              </label>
              <textarea
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                rows={4}
                className="w-full text-xs font-bold border rounded-xl p-3 bg-stone-50 dark:bg-[#001020] text-slate-800 dark:text-white border-stone-200 dark:border-white/10 focus:ring-1 focus:ring-red-600 outline-none resize-none leading-relaxed font-serif"
                placeholder="Nhập câu nói cần tạo ảnh..."
              />
            </div>

            {/* Slider sizing controls */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-slate-700 dark:text-white/70">
                <span>Cỡ chữ hiển thị</span>
                <span className="text-red-600 dark:text-amber-500">{fontSize}px</span>
              </div>
              <input
                type="range"
                min="24"
                max="54"
                step="1"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full h-1.5 bg-stone-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-red-600 dark:accent-amber-500"
              />
            </div>

            {/* Visual element switches */}
            <div className="space-y-2 border-t border-dashed border-stone-200 dark:border-white/10 pt-4">
              <label className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-white/70 block">
                Tùy chọn họa tiết bổ sung
              </label>
              
              <div className="flex flex-col gap-2.5">
                <label className="flex items-center gap-3 text-xs font-bold cursor-pointer text-slate-700 dark:text-white/80">
                  <input
                    type="checkbox"
                    checked={showSeal}
                    onChange={(e) => setShowSeal(e.target.checked)}
                    className="w-4.5 h-4.5 text-red-600 border-stone-300 rounded focus:ring-red-500 cursor-pointer"
                  />
                  <span>Đóng mộc đỏ kỷ niệm "Không gian văn hóa Hồ Chí Minh"</span>
                </label>
              </div>
            </div>
          </div>

          {/* Core action export buttons */}
          <div className="space-y-3 pt-6 mt-6 border-t border-stone-200 dark:border-white/10">
            <button
              onClick={handleDownload}
              className="w-full py-4 rounded-xl text-xs font-black uppercase tracking-wider bg-red-600 hover:bg-red-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 transition-colors flex items-center justify-center gap-2.5 cursor-pointer shadow-lg hover:shadow-red-500/10 dark:hover:shadow-amber-500/10"
            >
              <Download size={16} />
              <span>Tải Ảnh Về Máy (PNG Sắc Nét)</span>
            </button>

            <button
              onClick={() => {
                const shareText = `"${quote}" — Lời dạy của Chủ tịch Hồ Chí Minh vĩ đại. Trải nghiệm ngay Không gian văn hóa Hồ Chí Minh trực tuyến tại: ${window.location.origin}`;
                navigator.clipboard.writeText(shareText);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="w-full py-3.5 border rounded-xl text-xs font-black uppercase tracking-wider border-stone-300 dark:border-white/10 hover:bg-stone-50 dark:hover:bg-white/5 text-slate-700 dark:text-white transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
            >
              {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
              <span>{copied ? 'Đã Sao Chép Link Chia Sẻ!' : 'Sao Chép Trích Dẫn & Link Website'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
