'use client';

import Link from 'next/link';
import { Book } from '@/lib/types';
import { formatPrice, formatTimeAgo } from '@/lib/format';

interface BookCardProps {
  book: Book;
  isFavorited?: boolean;
  onToggleFavorite?: (bookId: string) => void;
}

export default function BookCard({ book, isFavorited = false, onToggleFavorite }: BookCardProps) {
  const isSold = book.status === '거래완료';
  const isFree = book.price === 0;

  return (
    <div className={`book-card ${isSold ? 'sold' : ''}`}>
      <Link href={`/books/${book.id}`} style={{ display: 'flex', gap: '14px', flex: 1, textDecoration: 'none', color: 'inherit' }}>
        <div className="book-thumb">
          {book.images && book.images.length > 0 ? (
            <img src={book.images[0]} alt={book.title} />
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8B95A1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          )}
        </div>
        <div className="book-info">
          <span className="book-title">{book.title}</span>
          <div className="book-meta">
            {book.department && <span className="tag tag-dept">{book.department}</span>}
            {!book.department && book.category === '교양서적' && <span className="tag tag-dept">교양</span>}
            <span>·</span>
            <span>{formatTimeAgo(book.created_at)}</span>
          </div>
          <span className={`book-price ${isFree ? 'free' : ''}`}>
            {formatPrice(book.price)}
          </span>
        </div>
      </Link>
      {onToggleFavorite && (
        <button
          className={`heart-btn ${isFavorited ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite(book.id);
          }}
          aria-label={isFavorited ? '찜 해제' : '찜하기'}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={isFavorited ? "#FF4D4F" : "none"} stroke={isFavorited ? "#FF4D4F" : "#8B95A1"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      )}
    </div>
  );
}
