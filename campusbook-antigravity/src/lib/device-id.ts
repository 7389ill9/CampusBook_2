// 익명 기기 ID 관리
// 첫 접속 시 UUID 생성 → localStorage 영구 저장
// 표시 이름: "익명" + 4자리 숫자 자동 부여

const DEVICE_ID_KEY = 'campusbook_device_id';
const DISPLAY_NAME_KEY = 'campusbook_display_name';

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback UUID v4
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function generateDisplayName(): string {
  const num = Math.floor(Math.random() * 9000) + 1000; // 1000~9999
  return `익명${num}`;
}

export function getDeviceId(): string {
  if (typeof window === 'undefined') return '';

  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = generateUUID();
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export function getDisplayName(): string {
  if (typeof window === 'undefined') return '익명';

  let name = localStorage.getItem(DISPLAY_NAME_KEY);
  if (!name) {
    name = generateDisplayName();
    localStorage.setItem(DISPLAY_NAME_KEY, name);
  }
  return name;
}

export function isMyItem(ownerDeviceId: string): boolean {
  return ownerDeviceId === getDeviceId();
}
