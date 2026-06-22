// 캠퍼스북 TypeScript 타입 정의

export interface Book {
  id: string;
  title: string;
  category: '전공서적' | '교양서적';
  college?: string;
  department?: string;
  price: number;
  condition: '상' | '중' | '하';
  images: string[];
  description: string;
  status: '판매중' | '거래완료';
  owner_device_id: string;
  display_name: string;
  created_at: string;
}

export interface ChatRoom {
  id: string;
  book_id: string;
  buyer_device_id: string;
  seller_device_id: string;
  created_at: string;
  book?: Book;
  last_message?: Message;
  unread_count?: number;
}

export interface Message {
  id: string;
  room_id: string;
  sender_device_id: string;
  content: string;
  created_at: string;
}

export interface Favorite {
  id: string;
  book_id: string;
  device_id: string;
  created_at: string;
}

export type BookCategory = '전공서적' | '교양서적';
export type BookCondition = '상' | '중' | '하';
export type BookStatus = '판매중' | '거래완료';
