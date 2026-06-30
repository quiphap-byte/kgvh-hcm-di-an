/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JourneyMilestone, OutstandingWork, DailyEvent, QuizQuestion, Badge, UserQuizScore, VideoItem } from '../types';
import { initialMilestones, initialWorks, initialDailyEvents, initialQuizzes, initialBadges } from './seedData';

// Local storage keys
const KEY_MILESTONES = 'hcm_milestones';
const KEY_WORKS = 'hcm_works';
const KEY_EVENTS = 'hcm_events';
const KEY_QUIZZES = 'hcm_quizzes';
const KEY_BADGES = 'hcm_badges';
const KEY_SCORES = 'hcm_scores';
const KEY_VIDEOS = 'hcm_videos';

const initialVideos: VideoItem[] = [
  {
    id: 'vid-1',
    title: 'Hồ Chí Minh - Chân dung một con người',
    description: 'Bộ phim tài liệu lịch sử kinh điển phác họa cuộc đời cách mạng vĩ đại và phong cách sống giản dị, thanh cao của Lãnh tụ Hồ Chí Minh.',
    youtubeUrl: 'https://www.youtube.com/watch?v=yYkZclmD968',
    category: 'Phim tư liệu',
    createdAt: '2026-01-01T00:00:00.000Z',
    status: 'approved'
  },
  {
    id: 'vid-2',
    title: 'Hành trình cứu nước của Bác Hồ (1911 - 1941)',
    description: 'Phim hoạt hình 3D tư liệu tái hiện sinh động 30 năm bôn ba khắp thế giới của chàng thanh niên yêu nước Nguyễn Tất Thành.',
    youtubeUrl: 'https://www.youtube.com/watch?v=680_n1tN7q0',
    category: 'Phim tư liệu',
    createdAt: '2026-01-02T00:00:00.000Z',
    status: 'approved'
  },
  {
    id: 'vid-3',
    title: 'Kể chuyện: Bác Hồ và ba lô hành lý',
    description: 'Câu chuyện xúc động về sự giản dị, tiết kiệm và tấm lòng luôn hướng về đồng bào của Bác Hồ trong suốt những năm kháng chiến.',
    youtubeUrl: 'https://www.youtube.com/watch?v=M9m-wz2p2vY',
    category: 'Kể chuyện về Bác',
    createdAt: '2026-01-03T00:00:00.000Z',
    status: 'approved'
  },
  {
    id: 'vid-4',
    title: 'Bài hát: Ai yêu Bác Hồ Chí Minh hơn thiếu niên nhi đồng',
    description: 'Ca khúc bất hủ ca ngợi tình yêu bao la của Chủ tịch Hồ Chí Minh dành cho thế hệ mầm non tương lai của đất nước.',
    youtubeUrl: 'https://www.youtube.com/watch?v=2r1pXInb24E',
    category: 'Bài hát về Bác',
    createdAt: '2026-01-04T00:00:00.000Z',
    status: 'approved'
  }
];

// Initialize data if not present
export function initializeDB() {
  const storedMilestones = localStorage.getItem(KEY_MILESTONES);
  if (!storedMilestones) {
    localStorage.setItem(KEY_MILESTONES, JSON.stringify(initialMilestones));
  } else {
    try {
      const parsed = JSON.parse(storedMilestones);
      if (Array.isArray(parsed) && parsed.length < initialMilestones.length) {
        localStorage.setItem(KEY_MILESTONES, JSON.stringify(initialMilestones));
      }
    } catch (e) {
      localStorage.setItem(KEY_MILESTONES, JSON.stringify(initialMilestones));
    }
  }
  const storedWorks = localStorage.getItem(KEY_WORKS);
  if (!storedWorks) {
    localStorage.setItem(KEY_WORKS, JSON.stringify(initialWorks));
  } else {
    try {
      const parsed = JSON.parse(storedWorks);
      const hasStbookLinks = Array.isArray(parsed) && parsed.some(w => w.stbookLink);
      if (!hasStbookLinks) {
        localStorage.setItem(KEY_WORKS, JSON.stringify(initialWorks));
      }
    } catch (e) {
      localStorage.setItem(KEY_WORKS, JSON.stringify(initialWorks));
    }
  }
  const storedEvents = localStorage.getItem(KEY_EVENTS);
  if (!storedEvents) {
    localStorage.setItem(KEY_EVENTS, JSON.stringify(initialDailyEvents));
  } else {
    try {
      const parsed = JSON.parse(storedEvents);
      const isMissingImages = Array.isArray(parsed) && parsed.length > 0 && !parsed[0].imageUrl;
      if (isMissingImages || (Array.isArray(parsed) && parsed.length < 50)) {
        localStorage.setItem(KEY_EVENTS, JSON.stringify(initialDailyEvents));
      }
    } catch (e) {
      localStorage.setItem(KEY_EVENTS, JSON.stringify(initialDailyEvents));
    }
  }
  if (!localStorage.getItem(KEY_QUIZZES)) {
    localStorage.setItem(KEY_QUIZZES, JSON.stringify(initialQuizzes));
  }
  if (!localStorage.getItem(KEY_BADGES)) {
    localStorage.setItem(KEY_BADGES, JSON.stringify(initialBadges));
  }
  if (!localStorage.getItem(KEY_SCORES)) {
    localStorage.setItem(KEY_SCORES, JSON.stringify([]));
  }
  if (!localStorage.getItem(KEY_VIDEOS)) {
    localStorage.setItem(KEY_VIDEOS, JSON.stringify(initialVideos));
  }
}

