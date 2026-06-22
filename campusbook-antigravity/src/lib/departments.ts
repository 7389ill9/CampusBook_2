// 학과 분류 데이터 — docs/departments.md 기반
// 1단계: 단과대, 2단계: 학과

export interface College {
  name: string;
  departments: string[];
}

export const COLLEGES: College[] = [
  {
    name: '전체',
    departments: [],
  },
  {
    name: '인문예술대학',
    departments: [
      '영어영문학과',
      '역사문화콘텐츠학과',
      '문예콘텐츠창작학과',
      '시각디자인학과',
      '산업디자인학과',
      '연기예술학과',
      '영화영상학과',
      '실용음악학과',
    ],
  },
  {
    name: '글로벌산업통상대학',
    departments: [
      '글로벌경제학과',
      '경영학과',
      '국제통상학과',
      '국제지역학부',
    ],
  },
  {
    name: '공과대학',
    departments: [
      '전기공학전공',
      '화학공학전공',
      '신소재공학과',
      '산업경영공학과',
      '건축공학전공',
      '건축학전공',
      '토목공학전공',
      '스마트시티전공',
      '환경에너지공학전공',
      '아동청소년상담스마트융합학과',
    ],
  },
  {
    name: '컴퓨터공학대학',
    departments: [
      '컴퓨터공학과',
      '소프트웨어학과',
      '인공지능학과',
      '정보보안학과',
    ],
  },
  {
    name: '자연과학대학',
    departments: [
      '수학과',
      '물리학과',
      '화학과',
      '생명과학과',
    ],
  },
];

// 모든 학과 목록 (flat)
export const ALL_DEPARTMENTS: string[] = COLLEGES
  .filter(c => c.name !== '전체')
  .flatMap(c => c.departments);

// 학과 → 단과대 역방향 매핑
export const DEPARTMENT_TO_COLLEGE: Record<string, string> = {};
COLLEGES.forEach(college => {
  college.departments.forEach(dept => {
    DEPARTMENT_TO_COLLEGE[dept] = college.name;
  });
});
