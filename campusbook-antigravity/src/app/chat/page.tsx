'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getMyChatRooms } from '@/lib/store';
import { formatTimeAgo } from '@/lib/format';
import type { ChatRoom, Book, Message } from '@/lib/types';

export default function ChatListPage() {
  const [rooms, setRooms] = useState<(ChatRoom & { book?: Book; last_message?: Message })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getMyChatRooms();
        setRooms(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <>
      <header className="app-header">
        <span className="header-title">채팅</span>
      </header>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : rooms.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <div className="empty-title">채팅이 없어요</div>
          <div className="empty-desc">
            관심 있는 책에서 &quot;채팅하기&quot; 버튼을 눌러<br/>
            판매자와 대화를 시작해보세요!
          </div>
          <Link href="/" className="empty-action">책 둘러보기</Link>
        </div>
      ) : (
        <div className="chat-list">
          {rooms.map(room => (
            <Link key={room.id} href={`/chat/${room.id}`} className="chat-room-item">
              <div className="chat-room-thumb">
                {room.book?.images && room.book.images.length > 0 ? (
                  <img src={room.book.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : '📚'}
              </div>
              <div className="chat-room-info">
                <div className="chat-room-top">
                  <span className="chat-room-name">
                    {room.book?.title || '삭제된 책'}
                  </span>
                  <span className="chat-room-time">
                    {room.last_message ? formatTimeAgo(room.last_message.created_at) : formatTimeAgo(room.created_at)}
                  </span>
                </div>
                <div className="chat-room-last">
                  {room.last_message?.content || '아직 메시지가 없습니다'}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
