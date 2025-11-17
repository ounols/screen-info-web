// 전역 상태 관리
const state = {
    clickCount: 0,
    sessionStartTime: Date.now(),
    accessTime: new Date().toLocaleString('ko-KR')
};

// 시간 업데이트 함수
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    // 화면보호기 시계
    const timeElement = document.getElementById('time');
    if (timeElement) {
        timeElement.textContent = timeString;
    }

    // 대시보드 시계
    const dashboardTime = document.getElementById('dashboard-time');
    if (dashboardTime) {
        dashboardTime.textContent = timeString;
    }

    // 미니멀 시계
    const bigTime = document.getElementById('big-time');
    if (bigTime) {
        bigTime.textContent = timeString;
    }

    const dateElement = document.getElementById('date');
    if (dateElement) {
        const dateString = now.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        });
        dateElement.textContent = dateString;
    }
}

// 시스템 정보 업데이트
function updateSystemInfo() {
    // 화면 해상도
    const resolution = document.getElementById('resolution');
    if (resolution) {
        resolution.textContent = `${window.screen.width} × ${window.screen.height}`;
    }

    // 브라우저 정보
    const browser = document.getElementById('browser');
    if (browser) {
        const userAgent = navigator.userAgent;
        let browserName = 'Unknown';

        if (userAgent.indexOf('Chrome') > -1) browserName = 'Chrome';
        else if (userAgent.indexOf('Safari') > -1) browserName = 'Safari';
        else if (userAgent.indexOf('Firefox') > -1) browserName = 'Firefox';
        else if (userAgent.indexOf('Edge') > -1) browserName = 'Edge';

        browser.textContent = browserName;
    }

    // 플랫폼
    const platform = document.getElementById('platform');
    if (platform) {
        platform.textContent = navigator.platform;
    }

    // 접속 시간
    const accessTime = document.getElementById('access-time');
    if (accessTime) {
        accessTime.textContent = state.accessTime;
    }
}

// 통계 업데이트
function updateStats() {
    const clickCount = document.getElementById('click-count');
    if (clickCount) {
        clickCount.textContent = state.clickCount;
    }

    const sessionTime = document.getElementById('session-time');
    if (sessionTime) {
        const elapsed = Math.floor((Date.now() - state.sessionStartTime) / 1000);
        sessionTime.textContent = elapsed;
    }

    // 메모리 사용량 (시뮬레이션)
    const memoryUsage = Math.random() * 100;
    const progressFill = document.querySelector('.progress-fill');
    if (progressFill) {
        progressFill.style.width = `${memoryUsage}%`;
    }
}

// 이벤트 리스너 설정
function initEventListeners() {
    // 화면 클릭 시 다음 화면으로
    const screenContainer = document.getElementById('app');
    if (screenContainer) {
        screenContainer.addEventListener('click', (e) => {
            // 인디케이터 클릭은 별도 처리
            if (e.target.classList.contains('indicator')) {
                return;
            }
            state.clickCount++;
            window.screenManager.nextScreen();
            updateStats();
        });
    }

    // 인디케이터 클릭 시 해당 화면으로
    const indicators = document.querySelectorAll('.indicator');
    indicators.forEach(indicator => {
        indicator.addEventListener('click', (e) => {
            e.stopPropagation();
            const screenNumber = parseInt(indicator.getAttribute('data-screen'));
            state.clickCount++;
            window.screenManager.switchScreen(screenNumber);
            updateStats();
        });
    });

    // 키보드 이벤트 (좌우 화살표로 화면 전환)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
            state.clickCount++;
            window.screenManager.nextScreen();
            updateStats();
        } else if (e.key === 'ArrowLeft') {
            state.clickCount++;
            window.screenManager.prevScreen();
            updateStats();
        }
    });

    // 화면 변경 이벤트 리스너
    window.addEventListener('screenchange', (e) => {
        console.log('Screen changed to:', e.detail.screenName);
        // 화면이 변경될 때마다 정보 업데이트
        updateSystemInfo();
        updateTime();
    });
}

// 초기화
async function init() {
    // 화면 매니저 초기화
    await window.screenManager.init('screen-wrapper');

    // 이벤트 리스너 설정
    initEventListeners();

    // 초기 정보 업데이트
    updateTime();
    updateSystemInfo();
    updateStats();

    // 시간 업데이트 (1초마다)
    setInterval(updateTime, 1000);

    // 통계 업데이트 (1초마다)
    setInterval(updateStats, 1000);

    console.log('App initialized successfully!');
}

// DOM 로드 완료 후 초기화
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
