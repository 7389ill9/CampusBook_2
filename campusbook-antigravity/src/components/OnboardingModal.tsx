'use client';

import { useState, useEffect } from 'react';

const ONBOARDING_STEPS = [
  {
    title: '대학 전공서적 중고거래',
    description: '학기마다 무거운 전공 서적을 매번 비싸게 사지 마세요. 우리 학교 학생들과 직접 만나 안전하고 저렴하게 거래해 보세요.',
    icon: (
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    )
  },
  {
    title: '스마트 학과별 필터링',
    description: '내가 속한 단과대학과 학과를 필터로 선택하여 필요한 교재를 실시간으로 빠르게 찾고 맞춤형 목록을 조회할 수 있습니다.',
    icon: (
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
        <line x1="8" y1="11" x2="14" y2="11" />
      </svg>
    )
  },
  {
    title: '실시간 1:1 안심 채팅',
    description: '개인정보 노출 걱정 없이 익명 기기 ID 기반의 1:1 실시간 채팅을 통해 바로 거래 약속을 잡고 안심하고 거래해 보세요.',
    icon: (
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <path d="M8 10h.01M12 10h.01M16 10h.01" strokeWidth="2" />
      </svg>
    )
  },
  {
    title: '도서 등록 및 찜 기능',
    description: '더 이상 보지 않는 전공서적을 간단히 등록하고, 맘에 드는 도서는 하트를 꾹 눌러 마이페이지 찜 목록에 따로 보관하세요.',
    icon: (
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    )
  }
];

export default function OnboardingModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const hasOnboarded = localStorage.getItem('campusbook_onboarded');
    if (!hasOnboarded) {
      setIsOpen(true);
    }
  }, []);

  if (!mounted || !isOpen) return null;

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    localStorage.setItem('campusbook_onboarded', 'true');
    setIsOpen(false);
  };

  const step = ONBOARDING_STEPS[currentStep];

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-box">
        {/* 상단 닫기 */}
        <button className="onboarding-close" onClick={handleClose} aria-label="건너뛰기">
          건너뛰기
        </button>

        {/* 중앙 콘텐츠 */}
        <div className="onboarding-content">
          <div className="onboarding-icon-wrapper">
            {step.icon}
          </div>
          <h2 className="onboarding-title">{step.title}</h2>
          <p className="onboarding-desc">{step.description}</p>
        </div>

        {/* 하단 제어 */}
        <div className="onboarding-footer">
          {/* 인디케이터 */}
          <div className="onboarding-indicators">
            {ONBOARDING_STEPS.map((_, index) => (
              <span
                key={index}
                className={`onboarding-indicator ${currentStep === index ? 'active' : ''}`}
              />
            ))}
          </div>

          {/* 다음 / 시작하기 버튼 */}
          <button className="onboarding-btn" onClick={handleNext}>
            {currentStep === ONBOARDING_STEPS.length - 1 ? '캠퍼스북 시작하기' : '다음'}
          </button>
        </div>
      </div>
    </div>
  );
}
