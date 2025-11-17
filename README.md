# Screen Info Web

전체 화면으로 여러 정보를 표시하는 인터랙티브 웹 애플리케이션입니다.

## 프로젝트 구조

```
screen-info-web/
├── index.html                 # 메인 HTML 파일
├── styles.css                 # 전역 스타일시트
├── README.md                  # 프로젝트 문서
├── screens/                   # 개별 화면 HTML 파일들
│   ├── screen1-screensaver.html      # 화면보호기
│   ├── screen2-system-info.html      # 시스템 정보
│   ├── screen3-dashboard.html        # 대시보드
│   ├── screen4-gallery.html          # 갤러리
│   └── screen5-minimal-clock.html    # 미니멀 시계
├── js/                        # JavaScript 모듈들
│   ├── screen-manager.js      # 화면 관리자
│   └── app.js                 # 메인 애플리케이션 로직
└── css/                       # 스타일시트 디렉토리
    └── styles.css             # 전역 스타일
```

## 화면 구성

### 1. 화면보호기 (screen1-screensaver.html)
- 움직이는 그라데이션 원 애니메이션
- 실시간 디지털 시계

### 2. 시스템 정보 (screen2-system-info.html)
- 화면 해상도
- 브라우저 정보
- 플랫폼 정보
- 접속 시간

### 3. 대시보드 (screen3-dashboard.html)
- 날씨 정보
- 현재 시각
- 메모리 사용량
- 클릭 횟수 및 세션 시간 통계

### 4. 갤러리 (screen4-gallery.html)
- 그라데이션 카드 그리드 레이아웃
- 호버 효과

### 5. 미니멀 시계 (screen5-minimal-clock.html)
- 큰 디지털 시계
- 날짜 표시

## 사용 방법

### 화면 전환
- **클릭**: 화면 아무 곳이나 클릭하면 다음 화면으로 전환
- **키보드**: 좌우 방향키로 화면 전환
  - `→` (오른쪽 화살표): 다음 화면
  - `←` (왼쪽 화살표): 이전 화면
- **인디케이터**: 하단의 점을 클릭하여 원하는 화면으로 직접 이동

## 새 화면 추가 방법

### 1. HTML 파일 생성
`screens/` 디렉토리에 새 화면 HTML 파일을 생성합니다:

```html
<!-- screens/screen6-new-screen.html -->
<div class="new-screen">
    <h1>새 화면</h1>
    <p>여기에 내용을 추가하세요</p>
</div>
```

### 2. 스타일 추가
`styles.css`에 새 화면의 스타일을 추가합니다:

```css
.new-screen {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: white;
}
```

### 3. Screen Manager 업데이트
`js/screen-manager.js`의 `screens` 배열에 새 화면 정보를 추가합니다:

```javascript
this.screens = [
    // ... 기존 화면들
    { id: 6, name: 'new-screen', path: 'screens/screen6-new-screen.html' }
];
```

### 4. 인디케이터 추가
`index.html`의 화면 인디케이터에 새 점을 추가합니다:

```html
<div class="screen-indicator">
    <!-- ... 기존 인디케이터들 -->
    <span class="indicator" data-screen="6"></span>
</div>
```

## 기술 스택

- **HTML5**: 구조화된 마크업
- **CSS3**: 애니메이션 및 반응형 디자인
- **Vanilla JavaScript**: 모듈식 아키텍처
- **Fetch API**: 동적 화면 로딩

## 주요 기능

- 모듈식 화면 관리 시스템
- 동적 화면 로딩
- 부드러운 화면 전환 애니메이션
- 실시간 데이터 업데이트
- 반응형 디자인
- 키보드 네비게이션 지원

## 브라우저 호환성

- Chrome (권장)
- Firefox
- Safari
- Edge

## 라이선스

MIT License
