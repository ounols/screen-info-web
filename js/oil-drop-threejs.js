// Three.js 기반 Oil Drop Timer 애니메이션
// Shader를 사용한 고성능 메타볼 효과

class OilDropThreeJS {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.material = null;
        this.animationId = null;
        this.time = 0;

        this.numDrops = 24;
        this.drops = [];

        this.colorTransitionDuration = 30000;
        this.currentColorIndex = 0;
        this.colorSchemes = [
            { hue: 140, hueAlt: 283 },
            { hue: 280, hueAlt: 123 },
            { hue: 340, hueAlt: 183 },
            { hue: 200, hueAlt: 43 },
            { hue: 60, hueAlt: 263 },
            { hue: 0, hueAlt: 203 }
        ];

        this.currentHue = this.colorSchemes[0].hue;
        this.currentHueAlt = this.colorSchemes[0].hueAlt;

        // 색상 전환을 위한 타겟 색상
        this.targetHue = this.currentHue;
        this.targetHueAlt = this.currentHueAlt;
    }

    // HSL을 RGB로 변환
    hslToRgb(h, s, l) {
        h = h / 360;
        s = s / 100;
        l = l / 100;

        let r, g, b;

        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1/6) return p + (q - p) * 6 * t;
                if (t < 1/2) return q;
                if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                return p;
            };

            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }

        return new THREE.Vector3(r, g, b);
    }

    // Three.js 초기화
    initThreeJS() {
        const container = document.getElementById('oil-drop-canvas');
        if (!container) {
            console.error('Container not found');
            return false;
        }

        // Scene 생성
        this.scene = new THREE.Scene();

        // Camera 생성 (Orthographic - 2D 효과)
        const aspect = window.innerWidth / window.innerHeight;
        this.camera = new THREE.OrthographicCamera(-aspect, aspect, 1, -1, 0.1, 10);
        this.camera.position.z = 1;

        // Renderer 생성
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: false
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(this.renderer.domElement);

        // 리사이즈 이벤트
        window.addEventListener('resize', () => this.onResize());

        return true;
    }

    onResize() {
        const aspect = window.innerWidth / window.innerHeight;
        this.camera.left = -aspect;
        this.camera.right = aspect;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);

        if (this.material) {
            this.material.uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
        }
    }

    // 드롭 데이터 초기화
    initDrops() {
        for (let i = 0; i < this.numDrops; i++) {
            this.drops.push({
                startX: (Math.random() * 0.4 - 0.2),
                speed: 0.15 + Math.random() * 0.15,
                radius: 0.07 + Math.random() * 0.1,
                phase: Math.random() * Math.PI * 2,
                drift: Math.random() * 0.2 - 0.1,
                layer: i < 12 ? 0 : 1
            });
        }
    }

    // Shader Material 생성
    createShaderMaterial() {
        const vertexShader = `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `;

        const fragmentShader = `
            precision highp float;
            uniform vec2 u_resolution;
            uniform float u_time;
            uniform vec3 u_color1;
            uniform vec3 u_color2;
            uniform vec2 u_drops[24];
            uniform float u_radii[24];
            uniform float u_drift;
            varying vec2 vUv;

            // Simplex Noise 함수 (추가적인 텍스처를 위해)
            vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
            vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
            vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

            float snoise(vec2 v) {
                const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
                vec2 i  = floor(v + dot(v, C.yy));
                vec2 x0 = v - i + dot(i, C.xx);
                vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
                vec4 x12 = x0.xyxy + C.xxzz;
                x12.xy -= i1;
                i = mod289(i);
                vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
                vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
                m = m*m; m = m*m;
                vec3 x = 2.0 * fract(p * C.www) - 1.0;
                vec3 h = abs(x) - 0.5;
                vec3 ox = floor(x + 0.5);
                vec3 a0 = x - ox;
                m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
                vec3 g;
                g.x = a0.x * x0.x + h.x * x0.y;
                g.yz = a0.yz * x12.xz + h.yz * x12.yw;
                return 130.0 * dot(m, g);
            }

            void main() {
                vec2 uv = (vUv * 2.0 - 1.0);
                uv.x *= u_resolution.x / u_resolution.y;

                // drift 효과 적용
                uv.x -= u_drift;

                float sum1 = 0.0;
                float sum2 = 0.0;

                // 첫 번째 레이어 (0-11)
                for (int i = 0; i < 12; i++) {
                    vec2 pos = u_drops[i];
                    float r = u_radii[i];
                    float d = length(uv - pos);
                    sum1 += (r * r) / (d * d + 0.01);
                }

                // 두 번째 레이어 (12-23)
                for (int i = 12; i < 24; i++) {
                    vec2 pos = u_drops[i];
                    float r = u_radii[i];
                    float d = length(uv - pos);
                    sum2 += (r * r) / (d * d + 0.01);
                }

                // Noise로 텍스처 추가
                float noise = snoise(uv * 3.0 + u_time * 0.1) * 0.05;

                // Metaball 임계값
                float threshold = 1.2;
                float alpha1 = smoothstep(threshold - 0.03, threshold + 0.03, sum1 + noise);
                float alpha2 = smoothstep(threshold - 0.03, threshold + 0.03, sum2 + noise);

                // Screen blend mode (additive)
                vec3 color = vec3(0.0);
                color = color + u_color1 * alpha1 * (1.0 - color);
                color = color + u_color2 * alpha2 * (1.0 - color);

                // 약간의 글로우 효과
                float glow = (sum1 + sum2) * 0.05;
                color += vec3(glow) * 0.3;

                gl_FragColor = vec4(color, 1.0);
            }
        `;

        // Uniforms 초기화
        const color1 = this.hslToRgb(this.currentHueAlt, 80, 50);
        const color2 = this.hslToRgb(this.currentHue, 80, 50);

        this.material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: {
                u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
                u_time: { value: 0.0 },
                u_color1: { value: color1 },
                u_color2: { value: color2 },
                u_drift: { value: 0.0 },
                u_drops: { value: new Array(this.numDrops).fill(new THREE.Vector2(0, 0)) },
                u_radii: { value: new Array(this.numDrops).fill(0.1) }
            }
        });

        return this.material;
    }

    // Scene에 평면 추가
    createScene() {
        const geometry = new THREE.PlaneGeometry(2 * (window.innerWidth / window.innerHeight), 2);
        const material = this.createShaderMaterial();
        const mesh = new THREE.Mesh(geometry, material);
        this.scene.add(mesh);
    }

    // 색상 전환 (부드럽게)
    transitionToNextColor() {
        this.currentColorIndex = (this.currentColorIndex + 1) % this.colorSchemes.length;
        const newScheme = this.colorSchemes[this.currentColorIndex];

        // 타겟 색상 설정 (animate 함수에서 lerp로 전환)
        this.targetHue = newScheme.hue;
        this.targetHueAlt = newScheme.hueAlt;

        console.log(`Color scheme transitioning to: hue=${newScheme.hue}, hue-alt=${newScheme.hueAlt}`);
    }

    // 선형 보간 함수
    lerp(start, end, t) {
        return start + (end - start) * t;
    }

    // 애니메이션 루프
    animate() {
        this.time += 0.016; // ~60fps

        if (this.material) {
            // 색상 부드럽게 전환 (lerp)
            const colorLerpSpeed = 0.02;
            this.currentHue = this.lerp(this.currentHue, this.targetHue, colorLerpSpeed);
            this.currentHueAlt = this.lerp(this.currentHueAlt, this.targetHueAlt, colorLerpSpeed);

            // 색상 업데이트
            this.material.uniforms.u_color1.value = this.hslToRgb(this.currentHueAlt, 80, 50);
            this.material.uniforms.u_color2.value = this.hslToRgb(this.currentHue, 80, 50);

            // 시간 업데이트
            this.material.uniforms.u_time.value = this.time;

            // drift 효과 (60초 주기)
            const driftAmount = Math.sin(this.time * Math.PI / 30) * 0.2;
            this.material.uniforms.u_drift.value = driftAmount;

            // 드롭 위치 업데이트
            const dropPositions = [];
            const dropRadii = [];

            this.drops.forEach(drop => {
                // Y 위치 계산 (아래에서 위로 순환 - 방향 반전)
                const yProgress = ((this.time * drop.speed + drop.phase) % (Math.PI * 2)) / (Math.PI * 2);
                const y = -yProgress * 3.0 + 1.5; // 부호 반전

                // X 위치 (웨이브 효과)
                const x = drop.startX + Math.sin(this.time * 0.5 + drop.phase) * drop.drift;

                dropPositions.push(new THREE.Vector2(x, y));
                dropRadii.push(drop.radius);
            });

            this.material.uniforms.u_drops.value = dropPositions;
            this.material.uniforms.u_radii.value = dropRadii;
        }

        this.renderer.render(this.scene, this.camera);
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    // 초기화
    init() {
        if (!this.initThreeJS()) {
            console.error('Failed to initialize Three.js');
            return;
        }

        this.initDrops();
        this.createScene();
        this.animate();

        // 색상 전환 시작
        setInterval(() => {
            this.transitionToNextColor();
        }, this.colorTransitionDuration);

        console.log('Three.js Oil Drop Effect initialized successfully!');
    }

    // 정리
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.renderer) {
            const container = document.getElementById('oil-drop-canvas');
            if (container && this.renderer.domElement.parentNode === container) {
                container.removeChild(this.renderer.domElement);
            }
            this.renderer.dispose();
        }
        if (this.material) {
            this.material.dispose();
        }
    }
}

// 전역 인스턴스 생성
if (typeof window !== 'undefined') {
    window.oilDropThreeJS = new OilDropThreeJS();

    // 화면 변경 이벤트 리스너
    window.addEventListener('screenchange', (e) => {
        if (e.detail.screenId === 1 || e.detail.screenName === 'screensaver') {
            // WebGL 효과 초기화
            setTimeout(() => {
                window.oilDropThreeJS.init();
            }, 100);
        } else {
            // 다른 화면으로 전환 시 정리
            if (window.oilDropThreeJS) {
                window.oilDropThreeJS.destroy();
            }
        }
    });

    // 페이지 로드 시 초기화
    window.addEventListener('load', () => {
        const screenManager = window.screenManager;
        if (screenManager && screenManager.currentScreen === 1) {
            window.oilDropThreeJS.init();
        }
    });
}
