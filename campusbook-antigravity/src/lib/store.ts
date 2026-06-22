// 캠퍼스북 데이터 저장소
// localStorage 기반 (Supabase 미설정 시) + Supabase 지원
// 첫 로드 시 시드 데이터로 앱이 풍성하게 보이도록 합니다.

import { Book, ChatRoom, Message, Favorite } from './types';
import { getDeviceId, getDisplayName } from './device-id';
import { getSupabase, isSupabaseConfigured } from './supabase';
import { COLLEGES } from './departments';

const KEYS = {
  BOOKS: 'campusbook_books',
  ROOMS: 'campusbook_rooms',
  MSGS: 'campusbook_msgs',
  FAVS: 'campusbook_favs',
  SEEDED: 'campusbook_seeded', // 내부 버전 체크로 대체
};

function genId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
}
function now(): string { return new Date().toISOString(); }
function ago(hours: number): string { return new Date(Date.now() - hours * 3600000).toISOString(); }

function load<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}
function save<T>(key: string, data: T[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

// ===== 시드 데이터 =====
const SEED_BOOKS: Omit<Book, 'id' | 'owner_device_id'>[] = [
  // 1. 인문예술대학 (8개 학과)
  {
    title: '영어학 개론: 현대 영어 분석의 기초',
    category: '전공서적', college: '인문예술대학', department: '영어영문학과',
    price: 13000, condition: '상', images: ['/covers/humanities.png'], description: '깨끗합니다. 연필 밑줄 약간 있어요.',
    status: '판매중', display_name: '익명영문', created_at: ago(2),
  },
  {
    title: '동아시아 역사와 문화 콘텐츠',
    category: '전공서적', college: '인문예술대학', department: '역사문화콘텐츠학과',
    price: 16000, condition: '중', images: ['/covers/humanities.png'], description: '시험 기출 정리 유인물 같이 드립니다.',
    status: '판매중', display_name: '익명역사', created_at: ago(4),
  },
  {
    title: '서사 창작론과 스토리텔링의 실제',
    category: '전공서적', college: '인문예술대학', department: '문예콘텐츠창작학과',
    price: 10000, condition: '상', images: ['/covers/humanities.png'], description: '접힌 자국 없는 완전 새책입니다.',
    status: '판매중', display_name: '익명문예', created_at: ago(6),
  },
  {
    title: '레이아웃과 타이포그래피 (시각디자인 기초)',
    category: '전공서적', college: '인문예술대학', department: '시각디자인학과',
    price: 22000, condition: '상', images: ['/covers/design.png'], description: '디자인과 전공 필수 서적. 대학교재용.',
    status: '판매중', display_name: '익명시디', created_at: ago(8),
  },
  {
    title: '인간공학적 제품 디자인 원론',
    category: '전공서적', college: '인문예술대학', department: '산업디자인학과',
    price: 18000, condition: '중', images: ['/covers/design.png'], description: '실습 시 참고하기 좋습니다.',
    status: '판매중', display_name: '익명산디', created_at: ago(10),
  },
  {
    title: '연기자를 위한 화술과 신체 훈련법',
    category: '전공서적', college: '인문예술대학', department: '연기예술학과',
    price: 14000, condition: '상', images: ['/covers/arts.png'], description: '연극영화과 교재. 거의 안 썼습니다.',
    status: '판매중', display_name: '익명연기', created_at: ago(12),
  },
  {
    title: '세계 영화사 강의 및 영화 비평 입문',
    category: '전공서적', college: '인문예술대학', department: '영화영상학과',
    price: 15000, condition: '하', images: ['/covers/arts.png'], description: '형광펜 밑줄이 꽤 많으나 필기 공부엔 좋습니다.',
    status: '판매중', display_name: '익명영화', created_at: ago(14),
  },
  {
    title: '재즈 화성학 1 (핵심 이론과 건반 응용)',
    category: '전공서적', college: '인문예술대학', department: '실용음악학과',
    price: 12000, condition: '중', images: ['/covers/arts.png'], description: '스프링 제본되어 공부하기 편합니다.',
    status: '판매중', display_name: '익명실음', created_at: ago(16),
  },

  // 2. 글로벌산업통상대학 (4개 학과)
  {
    title: '미시경제학 제8판 (이준구 저)',
    category: '전공서적', college: '글로벌산업통상대학', department: '글로벌경제학과',
    price: 15000, condition: '상', images: ['/covers/economics.png'], description: '표지에 아세테이트 필름 씌워 두어 매우 깨끗합니다.',
    status: '판매중', display_name: '익명경제', created_at: ago(18),
  },
  {
    title: '마케팅 관리론 (Kotler & Keller)',
    category: '전공서적', college: '글로벌산업통상대학', department: '경영학과',
    price: 28000, condition: '중', images: ['/covers/economics.png'], description: '경영학과 전필 교재. 한 학기 동안 썼습니다.',
    status: '판매중', display_name: '익명경영', created_at: ago(20),
  },
  {
    title: '국제무역 실무론 (최신 개정판)',
    category: '전공서적', college: '글로벌산업통상대학', department: '국제통상학과',
    price: 17000, condition: '상', images: ['/covers/economics.png'], description: '무역영어 기출 팁 메모가 포함되어 있습니다.',
    status: '판매중', display_name: '익명무역', created_at: ago(22),
  },
  {
    title: '글로벌 다문화 사회의 이해와 지역학',
    category: '전공서적', college: '글로벌산업통상대학', department: '국제지역학부',
    price: 9000, condition: '하', images: ['/covers/economics.png'], description: '중고감이 다소 있지만 읽는 데 문제 없습니다.',
    status: '판매중', display_name: '익명지역', created_at: ago(24),
  },

  // 3. 공과대학 (10개 학과)
  {
    title: '전자기학 (Sadiku 제7판 번역서)',
    category: '전공서적', college: '공과대학', department: '전기공학전공',
    price: 20000, condition: '중', images: ['/covers/engineering.png'], description: '연습문제 풀이 필기 있음.',
    status: '판매중', display_name: '익명전기', created_at: ago(26),
  },
  {
    title: '화학반응공학 (Fogler 5th Edition)',
    category: '전공서적', college: '공과대학', department: '화학공학전공',
    price: 23000, condition: '상', images: ['/covers/science.png'], description: '필기 아예 없는 최상급 교재.',
    status: '판매중', display_name: '익명화공', created_at: ago(28),
  },
  {
    title: '재료과학과 공학 (Callister 10판)',
    category: '전공서적', college: '공과대학', department: '신소재공학과',
    price: 21000, condition: '상', images: ['/covers/science.png'], description: '신소재 전필. 에어캡 포장해 둡니다.',
    status: '판매중', display_name: '익명신소재', created_at: ago(30),
  },
  {
    title: '현대 생산운영관리 (개정판)',
    category: '전공서적', college: '공과대학', department: '산업경영공학과',
    price: 15000, condition: '중', images: ['/covers/engineering.png'], description: '내부 상태 매우 양호.',
    status: '판매중', display_name: '익명산공', created_at: ago(32),
  },
  {
    title: '건축 재료 및 구조역학 연습',
    category: '전공서적', college: '공과대학', department: '건축공학전공',
    price: 19000, condition: '하', images: ['/covers/engineering.png'], description: '제본용이지만 공부하긴 충분합니다.',
    status: '판매중', display_name: '익명건공', created_at: ago(34),
  },
  {
    title: '서양 건축사: 고대부터 현대까지',
    category: '전공서적', college: '공과대학', department: '건축학전공',
    price: 25000, condition: '상', images: ['/covers/engineering.png'], description: '전공 교재로 샀는데 소장용으로 보관해 둠.',
    status: '판매중', display_name: '익명건축', created_at: ago(36),
  },
  {
    title: '토질역학 개론 및 수리학 기초',
    category: '전공서적', college: '공과대학', department: '토목공학전공',
    price: 14000, condition: '중', images: ['/covers/engineering.png'], description: '무난한 사용감입니다.',
    status: '판매중', display_name: '익명토목', created_at: ago(38),
  },
  {
    title: '지능형 도시 계획과 스마트 인프라 기술',
    category: '전공서적', college: '공과대학', department: '스마트시티전공',
    price: 18000, condition: '상', images: ['/covers/engineering.png'], description: '최근 개설 강좌의 필수 교재.',
    status: '판매중', display_name: '익명스마트', created_at: ago(40),
  },
  {
    title: '폐기물 처리공학 및 신재생에너지 개론',
    category: '전공서적', college: '공과대학', department: '환경에너지공학전공',
    price: 12000, condition: '중', images: ['/covers/science.png'], description: '환경과 전공 교과서.',
    status: '판매중', display_name: '익명환경', created_at: ago(42),
  },
  {
    title: '아동 발달 및 심리상담의 이론과 실제',
    category: '전공서적', college: '공과대학', department: '아동청소년상담스마트융합학과',
    price: 16000, condition: '상', images: ['/covers/humanities.png'], description: '상담학과 필수 전필 교재.',
    status: '판매중', display_name: '익명상담', created_at: ago(44),
  },

  // 4. 컴퓨터공학대학 (4개 학과)
  {
    title: 'C++ 프로그래밍 입문 (쉽게 배우는 C++)',
    category: '전공서적', college: '컴퓨터공학대학', department: '컴퓨터공학과',
    price: 11000, condition: '중', images: ['/covers/computer.png'], description: '초반 예제 부분에 소스코드 타이핑 흔적 필기 있음.',
    status: '판매중', display_name: '익명컴공', created_at: ago(46),
  },
  {
    title: '자바와 소프트웨어 공학 패턴',
    category: '전공서적', college: '컴퓨터공학대학', department: '소프트웨어학과',
    price: 15000, condition: '상', images: ['/covers/computer.png'], description: '중고치고 깨끗합니다.',
    status: '판매중', display_name: '익명소프트', created_at: ago(48),
  },
  {
    title: '밑바닥부터 시작하는 딥러닝 1, 2 세트',
    category: '전공서적', college: '컴퓨터공학대학', department: '인공지능학과',
    price: 22000, condition: '상', images: ['/covers/computer.png'], description: '보관만 한 도서입니다.',
    status: '판매중', display_name: '익명인공', created_at: ago(50),
  },
  {
    title: '알기 쉬운 정보보안학 개론 (암호학과 네트워크)',
    category: '전공서적', college: '컴퓨터공학대학', department: '정보보안학과',
    price: 13000, condition: '중', images: ['/covers/computer.png'], description: '중간 기말 대비 필기 정리본 같이 줌.',
    status: '판매중', display_name: '익명보안', created_at: ago(52),
  },

  // 5. 자연과학대학 (4개 학과)
  {
    title: '현대 대수학 (Fraleigh 제7판 번역본)',
    category: '전공서적', college: '자연과학대학', department: '수학과',
    price: 18000, condition: '중', images: ['/covers/math.png'], description: '수학과 마의 장벽 프랄라이. 전선 대비용.',
    status: '판매중', display_name: '익명수학', created_at: ago(54),
  },
  {
    title: '일반물리학 1, 2권 세트 (할리데이 11판)',
    category: '전공서적', college: '자연과학대학', department: '물리학과',
    price: 30000, condition: '상', images: ['/covers/science.png'], description: '물리과 및 공대 공통 필수 새것 수준.',
    status: '판매중', display_name: '익명물리', created_at: ago(56),
  },
  {
    title: '유기화학 제9판 (Wade 번역서)',
    category: '전공서적', college: '자연과학대학', department: '화학과',
    price: 25000, condition: '상', images: ['/covers/science.png'], description: '화학과 필수 이수 유기화학.',
    status: '판매중', display_name: '익명화학', created_at: ago(58),
  },
  {
    title: '캠벨 생명과학 제12판 (대표도서)',
    category: '전공서적', college: '자연과학대학', department: '생명과학과',
    price: 35000, condition: '중', images: ['/covers/science.png'], description: '생명과 바이블. 두껍지만 알찬 전필 교재.',
    status: '판매중', display_name: '익명생명', created_at: ago(60),
  },

  // 6. 교양서적
  {
    title: '대학 글쓰기와 논리적 사고',
    category: '교양서적', college: '', department: '',
    price: 8000, condition: '상', images: ['/covers/humanities.png'], description: '1학년 필수 공통 교양 교재입니다.',
    status: '판매중', display_name: '익명교양', created_at: ago(62),
  },
  {
    title: '토익 보카 스타터 (해커스 노랭이)',
    category: '교양서적', college: '', department: '',
    price: 5000, condition: '상', images: ['/covers/economics.png'], description: '앞에 몇 장 보고 안 봤습니다.',
    status: '판매중', display_name: '익명교양2', created_at: ago(64),
  }
];

export function seedIfNeeded() {
  if (typeof window === 'undefined') return;
  
  const SEED_VERSION_KEY = 'campusbook_seeded_version';
  const CURRENT_VERSION = 'v2';
  
  if (localStorage.getItem(SEED_VERSION_KEY) === CURRENT_VERSION) return;

  const currentBooks = load<Book>(KEYS.BOOKS);
  // 기존 시드 데이터 제거 (display_name이 '익명' + 학과별 고정 시드로 매핑되는 prefix가 있거나 owner_device_id가 'seed_'로 시작하는 도서 필터)
  const userBooks = currentBooks.filter(b => !b.owner_device_id.startsWith('seed_'));

  const seededBooks: Book[] = SEED_BOOKS.map(b => ({
    ...b,
    id: genId(),
    owner_device_id: 'seed_' + genId().slice(0, 8),
    college: b.college || '',
    department: b.department || '',
  }));

  save(KEYS.BOOKS, [...userBooks, ...seededBooks]);
  localStorage.setItem(SEED_VERSION_KEY, CURRENT_VERSION);
  localStorage.setItem(KEYS.SEEDED, '1'); // 하위 호환용
}

// ===== BOOKS =====

export async function getBooks(filters?: {
  college?: string;
  department?: string;
  category?: string;
}): Promise<Book[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    let q = sb.from('books').select('*').order('created_at', { ascending: false });
    if (filters?.college && filters.college !== '전체') q = q.eq('college', filters.college);
    if (filters?.department) q = q.eq('department', filters.department);
    if (filters?.category) q = q.eq('category', filters.category);
    const { data } = await q;
    return data || [];
  }
  seedIfNeeded();
  let books = load<Book>(KEYS.BOOKS);
  if (filters?.college && filters.college !== '전체') {
    books = books.filter(b => b.college === filters.college);
  }
  if (filters?.department) {
    books = books.filter(b => b.department === filters.department);
  }
  if (filters?.category) {
    books = books.filter(b => b.category === filters.category);
  }
  return books.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getBookById(id: string): Promise<Book | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data } = await sb.from('books').select('*').eq('id', id).single();
    return data;
  }
  const books = load<Book>(KEYS.BOOKS);
  return books.find(b => b.id === id) || null;
}

