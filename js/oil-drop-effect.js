// Oil Drop Timer 애니메이션 효과
// Example의 JavaScript 로직을 기반으로 구현

class OilDropEffect {
    constructor() {
        this.drops = [];
        this.DURATION = 8000; // 기본 지속 시간
        this.colorTransitionDuration = 30000; // 30초마다 색상 전환
        this.currentColorIndex = 0;

        // 투톤 색상 조합 배열
        this.colorSchemes = [
            { hue: 140, hueAlt: 283 },  // 초록-보라 (example 기본값: 140 - 157)
            { hue: 280, hueAlt: 123 },  // 보라-초록
            { hue: 340, hueAlt: 183 },  // 핑크-청록
            { hue: 200, hueAlt: 43 },   // 파랑-오렌지
            { hue: 60, hueAlt: 263 },   // 노랑-보라
            { hue: 0, hueAlt: 203 }     // 빨강-청록
        ];
    }

    // 오일 드롭 애니메이션 초기화
    initDropAnimations() {
        const circles = document.querySelectorAll('.oil-drop');

        circles.forEach((blob, i) => {
            // example 로직: 랜덤 시작 위치 (-20 ~ 20)
            const start = Math.random() * 40 - 20;

            // 랜덤 반지름 설정 (5 ~ 15)
            blob.setAttribute('r', Math.random() * 10 + 5);

            // Web Animations API로 애니메이션 적용
            const animation = blob.animate(
                {
                    transform: [
                        `translate(${start}px, -120px)`,
                        `translate(${start + (Math.random() * 20 - 10)}px, 120px)`
                    ]
                },
                {
                    iterations: Infinity,
                    duration: this.DURATION + Math.random() * this.DURATION,
                    delay: Math.random() * -8000,
                    fill: 'backwards'
                }
            );

            this.drops.push({ element: blob, animation: animation });
        });

        console.log(`${circles.length} oil drops animated`);
    }

    // 색상 전환
    transitionToNextColor() {
        this.currentColorIndex = (this.currentColorIndex + 1) % this.colorSchemes.length;
        const newScheme = this.colorSchemes[this.currentColorIndex];

        // CSS 변수 업데이트
        document.documentElement.style.setProperty('--oil-hue', newScheme.hue);
        document.documentElement.style.setProperty('--oil-hue-alt', newScheme.hueAlt);

        console.log(`Color scheme changed to: hue=${newScheme.hue}, hue-alt=${newScheme.hueAlt}`);
    }

    // 자동 색상 전환 시작
    startColorTransition() {
        setInterval(() => {
            this.transitionToNextColor();
        }, this.colorTransitionDuration);
    }

    // 초기화
    init() {
        // 화면이 로드될 때까지 대기
        setTimeout(() => {
            const drops = document.querySelectorAll('.oil-drop');
            if (drops.length > 0) {
                this.initDropAnimations();
                this.startColorTransition();
                console.log('Oil Drop Effect initialized successfully!');
            } else {
                console.warn('No oil drops found. Make sure screen1 is loaded.');
            }
        }, 500);
    }

    // 특정 색상 조합으로 즉시 변경
    setColorScheme(hue, hueAlt) {
        document.documentElement.style.setProperty('--oil-hue', hue);
        document.documentElement.style.setProperty('--oil-hue-alt', hueAlt);
    }
}

// 전역 인스턴스 생성
if (typeof window !== 'undefined') {
    window.oilDropEffect = new OilDropEffect();

    // 화면 변경 이벤트 리스너
    window.addEventListener('screenchange', (e) => {
        if (e.detail.screenId === 1 || e.detail.screenName === 'screensaver') {
            // 화면1로 전환될 때 초기화
            window.oilDropEffect.init();
        }
    });

    // 페이지 로드 시 초기화 (첫 화면이 screen1인 경우)
    window.addEventListener('load', () => {
        const screenManager = window.screenManager;
        if (screenManager && screenManager.currentScreen === 1) {
            window.oilDropEffect.init();
        }
    });
}
