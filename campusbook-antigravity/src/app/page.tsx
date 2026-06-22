'use client';

import { useState, useEffect, useCallback } from 'react';
import DepartmentFilter from '@/components/DepartmentFilter';
import BookCard from '@/components/BookCard';
import { Book } from '@/lib/types';
import { getBooks, toggleFavorite, getFavoriteBookIds, seedIfNeeded } from '@/lib/store';

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [selectedCollege, setSelectedCollege] = useState('전체');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const filters: { college?: string; department?: string } = {};
      if (selectedCollege !== '전체') filters.college = selectedCollege;
      if (selectedDepartment) filters.department = selectedDepartment;
      const data = await getBooks(filters);
      setBooks(data);
      const favIds = await getFavoriteBookIds();
      setFavoriteIds(favIds);
    } catch (err) {
      console.error('책 목록 로드 실패:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCollege, selectedDepartment]);

  useEffect(() => {
    seedIfNeeded();
    fetchBooks();
  }, [fetchBooks]);

  const handleToggleFavorite = async (bookId: string) => {
    const isNowFavorited = await toggleFavorite(bookId);
    setFavoriteIds(prev => {
      const next = new Set(prev);
      if (isNowFavorited) next.add(bookId);
      else next.delete(bookId);
      return next;
    });
  };

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* 헤더 */}
      <header className="app-header" id="home-header">
        <div className="header-logo-container">
          <svg className="header-logo-svg" width="28" height="28" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* 왼쪽 페이지 (진한 파란색) */}
            <path d="M 14 37.5 C 22 33.5, 36 29.5, 46 30 V 62 C 36 61.5, 22 65.5, 14 70.5 Z" fill="#0C67C2" />
            {/* 오른쪽 페이지 (밝은 파란색) */}
            <path d="M 86 37.5 C 78 33.5, 64 29.5, 54 30 V 62 C 64 61.5, 78 65.5, 86 70.5 Z" fill="#2593E5" />
          </svg>
          <span className="header-logo-text">campusbook</span>
        </div>
      </header>

      {/* 검색창 */}
      <div className="search-section">
        <div className="search-input-wrapper">
          <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input 
            type="text" 
            className="search-input" 
            placeholder="책 제목으로 검색해보세요" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear-btn" onClick={() => setSearchQuery('')} aria-label="검색어 지우기">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* 학과 필터 */}
      <DepartmentFilter
        selectedCollege={selectedCollege}
        selectedDepartment={selectedDepartment}
        onCollegeChange={setSelectedCollege}
        onDepartmentChange={setSelectedDepartment}
      />

      {/* 책 목록 */}
      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : books.length === 0 ? (
        <div className="empty-state" id="empty-books">
          <div className="empty-icon">📖</div>
          <div className="empty-title">아직 등록된 책이 없어요</div>
          <div className="empty-desc">
            {selectedCollege !== '전체' || selectedDepartment
              ? '해당 학과에 등록된 책이 없습니다.\n다른 학과를 선택하거나 첫 책을 올려보세요!'
              : '첫 번째 책을 올려보세요!\n같은 학교 학생에게 도움이 됩니다.'}
          </div>
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="empty-state" id="empty-search">
          <div className="empty-icon">🔍</div>
          <div className="empty-title">검색 결과가 없어요</div>
          <div className="empty-desc">
            일치하는 책 제목이 없습니다.<br />다른 검색어를 입력해 보세요.
          </div>
        </div>
      ) : (
        <div className="book-list" id="book-list">
          {filteredBooks.map(book => (
            <BookCard
              key={book.id}
              book={book}
              isFavorited={favoriteIds.has(book.id)}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}
    </>
  );
}