export async function addBook(input: {
  title: string;
  category: string;
  college?: string;
  department?: string;
  price: number;
  condition: string;
  images: string[];
  description: string;
}): Promise<Book> {
  const deviceId = getDeviceId();
  const displayName = getDisplayName();
  const book: Book = {
    id: genId(),
    title: input.title,
    category: input.category as Book['category'],
    college: input.college || '',
    department: input.department || '',
    price: input.price,
    condition: input.condition as Book['condition'],
    images: input.images,
    description: input.description,
    status: '판매중',
    owner_device_id: deviceId,
    display_name: displayName,
    created_at: now(),
  };

  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data, error } = await sb.from('books').insert(book).select().single();
    if (error) throw new Error('저장에 실패했습니다. 잠시 후 다시 시도해주세요.');
    return data;
  }

  const books = load<Book>(KEYS.BOOKS);
  books.unshift(book);
  save(KEYS.BOOKS, books);
  return book;
}

export async function updateBook(id: string, updates: Partial<Book>): Promise<Book | null> {
  const deviceId = getDeviceId();

  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data: existing } = await sb.from('books').select('owner_device_id').eq('id', id).single();
    if (!existing || existing.owner_device_id !== deviceId) return null;
    const { data } = await sb.from('books').update(updates).eq('id', id).select().single();
    return data;
  }

  const books = load<Book>(KEYS.BOOKS);
  const idx = books.findIndex(b => b.id === id);
  if (idx === -1 || books[idx].owner_device_id !== deviceId) return null;
  books[idx] = { ...books[idx], ...updates };
  save(KEYS.BOOKS, books);
  return books[idx];
}

