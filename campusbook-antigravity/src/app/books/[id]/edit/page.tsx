'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Book } from '@/lib/types';
import { getBookById, updateBook, deleteBook } from '@/lib/store';
import { isMyItem } from '@/lib/device-id';
import { COLLEGES } from '@/lib/departments';

export default function EditBookPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params.id as string;

  const [book, setBook] = useState<Book | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('전공서적');
  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState<string>('상');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<string>('판매중');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    async function load() {
      const data = await getBookById(bookId);
      if (!data || !isMyItem(data.owner_device_id)) {
        alert('수정 권한이 없습니다.');
        router.back();
        return;
      }
      setBook(data);
      setTitle(data.title);
      setCategory(data.category);
      setCollege(data.college || '');
      setDepartment(data.department || '');
      setPrice(String(data.price));
      setCondition(data.condition);
      setDescription(data.description);
      setStatus(data.status);
      setLoading(false);
    }
    load();
  }, [bookId, router]);

  const selectedCollege = COLLEGES.find(c => c.name === college);
  const departments = selectedCollege?.departments || [];

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = '제목을 입력해주세요';
    if (category === '전공서적' && !department) errs.department = '학과를 선택해주세요';
    if (price === '' || isNaN(Number(price)) || Number(price) < 0) errs.price = '가격은 0 이상 숫자로 입력해주세요';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await updateBook(bookId, {
        title: title.trim(),
        category: category as Book['category'],
        college: category === '전공서적' ? college : '',
        department: category === '전공서적' ? department : '',
        price: Number(price),
        condition: condition as Book['condition'],
        description: description.trim(),
        status: status as Book['status'],
      });
      router.back();
    } catch {
      alert('수정에 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const ok = await deleteBook(bookId);
    if (ok) {
      router.push('/mypage');
    } else {
      alert('삭제에 실패했습니다.');
    }
    setShowDeleteDialog(false);
  };

  if (loading) {
    return (
      <>
        <header className="app-header">
          <button className="header-back" onClick={() => router.back()}>←</button>
          <span className="header-title">글 수정</span>
        </header>
        <div className="loading"><div className="spinner" /></div>
      </>
    );
  }

  return (
    <>
      <header className="app-header">
        <button className="header-back" onClick={() => router.back()}>←</button>
        <span className="header-title">글 수정</span>
      </header>

      <div className="page-content" style={{ padding: '20px 16px' }}>
        {/* 판매 상태 */}
        <div className="form-group">
          <label className="form-label">판매 상태</label>
          <div className="pill-group">
            {['판매중', '거래완료'].map(s => (
              <button
                key={s}
                type="button"
                className={`pill-option ${status === s ? 'active' : ''}`}
                onClick={() => setStatus(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* 제목 */}
        <div className="form-group">
          <label className="form-label">제목 <span className="required">*</span></label>
          <input
            className={`form-input ${errors.title ? 'error' : ''}`}
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="책 제목을 입력하세요"
          />
          {errors.title && <p className="form-error">{errors.title}</p>}
        </div>

        {/* 분류 */}
        <div className="form-group">
          <label className="form-label">분류 <span className="required">*</span></label>
          <div className="pill-group">
            {['전공서적', '교양서적'].map(c => (
              <button
                key={c}
                type="button"
                className={`pill-option ${category === c ? 'active' : ''}`}
                onClick={() => {
                  setCategory(c);
                  if (c === '교양서적') { setCollege(''); setDepartment(''); }
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* 학과 선택 (전공서적) */}
        {category === '전공서적' && (
          <>
            <div className="form-group">
              <label className="form-label">단과대 <span className="required">*</span></label>
              <select
                className="form-select"
                value={college}
                onChange={e => { setCollege(e.target.value); setDepartment(''); }}
              >
                <option value="">선택하세요</option>
                {COLLEGES.filter(c => c.name !== '전체').map(c => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">학과 <span className="required">*</span></label>
              <select
                className={`form-select ${errors.department ? 'error' : ''}`}
                value={department}
                onChange={e => setDepartment(e.target.value)}
                disabled={!college}
              >
                <option value="">선택하세요</option>
                {departments.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              {errors.department && <p className="form-error">{errors.department}</p>}
            </div>
          </>
        )}

        {/* 가격 */}
        <div className="form-group">
          <label className="form-label">가격 <span className="required">*</span></label>
          <input
            className={`form-input ${errors.price ? 'error' : ''}`}
            type="number"
            min="0"
            value={price}
            onChange={e => setPrice(e.target.value)}
            placeholder="0 (나눔)"
          />
          {errors.price && <p className="form-error">{errors.price}</p>}
          <p className="form-helper">0원으로 입력하면 &quot;나눔&quot;으로 표시됩니다</p>
        </div>

        {/* 책 상태 */}
        <div className="form-group">
          <label className="form-label">책 상태 <span className="required">*</span></label>
          <div className="pill-group">
            {(['상', '중', '하'] as const).map(c => (
              <button
                key={c}
                type="button"
                className={`pill-option ${condition === c ? 'active' : ''}`}
                onClick={() => setCondition(c)}
              >
                {c === '상' ? '📗 상' : c === '중' ? '📒 중' : '📕 하'}
              </button>
            ))}
          </div>
        </div>

        {/* 설명 */}
        <div className="form-group">
          <label className="form-label">설명</label>
          <textarea
            className="form-textarea"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="책 상태, 사용 흔적, 필기 여부 등을 적어주세요"
            maxLength={500}
          />
          <p className="form-helper">{description.length}/500</p>
        </div>

        {/* 저장 버튼 */}
        <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ marginBottom: '12px' }}>
          {saving ? '저장 중...' : '수정 완료'}
        </button>

        {/* 삭제 버튼 */}
        <button
          className="btn-secondary btn-danger"
          onClick={() => setShowDeleteDialog(true)}
        >
          🗑️ 글 삭제
        </button>
      </div>

      {/* 삭제 확인 다이얼로그 */}
      {showDeleteDialog && (
        <div className="dialog-overlay" onClick={() => setShowDeleteDialog(false)}>
          <div className="dialog-box" onClick={e => e.stopPropagation()}>
            <div className="dialog-title">글을 삭제할까요?</div>
            <div className="dialog-message">삭제된 글은 복구할 수 없습니다.</div>
            <div className="dialog-actions">
              <button className="dialog-btn dialog-btn-cancel" onClick={() => setShowDeleteDialog(false)}>
                취소
              </button>
              <button className="dialog-btn dialog-btn-confirm" onClick={handleDelete}>
                삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
