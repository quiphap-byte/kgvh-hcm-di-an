/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JourneyMilestone, OutstandingWork, DailyEvent, QuizQuestion, Badge, UserQuizScore, VideoItem, GalleryTimelineItem } from '../types';
import { initialMilestones, initialWorks, initialDailyEvents, initialQuizzes, initialBadges, initialGallery } from './seedData';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

// Local storage keys
const KEY_MILESTONES = 'hcm_milestones';
const KEY_WORKS = 'hcm_works';
const KEY_EVENTS = 'hcm_events';
const KEY_QUIZZES = 'hcm_quizzes';
const KEY_BADGES = 'hcm_badges';
const KEY_SCORES = 'hcm_scores';
const KEY_VIDEOS = 'hcm_videos';
const KEY_GALLERY = 'hcm_gallery';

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

let isRealtimeSyncActive = false;

// Initialize data if not present, and synchronize with Firebase Firestore
export function initializeDB() {
  // Thực hiện xóa sạch dữ liệu sự kiện một lần duy nhất theo yêu cầu của người dùng để họ tự thêm thủ công
  if (localStorage.getItem('hcm_events_cleared_v1') !== 'true') {
    localStorage.setItem(KEY_EVENTS, JSON.stringify([]));
    setDoc(doc(db, 'hcm_data', 'events'), { list: [] }).catch(err => {
      console.error('Lỗi khi xóa tài liệu sự kiện trên Firestore:', err);
    });
    localStorage.setItem('hcm_events_cleared_v1', 'true');
  }

  const storedMilestones = localStorage.getItem(KEY_MILESTONES);
  if (!storedMilestones) {
    localStorage.setItem(KEY_MILESTONES, JSON.stringify(initialMilestones));
  } else {
    try {
      JSON.parse(storedMilestones);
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
      if (!Array.isArray(parsed)) {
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
      if (!Array.isArray(parsed)) {
        localStorage.setItem(KEY_EVENTS, JSON.stringify(initialDailyEvents));
      }
    } catch (e) {
      localStorage.setItem(KEY_EVENTS, JSON.stringify(initialDailyEvents));
    }
  }

  if (!localStorage.getItem(KEY_QUIZZES)) {
    localStorage.setItem(KEY_QUIZZES, JSON.stringify(initialQuizzes));
  }
  if (!localStorage.getItem(KEY_GALLERY)) {
    localStorage.setItem(KEY_GALLERY, JSON.stringify(initialGallery));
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

  // Trigger background Firebase Firestore synchronization
  syncWithFirestore();
}

// Thiết lập lắng nghe thay đổi thời gian thực từ Firebase Firestore
export function syncWithFirestore() {
  if (isRealtimeSyncActive) return;
  isRealtimeSyncActive = true;

  try {
    const keys = [
      { key: KEY_MILESTONES, docName: 'milestones', initial: initialMilestones },
      { key: KEY_WORKS, docName: 'works', initial: initialWorks },
      { key: KEY_EVENTS, docName: 'events', initial: initialDailyEvents },
      { key: KEY_QUIZZES, docName: 'quizzes', initial: initialQuizzes },
      { key: KEY_BADGES, docName: 'badges', initial: initialBadges },
      { key: KEY_SCORES, docName: 'scores', initial: [] as any[] },
      { key: KEY_VIDEOS, docName: 'videos', initial: initialVideos },
      { key: KEY_GALLERY, docName: 'gallery', initial: initialGallery },
    ];

    keys.forEach(({ key, docName, initial }) => {
      try {
        const docRef = doc(db, 'hcm_data', docName);
        
        onSnapshot(docRef, (snapshot) => {
          if (snapshot.exists()) {
            const remoteData = snapshot.data();
            if (remoteData && Array.isArray(remoteData.list)) {
              const remoteStr = JSON.stringify(remoteData.list);
              const localStr = localStorage.getItem(key);
              if (remoteStr !== localStr) {
                localStorage.setItem(key, remoteStr);
                // Phát sự kiện để báo cho các Component của React biết dữ liệu mới đã được cập nhật
                window.dispatchEvent(new Event('hcm-db-synced'));
              }
            }
          } else {
            // Document không tồn tại, khởi tạo dữ liệu mặc định lên Firestore
            const localStr = localStorage.getItem(key);
            const listToSave = localStr ? JSON.parse(localStr) : initial;
            setDoc(docRef, { list: listToSave }).catch(err => {
              console.error(`Lỗi khởi tạo tài liệu ${docName} trên Firestore:`, err);
            });
          }
        }, (error) => {
          console.error(`Lỗi lắng nghe đồng bộ thời gian thực cho ${docName}:`, error);
        });
      } catch (err) {
        console.error(`Lỗi thiết lập onSnapshot cho ${docName}:`, err);
      }
    });
  } catch (error) {
    console.error('Lỗi thiết lập cơ chế đồng bộ thời gian thực Firebase Firestore:', error);
  }
}

// MILESTONES API
export function getMilestones(includeDrafts = false): JourneyMilestone[] {
  const raw = localStorage.getItem(KEY_MILESTONES);
  const data: JourneyMilestone[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveMilestones(data: JourneyMilestone[]) {
  localStorage.setItem(KEY_MILESTONES, JSON.stringify(data));
  setDoc(doc(db, 'hcm_data', 'milestones'), { list: data }).catch(err => {
    console.error('Lỗi lưu milestones vào Firestore:', err);
  });
}

// WORKS API
export function getWorks(includeDrafts = false): OutstandingWork[] {
  const raw = localStorage.getItem(KEY_WORKS);
  const data: OutstandingWork[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveWorks(data: OutstandingWork[]) {
  localStorage.setItem(KEY_WORKS, JSON.stringify(data));
  setDoc(doc(db, 'hcm_data', 'works'), { list: data }).catch(err => {
    console.error('Lỗi lưu tác phẩm vào Firestore:', err);
  });
}

// DAILY EVENTS API
export function getDailyEvents(includeDrafts = false): DailyEvent[] {
  const raw = localStorage.getItem(KEY_EVENTS);
  const data: DailyEvent[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveDailyEvents(data: DailyEvent[]) {
  localStorage.setItem(KEY_EVENTS, JSON.stringify(data));
  setDoc(doc(db, 'hcm_data', 'events'), { list: data }).catch(err => {
    console.error('Lỗi lưu sự kiện vào Firestore:', err);
  });
}

// QUIZZES API
export function getQuizzes(includeDrafts = false): QuizQuestion[] {
  const raw = localStorage.getItem(KEY_QUIZZES);
  const data: QuizQuestion[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveQuizzes(data: QuizQuestion[]) {
  localStorage.setItem(KEY_QUIZZES, JSON.stringify(data));
  setDoc(doc(db, 'hcm_data', 'quizzes'), { list: data }).catch(err => {
    console.error('Lỗi lưu quizzes vào Firestore:', err);
  });
}

// BADGES API
export function getBadges(): Badge[] {
  const raw = localStorage.getItem(KEY_BADGES);
  return raw ? JSON.parse(raw) : [];
}

export function saveBadges(data: Badge[]) {
  localStorage.setItem(KEY_BADGES, JSON.stringify(data));
  setDoc(doc(db, 'hcm_data', 'badges'), { list: data }).catch(err => {
    console.error('Lỗi lưu danh hiệu vào Firestore:', err);
  });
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
  setDoc(doc(db, 'hcm_data', 'scores'), { list: scores }).catch(err => {
    console.error('Lỗi lưu điểm số vào Firestore:', err);
  });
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
  localStorage.setItem(KEY_GALLERY, JSON.stringify(initialGallery));
  
  // Clear Firestore to defaults as well
  setDoc(doc(db, 'hcm_data', 'milestones'), { list: initialMilestones }).catch(() => {});
  setDoc(doc(db, 'hcm_data', 'works'), { list: initialWorks }).catch(() => {});
  setDoc(doc(db, 'hcm_data', 'events'), { list: initialDailyEvents }).catch(() => {});
  setDoc(doc(db, 'hcm_data', 'quizzes'), { list: initialQuizzes }).catch(() => {});
  setDoc(doc(db, 'hcm_data', 'badges'), { list: initialBadges }).catch(() => {});
  setDoc(doc(db, 'hcm_data', 'scores'), { list: [] }).catch(() => {});
  setDoc(doc(db, 'hcm_data', 'videos'), { list: initialVideos }).catch(() => {});
  setDoc(doc(db, 'hcm_data', 'gallery'), { list: initialGallery }).catch(() => {});
}

// VIDEOS API
export function getVideos(includeDrafts = false): VideoItem[] {
  const raw = localStorage.getItem(KEY_VIDEOS);
  const data: VideoItem[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveVideos(data: VideoItem[]) {
  localStorage.setItem(KEY_VIDEOS, JSON.stringify(data));
  setDoc(doc(db, 'hcm_data', 'videos'), { list: data }).catch(err => {
    console.error('Lỗi lưu videos vào Firestore:', err);
  });
}

// GALLERY API
export function getGallery(includeDrafts = false): GalleryTimelineItem[] {
  const raw = localStorage.getItem(KEY_GALLERY);
  const data: GalleryTimelineItem[] = raw ? JSON.parse(raw) : [];
  if (includeDrafts) return data;
  return data.filter(item => item.status === 'approved');
}

export function saveGallery(data: GalleryTimelineItem[]) {
  localStorage.setItem(KEY_GALLERY, JSON.stringify(data));
  setDoc(doc(db, 'hcm_data', 'gallery'), { list: data }).catch(err => {
    console.error('Lỗi lưu gallery vào Firestore:', err);
  });
}
