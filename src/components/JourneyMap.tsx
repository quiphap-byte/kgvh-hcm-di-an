/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { JourneyMilestone } from '../types';
import { Compass, Play, Pause } from 'lucide-react';
import { resolveCoordinates } from '../utils/geocoding';
import { useTheme } from '../context/ThemeContext';

interface JourneyMapProps {
  milestones: JourneyMilestone[];
  activeMilestoneId: string;
  onSelectMilestone: (id: string) => void;
  isAutoplay: boolean;
  onToggleAutoplay: () => void;
  playbackSpeed: number;
  onChangeSpeed: (speed: number) => void;
  selectedChapter: number | 'all';
}

interface ResolvedMilestone extends JourneyMilestone {
  lat: number;
  lng: number;
}

export default function JourneyMap({
  milestones,
  activeMilestoneId,
  onSelectMilestone,
  isAutoplay,
  onToggleAutoplay,
  playbackSpeed,
  onChangeSpeed,
  selectedChapter,
}: JourneyMapProps) {
  
  const { theme } = useTheme();
  const [resolvedMilestones, setResolvedMilestones] = useState<ResolvedMilestone[]>([]);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const routeLineRef = useRef<any>(null);
  const lastChapterRef = useRef<number | 'all' | null>(null);

  // Sort chronologically using numeric portion of ID (m1, m2, ..., m85)
  const getMilestoneIdNum = (id: string) => {
    const num = parseInt(id.replace('m', ''), 10);
    return isNaN(num) ? 0 : num;
  };
  const sortedMilestones = [...milestones].sort((a, b) => getMilestoneIdNum(a.id) - getMilestoneIdNum(b.id));

  // 1. Asynchronously resolve all physical coordinates once on startup
  useEffect(() => {
    let isMounted = true;
    async function loadAllCoords() {
      const promises = sortedMilestones.map(async (m) => {
        // If coordinate lat/lng already exists and is valid, use it
        if (m.coordinates && typeof m.coordinates.lat === 'number' && typeof m.coordinates.lng === 'number') {
          return {
            ...m,
            lat: m.coordinates.lat,
            lng: m.coordinates.lng,
          };
        }
        // Otherwise, run smart geocoding on-the-fly
        const coords = await resolveCoordinates(m.coordinates.name, m.location);
        return {
          ...m,
          lat: coords.lat,
          lng: coords.lng,
        };
      });

      const results = await Promise.all(promises);
      if (isMounted) {
        setResolvedMilestones(results);
      }
    }

    loadAllCoords();
    return () => {
      isMounted = false;
    };
  }, [milestones]);

  // 2. Initialize Leaflet Map Container
  useEffect(() => {
    if (!mapContainerRef.current) return;
    const L = (window as any).L;
    if (!L) {
      console.warn("Leaflet library not yet loaded from CDN.");
      return;
    }

    if (mapInstanceRef.current) return; // Prevent double initialization

    // Centered to show global journey spanning Europe, USA, USSR, and Indochina
    const map = L.map(mapContainerRef.current, {
      center: [20.0, 35.0],
      zoom: 2.5,
      zoomControl: true,
      minZoom: 1.5,
      maxZoom: 15,
      scrollWheelZoom: true,
      attributionControl: false,
    });

    // Load beautiful, premium map tiles (CartoDB without labels)
    const initialTileUrl = theme === 'light'
      ? 'https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png';

    const tileLayer = L.tileLayer(initialTileUrl, {
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(map);

    tileLayerRef.current = tileLayer;
    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        tileLayerRef.current = null;
      }
    };
  }, []);

  // 2.5 Update Map Tiles dynamically when theme changes
  useEffect(() => {
    if (tileLayerRef.current) {
      const url = theme === 'light'
        ? 'https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png';
      tileLayerRef.current.setUrl(url);
    }
  }, [theme]);

  // 3. Render markers and connect route line paths dynamically based on selected chapter
  useEffect(() => {
    const map = mapInstanceRef.current;
    const L = (window as any).L;
    if (!map || !L || resolvedMilestones.length === 0) return;

    // Clear previous markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Clear previous line
    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }

    // Filter milestones belonging to selected chapter
    const chapterMilestones = resolvedMilestones.filter((m) => {
      if (selectedChapter === 'all') return true;
      return m.chapter === selectedChapter;
    });

    if (chapterMilestones.length === 0) return;

    // Sort chronologically
    const sorted = [...chapterMilestones].sort((a, b) => getMilestoneIdNum(a.id) - getMilestoneIdNum(b.id));
    const latLngs = sorted.map(m => [m.lat, m.lng] as [number, number]);

    // Draw connecting gold/red historical path
    const routeLine = L.polyline(latLngs, {
      color: theme === 'light' ? '#C41E3A' : '#D4AF37',
      weight: 3.5,
      opacity: 0.8,
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(map);
    routeLineRef.current = routeLine;

    // Vẽ các mũi tên nhấp nháy chỉ hướng đi tiếp theo ở giữa các chặng nối
    for (let i = 0; i < sorted.length - 1; i++) {
      const m1 = sorted[i];
      const m2 = sorted[i + 1];
      const lat1 = m1.lat;
      const lng1 = m1.lng;
      const lat2 = m2.lat;
      const lng2 = m2.lng;

      const midLat = (lat1 + lat2) / 2;
      const midLng = (lng1 + lng2) / 2;

      // Tính góc quay của mũi tên (Bearing)
      const angleDeg = -(Math.atan2(lat2 - lat1, lng2 - lng1) * 180 / Math.PI);

      const isNextStep = m1.id === activeMilestoneId;

      // HTML cho mũi tên định hướng nhấp nháy
      const arrowHtml = `
        <div class="relative flex items-center justify-center">
          <div style="transform: rotate(${angleDeg}deg);" class="flex items-center justify-center">
            ${isNextStep ? `
              <div class="absolute w-7 h-7 rounded-full bg-[#C41E3A]/30 border border-[#D4AF37]/50 animate-ping" style="animation-duration: 1.2s;"></div>
              <div class="animate-pulse flex items-center justify-center" style="animation-duration: 0.7s;">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C41E3A" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 6px #C41E3A)">
                  <line x1="4" y1="12" x2="20" y2="12"></line>
                  <polyline points="13 5 20 12 13 19"></polyline>
                </svg>
              </div>
            ` : `
              <div class="animate-pulse opacity-75 hover:opacity-100 flex items-center justify-center" style="animation-duration: 2s;">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${theme === 'light' ? '#C41E3A' : '#D4AF37'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 4px ${theme === 'light' ? 'rgba(196,30,58,0.5)' : 'rgba(212,175,55,0.5)'})">
                  <line x1="4" y1="12" x2="20" y2="12"></line>
                  <polyline points="13 5 20 12 13 19"></polyline>
                </svg>
              </div>
            `}
          </div>
        </div>
      `;

      const arrowIcon = L.divIcon({
        html: arrowHtml,
        className: 'custom-map-arrow',
        iconSize: isNextStep ? [28, 28] : [20, 20],
        iconAnchor: isNextStep ? [14, 14] : [10, 10]
      });

      const arrowMarker = L.marker([midLat, midLng], { icon: arrowIcon })
        .addTo(map);

      // Bind tooltip mô tả hướng đi của chặng nối khi di chuột qua mũi tên
      arrowMarker.bindTooltip(`
        <div class="px-2 py-1 rounded text-[10px] font-sans font-semibold text-white" style="background: rgba(15, 23, 42, 0.95); border: 1px solid ${theme === 'light' ? '#C41E3A' : '#D4AF37'}">
          Hành trình tiếp theo: Từ <span style="color: #ffda79">${m1.coordinates.name}</span> đi <span style="color: #ffda79">${m2.coordinates.name}</span>
        </div>
      `, {
        direction: 'top',
        offset: [0, -5],
        opacity: 0.95
      });

      markersRef.current.push(arrowMarker);
    }

    // Add milestones as custom glowing marker nodes
    sorted.forEach((m) => {
      const isActive = m.id === activeMilestoneId;

      // HTML template for standard and active nodes
      const activeHtml = `
        <div class="relative flex items-center justify-center">
          <div class="absolute w-8 h-8 rounded-full bg-[#C41E3A]/40 border border-[#D4AF37] animate-ping" style="animation-duration: 2s;"></div>
          <div class="absolute w-5 h-5 rounded-full bg-[#C41E3A] border-2 border-[#D4AF37] shadow-[0_0_12px_#C41E3A]"></div>
        </div>
      `;

      const normalHtml = `
        <div class="relative flex items-center justify-center group">
          <div class="w-3.5 h-3.5 rounded-full bg-[#D4AF37] border-2 border-[#001020] transition-all duration-300 hover:scale-125 hover:bg-[#C41E3A] shadow-[0_0_6px_rgba(212,175,55,0.6)]"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: isActive ? activeHtml : normalHtml,
        className: 'custom-map-icon',
        iconSize: isActive ? [32, 32] : [14, 14],
        iconAnchor: isActive ? [16, 16] : [7, 7]
      });

      const marker = L.marker([m.lat, m.lng], { icon: customIcon })
        .addTo(map)
        .on('click', () => {
          onSelectMilestone(m.id);
        });

      // Bind stylish interactive popup tooltip with local custom styles
      const isLightMode = theme === 'light';
      const tooltipBg = isLightMode ? '#ffffff' : '#001c38';
      const tooltipBorder = isLightMode ? '#C41E3A' : 'rgba(212, 175, 55, 0.4)';
      const tooltipTextColor = isLightMode ? '#0f172a' : '#ffffff';
      const tooltipSubtextColor = isLightMode ? '#475569' : 'rgba(255, 255, 255, 0.8)';
      const starColor = isLightMode ? '#C41E3A' : '#D4AF37';

      marker.bindTooltip(`
        <div class="p-3 rounded-2xl text-xs font-serif leading-tight shadow-xl" style="background: ${tooltipBg}; border: 1.5px solid ${tooltipBorder}; color: ${tooltipTextColor}; min-width: 180px;">
          <div class="font-black flex items-center gap-1.5" style="color: ${starColor}">
            <span class="text-sm">★</span>
            <span>Năm ${m.year} — ${m.coordinates.name}</span>
          </div>
          <div class="mt-1.5 font-sans font-medium text-[10px] leading-relaxed" style="color: ${tooltipSubtextColor}">
            ${m.location}
          </div>
        </div>
      `, {
        direction: 'top',
        offset: [0, isActive ? -12 : -6],
        opacity: 0.98,
        className: 'custom-leaflet-tooltip-wrapper'
      });

      markersRef.current.push(marker);
    });

    // 4. Add Sovereignty Markers for Hoàng Sa and Trường Sa (Việt Nam)
    const islandMilestones = [
      {
        name: "Quần đảo Hoàng Sa",
        nation: "Việt Nam",
        lat: 16.5,
        lng: 112.0,
        desc: "Quần đảo Hoàng Sa thuộc chủ quyền thiêng liêng và bất khả xâm phạm của Việt Nam."
      },
      {
        name: "Quần đảo Trường Sa",
        nation: "Việt Nam",
        lat: 10.0,
        lng: 114.3,
        desc: "Quần đảo Trường Sa thuộc chủ quyền thiêng liêng và bất khả xâm phạm của Việt Nam."
      }
    ];

    islandMilestones.forEach((island) => {
      const islandHtml = `
        <div class="relative flex flex-col items-center">
          <div class="relative flex items-center justify-center">
            <div class="absolute w-5 h-5 rounded-full bg-[#C41E3A]/40 border border-[#D4AF37] animate-pulse"></div>
            <div class="absolute w-3 h-3 rounded-full bg-[#C41E3A] border border-[#D4AF37] flex items-center justify-center shadow-[0_0_6px_#C41E3A]">
              <span class="text-[7px] text-white font-black" style="line-height: 1; transform: translateY(-0.5px);">★</span>
            </div>
          </div>
          <div class="mt-4 px-2 py-0.5 bg-[#001c38]/95 border border-[#D4AF37]/60 rounded-md text-[9px] font-black text-[#D4AF37] whitespace-nowrap shadow-[0_2px_8px_rgba(0,0,0,0.8)] flex items-center gap-1">
            <span class="text-red-500">🇻🇳</span>
            <span>${island.name} (${island.nation})</span>
          </div>
        </div>
      `;

      const islandIcon = L.divIcon({
        html: islandHtml,
        className: 'custom-map-icon',
        iconSize: [140, 45],
        iconAnchor: [70, 15]
      });

      const islandMarker = L.marker([island.lat, island.lng], { icon: islandIcon })
        .addTo(map);

      const isLightMode = theme === 'light';
      const islandTooltipBg = isLightMode ? '#ffffff' : '#001c38';
      const islandTooltipBorder = isLightMode ? '#C41E3A' : 'rgba(212, 175, 55, 0.5)';
      const islandTooltipTextColor = isLightMode ? '#0f172a' : '#ffffff';
      const islandTooltipSubtextColor = isLightMode ? '#475569' : '#e2e8f0';

      islandMarker.bindTooltip(`
        <div class="p-3 rounded-2xl text-xs font-serif text-center shadow-xl" style="background: ${islandTooltipBg}; border: 1.5px solid ${islandTooltipBorder}; color: ${islandTooltipTextColor}; min-width: 180px;">
          <div class="font-black flex items-center justify-center gap-1" style="color: ${isLightMode ? '#C41E3A' : '#D4AF37'}">
            <span>🇻🇳</span>
            <span>${island.name} (${island.nation})</span>
          </div>
          <p class="font-sans font-medium text-[10px] leading-relaxed mt-1.5" style="color: ${islandTooltipSubtextColor}">${island.desc}</p>
        </div>
      `, {
        direction: 'top',
        offset: [0, -10],
        opacity: 0.98,
        className: 'custom-leaflet-tooltip-wrapper'
      });

      markersRef.current.push(islandMarker);
    });

    // 5. Automatically pan and zoom to fit bounds of selected chapter
    // only if chapter changed (or on first load)
    const chapterChanged = lastChapterRef.current !== selectedChapter;
    if (latLngs.length > 0 && chapterChanged) {
      const bounds = L.latLngBounds(latLngs);
      map.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 6,
        animate: true,
        duration: 1.2
      });
      lastChapterRef.current = selectedChapter;
    } else if (activeMilestoneId) {
      // Otherwise, pan/center to active milestone
      const active = resolvedMilestones.find(m => m.id === activeMilestoneId);
      if (active) {
        map.setView([active.lat, active.lng], 5, {
          animate: true,
          duration: 1.0
        });
      }
    }

  }, [resolvedMilestones, selectedChapter, activeMilestoneId]);

  const isLight = theme === 'light';

  return (
    <div className="relative w-full h-full">
      {/* Decorative Circuit Board Lines or Background Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none z-0">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="mapGrid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke={isLight ? '#C41E3A' : '#D4AF37'} strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#mapGrid)" />
          <circle cx="50%" cy="50%" r="150" fill="none" stroke={isLight ? '#C41E3A' : '#D4AF37'} strokeWidth="0.5" strokeDasharray="5,5" />
        </svg>
      </div>

      {/* Header Info Overlays on Map */}
      <div className="absolute top-4 left-4 z-[1000] max-w-[280px] sm:max-w-md pointer-events-none">
        <div className={`p-3 rounded-2xl border shadow-xl backdrop-blur-md ${
          isLight 
            ? 'bg-white/90 border-amber-500/20 text-slate-800' 
            : 'bg-[#001020]/90 border-[#D4AF37]/20 text-white'
        }`}>
          <div className="flex items-center gap-1.5">
            <Compass className={`animate-spin ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`} style={{ animationDuration: '15s' }} size={16} />
            <span className={`text-[9px] uppercase tracking-widest font-black ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
              Bản đồ số tương tác
            </span>
          </div>
          <h3 className={`text-xs sm:text-sm font-extrabold mt-1 leading-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Hành Trình Cứu Nước Vạn Dặm
          </h3>
        </div>
      </div>

      {/* Autoplay Float Control Panel */}
      <div className="absolute bottom-4 left-4 z-[1000] pointer-events-auto">
        <div className={`flex items-center gap-2 px-3 py-2 rounded-2xl border shadow-2xl backdrop-blur-md ${
          isLight ? 'bg-white/95 border-amber-500/20 text-slate-800' : 'bg-[#001020]/95 border-white/10'
        }`}>
          <button
            onClick={onToggleAutoplay}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
              isAutoplay 
                ? 'bg-[#C41E3A] text-white shadow-lg' 
                : isLight
                  ? 'bg-[#C41E3A]/90 hover:bg-[#C41E3A] text-white'
                  : 'bg-[#D4AF37] text-[#001529] hover:bg-[#ffe180]'
            }`}
          >
            {isAutoplay ? (
              <>
                <Pause size={10} fill="currentColor" />
                <span>Dừng tự chạy</span>
              </>
            ) : (
              <>
                <Play size={10} fill="currentColor" />
                <span>Tự động khám phá</span>
              </>
            )}
          </button>

          {isAutoplay && (
            <select
              value={playbackSpeed}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              className={`border text-[9px] font-bold px-2 py-1 rounded-lg cursor-pointer outline-none transition-colors ${
                isLight 
                  ? 'bg-white border-stone-200 text-slate-800' 
                  : 'bg-black/40 border-white/10 text-white'
              }`}
            >
              <option value={3000}>Nhanh (3s)</option>
              <option value={6000}>Vừa (6s)</option>
              <option value={10000}>Chậm (10s)</option>
            </select>
          )}
        </div>
      </div>

      {/* Interactive Map Area (Leaflet) */}
      <div 
        ref={mapContainerRef} 
        className="w-full h-full z-10"
      />

      {/* Loading overlay */}
      {resolvedMilestones.length === 0 && (
        <div className={`absolute inset-0 flex flex-col items-center justify-center gap-2.5 z-[2000] ${
          isLight ? 'bg-white/95' : 'bg-[#000d1a]/95'
        }`}>
          <div className={`w-8 h-8 border-3 rounded-full animate-spin ${
            isLight ? 'border-[#C41E3A] border-t-transparent' : 'border-[#D4AF37] border-t-transparent'
          }`}></div>
          <span className={`text-xs tracking-wider uppercase font-bold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
            Đang nạp dữ liệu bản đồ số...
          </span>
        </div>
      )}
    </div>
  );
}
