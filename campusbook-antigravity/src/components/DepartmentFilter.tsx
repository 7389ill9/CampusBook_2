'use client';

import { COLLEGES } from '@/lib/departments';
import { useRef, useState, useEffect, useCallback } from 'react';

interface DepartmentFilterProps {
  selectedCollege: string;
  selectedDepartment: string;
  onCollegeChange: (college: string) => void;
  onDepartmentChange: (dept: string) => void;
}

export default function DepartmentFilter({
  selectedCollege, selectedDepartment, onCollegeChange, onDepartmentChange,
}: DepartmentFilterProps) {
  const currentCollege = COLLEGES.find(c => c.name === selectedCollege);
  const departments = currentCollege?.departments || [];

  const collegeScrollRef = useRef<HTMLDivElement>(null);
  const deptScrollRef = useRef<HTMLDivElement>(null);

  const [showCollegeLeft, setShowCollegeLeft] = useState(false);
  const [showCollegeRight, setShowCollegeRight] = useState(false);

  const [showDeptLeft, setShowDeptLeft] = useState(false);
  const [showDeptRight, setShowDeptRight] = useState(false);

  const checkCollegeScroll = useCallback(() => {
    if (collegeScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = collegeScrollRef.current;
      setShowCollegeLeft(scrollLeft > 5);
      setShowCollegeRight(scrollWidth - scrollLeft - clientWidth > 5);
    }
  }, []);

  const checkDeptScroll = useCallback(() => {
    if (deptScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = deptScrollRef.current;
      setShowDeptLeft(scrollLeft > 5);
      setShowDeptRight(scrollWidth - scrollLeft - clientWidth > 5);
    } else {
      setShowDeptLeft(false);
      setShowDeptRight(false);
    }
  }, []);

  // 1. 단과대 스크롤 이벤트 바인딩
  useEffect(() => {
    checkCollegeScroll();
    const current = collegeScrollRef.current;
    if (current) {
      current.addEventListener('scroll', checkCollegeScroll);
    }
    window.addEventListener('resize', checkCollegeScroll);
    const timer = setTimeout(checkCollegeScroll, 300);

    return () => {
      if (current) {
        current.removeEventListener('scroll', checkCollegeScroll);
      }
      window.removeEventListener('resize', checkCollegeScroll);
      clearTimeout(timer);
    };
  }, [checkCollegeScroll]);

  // 2. 학과 스크롤 이벤트 바인딩
  useEffect(() => {
    checkDeptScroll();
    const current = deptScrollRef.current;
    if (current) {
      current.addEventListener('scroll', checkDeptScroll);
    }
    window.addEventListener('resize', checkDeptScroll);
    const timer = setTimeout(checkDeptScroll, 300);

    return () => {
      if (current) {
        current.removeEventListener('scroll', checkDeptScroll);
      }
      window.removeEventListener('resize', checkDeptScroll);
      clearTimeout(timer);
    };
  }, [checkDeptScroll, departments]);

  // 단과대 변경 시 학과 스크롤 상태 초기화 및 재체크
  useEffect(() => {
    const timer = setTimeout(() => {
      checkCollegeScroll();
      checkDeptScroll();
    }, 100);
    return () => clearTimeout(timer);
  }, [selectedCollege, checkCollegeScroll, checkDeptScroll]);

  const handleCollegeScroll = (direction: 'left' | 'right') => {
    if (collegeScrollRef.current) {
      const amount = direction === 'left' ? -180 : 180;
      collegeScrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const handleDeptScroll = (direction: 'left' | 'right') => {
    if (deptScrollRef.current) {
      const amount = direction === 'left' ? -180 : 180;
      deptScrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  return (
    <div className="filter-section" id="department-filter">
      {/* 1단계: 단과대 탭 */}
      <div className="college-tabs-container">
        {showCollegeLeft && (
          <button className="scroll-btn left" onClick={() => handleCollegeScroll('left')} aria-label="이전 분류">
            ‹
          </button>
        )}
        <div className="college-tabs" ref={collegeScrollRef}>
          {COLLEGES.map(college => (
            <button
              key={college.name}
              className={`college-tab ${selectedCollege === college.name ? 'active' : ''}`}
              onClick={() => {
                onCollegeChange(college.name);
                onDepartmentChange('');
              }}
            >
              {college.name}
            </button>
          ))}
        </div>
        {showCollegeRight && (
          <button className="scroll-btn right" onClick={() => handleCollegeScroll('right')} aria-label="다음 분류">
            ›
          </button>
        )}
      </div>

      {/* 2단계: 학과 칩 (전체가 아닌 경우에만) */}
      {departments.length > 0 && (
        <div className="dept-chips-container">
          {showDeptLeft && (
            <button className="scroll-btn left" onClick={() => handleDeptScroll('left')} aria-label="이전 학과">
              ‹
            </button>
          )}
          <div className="dept-chips" ref={deptScrollRef}>
            <button
              className={`dept-chip ${selectedDepartment === '' ? 'active' : ''}`}
              onClick={() => onDepartmentChange('')}
            >
              전체
            </button>
            {departments.map(dept => (
              <button
                key={dept}
                className={`dept-chip ${selectedDepartment === dept ? 'active' : ''}`}
                onClick={() => onDepartmentChange(dept)}
              >
                {dept}
              </button>
            ))}
          </div>
          {showDeptRight && (
            <button className="scroll-btn right" onClick={() => handleDeptScroll('right')} aria-label="다음 학과">
              ›
            </button>
          )}
        </div>
      )}
    </div>
  );
}