// MILESTONES API
export function getMilestones(includeDrafts = false): JourneyMilestone[] {
  initializeDB();
  const raw = localStorage.getItem(KEY_MILESTONES);
  const data: JourneyMilestone[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveMilestones(data: JourneyMilestone[]) {
  localStorage.setItem(KEY_MILESTONES, JSON.stringify(data));
}

// WORKS API
export function getWorks(includeDrafts = false): OutstandingWork[] {
  initializeDB();
  const raw = localStorage.getItem(KEY_WORKS);
  const data: OutstandingWork[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveWorks(data: OutstandingWork[]) {
  localStorage.setItem(KEY_WORKS, JSON.stringify(data));
}

// DAILY EVENTS API
export function getDailyEvents(includeDrafts = false): DailyEvent[] {
  initializeDB();
  const raw = localStorage.getItem(KEY_EVENTS);
  const data: DailyEvent[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveDailyEvents(data: DailyEvent[]) {
  localStorage.setItem(KEY_EVENTS, JSON.stringify(data));
}

// QUIZZES API
export function getQuizzes(includeDrafts = false): QuizQuestion[] {
  initializeDB();
  const raw = localStorage.getItem(KEY_QUIZZES);
  const data: QuizQuestion[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveQuizzes(data: QuizQuestion[]) {
  localStorage.setItem(KEY_QUIZZES, JSON.stringify(data));
}

// BADGES API
export function getBadges(): Badge[] {
  initializeDB();
  const raw = localStorage.getItem(KEY_BADGES);
  return raw ? JSON.parse(raw) : [];
}

export function saveBadges(data: Badge[]) {
  localStorage.setItem(KEY_BADGES, JSON.stringify(data));
}

export function unlockBadge(badgeId: string): Badge[] {
  const badges = getBadges();
  const updated = badges.map(badge => {
    if (badge.id === badgeId && !badge.unlockedAt) {
      return { ...badge, unlockedAt: new Date().toISOString() };
    }
    return badge;
  });
  saveBadges(updated);
  return updated;
}

// SCORES API
export function getScores(): UserQuizScore[] {
  initializeDB();
  const raw = localStorage.getItem(KEY_SCORES);
  return raw ? JSON.parse(raw) : [];
}

export function saveScore(category: string, score: number): UserQuizScore[] {
  const scores = getScores();
  const newScore: UserQuizScore = {
    category,
    score,
    date: new Date().toLocaleString('vi-VN'),
    completed: true,
  };
  scores.push(newScore);
  localStorage.setItem(KEY_SCORES, JSON.stringify(scores));
  return scores;
}

export function resetAllData() {
  localStorage.setItem(KEY_MILESTONES, JSON.stringify(initialMilestones));
  localStorage.setItem(KEY_WORKS, JSON.stringify(initialWorks));
  localStorage.setItem(KEY_EVENTS, JSON.stringify(initialDailyEvents));
  localStorage.setItem(KEY_QUIZZES, JSON.stringify(initialQuizzes));
  localStorage.setItem(KEY_BADGES, JSON.stringify(initialBadges));
  localStorage.setItem(KEY_SCORES, JSON.stringify([]));
  localStorage.setItem(KEY_VIDEOS, JSON.stringify(initialVideos));
}

// VIDEOS API
export function getVideos(includeDrafts = false): VideoItem[] {
  initializeDB();
  const raw = localStorage.getItem(KEY_VIDEOS);
  const data: VideoItem[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveVideos(data: VideoItem[]) {
  localStorage.setItem(KEY_VIDEOS, JSON.stringify(data));
}
