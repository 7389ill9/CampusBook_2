'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Message, Book } from '@/lib/types';
import { getChatRoom, getMessages, sendMessage, subscribeToMessages, getBookById } from '@/lib/store';
import { getDeviceId } from '@/lib/device-id';
import { formatPrice, formatTime } from '@/lib/format';

export default function ChatRoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;
  const [messages, setMessages] = useState<Message[]>([]);
  const [book, setBook] = useState<Book | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const deviceId = typeof window !== 'undefined' ? getDeviceId() : '';

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const room = await getChatRoom(roomId);
        if (!room) {
          alert('채팅방을 찾을 수 없습니다.');
          router.back();
          return;
        }
        // 참여자 확인
        if (room.buyer_device_id !== deviceId && room.seller_device_id !== deviceId) {
          alert('이 채팅방에 접근할 수 없습니다.');
          router.back();
          return;
        }
        const bookData = await getBookById(room.book_id);
        setBook(bookData);
        const msgs = await getMessages(roomId);
        setMessages(msgs);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [roomId, deviceId, router]);

  // 실시간 구독
  useEffect(() => {
    const unsubscribe = subscribeToMessages(roomId, (newMsg) => {
      setMessages(prev => {
        // 중복 방지
        if (prev.some(m => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
    });
    return unsubscribe;
  }, [roomId]);

  // 스크롤 하단 고정
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const content = input.trim();
    if (!content || sending) return;
    setInput('');
    setSending(true);
    try {
      const msg = await sendMessage(roomId, content);
      // localStorage 모드에서는 이벤트가 발행되지만, 보낸 사람은 직접 추가
      setMessages(prev => {
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    } catch {
      alert('메시지를 보내지 못했어요. 다시 시도해주세요.');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (loading) {
    return (
      <div className="chat-room-page">
        <header className="app-header">
          <button className="header-back" onClick={() => router.back()}>←</button>
          <span className="header-title">채팅</span>
        </header>
        <div className="loading" style={{ flex: 1 }}><div className="spinner" /></div>
      </div>
    );
  }

  return (
    <div className="chat-room-page">
      {/* 헤더 */}
      <header className="app-header">
        <button className="header-back" onClick={() => router.back()}>←</button>
        <span className="header-title">채팅</span>
      </header>

      {/* 책 정보 바 */}
      {book && (
        <div className="chat-header-book" onClick={() => router.push(`/books/${book.id}`)} style={{ cursor: 'pointer' }}>
          <div className="chat-header-book-thumb">
            {book.images && book.images.length > 0 ? (
              <img src={book.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : '📚'}
          </div>
          <div className="chat-header-book-info">
            <div className="chat-header-book-title">{book.title}</div>
            <div className="chat-header-book-price">{formatPrice(book.price)}</div>
          </div>
          <span className={`tag-status ${book.status === '판매중' ? 'selling' : 'sold'}`}>
            {book.status}
          </span>
        </div>
      )}

      {/* 메시지 영역 */}
      <div className="messages-area">
        {messages.length === 0 && (
          <div className="empty-state" style={{ padding: '40px 16px' }}>
            <div className="empty-icon">👋</div>
            <div className="empty-desc">채팅을 시작해보세요!<br/>거래 시간과 장소를 정해보세요.</div>
          </div>
        )}
        {messages.map((msg) => {
          const isMine = msg.sender_device_id === deviceId;
          return (
            <div key={msg.id} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '75%' }}>
              <div className={`message-bubble ${isMine ? 'message-mine' : 'message-other'}`}>
                {msg.content}
              </div>
              <div className={`message-time ${isMine ? 'message-time-mine' : ''}`}>
                {formatTime(msg.created_at)}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* 입력 바 */}
      <div className="chat-input-bar">
        <input
          className="chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="메시지를 입력하세요"
          maxLength={500}
        />
        <button
          className="chat-send-btn"
          onClick={handleSend}
          disabled={!input.trim() || sending}
          aria-label="전송"
        >
          ↑
        </button>
      </div>
    </div>
  );
}
