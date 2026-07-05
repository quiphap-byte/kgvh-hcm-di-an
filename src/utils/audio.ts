/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

let currentUtterance: SpeechSynthesisUtterance | null = null;

// Speech Synthesis (TTS) Helper
export function speakText(text: string, onStart?: () => void, onEnd?: () => void) {
  if (!('speechSynthesis' in window)) {
    console.warn('Trình duyệt không hỗ trợ tổng hợp giọng nói.');
    return;
  }

  // Cancel any ongoing speaking
  window.speechSynthesis.cancel();

  // Clean raw HTML or markdown markdown tags if any
  const cleanText = text
    .replace(/<\/?[^>]+(>|$)/g, "") // HTML tags
    .replace(/[#*`_~\[\]()]/g, "") // Markdown characters
    .trim();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  
  // Set Vietnamese language
  utterance.lang = 'vi-VN';
  
  // Try to find a Vietnamese voice if available
  const voices = window.speechSynthesis.getVoices();
  const viVoice = voices.find(voice => voice.lang.includes('vi') || voice.lang.includes('VI'));
  if (viVoice) {
    utterance.voice = viVoice;
  }
  
  utterance.rate = 1.05; // Slightly faster for natural Vietnamese flow
  utterance.pitch = 1.0;

  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;
  utterance.onerror = (e) => {
    console.error('Speech synthesis error:', e);
    if (onEnd) onEnd();
  };

  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeaking() {
  if ('speechSynthesis' in window) {
    return window.speechSynthesis.speaking;
  }
  return false;
}

// Web Audio API Synthesizer (Saves having to load external files)
let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playCorrectSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Create dual-tone chime (E5 -> G5)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc1.type = 'sine';
    osc2.type = 'triangle';
    
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.15, now + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    
    osc1.frequency.setValueAtTime(659.25, now); // E5
    osc1.frequency.exponentialRampToValueAtTime(783.99, now + 0.15); // G5
    
    osc2.frequency.setValueAtTime(659.25, now);
    osc2.frequency.exponentialRampToValueAtTime(783.99, now + 0.15);
    
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc1.start(now);
    osc2.start(now);
    
    osc1.stop(now + 0.4);
    osc2.stop(now + 0.4);
  } catch (error) {
    console.warn('Không thể phát âm thanh:', error);
  }
}

export function playIncorrectSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Create a low buzzer sound (A2 -> F2)
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = 'sawtooth';
    
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.12, now + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    
    osc.frequency.setValueAtTime(110.00, now); // A2
    osc.frequency.linearRampToValueAtTime(87.31, now + 0.25); // F2
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.4);
  } catch (error) {
    console.warn('Không thể phát âm thanh:', error);
  }
}

export function playTrophySound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Simple fanfare (C4 -> E4 -> G4 -> C5)
    const notes = [261.63, 329.63, 392.00, 523.25];
    const duration = 0.15;
    
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * duration);
      
      gainNode.gain.setValueAtTime(0, now + idx * duration);
      gainNode.gain.linearRampToValueAtTime(0.1, now + idx * duration + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + idx * duration + duration + 0.1);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(now + idx * duration);
      osc.stop(now + idx * duration + duration + 0.15);
    });
  } catch (error) {
    console.warn('Không thể phát âm thanh:', error);
  }
}
