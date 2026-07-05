/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Square, Play } from 'lucide-react';
import { speakText, stopSpeaking, isSpeaking } from '../utils/audio';
import { useTheme } from '../context/ThemeContext';

interface AudioReaderButtonProps {
  textToRead: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function AudioReaderButton({ textToRead, className = '', size = 'md' }: AudioReaderButtonProps) {
  const { theme } = useTheme();
  const [isPlaying, setIsPlaying] = useState(false);
  const isLight = theme === 'light';

  useEffect(() => {
    // Periodically check if speechSynthesis is still playing (especially if it ends naturally)
    const interval = setInterval(() => {
      if (isPlaying && !isSpeaking()) {
        setIsPlaying(false);
      }
    }, 500);

    return () => {
      clearInterval(interval);
      if (isPlaying) {
        stopSpeaking();
      }
    };
  }, [isPlaying]);

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering card click actions
    
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      speakText(
        textToRead,
        () => setIsPlaying(true),
        () => setIsPlaying(false)
      );
    }
  };

  const iconSize = size === 'sm' ? 14 : size === 'md' ? 18 : 22;

  return (
    <button
      onClick={handleTogglePlay}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black tracking-wide uppercase transition-all duration-300 cursor-pointer shadow-sm ${
        isPlaying
          ? isLight
            ? 'bg-[#C41E3A] text-white animate-pulse'
            : 'bg-[#D4AF37] text-[#001020] animate-pulse'
          : isLight
            ? 'bg-amber-50 hover:bg-amber-100 text-slate-700 border border-amber-200'
            : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
      } ${className}`}
      title={isPlaying ? "Dừng giọng đọc thuyết minh" : "Nghe thuyết minh tự động bằng tiếng Việt"}
    >
      {isPlaying ? (
        <>
          <VolumeX size={iconSize} className="animate-bounce" />
          <span>Dừng Nghe</span>
        </>
      ) : (
        <>
          <Volume2 size={iconSize} />
          <span>Nghe Thuyết Minh</span>
        </>
      )}

      {/* Visual sound waves if playing */}
      {isPlaying && (
        <span className="flex items-center gap-0.5 ml-1">
          <span className="w-0.5 h-2.5 bg-current rounded-full animate-[bounce_0.8s_infinite]"></span>
          <span className="w-0.5 h-4 bg-current rounded-full animate-[bounce_0.8s_infinite_0.15s]"></span>
          <span className="w-0.5 h-3 bg-current rounded-full animate-[bounce_0.8s_infinite_0.3s]"></span>
        </span>
      )}
    </button>
  );
}
