// 포맷 유틸리티

/**
 * 가격 포맷: 0이면 "나눔", 그 외 "10,000원"
 */
export function formatPrice(price: number): string {
  if (price === 0) return '나눔';
  return `${price.toLocaleString('ko-KR')}원`;
}

/**
 * 상대 시간 포맷: "방금 전", "3분 전", "2시간 전", "3일 전" 등
 */
export function formatTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);

  if (diffSec < 60) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;
  if (diffHour < 24) return `${diffHour}시간 전`;
  if (diffDay < 7) return `${diffDay}일 전`;
  if (diffWeek < 5) return `${diffWeek}주 전`;
  if (diffMonth < 12) return `${diffMonth}개월 전`;
  return `${Math.floor(diffDay / 365)}년 전`;
}

/**
 * 책 상태 라벨
 */
export function conditionLabel(condition: string): string {
  const labels: Record<string, string> = {
    '상': '상태 좋음',
    '중': '보통',
    '하': '사용감 있음',
  };
  return labels[condition] || condition;
}

/**
 * 날짜 포맷: "2026.06.22"
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

/**
 * 시간 포맷: "오후 2:30"
 */
export function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString('ko-KR', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}
