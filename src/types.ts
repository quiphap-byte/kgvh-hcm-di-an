/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface JourneyMilestone {
  id: string;
  year: number;
  date: string;
  location: string;
  event: string;
  significance: string;
  image: string;
  coordinates: {
    x: number; // Percent from left (0-100)
    y: number; // Percent from top (0-100)
    name: string;
    lat?: number;
    lng?: number;
  };
  summary?: string; // Tóm tắt ngắn gọn cho học sinh, sinh viên
  reflection?: string; // Câu hỏi suy ngẫm sâu sắc
  kioskAudio?: string; // Kịch bản thuyết minh kiosk 60s
  draftSummary?: string;
  draftReflection?: string;
  draftKioskAudio?: string;
  hasPendingDraft?: boolean;
  status: 'approved' | 'draft';
  chapter?: number; // Chặng (1 to 10)
  alias?: string; // Bí danh cách mạng
}

export interface OutstandingWork {
  id: string;
  title: string;
  year: string;
  category: 'Chính luận' | 'Thơ' | 'Văn kiện' | 'Lời kêu gọi' | 'Di chúc';
  shortDescription: string;
  context: string;
  mainContent: string;
  historicalValue: string;
  ideologicalValue: string;
  reflectionQuestions?: string; // Câu hỏi thảo luận và suy ngẫm thực tế
  image: string;
  stbookLink?: string; // Link đọc sách điện tử chính thức tại stbook.vn
  summary?: string; // Tóm tắt ngắn gọn cho học sinh, sinh viên
  kioskAudio?: string; // Kịch bản thuyết minh kiosk 60s
  draftSummary?: string;
  draftReflection?: string;
  draftKioskAudio?: string;
  hasPendingDraft?: boolean;
  status: 'approved' | 'draft';
}

export interface DailyEvent {
  id: string;
  month: number;
  day: number;
  title: string;
  event: string;
  quote?: string;
  year?: string;
  reflection?: string;
  kioskAudio?: string;
  summary?: string;
  draftSummary?: string;
  draftReflection?: string;
  draftKioskAudio?: string;
  hasPendingDraft?: boolean;
  status: 'approved' | 'draft';
  imageUrl?: string;
  imageCaption?: string;
}

export interface QuizQuestion {
  id: string;
  category: 'journey' | 'works' | 'events';
  question: string;
  options: string[];
  correctAnswer: number; // index of the correct option (0-3)
  explanation: string;
  sourceId?: string; // links to journey id, work id, or event id
  status: 'approved' | 'draft';
}

export interface UserQuizScore {
  category: string;
  score: number; // out of 5
  date: string;
  completed: boolean;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name
  unlockedAt?: string;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string; // URL link or YouTube Video ID
  category: string; // e.g. "Phim tư liệu", "Kể chuyện về Bác", "Bài hát về Bác"
  createdAt: string;
  status: 'approved' | 'draft';
}

export interface GalleryTimelineItem {
  id: string;
  year: string; // e.g., "1890", "1911", "1920", "1945", "1950", "1969"
  title: string;
  description: string;
  imageUrl: string;
  period: string; // e.g., "Thời niên thiếu (1890 - 1911)", "Tìm đường cứu nước (1911 - 1920)", "Hoạt động quốc tế (1920 - 1941)", "Kháng chiến & Độc lập (1941 - 1954)", "Xây dựng Tổ quốc (1954 - 1969)"
  status: 'approved' | 'draft';
  createdAt: string;
}