export async function deleteBook(id: string): Promise<boolean> {
  const deviceId = getDeviceId();

  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data: existing } = await sb.from('books').select('owner_device_id').eq('id', id).single();
    if (!existing || existing.owner_device_id !== deviceId) return false;
    await sb.from('books').delete().eq('id', id);
    return true;
  }

  const books = load<Book>(KEYS.BOOKS);
  const idx = books.findIndex(b => b.id === id);
  if (idx === -1 || books[idx].owner_device_id !== deviceId) return false;
  books.splice(idx, 1);
  save(KEYS.BOOKS, books);
  return true;
}

export async function getMyBooks(): Promise<Book[]> {
  const deviceId = getDeviceId();
  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data } = await sb.from('books').select('*').eq('owner_device_id', deviceId).order('created_at', { ascending: false });
    return data || [];
  }
  const books = load<Book>(KEYS.BOOKS);
  return books.filter(b => b.owner_device_id === deviceId).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

// ===== FAVORITES =====

export async function toggleFavorite(bookId: string): Promise<boolean> {
  const deviceId = getDeviceId();

  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data: existing } = await sb.from('favorites').select('id').eq('book_id', bookId).eq('device_id', deviceId).single();
    if (existing) {
      await sb.from('favorites').delete().eq('id', existing.id);
      return false;
    } else {
      await sb.from('favorites').insert({ book_id: bookId, device_id: deviceId });
      return true;
    }
  }

  const favs = load<Favorite>(KEYS.FAVS);
  const idx = favs.findIndex(f => f.book_id === bookId && f.device_id === deviceId);
  if (idx !== -1) {
    favs.splice(idx, 1);
    save(KEYS.FAVS, favs);
    return false;
  } else {
    favs.push({ id: genId(), book_id: bookId, device_id: deviceId, created_at: now() });
    save(KEYS.FAVS, favs);
    return true;
  }
}

