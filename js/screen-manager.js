// 화면 관리자 모듈
class ScreenManager {
    constructor() {
        this.screens = [
            { id: 1, name: 'screensaver', path: 'screens/screen1-screensaver.html' },
            { id: 2, name: 'system-info', path: 'screens/screen2-system-info.html' },
            { id: 3, name: 'dashboard', path: 'screens/screen3-dashboard.html' },
            { id: 4, name: 'gallery', path: 'screens/screen4-gallery.html' },
            { id: 5, name: 'minimal-clock', path: 'screens/screen5-minimal-clock.html' }
        ];
        this.currentScreen = 1;
        this.loadedScreens = new Map();
        this.container = null;
    }

    // 초기화
    async init(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error('Container not found:', containerId);
            return;
        }

        // 모든 화면 로드
        await this.loadAllScreens();

        // 첫 화면 활성화
        this.switchScreen(1);
    }

    // 모든 화면 로드
    async loadAllScreens() {
        for (const screen of this.screens) {
            try {
                const response = await fetch(screen.path);
                if (!response.ok) {
                    throw new Error(`Failed to load ${screen.path}`);
                }
                const html = await response.text();

                // 화면 컨테이너 생성
                const screenDiv = document.createElement('div');
                screenDiv.className = 'screen';
                screenDiv.setAttribute('data-screen', screen.id);
                screenDiv.setAttribute('data-name', screen.name);
                screenDiv.innerHTML = html;

                this.container.appendChild(screenDiv);
                this.loadedScreens.set(screen.id, screenDiv);

                console.log(`Loaded screen: ${screen.name}`);
            } catch (error) {
                console.error(`Error loading screen ${screen.name}:`, error);
            }
        }
    }

    // 화면 전환
    switchScreen(screenId) {
        // 현재 활성 화면 비활성화
        const activeScreen = this.container.querySelector('.screen.active');
        if (activeScreen) {
            activeScreen.classList.remove('active');
        }

        // 인디케이터 업데이트
        const activeIndicator = document.querySelector('.indicator.active');
        if (activeIndicator) {
            activeIndicator.classList.remove('active');
        }

        // 새 화면 활성화
        const newScreen = this.loadedScreens.get(screenId);
        if (newScreen) {
            newScreen.classList.add('active');
            this.currentScreen = screenId;

            // 인디케이터 활성화
            const newIndicator = document.querySelector(`.indicator[data-screen="${screenId}"]`);
            if (newIndicator) {
                newIndicator.classList.add('active');
            }

            // 화면 변경 이벤트 발생
            this.onScreenChange(screenId);
        }
    }

    // 다음 화면으로
    nextScreen() {
        const next = this.currentScreen === this.screens.length ? 1 : this.currentScreen + 1;
        this.switchScreen(next);
    }

    // 이전 화면으로
    prevScreen() {
        const prev = this.currentScreen === 1 ? this.screens.length : this.currentScreen - 1;
        this.switchScreen(prev);
    }

    // 화면 변경 콜백
    onScreenChange(screenId) {
        // 커스텀 이벤트 발생
        const event = new CustomEvent('screenchange', {
            detail: {
                screenId,
                screenName: this.screens.find(s => s.id === screenId)?.name
            }
        });
        window.dispatchEvent(event);
    }

    // 현재 화면 정보 가져오기
    getCurrentScreen() {
        return {
            id: this.currentScreen,
            name: this.screens.find(s => s.id === this.currentScreen)?.name
        };
    }

    // 특정 화면이 로드되었는지 확인
    isScreenLoaded(screenId) {
        return this.loadedScreens.has(screenId);
    }

    // 모든 화면 정보 가져오기
    getAllScreens() {
        return this.screens;
    }
}

// 전역 인스턴스 생성
window.screenManager = new ScreenManager();
