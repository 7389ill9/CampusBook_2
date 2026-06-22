'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addBook } from '@/lib/store';
import { COLLEGES } from '@/lib/departments';

export default function WritePage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('전공서적');
  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState<string>('상');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const selectedCollege = COLLEGES.find(c => c.name === college);
  const departments = selectedCollege?.departments || [];

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = '제목을 입력해주세요';
    if (category === '전공서적' && !department) errs.department = '학과를 선택해주세요';
    if (price === '' || isNaN(Number(price)) || Number(price) < 0) errs.price = '가격은 숫자로 입력해주세요';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await addBook({
        title: title.trim(),
        category,
        college: category === '전공서적' ? college : undefined,
        department: category === '전공서적' ? department : undefined,
        price: Number(price),
        condition,
        images: [],
        description: description.trim(),
      });
      router.push('/');
    } catch {
      alert('저장에 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <header className="app-header">
        <button className="header-back" onClick={() => router.back()}>←</button>
        <span className="header-title">책 등록</span>
      </header>

      <div className="page-content" style={{ padding: '20px 16px' }}>
        {/* 제목 */}
        <div className="form-group">
          <label className="form-label">제목 <span className="required">*</span></label>
          <input
            id="write-title"
            className={`form-input ${errors.title ? 'error' : ''}`}
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="책 제목을 입력하세요"
            maxLength={100}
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
                {c === '전공서적' ? '📖 전공서적' : '📚 교양서적'}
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
                id="write-college"
                className="form-select"
                value={college}
                onChange={e => { setCollege(e.target.value); setDepartment(''); }}
              >
                <option value="">단과대를 선택하세요</option>
                {COLLEGES.filter(c => c.name !== '전체').map(c => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">학과 <span className="required">*</span></label>
              <select
                id="write-department"
                className={`form-select ${errors.department ? 'error' : ''}`}
                value={department}
                onChange={e => setDepartment(e.target.value)}
                disabled={!college}
              >
                <option value="">학과를 선택하세요</option>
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
            id="write-price"
            className={`form-input ${errors.price ? 'error' : ''}`}
            type="number"
            min="0"
            inputMode="numeric"
            value={price}
            onChange={e => setPrice(e.target.value)}
            placeholder="0"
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
                {c === '상' ? '📗 상 (깨끗)' : c === '중' ? '📒 중 (보통)' : '📕 하 (사용감)'}
              </button>
            ))}
          </div>
        </div>

        {/* 사진 (placeholder) */}
        <div className="form-group">
          <label className="form-label">사진</label>
          <div className="image-upload-area">
            <label className="image-upload-btn" htmlFor="photo-input">
              <span className="upload-icon">📷</span>
              <span>사진 추가</span>
            </label>
            <input type="file" id="photo-input" accept="image/*" hidden />
          </div>
          <p className="form-helper">사진을 추가하면 거래가 더 잘 돼요</p>
        </div>

        {/* 설명 */}
        <div className="form-group">
          <label className="form-label">설명</label>
          <textarea
            id="write-description"
            className="form-textarea"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="책 상태, 사용 흔적, 필기 여부 등을 적어주세요.&#10;&#10;예) 한 학기 사용, 밑줄 약간 있지만 깨끗해요."
            maxLength={500}
          />
          <p className="form-helper">{description.length}/500</p>
        </div>

        {/* 등록 버튼 */}
        <button
          id="write-submit"
          className="btn-primary"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? '등록 중...' : '📝 책 등록하기'}
        </button>
      </div>
    </>
  );
}