export async function isFavorited(bookId: string): Promise<boolean> {
  const deviceId = getDeviceId();
  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data } = await sb.from('favorites').select('id').eq('book_id', bookId).eq('device_id', deviceId).single();
    return !!data;
  }
  const favs = load<Favorite>(KEYS.FAVS);
  return favs.some(f => f.book_id === bookId && f.device_id === deviceId);
}

export async function getFavoriteBooks(): Promise<Book[]> {
  const deviceId = getDeviceId();
  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data: favs } = await sb.from('favorites').select('book_id').eq('device_id', deviceId);
    if (!favs || favs.length === 0) return [];
    const bookIds = favs.map(f => f.book_id);
    const { data: books } = await sb.from('books').select('*').in('id', bookIds).order('created_at', { ascending: false });
    return books || [];
  }
  const favs = load<Favorite>(KEYS.FAVS).filter(f => f.device_id === deviceId);
  const books = load<Book>(KEYS.BOOKS);
  const favBookIds = new Set(favs.map(f => f.book_id));
  return books.filter(b => favBookIds.has(b.id));
}

export async function getFavoriteBookIds(): Promise<Set<string>> {
  const deviceId = getDeviceId();
  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data } = await sb.from('favorites').select('book_id').eq('device_id', deviceId);
    return new Set((data || []).map(f => f.book_id));
  }
  const favs = load<Favorite>(KEYS.FAVS).filter(f => f.device_id === deviceId);
  return new Set(favs.map(f => f.book_id));
}

