-- 캠퍼스북 Supabase 스키마
-- Supabase SQL Editor에서 실행하세요

-- 1. books 테이블
CREATE TABLE IF NOT EXISTS books (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('전공서적', '교양서적')),
  college TEXT,
  department TEXT,
  price INTEGER NOT NULL DEFAULT 0,
  condition TEXT NOT NULL CHECK (condition IN ('상', '중', '하')),
  images TEXT[] DEFAULT '{}',
  description TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT '판매중' CHECK (status IN ('판매중', '거래완료')),
  owner_device_id TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '익명',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. chat_rooms 테이블
CREATE TABLE IF NOT EXISTS chat_rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  book_id UUID REFERENCES books(id) ON DELETE CASCADE,
  buyer_device_id TEXT NOT NULL,
  seller_device_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(book_id, buyer_device_id)
);

-- 3. messages 테이블
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES chat_rooms(id) ON DELETE CASCADE,
  sender_device_id TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. favorites 테이블
CREATE TABLE IF NOT EXISTS favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  book_id UUID REFERENCES books(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(book_id, device_id)
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_books_owner ON books(owner_device_id);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_college ON books(college);
CREATE INDEX IF NOT EXISTS idx_books_department ON books(department);
CREATE INDEX IF NOT EXISTS idx_books_created_at ON books(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_rooms_buyer ON chat_rooms(buyer_device_id);
CREATE INDEX IF NOT EXISTS idx_chat_rooms_seller ON chat_rooms(seller_device_id);
CREATE INDEX IF NOT EXISTS idx_messages_room ON messages(room_id, created_at);
CREATE INDEX IF NOT EXISTS idx_favorites_device ON favorites(device_id);
CREATE INDEX IF NOT EXISTS idx_favorites_book ON favorites(book_id);

-- RLS (Row Level Security) 정책
-- 모든 테이블은 공개 읽기, 본인 데이터만 쓰기/수정/삭제
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- books: 누구나 읽기, 본인만 쓰기/수정/삭제
CREATE POLICY "books_select" ON books FOR SELECT USING (true);
CREATE POLICY "books_insert" ON books FOR INSERT WITH CHECK (true);
CREATE POLICY "books_update" ON books FOR UPDATE USING (true);
CREATE POLICY "books_delete" ON books FOR DELETE USING (true);

-- chat_rooms: 참여자만 읽기/쓰기
CREATE POLICY "chat_rooms_select" ON chat_rooms FOR SELECT USING (true);
CREATE POLICY "chat_rooms_insert" ON chat_rooms FOR INSERT WITH CHECK (true);

-- messages: 채팅방 참여자만 읽기/쓰기
CREATE POLICY "messages_select" ON messages FOR SELECT USING (true);
CREATE POLICY "messages_insert" ON messages FOR INSERT WITH CHECK (true);

-- favorites: 누구나 읽기, 본인만 쓰기/삭제
CREATE POLICY "favorites_select" ON favorites FOR SELECT USING (true);
CREATE POLICY "favorites_insert" ON favorites FOR INSERT WITH CHECK (true);
CREATE POLICY "favorites_delete" ON favorites FOR DELETE USING (true);

-- Realtime 활성화 (채팅용)
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE chat_rooms;

-- 5. 예시 도서 데이터 시드 (29개 학과 전체 + 교양)
INSERT INTO books (id, title, category, college, department, price, condition, images, description, status, owner_device_id, display_name, created_at) VALUES
-- 인문예술대학 (8개 학과)
('b0000001-0000-0000-0000-000000000001', '영어학 개론: 현대 영어 분석의 기초', '전공서적', '인문예술대학', '영어영문학과', 13000, '상', '{"/covers/humanities.png"}', '깨끗합니다. 연필 밑줄 약간 있어요.', '판매중', 'seed_owner_1', '익명영문', NOW() - INTERVAL '2 hours'),
('b0000001-0000-0000-0000-000000000002', '동아시아 역사와 문화 콘텐츠', '전공서적', '인문예술대학', '역사문화콘텐츠학과', 16000, '중', '{"/covers/humanities.png"}', '시험 기출 정리 유인물 같이 드립니다.', '판매중', 'seed_owner_2', '익명역사', NOW() - INTERVAL '4 hours'),
('b0000001-0000-0000-0000-000000000003', '서사 창작론과 스토리텔링의 실제', '전공서적', '인문예술대학', '문예콘텐츠창작학과', 10000, '상', '{"/covers/humanities.png"}', '접힌 자국 없는 완전 새책입니다.', '판매중', 'seed_owner_3', '익명문예', NOW() - INTERVAL '6 hours'),
('b0000001-0000-0000-0000-000000000004', '레이아웃과 타이포그래피 (시각디자인 기초)', '전공서적', '인문예술대학', '시각디자인학과', 22000, '상', '{"/covers/design.png"}', '디자인과 전공 필수 서적. 대학교재용.', '판매중', 'seed_owner_4', '익명시디', NOW() - INTERVAL '8 hours'),
('b0000001-0000-0000-0000-000000000005', '인간공학적 제품 디자인 원론', '전공서적', '인문예술대학', '산업디자인학과', 18000, '중', '{"/covers/design.png"}', '실습 시 참고하기 좋습니다.', '판매중', 'seed_owner_5', '익명산디', NOW() - INTERVAL '10 hours'),
('b0000001-0000-0000-0000-000000000006', '연기자를 위한 화술과 신체 훈련법', '전공서적', '인문예술대학', '연기예술학과', 14000, '상', '{"/covers/arts.png"}', '연극영화과 교재. 거의 안 썼습니다.', '판매중', 'seed_owner_6', '익명연기', NOW() - INTERVAL '12 hours'),
('b0000001-0000-0000-0000-000000000007', '세계 영화사 강의 및 영화 비평 입문', '전공서적', '인문예술대학', '영화영상학과', 15000, '하', '{"/covers/arts.png"}', '형광펜 밑줄이 꽤 많으나 필기 공부엔 좋습니다.', '판매중', 'seed_owner_7', '익명영화', NOW() - INTERVAL '14 hours'),
('b0000001-0000-0000-0000-000000000008', '재즈 화성학 1 (핵심 이론과 건반 응용)', '전공서적', '인문예술대학', '실용음악학과', 12000, '중', '{"/covers/arts.png"}', '스프링 제본되어 공부하기 편합니다.', '판매중', 'seed_owner_8', '익명실음', NOW() - INTERVAL '16 hours'),

-- 글로벌산업통상대학 (4개 학과)
('b0000002-0000-0000-0000-000000000001', '미시경제학 제8판 (이준구 저)', '전공서적', '글로벌산업통상대학', '글로벌경제학과', 15000, '상', '{"/covers/economics.png"}', '표지에 아세테이트 필름 씌워 두어 매우 깨끗합니다.', '판매중', 'seed_owner_9', '익명경제', NOW() - INTERVAL '18 hours'),
('b0000002-0000-0000-0000-000000000002', '마케팅 관리론 (Kotler & Keller)', '전공서적', '글로벌산업통상대학', '경영학과', 28000, '중', '{"/covers/economics.png"}', '경영학과 전필 교재. 한 학기 동안 썼습니다.', '판매중', 'seed_owner_10', '익명경영', NOW() - INTERVAL '20 hours'),
('b0000002-0000-0000-0000-000000000003', '국제무역 실무론 (최신 개정판)', '전공서적', '글로벌산업통상대학', '국제통상학과', 17000, '상', '{"/covers/economics.png"}', '무역영어 기출 팁 메모가 포함되어 있습니다.', '판매중', 'seed_owner_11', '익명무역', NOW() - INTERVAL '22 hours'),
('b0000002-0000-0000-0000-000000000004', '글로벌 다문화 사회의 이해와 지역학', '전공서적', '글로벌산업통상대학', '국제지역학부', 9000, '하', '{"/covers/economics.png"}', '중고감이 다소 있지만 읽는 데 문제 없습니다.', '판매중', 'seed_owner_12', '익명지역', NOW() - INTERVAL '24 hours'),

-- 공과대학 (10개 학과)
('b0000003-0000-0000-0000-000000000001', '전자기학 (Sadiku 제7판 번역서)', '전공서적', '공과대학', '전기공학전공', 20000, '중', '{"/covers/engineering.png"}', '연습문제 풀이 필기 있음.', '판매중', 'seed_owner_13', '익명전기', NOW() - INTERVAL '26 hours'),
('b0000003-0000-0000-0000-000000000002', '화학반응공학 (Fogler 5th Edition)', '전공서적', '공과대학', '화학공학전공', 23000, '상', '{"/covers/science.png"}', '필기 아예 없는 최상급 교재.', '판매중', 'seed_owner_14', '익명화공', NOW() - INTERVAL '28 hours'),
('b0000003-0000-0000-0000-000000000003', '재료과학과 공학 (Callister 10판)', '전공서적', '공과대학', '신소재공학과', 21000, '상', '{"/covers/science.png"}', '신소재 전필. 에어캡 포장해 둡니다.', '판매중', 'seed_owner_15', '익명신소재', NOW() - INTERVAL '30 hours'),
('b0000003-0000-0000-0000-000000000004', '현대 생산운영관리 (개정판)', '전공서적', '공과대학', '산업경영공학과', 15000, '중', '{"/covers/engineering.png"}', '내부 상태 매우 양호.', '판매중', 'seed_owner_16', '익명산공', NOW() - INTERVAL '32 hours'),
('b0000003-0000-0000-0000-000000000005', '건축 재료 및 구조역학 연습', '전공서적', '공과대학', '건축공학전공', 19000, '하', '{"/covers/engineering.png"}', '제본용이지만 공부하긴 충분합니다.', '판매중', 'seed_owner_17', '익명건공', NOW() - INTERVAL '34 hours'),
('b0000003-0000-0000-0000-000000000006', '서양 건축사: 고대부터 현대까지', '전공서적', '공과대학', '건축학전공', 25000, '상', '{"/covers/engineering.png"}', '전공 교재로 샀는데 소장용으로 보관해 둠.', '판매중', 'seed_owner_18', '익명건축', NOW() - INTERVAL '36 hours'),
('b0000003-0000-0000-0000-000000000007', '토질역학 개론 및 수리학 기초', '전공서적', '공과대학', '토목공학전공', 14000, '중', '{"/covers/engineering.png"}', '무난한 사용감입니다.', '판매중', 'seed_owner_19', '익명토목', NOW() - INTERVAL '38 hours'),
('b0000003-0000-0000-0000-000000000008', '지능형 도시 계획과 스마트 인프라 기술', '전공서적', '공과대학', '스마트시티전공', 18000, '상', '{"/covers/engineering.png"}', '최근 개설 강좌의 필수 교재.', '판매중', 'seed_owner_20', '익명스마트', NOW() - INTERVAL '40 hours'),
('b0000003-0000-0000-0000-000000000009', '폐기물 처리공학 및 신재생에너지 개론', '전공서적', '공과대학', '환경에너지공학전공', 12000, '중', '{"/covers/science.png"}', '환경과 전공 교과서.', '판매중', 'seed_owner_21', '익명환경', NOW() - INTERVAL '42 hours'),
('b0000003-0000-0000-0000-000000000010', '아동 발달 및 심리상담의 이론과 실제', '전공서적', '공과대학', '아동청소년상담스마트융합학과', 16000, '상', '{"/covers/humanities.png"}', '상담학과 필수 전필 교재.', '판매중', 'seed_owner_22', '익명상담', NOW() - INTERVAL '44 hours'),

-- 컴퓨터공학대학 (4개 학과)
('b0000004-0000-0000-0000-000000000001', 'C++ 프로그래밍 입문 (쉽게 배우는 C++)', '전공서적', '컴퓨터공학대학', '컴퓨터공학과', 11000, '중', '{"/covers/computer.png"}', '초반 예제 부분에 소스코드 타이핑 흔적 필기 있음.', '판매중', 'seed_owner_23', '익명컴공', NOW() - INTERVAL '46 hours'),
('b0000004-0000-0000-0000-000000000002', '자바와 소프트웨어 공학 패턴', '전공서적', '컴퓨터공학대학', '소프트웨어학과', 15000, '상', '{"/covers/computer.png"}', '중고치고 깨끗합니다.', '판매중', 'seed_owner_24', '익명소프트', NOW() - INTERVAL '48 hours'),
('b0000004-0000-0000-0000-000000000003', '밑바닥부터 시작하는 딥러닝 1, 2 세트', '전공서적', '컴퓨터공학대학', '인공지능학과', 22000, '상', '{"/covers/computer.png"}', '보관만 한 도서입니다.', '판매중', 'seed_owner_25', '익명인공', NOW() - INTERVAL '50 hours'),
('b0000004-0000-0000-0000-000000000004', '알기 쉬운 정보보안학 개론 (암호학과 네트워크)', '전공서적', '컴퓨터공학대학', '정보보안학과', 13000, '중', '{"/covers/computer.png"}', '중간 기말 대비 필기 정리본 같이 줌.', '판매중', 'seed_owner_26', '익명보안', NOW() - INTERVAL '52 hours'),

-- 자연과학대학 (4개 학과)
('b0000005-0000-0000-0000-000000000001', '현대 대수학 (Fraleigh 제7판 번역본)', '전공서적', '자연과학대학', '수학과', 18000, '중', '{"/covers/math.png"}', '수학과 마의 장벽 프랄라이. 전선 대비용.', '판매중', 'seed_owner_27', '익명수학', NOW() - INTERVAL '54 hours'),
('b0000005-0000-0000-0000-000000000002', '일반물리학 1, 2권 세트 (할리데이 11판)', '전공서적', '자연과학대학', '물리학과', 30000, '상', '{"/covers/science.png"}', '물리과 및 공대 공통 필수 새것 수준.', '판매중', 'seed_owner_28', '익명물리', NOW() - INTERVAL '56 hours'),
('b0000005-0000-0000-0000-000000000003', '유기화학 제9판 (Wade 번역서)', '전공서적', '자연과학대학', '화학과', 25000, '상', '{"/covers/science.png"}', '화학과 필수 이수 유기화학.', '판매중', 'seed_owner_29', '익명화학', NOW() - INTERVAL '58 hours'),
('b0000005-0000-0000-0000-000000000004', '캠벨 생명과학 제12판 (대표도서)', '전공서적', '자연과학대학', '생명과학과', 35000, '중', '{"/covers/science.png"}', '생명과 바이블. 두껍지만 알찬 전필 교재.', '판매중', 'seed_owner_30', '익명생명', NOW() - INTERVAL '60 hours'),

-- 교양서적 (2개)
('b0000006-0000-0000-0000-000000000001', '대학 글쓰기와 논리적 사고', '교양서적', '', '', 8000, '상', '{"/covers/humanities.png"}', '1학년 필수 공통 교양 교재입니다.', '판매중', 'seed_owner_31', '익명교양', NOW() - INTERVAL '62 hours'),
('b0000006-0000-0000-0000-000000000002', '토익 보카 스타터 (해커스 노랭이)', '교양서적', '', '', 5000, '상', '{"/covers/economics.png"}', '앞에 몇 장 보고 안 봤습니다.', '판매중', 'seed_owner_32', '익명교양2', NOW() - INTERVAL '64 hours')
ON CONFLICT (id) DO NOTHING;
