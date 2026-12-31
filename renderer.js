// Полноценный 3D WebGL-рендерер (Three.js) двора Лыжного пер., д. 2 и Инженерно-технологической школы № 777
// Координатная система: X = u (вправо/ССЗ), Y = высота вверх (м), Z = -v (вперёд к Школе № 777 и Лахта-Центру)

class Courtyard3DRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.flooded = true;
    this.timeOfDay = 'dawn'; // 'dawn' | 'day' | 'sunset'
    this.cameraMode = 'roof'; // 'roof' | 'balcony' | 'drone'

    // Тряска камеры (при ударе о школу / рывке зацепа) и плавный 3D-параллакс от мыши
    this.shake = 0;
    this.parallaxTargetX = 0;
    this.parallaxTargetY = 0;
    this.parallaxX = 0;
    this.parallaxY = 0;

    // Реестр реальных 3D-препятствий (школа, башни, деревья, камыши, забор, ворота, столбы, машины)
    this.obstacles = [];
    this.animatedTrees = [];
    this.animatedReeds = [];
    this.ripples = [];
    this.particles = [];
    this.fishShadows = [];
    this.gulls = [];
    this.clouds = [];
    this.snagShakeMap = new Map();

    // Инициализация Three.js (оптимизировано для MacBook Retina и iPhone Safari!)
    this.compact = matchMedia('(max-width: 760px), (pointer: coarse), (max-height: 500px)');
    this.isMobile = this.compact.matches;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isMobile,
      powerPreference: 'high-performance'
    });
    this.updateResolution();
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.shadowMap.enabled = true;
    // Most shadow casters are static. Refresh the map when the light changes.
    this.renderer.shadowMap.autoUpdate = !this.isMobile;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(46, this.width / this.height, 0.5, 2600);

    // Группа, привязанная к камере: парапет крыши Лыжного пер., 2 + 3D удилище + катушка + термос!
    this.scene.add(this.camera);

    // Raycaster для точного наведения на воду/двор
    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.65);

    this.textures = this.buildProceduralTextures();
    this.setupLightsAndSky();
    this.buildGroundAndYard();
    this.buildWaterShader();
    this.buildBuildings3D();
    this.buildLakhtaCenter();
    this.buildYardPropsAndObstacles();
    this.buildFishShadows();
    this.buildForegroundRooftopAndRod();
    this.buildBobberAndAimReticle();
    this.applyLightingMode();
    const initCam = this.getCameraTargetPos();
    this.camera.position.copy(initCam.pos);
    this.camera.lookAt(initCam.look);
  }

  // === Процедурные текстуры фасадов, стадиона и асфальта ===
  buildProceduralTextures() {
    // 1. Фасад Инженерно-технологической школы № 777 (бело-серый + оранжевые и голубые полосы + панорамные окна!)
    const makeSchoolTex = () => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const g = c.getContext('2d');
      // Светлый керамогранит
      g.fillStyle = '#edf1f5';
      g.fillRect(0, 0, 512, 512);
      // Швы панелей
      g.strokeStyle = 'rgba(130, 145, 165, 0.25)';
      g.lineWidth = 1;
      for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
      for (let y = 0; y < 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }

      // Верхний яркий фриз — фирменный синий + оранжевый ИТШ № 777!
      g.fillStyle = '#1982c4';
      g.fillRect(0, 0, 512, 54);
      g.fillStyle = '#f3722c';
      g.fillRect(0, 54, 512, 26);
      // Геометрические цветные вставки на разных секциях
      g.fillStyle = '#2ec4b6';
      g.fillRect(220, 0, 92, 54);
      g.fillStyle = '#ff9f1c';
      g.fillRect(380, 140, 48, 372);

      // 4 этажа больших современных окон со стеклянными бликами
      const floors = [95, 200, 305, 410];
      floors.forEach((fy, fi) => {
        // Горизонтальная акцентная полоска между этажами
        g.fillStyle = fi % 2 === 0 ? '#dbe4ee' : '#c6d5e6';
        g.fillRect(0, fy - 14, 512, 10);
        for (let wx = 18; wx < 490; wx += 56) {
          // Тёмная рама
          g.fillStyle = '#25364a';
          g.fillRect(wx, fy, 42, 66);
          // Стекло с градиентом неба
          const wg = g.createLinearGradient(wx, fy, wx + 42, fy + 66);
          wg.addColorStop(0, '#6bb8e8');
          wg.addColorStop(0.55, '#2f5d84');
          wg.addColorStop(1, '#1e3a56');
          g.fillStyle = wg;
          g.fillRect(wx + 3, fy + 3, 36, 60);
          // Переплёт
          g.fillStyle = '#25364a';
          g.fillRect(wx + 20, fy + 3, 2, 60);
          g.fillRect(wx + 3, fy + 24, 36, 2);
          // Блик
          g.fillStyle = 'rgba(255,255,255,0.22)';
          g.beginPath();
          g.moveTo(wx + 5, fy + 5);
          g.lineTo(wx + 19, fy + 5);
          g.lineTo(wx + 5, fy + 38);
          g.closePath();
          g.fill();
        }
      });

      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 8;
      return tex;
    };

    // 2. Фасад современных 22-25 этажек ЖК СК «Темп» (светлый + графитовый керамогранит, остеклённые лоджии)
    const makeTowerTex = (warmBias = false) => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 1024;
      const g = c.getContext('2d');
      g.fillStyle = warmBias ? '#dfd6ca' : '#d8dce2';
      g.fillRect(0, 0, 512, 1024);

      // Графитовые вертикальные вставки (характерные для Лыжного пер. и Мебельной 35к2!)
      g.fillStyle = '#484f59';
      g.fillRect(0, 0, 62, 1024);
      g.fillRect(236, 0, 48, 1024);
      g.fillRect(450, 0, 62, 1024);
      // Тёмный техэтаж сверху
      g.fillStyle = '#39404a';
      g.fillRect(0, 0, 512, 42);

      // 24 этажа окон и лоджий
      for (let f = 0; f < 24; f++) {
        const y = 52 + f * 40;
        for (let col = 0; col < 8; col++) {
          const x = 12 + col * 62;
          const lit = ((f * 7 + col * 13) % 11) < 3;
          g.fillStyle = lit ? '#ffdf9a' : '#2a3e52';
          g.fillRect(x, y, 44, 24);
          // Нижняя часть лоджии
          g.fillStyle = col % 3 === 0 ? '#5c6672' : '#bcc5d0';
          g.fillRect(x, y + 15, 44, 9);
          // Стеклянный отблеск
          g.fillStyle = lit ? 'rgba(255,248,210,0.45)' : 'rgba(130,190,235,0.28)';
          g.fillRect(x + 2, y + 2, 16, 11);
        }
      }

      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 8;
      return tex;
    };

    // 3. Футбольное поле со стриженым газоном и разметкой
    const makeSoccerTex = () => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const g = c.getContext('2d');
      for (let i = 0; i < 10; i++) {
        g.fillStyle = i % 2 === 0 ? '#3b9b4a' : '#338b41';
        g.fillRect(0, i * 51.2, 512, 52);
      }
      g.strokeStyle = 'rgba(255,255,255,0.92)';
      g.lineWidth = 6;
      g.strokeRect(24, 24, 464, 464);
      g.beginPath();
      g.moveTo(24, 256); g.lineTo(488, 256);
      g.stroke();
      g.beginPath();
      g.arc(256, 256, 62, 0, Math.PI * 2);
      g.stroke();
      g.strokeRect(146, 24, 220, 88);
      g.strokeRect(146, 400, 220, 88);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    };

    // 4. Баскетбольная резиновая площадка
    const makeBasketTex = () => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = '#c85d38';
      g.fillRect(0, 0, 512, 512);
      g.fillStyle = '#b44f2d';
      g.fillRect(40, 40, 432, 432);
      g.strokeStyle = 'rgba(255,244,230,0.92)';
      g.lineWidth = 6;
      g.strokeRect(36, 36, 440, 440);
      g.beginPath(); g.moveTo(36, 256); g.lineTo(476, 256); g.stroke();
      g.beginPath(); g.arc(256, 256, 56, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(256, 36, 110, 0, Math.PI); g.stroke();
      g.beginPath(); g.arc(256, 476, 110, Math.PI, Math.PI * 2); g.stroke();
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    };

    // 5. Текстура таблички ШКОЛА № 777
    const makeSchoolSignTex = () => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#0f2d4d';
      g.fillRect(0, 0, 512, 128);
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 10;
      g.strokeRect(6, 6, 500, 116);
      g.fillStyle = '#f3722c';
      g.fillRect(14, 14, 16, 100);
      g.fillStyle = '#ffffff';
      g.font = '900 50px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('ИТШ № 777', 268, 52);
      g.fillStyle = '#7dd3fc';
      g.font = '700 22px system-ui, sans-serif';
      g.fillText('ИНЖЕНЕРНО-ТЕХНОЛОГИЧЕСКАЯ ШКОЛА', 268, 96);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    };

    return {
      school: makeSchoolTex(),
      towerWarm: makeTowerTex(true),
      towerCool: makeTowerTex(false),
      soccer: makeSoccerTex(),
      basket: makeBasketTex(),
      schoolSign: makeSchoolSignTex()
    };
  }

  // === Небо, солнце, облака, чайки и освещение с тенями ===
  setupLightsAndSky() {
    this.hemiLight = new THREE.HemisphereLight(0xbbe0ff, 0x3b4d5e, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.35);
    this.sunLight.position.set(-160, 195, -90);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = this.isMobile ? 1024 : 2048;
    this.sunLight.shadow.mapSize.height = this.isMobile ? 1024 : 2048;
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 620;
    const d = 220;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0008;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
    this.sunLight.target.position.set(0, 0, -100);

    // Градиентный купол неба (шейдер)
    const skyGeo = new THREE.SphereGeometry(2100, 32, 20);
    this.skyUniforms = {
      topColor: { value: new THREE.Color('#234674') },
      midColor: { value: new THREE.Color('#6495bf') },
      bottomColor: { value: new THREE.Color('#f4c496') },
      sunDir: { value: new THREE.Vector3(-0.45, 0.25, -0.85).normalize() },
      sunColor: { value: new THREE.Color('#ffe9b8') }
    };
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: this.skyUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        uniform vec3 sunDir;
        uniform vec3 sunColor;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(bottomColor, midColor, smoothstep(0.0, 0.22, h));
          col = mix(col, topColor, smoothstep(0.18, 0.72, h));
          float sunDot = max(dot(dir, normalize(sunDir)), 0.0);
          col += sunColor * pow(sunDot, 48.0) * 0.95;
          col += sunColor * pow(sunDot, 6.0) * 0.24;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyMesh);

    this.scene.fog = new THREE.FogExp2('#8ea8bd', 0.00088);

    // 3D объёмные облака над Приморским районом
    const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 });
    this.cloudMat = cloudMat;
    for (let i = 0; i < 11; i++) {
      const grp = new THREE.Group();
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(18 + (p % 2) * 8, 10, 8), cloudMat);
        m.position.set((p - 1) * 18, (p % 2) * 5, (p % 3 - 1) * 6);
        m.scale.set(1.6, 0.52, 0.85);
        grp.add(m);
      }
      grp.position.set(-550 + i * 115, 195 + (i % 3) * 32, -520 - (i % 4) * 180);
      grp.userData.speed = 4 + (i % 3) * 2.2;
      this.scene.add(grp);
      this.clouds.push(grp);
    }

    // 3D летящие чайки над заливом и двором
    const gullMat = new THREE.MeshBasicMaterial({ color: 0xf8fbff, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const wingGeo = new THREE.PlaneGeometry(2.6, 0.65);
      const lw = new THREE.Mesh(wingGeo, gullMat);
      lw.position.x = -1.3;
      const rw = new THREE.Mesh(wingGeo, gullMat);
      rw.position.x = 1.3;
      g.add(lw, rw);
      g.userData = { lw, rw, phase: i * 1.3, radius: 65 + i * 24, angle: i * 1.1, baseY: 42 + i * 6 };
      this.scene.add(g);
      this.gulls.push(g);
    }
  }

  // Вспомогательная функция создания THREE.Shape из полигона [[u, v], ...]
  // При повороте rotateX(-PI/2): shape (x, y) -> world (x, 0, -y)! Поэтому shape.y = v!
  makeShape(pts) {
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i][0], pts[i][1]);
    }
    shape.closePath();
    return shape;
  }

  addFlatPolygon(pts, y, material, receiveShadow = true) {
    if (pts.length < 3) return null;
    const geo = new THREE.ShapeGeometry(this.makeShape(pts));
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.y = y;
    mesh.receiveShadow = receiveShadow;
    this.scene.add(mesh);
    return mesh;
  }

  // === Основа двора, газоны, площадки, стадион и дорожки из реальных OSM-данных ===
  buildGroundAndYard() {
    const M = window.MAP_DATA;

    // Базовая земля квартала (реалистичный питерский асфальт)
    const groundGeo = new THREE.PlaneGeometry(2400, 2400);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x676f78, roughness: 0.94, metalness: 0.02 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.set(0, -0.05, -450);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Газоны двора (насыщенный зелёный газон)
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x45803c, roughness: 0.92 });
    for (const g of M.grass) {
      this.addFlatPolygon(g.pts, 0.08, grassMat);
    }

    // Детские площадки (песочно-резиновое покрытие)
    const playMat = new THREE.MeshStandardMaterial({ color: 0xc99c54, roughness: 0.9 });
    for (const pl of M.playgrounds) {
      this.addFlatPolygon(pl.pts, 0.10, playMat);
    }

    // Парковки
    const parkMat = new THREE.MeshStandardMaterial({ color: 0x4d545e, roughness: 0.88 });
    for (const pk of M.parking) {
      this.addFlatPolygon(pk.pts, 0.06, parkMat);
    }

    // ШКОЛЬНЫЙ СТАДИОН (реальные полигоны футбольного поля и баскетбольной площадки с текстурами!)
    for (const pi of M.pitches) {
      const us = pi.pts.map((p) => p[0]);
      const vs = pi.pts.map((p) => p[1]);
      const minU = Math.min(...us), maxU = Math.max(...us);
      const minV = Math.min(...vs), maxV = Math.max(...vs);
      const cx = (minU + maxU) / 2, cz = -(minV + maxV) / 2;
      const w = maxU - minU, l = maxV - minV;

      const geo = new THREE.BoxGeometry(w, 0.24, l);
      const mat = new THREE.MeshStandardMaterial({
        map: pi.sport === 'soccer' ? this.textures.soccer : this.textures.basket,
        roughness: 0.84
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cx, 0.12, cz);
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      // Добавляем 3D-ворота и баскетбольные щиты прямо на реальные края полей!
      if (pi.sport === 'soccer') {
        this.addSoccerGoal(minU + 1.5, (minV + maxV) / 2, Math.PI / 2);
        this.addSoccerGoal(maxU - 1.5, (minV + maxV) / 2, -Math.PI / 2);
        // 4 прожекторные мачты стадиона
        [
          [minU - 2, minV - 2], [maxU + 2, minV - 2],
          [minU - 2, maxV + 2], [maxU + 2, maxV + 2]
        ].forEach(([mu, mv]) => this.addFloodlightMast(mu, mv));
      } else {
        this.addBasketballHoop(cx, minV + 1.2, 0);
        this.addBasketballHoop(cx, maxV - 1.2, Math.PI);
      }
    }

    // Дороги и тротуары двора (3D ленты вдоль реальных OSM-линий)
    const addRibbon = (pts, width, y, color) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.88 });
      for (let i = 0; i < pts.length - 1; i++) {
        const [u1, v1] = pts[i], [u2, v2] = pts[i + 1];
        const len = Math.hypot(u2 - u1, v2 - v1);
        if (len < 0.3) continue;
        const geo = new THREE.BoxGeometry(len + width * 0.4, 0.08, width);
        const m = new THREE.Mesh(geo, mat);
        m.position.set((u1 + u2) / 2, y, -(v1 + v2) / 2);
        m.rotation.y = Math.atan2(v2 - v1, u2 - u1);
        m.receiveShadow = true;
        this.scene.add(m);
      }
    };
    for (const rd of M.roads) addRibbon(rd.pts, rd.kind === 'service' ? 4.4 : 7.0, 0.04, 0x464d57);
    for (const fw of M.footways) addRibbon(fw.pts, 2.0, 0.09, 0xaba18e);

    // 3D МЕТАЛЛИЧЕСКИЙ ЗАБОР ШКОЛЫ № 777 (с реальными столбами и коллизией зацепа!)
    const postMat = new THREE.MeshStandardMaterial({ color: 0x2f3b47, metalness: 0.5, roughness: 0.5 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x3b4d5e, metalness: 0.4, roughness: 0.5, transparent: true, opacity: 0.65 });
    for (const fc of M.fences) {
      const pts = fc.pts;
      for (let i = 0; i < pts.length - 1; i++) {
        const [u1, v1] = pts[i], [u2, v2] = pts[i + 1];
        const len = Math.hypot(u2 - u1, v2 - v1);
        if (len < 1) continue;
        // Регистрируем отрезок забора как реальное препятствие для зацепа!
        this.obstacles.push({
          id: `fence_${i}`,
          kind: 'fence',
          name: 'Ограда во дворе',
          u1, v1, u2, v2,
          height: 2.9
        });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, 2.4, 0.18), railMat);
        mesh.position.set((u1 + u2) / 2, 1.2, -(v1 + v2) / 2);
        mesh.rotation.y = Math.atan2(v2 - v1, u2 - u1);
        mesh.castShadow = true;
        this.scene.add(mesh);

        // Столбики каждые ~12 метров
        const steps = Math.max(1, Math.floor(len / 12));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.6, 0.28), postMat);
          post.position.set(u1 + (u2 - u1) * t, 1.3, -(v1 + (v2 - v1) * t));
          this.scene.add(post);
        }
      }
    }
  }

  // === Шейдерная 3D-вода (прозрачная бирюзовая гладь с анимированными волнами и бликами солнца!) ===
  buildWaterShader() {
    const waterGeo = new THREE.PlaneGeometry(2200, 2200, 96, 96);
    waterGeo.rotateX(-Math.PI / 2);
    this.waterUniforms = {
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color('#0d4f6b') },
      uShallowColor: { value: new THREE.Color('#278ea5') },
      uSunColor: { value: new THREE.Color('#ffe8b6') },
      uSunDir: { value: new THREE.Vector3(-0.45, 0.45, -0.75).normalize() },
      uOpacity: { value: 0.72 }
    };
    const waterMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: this.waterUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying float vWave;
        void main() {
          vec3 pos = position;
          float w = sin(pos.x * 0.14 + uTime * 1.7) * 0.16
                  + cos(pos.z * 0.18 - uTime * 1.4) * 0.14
                  + sin((pos.x + pos.z) * 0.08 + uTime * 2.1) * 0.10;
          pos.y += w;
          vWave = w;
          vec4 wp = modelMatrix * vec4(pos, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        uniform vec3 uSunColor;
        uniform vec3 uSunDir;
        uniform float uOpacity;
        varying vec3 vWorldPos;
        varying float vWave;
        void main() {
          vec2 p = vWorldPos.xz;
          // 4 неортогональные волны для живой естественной ряби без «сетки»
          float w1 = sin(dot(p, vec2(0.19, 0.07)) + uTime * 1.9);
          float w2 = sin(dot(p, vec2(-0.11, 0.24)) - uTime * 1.5);
          float w3 = sin(dot(p, vec2(0.28, -0.21)) + uTime * 2.5);
          float w4 = cos(dot(p, vec2(-0.37, -0.16)) + uTime * 2.1);
          float gx = (w1 * 0.19 - w2 * 0.11 + w3 * 0.28 + w4 * 0.16) * 0.36;
          float gz = (w1 * 0.07 + w2 * 0.24 - w3 * 0.21 + w4 * 0.12) * 0.36;
          vec3 normal = normalize(vec3(gx, 1.0, gz));

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);

          float dist = length(vWorldPos.xz - vec2(0.0, -90.0));
          float depthMix = smoothstep(35.0, 320.0, dist);
          vec3 col = mix(uShallowColor, uDeepColor, depthMix);
          col += vec3(0.05, 0.11, 0.14) * (vWave * 1.2 + 0.15);

          vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
          float spec = pow(max(dot(normal, halfVec), 0.0), 96.0);
          col += uSunColor * spec * 0.95;
          col = mix(col, uSunColor * 0.58 + vec3(0.16, 0.26, 0.36), fresnel * 0.38);

          float fogFactor = smoothstep(260.0, 1250.0, length(cameraPosition - vWorldPos));
          float alpha = mix(uOpacity, 0.88, clamp(depthMix * 0.55 + fresnel * 0.45, 0.0, 1.0));
          col = mix(col, uDeepColor * 1.12, fogFactor * 0.45);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.position.set(0, 1.65, -450);
    this.waterMesh.renderOrder = 2;
    this.scene.add(this.waterMesh);
  }

  // === 3D Экструдированные здания из реальных полигонов OpenStreetMap ===
  buildBuildings3D() {
    const M = window.MAP_DATA;

    const schoolRoofMat = new THREE.MeshStandardMaterial({ color: 0xb6c5d4, roughness: 0.80, metalness: 0.06 });
    const schoolSideMat = new THREE.MeshStandardMaterial({ map: this.textures.school, roughness: 0.55, metalness: 0.08 });
    const towerRoofMat = new THREE.MeshStandardMaterial({ color: 0x69707a, roughness: 0.85 });
    const towerWarmMat = new THREE.MeshStandardMaterial({ map: this.textures.towerWarm, roughness: 0.62, metalness: 0.1 });
    const towerCoolMat = new THREE.MeshStandardMaterial({ map: this.textures.towerCool, roughness: 0.62, metalness: 0.1 });
    const farSideMat = new THREE.MeshStandardMaterial({ map: this.textures.towerCool, color: 0xbecad6, roughness: 0.75 });
    const serviceMat = new THREE.MeshStandardMaterial({ color: 0xa89f92, roughness: 0.85 });

    for (const b of M.buildings) {
      if (b.pts.length < 3) continue;
      const height = b.role === 'school' ? 14.5 : Math.max(3.6, b.levels * 3.05);
      const shape = this.makeShape(b.pts);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);

      // Нормализуем UV боковых граней для чёткой сетки окон и фасадов
      const pos = geo.attributes.position;
      const norm = geo.attributes.normal;
      const uv = geo.attributes.uv;
      const scaleU = b.role === 'school' ? 0.032 : 0.036;
      const scaleV = b.role === 'school' ? (1 / height) : (1 / Math.max(24, height));
      for (let i = 0; i < pos.count; i++) {
        if (Math.abs(norm.getY(i)) < 0.5) {
          const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
          const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? z : x;
          uv.setXY(i, horiz * scaleU, y * scaleV);
        }
      }
      uv.needsUpdate = true;

      let mats;
      if (b.role === 'school') {
        mats = [schoolRoofMat, schoolSideMat];
      } else if (b.role === 'tower') {
        mats = [towerRoofMat, towerWarmMat];
      } else if (b.role === 'neighbor') {
        mats = [towerRoofMat, towerCoolMat];
      } else if (b.role === 'service') {
        mats = [towerRoofMat, serviceMat];
      } else {
        mats = [towerRoofMat, farSideMat];
      }

      const mesh = new THREE.Mesh(geo, mats);
      mesh.castShadow = b.role !== 'far';
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      // Регистрируем ближние здания как 3D-препятствия для отскока и зацепов!
      if (b.role === 'school' || b.role === 'tower' || b.role === 'neighbor' || b.role === 'service') {
        const us = b.pts.map((p) => p[0]), vs = b.pts.map((p) => p[1]);
        this.obstacles.push({
          id: `bldg_${b.id}`,
          kind: b.role === 'school' ? 'school' : b.role === 'service' ? 'service' : 'tower',
          name: b.role === 'school'
            ? 'Крыша во дворе'
            : b.label
            ? `Дом ${b.label}`
            : 'Трансформаторная будка во дворе',
          pts: b.pts,
          minU: Math.min(...us), maxU: Math.max(...us),
          minV: Math.min(...vs), maxV: Math.max(...vs),
          height
        });
      }

      // === Фирменные архитектурные детали ШКОЛЫ № 777 ===
      if (b.role === 'school') {
        this.decorateSchool777(b.pts, height);
      } else if (b.role === 'tower' || b.role === 'neighbor') {
        // Надстройка техэтажа / лифтовой на крыше высоток
        const cx = b.pts.reduce((s, p) => s + p[0], 0) / b.pts.length;
        const cv = b.pts.reduce((s, p) => s + p[1], 0) / b.pts.length;
        const pent = new THREE.Mesh(
          new THREE.BoxGeometry(8, 3.2, 8),
          new THREE.MeshStandardMaterial({ color: 0x5c646e, roughness: 0.8 })
        );
        pent.position.set(cx, height + 1.6, -cv);
        pent.castShadow = true;
        this.scene.add(pent);
      }
    }
  }

  decorateSchool777(pts, h) {
    // 1. Объёмный синий парапет по всему периметру крыши Школы № 777
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x1982c4, roughness: 0.45, metalness: 0.15 });
    for (let i = 0; i < pts.length; i++) {
      const [u1, v1] = pts[i], [u2, v2] = pts[(i + 1) % pts.length];
      const len = Math.hypot(u2 - u1, v2 - v1);
      if (len < 0.5) continue;
      const rim = new THREE.Mesh(new THREE.BoxGeometry(len + 0.4, 0.9, 0.7), rimMat);
      rim.position.set((u1 + u2) / 2, h + 0.45, -(v1 + v2) / 2);
      rim.rotation.y = Math.atan2(v2 - v1, u2 - u1);
      rim.castShadow = true;
      this.scene.add(rim);
    }

    // 2. Архитектурный стеклянный геодезический купол планетария на юго-западной ротонде!
    const domeGroup = new THREE.Group();
    domeGroup.position.set(-40, h, -132);
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.6, 1.8, 24),
      new THREE.MeshStandardMaterial({ color: 0x4b5c6e, roughness: 0.6, metalness: 0.25 })
    );
    drum.position.y = 0.9;
    domeGroup.add(drum);

    const glassDome = new THREE.Mesh(
      new THREE.SphereGeometry(6.8, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshPhysicalMaterial({
        color: 0x6ec6f5, roughness: 0.12, metalness: 0.15,
        clearcoat: 1.0, transparent: true, opacity: 0.88
      })
    );
    glassDome.position.y = 1.6;
    domeGroup.add(glassDome);

    const wireDome = new THREE.Mesh(
      new THREE.SphereGeometry(6.9, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshBasicMaterial({ color: 0xe6f6ff, wireframe: true, transparent: true, opacity: 0.5 })
    );
    wireDome.position.y = 1.6;
    domeGroup.add(wireDome);
    this.scene.add(domeGroup);

    // 3. Вентиляционные блоки и технические надстройки на крыше школы (дают классный 3D-силуэт!)
    const hvacMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b5, roughness: 0.65, metalness: 0.35 });
    [
      [-10, 102, 7, 1.9, 4], [28, 124, 6, 1.7, 5], [-46, 84, 5.5, 1.6, 4], [38, 66, 5, 1.5, 4]
    ].forEach(([u, v, sx, sy, sz]) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), hvacMat);
      box.position.set(u, h + sy / 2, -v);
      box.castShadow = true;
      this.scene.add(box);
    });

    // 4. Стеклянный козырёк главного входа в центральной бухте
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.5, 5.5),
      new THREE.MeshStandardMaterial({ color: 0xf3722c, roughness: 0.4, metalness: 0.2 })
    );
    canopy.position.set(-7, 5.4, -52);
    canopy.castShadow = true;
    this.scene.add(canopy);

    // 5. Объёмная вывеска «ИТШ № 777» на крыше центрального блока
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(26, 6.5, 1.1),
      [
        new THREE.MeshStandardMaterial({ color: 0x0f2d4d }),
        new THREE.MeshStandardMaterial({ color: 0x0f2d4d }),
        new THREE.MeshStandardMaterial({ color: 0x0f2d4d }),
        new THREE.MeshStandardMaterial({ color: 0x0f2d4d }),
        new THREE.MeshStandardMaterial({ map: this.textures.schoolSign, emissive: 0x164e63, emissiveIntensity: 0.25 }),
        new THREE.MeshStandardMaterial({ color: 0x0f2d4d })
      ]
    );
    signBoard.position.set(-7, h + 4.4, -108);
    signBoard.castShadow = true;
    this.scene.add(signBoard);
    // Опоры вывески
    [-10, 10].forEach((ox) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 3.2, 8), hvacMat);
      leg.position.set(-7 + ox, h + 1.4, -108);
      this.scene.add(leg);
    });
  }

  // === Настоящий 3D Лахта-Центр на реальном азимуте (462 м!) ===
  buildLakhtaCenter() {
    const [lu, lv] = window.MAP_DATA.meta.lakhtaUV || [-594, 1609];
    const grp = new THREE.Group();
    grp.position.set(lu, 0, -lv);

    const geo = new THREE.CylinderGeometry(2.5, 34, 462, 5, 22, false);
    // Закручиваем 5 граней небоскрёба на 90° как в оригинале!
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const frac = (y + 231) / 462;
      const taper = Math.pow(1 - frac, 0.72) * (1 + Math.sin(frac * Math.PI) * 0.25);
      const ang = frac * Math.PI * 0.5;
      const x = pos.getX(i), z = pos.getZ(i);
      const rScale = taper / Math.max(0.08, 1 - frac * 0.92);
      const nx = (x * Math.cos(ang) - z * Math.sin(ang)) * Math.min(1.4, rScale);
      const nz = (x * Math.sin(ang) + z * Math.cos(ang)) * Math.min(1.4, rScale);
      pos.setXYZ(i, nx, y + 231, nz);
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      color: 0x9ecae8,
      metalness: 0.55,
      roughness: 0.22,
      emissive: 0x1e3f5c,
      emissiveIntensity: 0.25
    });
    const tower = new THREE.Mesh(geo, mat);
    grp.add(tower);

    // Мигающий красный маяк на шпиле 462 м
    this.lakhtaBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff3b30 })
    );
    this.lakhtaBeacon.position.y = 466;
    grp.add(this.lakhtaBeacon);

    this.scene.add(grp);
  }

  // === Объёмные объекты двора: деревья, КАМЫШИ, ворота, щиты, фонари, машины, горка ===
  buildYardPropsAndObstacles() {
    // 1. 3D деревья вдоль двора, забора школы и стадиона (зацепляются и трясутся!)
    const treeCoords = [
      [-86, 46], [-78, 66], [-84, 128], [-92, 152], [-44, 188], [22, 194],
      [66, 54], [70, 74], [128, 86], [134, 122], [118, 152], [62, 168],
      [-55, 28], [-12, 30], [42, 34], [-116, 56], [-122, 118], [52, 92],
      [-40, 44], [24, 46], [82, 66], [132, 102]
    ];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 });
    const leafMats = [
      new THREE.MeshStandardMaterial({ color: 0x2e6f40, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: 0x3f884f, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: 0x529b56, roughness: 0.82 })
    ];

    treeCoords.forEach(([u, v], idx) => {
      const grp = new THREE.Group();
      const hScale = 0.85 + (idx % 4) * 0.16;
      grp.position.set(u, 0, -v);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * hScale, 0.48 * hScale, 3.6 * hScale, 7), trunkMat);
      trunk.position.y = 1.8 * hScale;
      trunk.castShadow = true;
      grp.add(trunk);

      const crown = new THREE.Group();
      crown.position.y = 4.6 * hScale;
      [
        [0, 0.8, 0, 2.5], [-1.3, -0.3, 0.7, 1.9], [1.3, -0.2, -0.6, 1.85], [0.2, -0.4, -1.2, 1.7]
      ].forEach(([cx, cy, cz, cr], ci) => {
        const puff = new THREE.Mesh(
          new THREE.DodecahedronGeometry(cr * hScale, 1),
          leafMats[(idx + ci) % leafMats.length]
        );
        puff.position.set(cx * hScale, cy * hScale, cz * hScale);
        puff.castShadow = true;
        puff.receiveShadow = true;
        crown.add(puff);
      });
      grp.add(crown);
      this.scene.add(grp);

      const obsId = `tree_${idx}`;
      this.animatedTrees.push({ id: obsId, grp, crown, phase: idx * 0.8 });
      this.obstacles.push({
        id: obsId,
        kind: 'tree',
        name: 'Ветки дворового дерева',
        u, v,
        zCenter: 4.8 * hScale,
        radius: 3.4 * hScale,
        height: 7.4 * hScale
      });
    });

    // 2. 3D КАМЫШИ (вдоль берегов затопленного двора и углов бухт Школы № 777 — идеальный «рыбацкий» зацеп!)
    const reedSpots = [
      [-62, 34], [-22, 38], [32, 42], [58, 62],
      [-32, 68], [26, 68], [-34, 96], [24, 98],
      [74, 92], [116, 94], [-88, 92], [-22, 188], [34, 188]
    ];
    const stalkMat = new THREE.MeshStandardMaterial({ color: 0x4c7c44, roughness: 0.85 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0x5c3621, roughness: 0.9 });
    this.reedsGroup = new THREE.Group();
    this.scene.add(this.reedsGroup);

    reedSpots.forEach(([u, v], idx) => {
      const clump = new THREE.Group();
      clump.position.set(u, 0.2, -v);
      for (let k = 0; k < 11; k++) {
        const ang = (k / 11) * Math.PI * 2 + idx;
        const rad = 0.6 + (k % 3) * 1.1;
        const rh = 3.2 + (k % 4) * 0.55;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, rh, 5), stalkMat);
        stalk.position.set(Math.cos(ang) * rad, rh / 2, Math.sin(ang) * rad);
        stalk.rotation.z = (Math.random() - 0.5) * 0.22;
        stalk.rotation.x = (Math.random() - 0.5) * 0.22;
        clump.add(stalk);
        if (k % 2 === 0) {
          const head = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.72, 6), headMat);
          head.position.set(stalk.position.x, rh - 0.35, stalk.position.z);
          clump.add(head);
        }
      }
      this.reedsGroup.add(clump);
      const obsId = `reeds_${idx}`;
      this.animatedReeds.push({ id: obsId, grp: clump, phase: idx * 1.3 });
      this.obstacles.push({
        id: obsId,
        kind: 'reeds',
        name: 'Заросли камышей во дворе',
        u, v,
        zCenter: 2.2,
        radius: 3.3,
        height: 4.2,
        onlyFlooded: true
      });
    });

    // 3. Припаркованные 3D-машины вдоль проезда дома Лыжный пер., 2 (забавно торчат из воды в «Разливе»!)
    const carColors = [0xd64545, 0x2f6ba8, 0xe8ecef, 0x3c444d, 0xd49b35, 0x4a7c59];
    const carSpots = [
      [-66, 22, 0.25], [-46, 20, 0.25], [-16, 22, 0.25], [10, 24, 0.25], [36, 26, 0.25], [-92, 34, 1.3]
    ];
    carSpots.forEach(([u, v, rot], idx) => {
      const car = new THREE.Group();
      car.position.set(u, 0.1, -v);
      car.rotation.y = rot;
      const bodyMat = new THREE.MeshStandardMaterial({ color: carColors[idx % carColors.length], metalness: 0.35, roughness: 0.35 });
      const cabinMat = new THREE.MeshStandardMaterial({ color: 0x22303c, metalness: 0.5, roughness: 0.2 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.0, 1.9), bodyMat);
      body.position.y = 0.7; body.castShadow = true;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.8, 1.65), cabinMat);
      cabin.position.set(-0.2, 1.5, 0); cabin.castShadow = true;
      car.add(body, cabin);
      this.scene.add(car);

      this.obstacles.push({
        id: `car_${idx}`,
        kind: 'car',
        name: 'Припаркованная машина во дворе',
        u, v, zCenter: 1.1, radius: 2.6, height: 2.3
      });
    });

    // 4. Дворовые фонари со светящимися плафонами
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x2e3740, metalness: 0.6, roughness: 0.4 });
    this.lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
    const lampCoords = [[-52, 36], [4, 38], [52, 42], [-74, 88], [62, 114], [-2, 192]];
    lampCoords.forEach(([u, v], idx) => {
      const grp = new THREE.Group();
      grp.position.set(u, 0, -v);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 8.2, 6), poleMat);
      pole.position.y = 4.1; pole.castShadow = true;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), this.lampGlowMat);
      bulb.position.y = 8.4;
      grp.add(pole, bulb);
      this.scene.add(grp);
      this.obstacles.push({
        id: `lamp_${idx}`,
        kind: 'pole',
        name: 'Фонарный столб во дворе',
        u, v, zCenter: 4.2, radius: 1.5, height: 8.8
      });
    });

    // 5. 3D-элементы детской площадки у башен Мебельной 35к2
    const playGroup = new THREE.Group();
    playGroup.position.set(-104, 0.1, -92);
    const towerP = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.2, 3.5), new THREE.MeshStandardMaterial({ color: 0xe76f51 }));
    towerP.position.y = 2.1; towerP.castShadow = true;
    const roofP = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.2, 4), new THREE.MeshStandardMaterial({ color: 0x2a9d8f }));
    roofP.position.y = 5.3; roofP.rotation.y = Math.PI / 4; roofP.castShadow = true;
    const slide = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 4.6), new THREE.MeshStandardMaterial({ color: 0xf4a261 }));
    slide.position.set(0, 1.8, 3.3); slide.rotation.x = 0.65;
    playGroup.add(towerP, roofP, slide);
    this.scene.add(playGroup);
    this.obstacles.push({
      id: 'playground_tower',
      kind: 'playground',
      name: 'Горка детской площадки',
      u: -104, v: 92, zCenter: 3.0, radius: 3.6, height: 6.4
    });
  }

  addSoccerGoal(u, v, rotY) {
    const grp = new THREE.Group();
    grp.position.set(u, 0.24, -v);
    grp.rotation.y = rotY;
    const barMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    const netMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.45 });
    const left = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.8, 6), barMat);
    left.position.set(-3.2, 1.4, 0);
    const right = left.clone(); right.position.x = 3.2;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 6.6, 6), barMat);
    top.rotation.z = Math.PI / 2; top.position.y = 2.8;
    const net = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.7, 1.8), netMat);
    net.position.set(0, 1.35, -0.9);
    grp.add(left, right, top, net);
    this.scene.add(grp);

    this.obstacles.push({
      id: `goal_${Math.round(u)}_${Math.round(v)}`,
      kind: 'goal',
      name: 'Футбольные ворота стадиона',
      u, v, zCenter: 1.6, radius: 3.2, height: 3.3
    });
  }

  addBasketballHoop(u, v, rotY) {
    const grp = new THREE.Group();
    grp.position.set(u, 0.24, -v);
    grp.rotation.y = rotY;
    const pMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.8, 6), pMat);
    pole.position.y = 1.9;
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 0.18), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    board.position.set(0, 3.7, 0.5);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 6, 14), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
    rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.3, 1.0);
    grp.add(pole, board, rim);
    this.scene.add(grp);

    this.obstacles.push({
      id: `hoop_${Math.round(u)}_${Math.round(v)}`,
      kind: 'hoop',
      name: 'Баскетбольный щит стадиона',
      u, v, zCenter: 2.8, radius: 2.0, height: 4.8
    });
  }

  addFloodlightMast(u, v) {
    const grp = new THREE.Group();
    grp.position.set(u, 0, -v);
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.34, 13.5, 6),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.35 })
    );
    mast.position.y = 6.75; mast.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.6), new THREE.MeshBasicMaterial({ color: 0xfff8d6 }));
    head.position.y = 13.5;
    grp.add(mast, head);
    this.scene.add(grp);

    this.obstacles.push({
      id: `mast_${Math.round(u)}_${Math.round(v)}`,
      kind: 'pole',
      name: 'Прожекторная мачта стадиона',
      u, v, zCenter: 7.0, radius: 1.6, height: 14.2
    });
  }

  // === Подводные 3D-тени плавающих рыб ===
  buildFishShadows() {
    const mat = new THREE.MeshBasicMaterial({ color: 0x052030, transparent: true, opacity: 0.45, depthWrite: false });
    const spots = [
      { u: -34, v: 78, r: 10, big: true },
      { u: 18, v: 76, r: 11, big: true },
      { u: 96, v: 112, r: 16, big: true },
      { u: -28, v: 29, r: 14, big: false },
      { u: 32, v: 34, r: 12, big: false },
      { u: 88, v: 94, r: 10, big: false },
      { u: -102, v: 96, r: 13, big: false },
      { u: -6, v: 198, r: 22, big: true },
      { u: 45, v: 185, r: 16, big: true },
      { u: -68, v: 36, r: 10, big: false }
    ];
    this.fishGroup = new THREE.Group();
    this.scene.add(this.fishGroup);
    spots.forEach((s, i) => {
      const grp = new THREE.Group();
      const sz = s.big ? 3.8 : 2.3;
      const body = new THREE.Mesh(new THREE.CircleGeometry(sz, 12), mat);
      body.rotation.x = -Math.PI / 2;
      body.scale.set(1.3, 0.42, 1);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(sz * 0.48, sz * 0.9, 3), mat);
      tail.rotation.z = Math.PI / 2;
      tail.position.x = -sz * 1.3;
      grp.add(body, tail);
      grp.position.set(s.u, 1.35, -s.v);
      this.fishGroup.add(grp);
      this.fishShadows.push({
        grp, tail, cu: s.u, cv: s.v, rad: s.r,
        angle: i * 1.15, speed: (s.big ? 0.34 : 0.55) * (i % 2 === 0 ? 1 : -1),
        u: s.u, v: s.v
      });
    });
  }

  // === Передний план камеры: парапет крыши Лыжного пер., 2 + 3D удилище с катушкой ===
  buildForegroundRooftopAndRod() {
    // 1. Бетонный парапет крыши 25-го этажа, закреплённый в нижней части кадра
    this.parapetGroup = new THREE.Group();
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9c9890, roughness: 0.88 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x2c3540, metalness: 0.7, roughness: 0.35 });

    const ledge = new THREE.Mesh(new THREE.BoxGeometry(16, 1.1, 1.2), concreteMat);
    ledge.position.set(0, -3.55, -5.8);
    this.parapetGroup.add(ledge);

    const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 16, 8), railMat);
    topRail.rotation.z = Math.PI / 2;
    topRail.position.set(0, -2.55, -5.85);
    this.parapetGroup.add(topRail);

    for (let x = -6; x <= 6; x += 2.4) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), railMat);
      post.position.set(x, -2.95, -5.85);
      this.parapetGroup.add(post);
    }

    // Термос с чаем и ящик снастей на парапете слева!
    const thermos = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.17, 0.55, 12),
      new THREE.MeshStandardMaterial({ color: 0x1d4e78, metalness: 0.5, roughness: 0.3 })
    );
    thermos.position.set(-2.5, -2.72, -5.6);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.165, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 })
    );
    cap.position.set(-2.5, -2.38, -5.6);
    this.parapetGroup.add(thermos, cap);

    this.camera.add(this.parapetGroup);

    // 2. 3D-удилище (гибкая кривая, перестраивается динамически в мировом пространстве от камеры!)
    this.rodCurvePts = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    this.rodMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.35 });
    this.rodTipMat = new THREE.MeshStandardMaterial({ color: 0xff4d4f, emissive: 0x991b1b, emissiveIntensity: 0.3 });
    this.rodMesh = new THREE.Mesh(new THREE.BufferGeometry(), this.rodMat);
    this.rodMesh.frustumCulled = false;
    this.scene.add(this.rodMesh);

    this.rodTipBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), this.rodTipMat);
    this.scene.add(this.rodTipBall);

    // 3D-катушка и пробковая рукоятка (в локальных координатах камеры справа-внизу)
    this.handleGroup = new THREE.Group();
    const cork = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 1.35, 10),
      new THREE.MeshStandardMaterial({ color: 0xc89968, roughness: 0.85 })
    );
    cork.rotation.x = Math.PI * 0.38;
    cork.rotation.z = 0.25;
    this.handleGroup.add(cork);

    this.reelWheel = new THREE.Group();
    this.reelWheel.position.set(-0.22, 0.12, -0.35);
    const spool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.22, 14),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.25 })
    );
    spool.rotation.z = Math.PI / 2;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.165, 0.025, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 })
    );
    ring.rotation.y = Math.PI / 2;
    const crank = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.26, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8 })
    );
    crank.position.set(-0.14, 0.1, 0);
    this.reelWheel.add(spool, ring, crank);
    this.handleGroup.add(this.reelWheel);
    this.handleGroup.position.set(1.55, -2.55, -4.4);
    this.camera.add(this.handleGroup);

    // 3. 3D-леска (плавная цепная линия от кончика удочки к поплавку)
    const lineGeo = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 24 }, () => new THREE.Vector3())
    );
    this.lineMat = new THREE.LineBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.85 });
    this.lineMesh = new THREE.Line(lineGeo, this.lineMat);
    this.lineMesh.frustumCulled = false;
    this.lineMesh.visible = false;
    this.scene.add(this.lineMesh);

    // 4. Предпросмотр параболы заброса (пунктирная дуга от удочки к цели!)
    const arcGeo = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 28 }, () => new THREE.Vector3())
    );
    this.aimArcMat = new THREE.LineDashedMaterial({
      color: 0xffe066, dashSize: 2.8, gapSize: 1.8, transparent: true, opacity: 0.65
    });
    this.aimArc = new THREE.Line(arcGeo, this.aimArcMat);
    this.aimArc.frustumCulled = false;
    this.aimArc.visible = false;
    this.scene.add(this.aimArc);
  }

  // === 3D Поплавок, рыба при бое и прицел заброса ===
  buildBobberAndAimReticle() {
    this.bobberGroup = new THREE.Group();
    const redHalf = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.25 })
    );
    const whiteHalf = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 2.8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff3b30 })
    );
    stem.position.y = 1.65;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    tip.position.y = 3.05;
    this.biteRing = new THREE.Mesh(
      new THREE.RingGeometry(1.6, 2.5, 24),
      new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    this.biteRing.rotation.x = -Math.PI / 2;
    this.biteRing.visible = false;
    this.bobberGroup.add(redHalf, whiteHalf, stem, tip, this.biteRing);
    this.bobberGroup.visible = false;
    this.scene.add(this.bobberGroup);

    // 3D-бурун / спина пойманного трофея при вываживании
    this.fightFishGroup = new THREE.Group();
    this.fightFishMat = new THREE.MeshStandardMaterial({ color: 0xe08a1e, roughness: 0.3, metalness: 0.2 });
    const fBody = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 10), this.fightFishMat);
    fBody.scale.set(1.6, 0.65, 0.75);
    const foam = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 3.6, 20),
      new THREE.MeshBasicMaterial({ color: 0xe0f7ff, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    foam.rotation.x = -Math.PI / 2;
    this.fightFishGroup.add(fBody, foam);
    this.fightFishGroup.visible = false;
    this.scene.add(this.fightFishGroup);

    // 3D-прицел на поверхности двора/воды
    this.reticleGroup = new THREE.Group();
    this.reticleRingMat = new THREE.MeshBasicMaterial({ color: 0xffe066, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
    const ring1 = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.8, 32), this.reticleRingMat);
    ring1.rotation.x = -Math.PI / 2;
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.9, 16), this.reticleRingMat);
    dot.rotation.x = -Math.PI / 2;
    this.reticleGroup.add(ring1, dot);
    this.reticleGroup.visible = false;
    this.scene.add(this.reticleGroup);

    // Индикаторы 5 рыбных зон на карте (тонкие светящиеся кольца на воде)
    this.zoneRings = [];
    for (const z of window.FISHING_ZONES) {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(3.8, 4.6, 28),
        new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(z.center[0], 1.78, -z.center[1]);
      this.scene.add(m);
      this.zoneRings.push({ id: z.id, mesh: m, center: z.center });
    }
  }

  // === Смена освещения (Зорька / День / Закат) и режима «Разлив / Сухой двор» ===
  applyLightingMode() {
    this.renderer.shadowMap.needsUpdate = true;
    if (this.timeOfDay === 'day') {
      this.skyUniforms.topColor.value.set('#2c74cc');
      this.skyUniforms.midColor.value.set('#7ab8ea');
      this.skyUniforms.bottomColor.value.set('#cfe8fa');
      this.skyUniforms.sunDir.value.set(0.45, 0.55, -0.7).normalize();
      this.skyUniforms.sunColor.value.set('#fff9df');
      this.sunLight.color.set('#fff6e0');
      this.sunLight.intensity = 1.18;
      this.sunLight.position.set(160, 230, -80);
      this.hemiLight.color.set('#b8dff8');
      this.hemiLight.groundColor.set('#495750');
      this.hemiLight.intensity = 0.74;
      this.scene.fog.color.set('#aacbe4');
      this.scene.fog.density = 0.00058;
      this.waterUniforms.uDeepColor.value.set('#0e5d7a');
      this.waterUniforms.uShallowColor.value.set('#2aa1b8');
      this.waterUniforms.uSunColor.value.set('#fffbe6');
      this.waterUniforms.uSunDir.value.copy(this.skyUniforms.sunDir.value);
      this.cloudMat.color.set('#ffffff');
      this.lampGlowMat.color.set('#d8e2ec');
    } else if (this.timeOfDay === 'sunset') {
      this.skyUniforms.topColor.value.set('#1e2252');
      this.skyUniforms.midColor.value.set('#84426b');
      this.skyUniforms.bottomColor.value.set('#f4975c');
      this.skyUniforms.sunDir.value.set(-0.28, 0.16, -0.94).normalize();
      this.skyUniforms.sunColor.value.set('#ffcb6b');
      this.sunLight.color.set('#ffae6b');
      this.sunLight.intensity = 1.38;
      this.sunLight.position.set(-140, 125, -240);
      this.hemiLight.color.set('#d98899');
      this.hemiLight.groundColor.set('#2f2a3d');
      this.hemiLight.intensity = 0.72;
      this.scene.fog.color.set('#8c637a');
      this.scene.fog.density = 0.00086;
      this.waterUniforms.uDeepColor.value.set('#1a2c54');
      this.waterUniforms.uShallowColor.value.set('#5d4973');
      this.waterUniforms.uSunColor.value.set('#ffbe70');
      this.waterUniforms.uSunDir.value.copy(this.skyUniforms.sunDir.value);
      this.cloudMat.color.set('#f5b49b');
      this.lampGlowMat.color.set('#ffd166');
    } else {
      // 'dawn' — питерская утренняя зорька / белая ночь
      this.skyUniforms.topColor.value.set('#224675');
      this.skyUniforms.midColor.value.set('#5c90bc');
      this.skyUniforms.bottomColor.value.set('#f2c499');
      this.skyUniforms.sunDir.value.set(-0.42, 0.24, -0.87).normalize();
      this.skyUniforms.sunColor.value.set('#ffe7b0');
      this.sunLight.color.set('#ffe4b8');
      this.sunLight.intensity = 1.32;
      this.sunLight.position.set(-160, 175, -150);
      this.hemiLight.color.set('#b8daf5');
      this.hemiLight.groundColor.set('#3d4e5a');
      this.hemiLight.intensity = 0.78;
      this.scene.fog.color.set('#96aec2');
      this.scene.fog.density = 0.00078;
      this.waterUniforms.uDeepColor.value.set('#0f4e6b');
      this.waterUniforms.uShallowColor.value.set('#288ca0');
      this.waterUniforms.uSunColor.value.set('#ffe4a8');
      this.waterUniforms.uSunDir.value.copy(this.skyUniforms.sunDir.value);
      this.cloudMat.color.set('#f5ebe4');
      this.lampGlowMat.color.set('#ffe6a0');
    }

    this.waterMesh.visible = this.flooded;
    this.reedsGroup.visible = this.flooded;
    this.fishGroup.visible = this.flooded;
    this.groundPlane.constant = this.flooded ? -1.65 : -0.15;
    const zy = this.flooded ? 1.78 : 0.35;
    for (const zr of this.zoneRings) zr.mesh.position.y = zy;
  }

  setFlooded(val) {
    this.flooded = val;
    this.applyLightingMode();
  }

  setTimeOfDay(mode) {
    this.timeOfDay = mode;
    this.applyLightingMode();
  }

  setCameraMode(mode) {
    this.cameraMode = mode;
  }

  setRodAppearance(rod) {
    if (!rod) return;
    if (this.rodMat && rod.color !== undefined) this.rodMat.color.setHex(rod.color);
    if (this.rodTipMat && rod.tipColor !== undefined) {
      this.rodTipMat.color.setHex(rod.tipColor);
      this.rodTipMat.emissive.setHex(rod.tipColor);
    }
  }

  setMouseParallax(nx, ny) {
    this.parallaxTargetX = Math.max(-1, Math.min(1, nx));
    this.parallaxTargetY = Math.max(-1, Math.min(1, ny));
  }

  triggerShake(amount = 0.8) {
    this.shake = Math.max(this.shake, amount);
  }

  shakeObstacle(obstacleId, duration = 0.65) {
    this.snagShakeMap.set(obstacleId, duration);
  }

  // === Эффекты воды, всплесков, искр и листьев ===
  addRipple(u, v, maxR = 12, strength = 1) {
    const geo = new THREE.RingGeometry(0.6, 1.0, 28);
    const mat = new THREE.MeshBasicMaterial({
      color: this.flooded ? 0xdff8ff : 0xffe4a8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85 * strength,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(u, this.flooded ? 1.82 : 0.38, -v);
    this.scene.add(mesh);
    this.ripples.push({ mesh, mat, r: 0.8, maxR, speed: 7 + strength * 4, alpha: 0.85 * strength });
  }

  addSplash(u, v, count = 14, kind = 'water', yBase = null) {
    const startY = yBase !== null ? yBase : (this.flooded ? 1.75 : 0.45);
    const color =
      kind === 'leaves' ? 0x4ca64c
      : kind === 'sparks' ? 0xffc857
      : kind === 'dry' ? 0xe6d4b5
      : 0xdff7ff;
    const geo = new THREE.SphereGeometry(kind === 'leaves' ? 0.45 : 0.32, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat.clone());
      m.position.set(u, startY, -v);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 12;
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 6 + Math.random() * 13,
        vz: Math.sin(ang) * spd,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9
      });
    }
  }

  // === Проверка 3D-коллизии точки (u, v, y) со всеми объектами двора и Школой № 777 ===
  pointInPoly(u, v, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const intersect = ((yi > v) !== (yj > v)) && (u < ((xj - xi) * (v - yi)) / (yj - yi + 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  distPointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy || 1e-6;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  // Возвращает первое препятствие в точке (u, v, y) или null
  checkObstacleAt(u, v, y) {
    for (const ob of this.obstacles) {
      if (ob.onlyFlooded && !this.flooded) continue;

      if (ob.pts) {
        // Здание (Школа № 777, башни, будки)
        if (y <= ob.height + 0.6 && u >= ob.minU - 0.5 && u <= ob.maxU + 0.5 && v >= ob.minV - 0.5 && v <= ob.maxV + 0.5) {
          if (this.pointInPoly(u, v, ob.pts)) {
            const hitTop = y >= ob.height - 1.8;
            return { obstacle: ob, surface: hitTop ? 'roof' : 'wall' };
          }
        }
      } else if (ob.kind === 'fence') {
        if (y <= ob.height + 0.4) {
          const d = this.distPointToSegment(u, v, ob.u1, ob.v1, ob.u2, ob.v2);
          if (d < 1.3) return { obstacle: ob, surface: 'snag' };
        }
      } else {
        // Дерево, камыши, столб, ворота, щит, машина, горка
        if (y <= ob.height + 0.5) {
          const d = Math.hypot(u - ob.u, v - ob.v);
          if (d < ob.radius) {
            return {
              obstacle: ob,
              surface: ob.kind === 'hoop' || ob.kind === 'car' ? 'wall' : 'snag'
            };
          }
        }
      }
    }
    return null;
  }

  // Оценка риска цели при наведении курсора (для подсказки в эхолоте и цвета прицела)
  inspectTarget(u, v) {
    const waterY = this.flooded ? 1.65 : 0.2;
    const direct = this.checkObstacleAt(u, v, waterY + 0.3);
    if (direct) {
      return {
        status: direct.obstacle.pts ? 'building' : 'snag',
        obstacle: direct.obstacle,
        label: direct.obstacle.pts
          ? `🧱 ${direct.obstacle.name} (отскок / зацеп!)`
          : `🌿 Риск зацепа: ${direct.obstacle.name}`
      };
    }
    // Проверяем близость к камышам/деревьям (в пределах 5 м)
    for (const ob of this.obstacles) {
      if (ob.onlyFlooded && !this.flooded) continue;
      if (ob.radius && Math.hypot(u - ob.u, v - ob.v) < ob.radius + 3.2) {
        return { status: 'near', obstacle: ob, label: `⚠️ Рядом: ${ob.name}` };
      }
    }
    return { status: 'clear', obstacle: null, label: '✅ Чистая вода — отличный клёв!' };
  }

  // === Обратная проекция клика мыши/пальца на плоскость воды/двора ===
  unproject(sx, sy) {
    const ndcX = (sx / this.width) * 2 - 1;
    const ndcY = -(sy / this.height) * 2 + 1;
    this.raycaster.setFromCamera({ x: ndcX, y: ndcY }, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
      const u = hit.x;
      const v = -hit.z;
      if (v > 10 && v < 260 && u > -190 && u < 190) {
        return { u, v };
      }
    }
    return null;
  }

  // Проекция 3D-точки двора (u, v, y) на экранные пиксели (для меток зон)
  projectToScreen(u, v, y = 2.0) {
    const vec = new THREE.Vector3(u, y, -v);
    vec.project(this.camera);
    if (vec.z > 1) return null;
    return {
      x: (vec.x * 0.5 + 0.5) * this.width,
      y: (-vec.y * 0.5 + 0.5) * this.height
    };
  }

  updateResolution() {
    // Limit GPU work on high-density phones while keeping the float sharp.
    const cap = this.compact.matches ? Math.sqrt(1550000 / (this.width * this.height)) : 2;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, cap));
    if (ratio !== this.renderer.getPixelRatio()) this.renderer.setPixelRatio(ratio);
  }

  resize(w, h) {
    this.width = w;
    this.height = h;
    this.camera.aspect = w / h;
    this.updateResolution();
    this.camera.fov = this.compact.matches ? THREE.MathUtils.clamp(78 - 13 * w / h, 48, 73) : 46;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  // Координаты камеры и точки взгляда для 3 ракурсов (Крыша 25 эт. / Балкон 15 эт. / Сверху)
  getCameraTargetPos() {
    if (this.cameraMode === 'balcony') {
      return {
        pos: new THREE.Vector3(-4, 46, 38),
        look: new THREE.Vector3(-2, 16, -120)
      };
    }
    if (this.cameraMode === 'drone') {
      return {
        pos: new THREE.Vector3(6, 148, 36),
        look: new THREE.Vector3(0, 2, -104)
      };
    }
    // 'roof' — крыша 25-го этажа Лыжного пер., д. 2 (виден двор, Школа № 777, стадион и шпиль Лахта-Центра!)
    return {
      pos: new THREE.Vector3(-4, 82, 56),
      look: new THREE.Vector3(-2, 12, -116)
    };
  }

  // Точка вылета приманки из кончика 3D-удилища (в мировых координатах u, v, y)
  getRodTipWorldUVY() {
    const wp = new THREE.Vector3();
    this.rodTipBall.getWorldPosition(wp);
    return { u: wp.x, v: -wp.z, y: wp.y };
  }

  // === Обновление анимаций и 3D-рендер кадра ===
  update(dt, timeSec, state) {
    this.waterUniforms.uTime.value = timeSec;

    // Плавный 3D-параллакс камеры + микро-тряска при ударе о школу / рывке!
    this.parallaxX += (this.parallaxTargetX - this.parallaxX) * Math.min(1, dt * 4.5);
    this.parallaxY += (this.parallaxTargetY - this.parallaxY) * Math.min(1, dt * 4.5);
    this.shake = Math.max(0, this.shake - dt * 2.8);

    const cfg = this.getCameraTargetPos();
    const sAmt = this.shake * 1.4;
    const sx = (Math.random() - 0.5) * sAmt;
    const sy = (Math.random() - 0.5) * sAmt;

    this.camera.position.lerp(
      new THREE.Vector3(cfg.pos.x + this.parallaxX * 7 + sx, cfg.pos.y - this.parallaxY * 3.5 + sy, cfg.pos.z),
      Math.min(1, dt * 6)
    );
    const aim = state.hoverWorld;
    if (this.compact.matches && aim) {
      // Follow the selected water point from the same rooftop. Track the fish
      // during retrieval, without following the high arc of the cast.
      const track = state.bobber && ['waiting', 'biting', 'fighting', 'snagged'].includes(state.phase);
      const focus = track ? state.bobber : aim;
      if (!this.focus) this.focus = new THREE.Vector3(focus.u, 1.65, -focus.v);
      this.focus.lerp(new THREE.Vector3(focus.u, track ? focus.y : -this.groundPlane.constant, -focus.v),
        1 - Math.exp(-dt * (state.dragging ? 32 : 12)));
      this.camera.lookAt(this.focus);
      // Keep the tip of the rod beside the target, clear of the aiming ring.
      const offset = track ? 0.095 : 0.035;
      this.camera.rotateX(THREE.MathUtils.degToRad(this.camera.fov * offset));
    } else {
      this.focus = null;
      this.camera.lookAt(cfg.look.x + this.parallaxX * 14, cfg.look.y - this.parallaxY * 6, cfg.look.z);
    }
    this.parapetGroup.visible = this.cameraMode !== 'drone';

    // Облака и чайки
    for (const c of this.clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 700) c.position.x = -700;
    }
    for (const g of this.gulls) {
      const u = g.userData;
      u.angle += dt * 0.22;
      g.position.set(Math.cos(u.angle) * u.radius, u.baseY + Math.sin(timeSec * 1.5 + u.phase) * 3, -110 + Math.sin(u.angle) * u.radius * 0.7);
      g.rotation.y = -u.angle;
      const flap = Math.sin(timeSec * 6.5 + u.phase) * 0.5;
      u.lw.rotation.z = flap;
      u.rw.rotation.z = -flap;
    }

    // Маяк Лахта-Центра
    if (this.lakhtaBeacon) {
      const b = 0.4 + 0.6 * Math.sin(timeSec * 3.2) ** 2;
      this.lakhtaBeacon.scale.setScalar(0.75 + b * 0.6);
    }

    // Колыхание деревьев и камышей (усиливается, если в них ЗАЦЕП!)
    for (const [id, rem] of this.snagShakeMap.entries()) {
      if (rem - dt <= 0) this.snagShakeMap.delete(id);
      else this.snagShakeMap.set(id, rem - dt);
    }
    for (const tr of this.animatedTrees) {
      const sh = this.snagShakeMap.get(tr.id) || 0;
      const amp = sh > 0 ? 0.22 : 0.03;
      const freq = sh > 0 ? 28 : 1.7;
      tr.crown.rotation.z = Math.sin(timeSec * freq + tr.phase) * amp;
      tr.crown.rotation.x = Math.cos(timeSec * freq * 0.8 + tr.phase) * amp * 0.6;
    }
    for (const rd of this.animatedReeds) {
      const sh = this.snagShakeMap.get(rd.id) || 0;
      const amp = sh > 0 ? 0.34 : 0.07;
      const freq = sh > 0 ? 30 : 2.3;
      rd.grp.rotation.z = Math.sin(timeSec * freq + rd.phase) * amp;
    }

    // Рыбные тени под водой
    for (const f of this.fishShadows) {
      f.angle += f.speed * dt;
      const nu = f.cu + Math.cos(f.angle) * f.rad;
      const nv = f.cv + Math.sin(f.angle * 0.85) * f.rad * 0.72;
      const ang = Math.atan2(-(nv - f.v), nu - f.u);
      f.u = nu; f.v = nv;
      f.grp.position.set(nu, 1.35, -nv);
      f.grp.rotation.y = -ang;
      f.tail.rotation.y = Math.sin(timeSec * 7 + f.angle * 2) * 0.45;
    }

    // Расходящиеся круги на воде
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += rp.speed * dt;
      rp.alpha -= dt * 0.72;
      rp.mesh.scale.setScalar(rp.r);
      rp.mat.opacity = Math.max(0, rp.alpha);
      if (rp.alpha <= 0 || rp.r >= rp.maxR) {
        this.scene.remove(rp.mesh);
        rp.mesh.geometry.dispose();
        rp.mat.dispose();
        this.ripples.splice(i, 1);
      }
    }

    // 3D-частицы брызг / искр / листьев
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vy -= 28 * dt;
      p.life -= dt;
      p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
      }
    }

    // Обновление 3D-удилища, поплавка, прицела и траектории заброса
    this.updateRodAndBobber(state, timeSec);
  }

  updateRodAndBobber(state, timeSec) {
    this.camera.updateMatrixWorld();

    // Позиции удилища в системе координат камеры -> переводим в мировые
    const sway = Math.sin(timeSec * 1.5) * 0.08;
    const castKick = state.castAnim > 0 ? Math.sin(state.castAnim * Math.PI) * 1.65 : 0;
    const jerkKickX = state.jerkAnim > 0 ? Math.sin(state.jerkAnim * Math.PI * 2) * 1.25 * state.jerkDir : 0;
    const jerkKickY = state.jerkAnim > 0 ? Math.sin(state.jerkAnim * Math.PI) * 1.35 : 0;
    const leanX = state.rodLeanX || 0;
    const bend =
      state.phase === 'fighting' ? state.tension * 1.65 + (state.reeling ? 0.35 : 0)
      : state.phase === 'snagged' ? 0.75 + state.tension * 1.35
      : state.phase === 'biting' ? 0.45
      : 0.08;

    const aimShiftX = this.compact.matches ? 1.14 : state.hoverNormX * 0.95;

    const p0Local = new THREE.Vector3(1.55, -2.55, -4.4);
    const p1Local = new THREE.Vector3(1.18 + jerkKickX * 0.2 + leanX * 0.35, -1.65 + castKick * 0.35 + jerkKickY * 0.3, -6.2);
    const p2Local = new THREE.Vector3(0.65 + aimShiftX * 0.45 + jerkKickX * 0.65 + leanX * 0.85, -0.75 + castKick * 0.8 + jerkKickY * 0.7 - bend * 0.38, -8.5);
    const p3Local = new THREE.Vector3(0.15 + aimShiftX + sway + jerkKickX + leanX * 1.4, -0.15 + castKick * 1.15 + jerkKickY - bend * 1.15, -10.8);

    const p0 = p0Local.applyMatrix4(this.camera.matrixWorld);
    const p1 = p1Local.applyMatrix4(this.camera.matrixWorld);
    const p2 = p2Local.applyMatrix4(this.camera.matrixWorld);
    const p3 = p3Local.applyMatrix4(this.camera.matrixWorld);

    const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
    const tubSegs = 18;
    const radSegs = 6;
    const newGeo = new THREE.TubeGeometry(curve, tubSegs, 0.085, radSegs, false);
    // Плавное сужение карбонового удилища от комля к тонкому хлыстику!
    const gPos = newGeo.attributes.position;
    const tmpCenter = new THREE.Vector3();
    for (let i = 0; i <= tubSegs; i++) {
      const t = i / tubSegs;
      curve.getPointAt(t, tmpCenter);
      const scale = 1.0 - t * 0.74;
      for (let j = 0; j <= radSegs; j++) {
        const idx = i * (radSegs + 1) + j;
        if (idx < gPos.count) {
          gPos.setXYZ(
            idx,
            tmpCenter.x + (gPos.getX(idx) - tmpCenter.x) * scale,
            tmpCenter.y + (gPos.getY(idx) - tmpCenter.y) * scale,
            tmpCenter.z + (gPos.getZ(idx) - tmpCenter.z) * scale
          );
        }
      }
    }
    gPos.needsUpdate = true;
    newGeo.computeVertexNormals();
    this.rodMesh.geometry.dispose();
    this.rodMesh.geometry = newGeo;
    this.rodTipBall.scale.setScalar(0.55);
    this.rodTipBall.position.copy(p3);
    this.reelWheel.rotation.x = -(state.reelSpin || 0);

    // Кольца рыбных зон в режиме idle
    for (const zr of this.zoneRings) {
      zr.mesh.visible = state.phase === 'idle';
      const isHov = state.hoverZone && state.hoverZone.id === zr.id;
      zr.mesh.material.color.set(isHov ? '#ffe066' : '#ffffff');
      zr.mesh.material.opacity = isHov ? 0.85 : 0.28;
      const sc = isHov ? 1.25 + Math.sin(timeSec * 4) * 0.08 : 1.0;
      zr.mesh.scale.setScalar(sc);
    }

    // Прицел + пунктирная дуга полёта при наведении в режиме idle
    if (state.phase === 'idle' && state.hoverWorld) {
      const surfY = this.flooded ? 1.85 : 0.35;
      const tx = state.hoverWorld.u, tz = -state.hoverWorld.v;
      this.reticleGroup.visible = !this.compact.matches;
      this.reticleGroup.position.set(tx, surfY, tz);
      const col =
        state.hoverInspect?.status === 'building' ? 0xf87171
        : state.hoverInspect?.status === 'snag' ? 0xfb923c
        : state.hoverInspect?.status === 'near' ? 0xfacc15
        : 0x4ade80;
      this.reticleRingMat.color.setHex(col);
      this.aimArcMat.color.setHex(col);

      // Пунктирная 3D-траектория полёта поплавка от кончика удилища
      const arr = this.aimArc.geometry.attributes.position;
      const startVec = new THREE.Vector3(p3.x, Math.max(18, p3.y), Math.min(-4, p3.z));
      const endVec = new THREE.Vector3(tx, surfY, tz);
      for (let i = 0; i < arr.count; i++) {
        const t = i / (arr.count - 1);
        const x = startVec.x + (endVec.x - startVec.x) * t;
        const z = startVec.z + (endVec.z - startVec.z) * t;
        const y = startVec.y * (1 - t) + endVec.y * t + Math.sin(t * Math.PI) * 26;
        arr.setXYZ(i, x, y, z);
      }
      arr.needsUpdate = true;
      this.aimArc.computeLineDistances();
      this.aimArc.visible = true;
    } else {
      this.reticleGroup.visible = false;
      this.aimArc.visible = false;
    }

    // Поплавок / рыба в бою + 3D-леска
    if (!state.bobber || state.phase === 'idle') {
      this.bobberGroup.visible = false;
      this.fightFishGroup.visible = false;
      this.lineMesh.visible = false;
      return;
    }

    const b = state.bobber;
    const bx = b.u;
    const by = b.y;
    const bz = -b.v;

    const viewHeight = 2 * this.camera.position.distanceTo(new THREE.Vector3(bx, by, bz))
      * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const scale = this.compact.matches ? THREE.MathUtils.clamp(viewHeight * 7 / this.height, 1, 6) : 1;
    this.bobberGroup.scale.setScalar(scale);
    this.fightFishGroup.scale.setScalar(Math.pow(scale, 0.72));
    if (state.phase === 'fighting') {
      this.bobberGroup.visible = false;
      this.fightFishGroup.visible = true;
      this.fightFishGroup.position.set(bx, by, bz);
      this.fightFishGroup.rotation.y = Math.sin(timeSec * 12) * 0.55;
      if (state.currentCatch?.palette?.[0]) {
        this.fightFishMat.color.set(state.currentCatch.palette[0]);
      }
    } else {
      this.fightFishGroup.visible = false;
      this.bobberGroup.visible = true;
      this.bobberGroup.position.set(bx, by - (b.dip || 0) * 1.1 * scale, bz);
      this.bobberGroup.rotation.z = b.tilt || 0;
      this.biteRing.visible = state.phase === 'biting';
      if (state.phase === 'biting') {
        const sc = 1 + Math.sin(timeSec * 20) * 0.25;
        this.biteRing.scale.setScalar(sc);
      }
    }

    // 3D-леска от кончика удочки p3 до поплавка/рыбы
    const endPt = new THREE.Vector3(bx, by + (state.phase === 'fighting' ? 0.5 : 2.2 * scale), bz);
    const lPos = this.lineMesh.geometry.attributes.position;
    const isTaut = state.phase === 'fighting' || state.phase === 'snagged';
    const slack = isTaut ? Math.max(0.4, (1 - state.tension) * 7.5) : (this.compact.matches ? 3.2 : 9.5);
    for (let i = 0; i < lPos.count; i++) {
      const t = i / (lPos.count - 1);
      const x = p3.x + (endPt.x - p3.x) * t;
      const z = p3.z + (endPt.z - p3.z) * t;
      const sag = Math.sin(t * Math.PI) * slack;
      const y = p3.y + (endPt.y - p3.y) * t - sag;
      lPos.setXYZ(i, x, Math.max(0.4, y), z);
    }
    lPos.needsUpdate = true;
    this.lineMat.color.setHex(
      isTaut && state.tension > 0.78 ? 0xff5a4f : state.phase === 'snagged' ? 0xfbbf24 : 0xf0f9ff
    );
    this.lineMesh.visible = true;
  }

  render(state, timeSec) {
    this.renderer.render(this.scene, this.camera);
  }
}

window.CourtyardRenderer = Courtyard3DRenderer;