// ===== CHAT ROOMS =====

export async function getOrCreateChatRoom(bookId: string, sellerDeviceId: string): Promise<ChatRoom> {
  const buyerDeviceId = getDeviceId();

  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data: existing } = await sb.from('chat_rooms').select('*')
      .eq('book_id', bookId).eq('buyer_device_id', buyerDeviceId).single();
    if (existing) return existing;
    const { data: newRoom, error } = await sb.from('chat_rooms').insert({
      book_id: bookId, buyer_device_id: buyerDeviceId, seller_device_id: sellerDeviceId,
    }).select().single();
    if (error) throw new Error('채팅방을 만들지 못했습니다.');
    return newRoom;
  }

  const rooms = load<ChatRoom>(KEYS.ROOMS);
  const existing = rooms.find(r => r.book_id === bookId && r.buyer_device_id === buyerDeviceId);
  if (existing) return existing;

  const room: ChatRoom = {
    id: genId(), book_id: bookId, buyer_device_id: buyerDeviceId,
    seller_device_id: sellerDeviceId, created_at: now(),
  };
  rooms.push(room);
  save(KEYS.ROOMS, rooms);
  return room;
}

export async function getMyChatRooms(): Promise<(ChatRoom & { book?: Book; last_message?: Message })[]> {
  const deviceId = getDeviceId();

  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data: rooms } = await sb.from('chat_rooms').select('*')
      .or(`buyer_device_id.eq.${deviceId},seller_device_id.eq.${deviceId}`)
      .order('created_at', { ascending: false });
    if (!rooms || rooms.length === 0) return [];
    const bookIds = [...new Set(rooms.map(r => r.book_id))];
    const { data: books } = await sb.from('books').select('*').in('id', bookIds);
    const bookMap = new Map((books || []).map(b => [b.id, b]));

    const result = [];
    for (const room of rooms) {
      const { data: msgs } = await sb.from('messages').select('*')
        .eq('room_id', room.id).order('created_at', { ascending: false }).limit(1);
      result.push({
        ...room,
        book: bookMap.get(room.book_id),
        last_message: msgs?.[0],
      });
    }
    return result;
  }

  const rooms = load<ChatRoom>(KEYS.ROOMS)
    .filter(r => r.buyer_device_id === deviceId || r.seller_device_id === deviceId);
  const books = load<Book>(KEYS.BOOKS);
  const messages = load<Message>(KEYS.MSGS);
  const bookMap = new Map(books.map(b => [b.id, b]));

  return rooms.map(r => {
    const roomMsgs = messages.filter(m => m.room_id === r.id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return { ...r, book: bookMap.get(r.book_id), last_message: roomMsgs[0] };
  }).sort((a, b) => {
    const aTime = a.last_message?.created_at || a.created_at;
    const bTime = b.last_message?.created_at || b.created_at;
    return new Date(bTime).getTime() - new Date(aTime).getTime();
  });
}

export async function getChatRoom(roomId: string): Promise<ChatRoom | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data } = await sb.from('chat_rooms').select('*').eq('id', roomId).single();
    return data;
  }
  const rooms = load<ChatRoom>(KEYS.ROOMS);
  return rooms.find(r => r.id === roomId) || null;
}

// ===== MESSAGES =====

export async function getMessages(roomId: string): Promise<Message[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data } = await sb.from('messages').select('*')
      .eq('room_id', roomId).order('created_at', { ascending: true });
    return data || [];
  }
  return load<Message>(KEYS.MSGS)
    .filter(m => m.room_id === roomId)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

export async function sendMessage(roomId: string, content: string): Promise<Message> {
  const deviceId = getDeviceId();
  const msg: Message = {
    id: genId(), room_id: roomId, sender_device_id: deviceId,
    content, created_at: now(),
  };

  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const { data, error } = await sb.from('messages').insert(msg).select().single();
    if (error) throw new Error('메시지를 보내지 못했어요. 다시 시도해주세요.');
    return data;
  }

  const msgs = load<Message>(KEYS.MSGS);
  msgs.push(msg);
  save(KEYS.MSGS, msgs);
  // 같은 탭 내 이벤트 발행 (폴링 대체)
  window.dispatchEvent(new CustomEvent('campusbook_new_message', { detail: msg }));
  return msg;
}

// Supabase 실시간 구독
export function subscribeToMessages(roomId: string, callback: (msg: Message) => void) {
  if (isSupabaseConfigured()) {
    const sb = getSupabase()!;
    const channel = sb.channel(`room-${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `room_id=eq.${roomId}`,
      }, (payload) => {
        callback(payload.new as Message);
      })
      .subscribe();
    return () => { sb.removeChannel(channel); };
  }

  // localStorage 모드: CustomEvent 기반
  const handler = (e: Event) => {
    const msg = (e as CustomEvent).detail as Message;
    if (msg.room_id === roomId) callback(msg);
  };
  window.addEventListener('campusbook_new_message', handler);
  return () => { window.removeEventListener('campusbook_new_message', handler); };
}
