import * as THREE from 'three';

function createWindowTexture(accentHex = '#e09132', secondaryHex = '#d93025') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0a0b0e';
  ctx.fillRect(0, 0, 128, 256);

  const cols = 6;
  const rows = 14;
  const padX = 6;
  const padY = 6;
  const cellW = (128 - padX * 2) / cols;
  const cellH = (256 - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seed = Math.sin(r * 19.3 + c * 7.7) * 43758.5453;
      const rnd = seed - Math.floor(seed);
      if (rnd > 0.68) {
        const isCrimson = rnd > 0.93;
        ctx.fillStyle = isCrimson ? secondaryHex : accentHex;
        ctx.globalAlpha = 0.35 + (rnd - 0.68) * 1.9;
        ctx.fillRect(
          padX + c * cellW + 2,
          padY + r * cellH + 3,
          cellW - 4,
          cellH - 6
        );
      } else {
        ctx.fillStyle = '#151820';
        ctx.globalAlpha = 0.5;
        ctx.fillRect(
          padX + c * cellW + 2,
          padY + r * cellH + 3,
          cellW - 4,
          cellH - 6
        );
      }
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAsphaltRoughnessTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 60; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 256;
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * 256;
    const rad = 12 + (i % 28);
    const grad = ctx.createRadialGradient(x, y, 1, x, y, rad);
    grad.addColorStop(0, '#101010');
    grad.addColorStop(1, 'rgba(85,85,85,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 6);
  return tex;
}

function createPhoneScreenTexture(active = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = active ? '#1b0708' : '#120b08';
  ctx.fillRect(0, 0, 128, 160);

  ctx.strokeStyle = active ? '#ff3b30' : '#e09132';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 112, 144);

  ctx.fillStyle = active ? '#ff443a' : '#e09132';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('02:47 LA', 64, 34);

  ctx.fillStyle = '#eae2d3';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(active ? 'CONNECTED' : 'UNKNOWN ID', 64, 58);

  // Waveform bars
  for (let i = 0; i < 11; i++) {
    const h = active ? 12 + Math.abs(Math.sin(i * 1.1)) * 34 : 8 + (i % 3) * 6;
    ctx.fillStyle = active ? '#ff3b30' : '#e09132';
    ctx.fillRect(18 + i * 8.5, 110 - h / 2, 5, h);
  }

  ctx.fillStyle = 'rgba(234,226,211,0.75)';
  ctx.font = '10px monospace';
  ctx.fillText(active ? 'ADDR LOCKED' : 'INCOMING...', 64, 142);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBokehTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(255, 232, 185, 0.8)');
  grad.addColorStop(0.75, 'rgba(255, 190, 120, 0.22)');
  grad.addColorStop(1, 'rgba(255, 160, 80, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ZONE_SPACING = 56;

const STORY_MOOD_COLORS = [
  0xe86a2c, // Prologue fire
  0xe09132, // Stage 1 night addresses
  0x5f85ad, // Stage 2 detectives
  0x4f9d9c, // Stage 3 lake bench
  0xe02828, // Stage 4 high-rise raid
  0xd43535, // Stage 5 hospital fight
  0x9a3636, // Stage 6 interrogation
  0xe8b959, // Stage 7 finale dawn
];

const CHARACTER_COLORS = [
  0xe09132, // Ethan
  0x5ea8a7, // Claire
  0x7d99b8, // Sam
  0xe8b959, // Dave
  0xc87d4b, // Father
  0xd93025, // Creator
];

export class NightWorld3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.slideIndex = 0;
    this.cameraMode = 'isometric'; // 'isometric' | 'side' on slide 1
    this.callActive = false; // slide 2
    this.characterIndex = 0; // slide 3
    this.timelineIndex = 0; // slide 4
    this.storyFloor = 0; // slide 5
    this.inspectMode = false;

    this.clock = new THREE.Clock();
    this.isVisible = true;
    this.rafId = null;

    // Interactive touch orbit / parallax state
    this.dragTargetX = 0;
    this.dragTargetY = 0;
    this.dragCurrentX = 0;
    this.dragCurrentY = 0;
    this.inspectZoomTarget = 1;
    this.inspectZoomCurrent = 1;

    // Camera transition state
    this.camPosCurrent = new THREE.Vector3(0, 4.4, 16);
    this.camLookCurrent = new THREE.Vector3(0, 1.5, 0);
    this.camPosTarget = new THREE.Vector3(0, 4.4, 16);
    this.camLookTarget = new THREE.Vector3(0, 1.5, 0);
    this.fovCurrent = 48;
    this.fovTarget = 48;
    this.transitPulse = 0;

    this.fogColorCurrent = new THREE.Color(0x07080b);
    this.fogColorTarget = new THREE.Color(0x07080b);

    this.initRenderer();
    this.initScene();
    this.initGlobalLights();
    this.bokehTex = createBokehTexture();
    this.initRain();

    this.zones = [];
    this.buildZone0Street();
    this.buildZone1DualCamera();
    this.buildZone2CreatorPhone();
    this.buildZone3Artifacts();
    this.buildZone4TimelineTunnel();
    this.buildZone5RaidTower();
    this.buildZone6Lakeside();

    this.bindEvents();
    this.updateCameraTargets();
    this.camPosCurrent.copy(this.camPosTarget);
    this.camLookCurrent.copy(this.camLookTarget);
    this.start();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06070a);
    this.scene.fog = new THREE.FogExp2(0x07080b, 0.036);

    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    this.camera = new THREE.PerspectiveCamera(48, aspect, 0.2, 160);
  }

  initGlobalLights() {
    this.ambientLight = new THREE.AmbientLight(0x2b3140, 0.85);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0x3b4860, 0x160f0c, 0.65);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.PointLight(0xe09132, 36, 36, 1.5);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.PointLight(0xd93025, 22, 30, 1.5);
    this.scene.add(this.rimLight);
  }

  initRain() {
    const count = 320;
    const positions = new Float32Array(count * 6);
    this.rainSeeds = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 26;
      const y = Math.random() * 20 - 4;
      const z = (Math.random() - 0.5) * 26;
      this.rainSeeds[i * 3] = x;
      this.rainSeeds[i * 3 + 1] = y;
      this.rainSeeds[i * 3 + 2] = z;

      const idx = i * 6;
      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;
      positions[idx + 3] = x - 0.05;
      positions[idx + 4] = y - 0.72;
      positions[idx + 5] = z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xaab7c9,
      transparent: true,
      opacity: 0.24,
    });
    this.rainLines = new THREE.LineSegments(geo, mat);
    this.scene.add(this.rainLines);
  }

  zoneOriginX(index) {
    return index * ZONE_SPACING;
  }

  // ZONE 0: Midnight LA Street Canyon + Rain-Slick Asphalt + Yellow Taxi
  buildZone0Street() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(0), 0, 0);

    const roughnessMap = createAsphaltRoughnessTexture();
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x0d0f13,
      roughness: 0.24,
      metalness: 0.58,
      roughnessMap,
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 48), roadMat);
    road.rotation.x = -Math.PI / 2;
    group.add(road);

    // Dashed amber lane markings
    const dashMat = new THREE.MeshStandardMaterial({
      color: 0xe09132,
      emissive: 0x6b4111,
      emissiveIntensity: 0.4,
      roughness: 0.4,
    });
    for (let z = -18; z <= 14; z += 3.4) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 1.5), dashMat);
      dash.position.set(0, 0.015, z);
      group.add(dash);
    }

    // Sidewalks
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x17191f, roughness: 0.72 });
    [-6.2, 6.2].forEach((x) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 46), curbMat);
      curb.position.set(x, 0.11, 0);
      group.add(curb);
    });

    // Brutalist LA skyline blocks flanking both sides
    const winTexAmber = createWindowTexture('#e09132', '#d93025');
    const winTexCold = createWindowTexture('#d8a05a', '#c92a2a');
    const buildingDefs = [
      [-7.8, -14, 4.5, 16, 6],
      [-7.4, -6, 4.2, 11.5, 5.5],
      [-7.9, 1.8, 4.6, 14.5, 5.8],
      [-7.5, 9.5, 4.2, 9.5, 5],
      [7.8, -15, 4.8, 18, 6.2],
      [7.4, -6.5, 4.3, 12.8, 5.2],
      [7.7, 1.5, 4.6, 15.2, 5.6],
      [7.5, 9.2, 4.1, 10.2, 5.0],
      [-2.8, -23, 5.2, 22, 5],
      [3.4, -25, 5.8, 25, 5],
    ];
    buildingDefs.forEach(([x, z, w, h, d], idx) => {
      const tex = idx % 2 === 0 ? winTexAmber : winTexCold;
      const bMat = new THREE.MeshStandardMaterial({
        color: 0x13151b,
        emissive: 0xffffff,
        emissiveMap: tex,
        emissiveIntensity: 0.65,
        roughness: 0.78,
        metalness: 0.2,
      });
      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
      bMesh.position.set(x, h / 2, z);
      group.add(bMesh);
    });

    // Sodium-vapor streetlamps
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x262932, metalness: 0.7, roughness: 0.4 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffb357 });
    [
      [-4.3, -8, 1],
      [4.3, -2, -1],
      [-4.3, 4.5, 1],
    ].forEach(([x, z, dir]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6.4, 8), poleMat);
      pole.position.set(x, 3.2, z);
      group.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.08), poleMat);
      arm.position.set(x + dir * 0.65, 6.3, z);
      group.add(arm);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.22), bulbMat);
      lamp.position.set(x + dir * 1.25, 6.22, z);
      group.add(lamp);
    });

    // Iconic 2010 LA Yellow Cab
    const taxi = new THREE.Group();
    taxi.position.set(-0.9, 0.16, 1.4);
    taxi.rotation.y = 0.22;

    const cabBodyMat = new THREE.MeshStandardMaterial({
      color: 0xd99b26,
      roughness: 0.34,
      metalness: 0.45,
    });
    const cabDarkMat = new THREE.MeshStandardMaterial({
      color: 0x12141a,
      roughness: 0.2,
      metalness: 0.8,
    });
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 4.3), cabBodyMat);
    lowerBody.position.y = 0.56;
    taxi.add(lowerBody);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.54, 2.15), cabDarkMat);
    cabin.position.set(0, 1.1, -0.15);
    taxi.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 1.9), cabBodyMat);
    roof.position.set(0, 1.4, -0.15);
    taxi.add(roof);

    // Glowing TAXI beacon
    const beacon = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.18, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xffc65c })
    );
    beacon.position.set(0, 1.52, -0.05);
    taxi.add(beacon);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0b0c0f, roughness: 0.85 });
    [
      [-0.92, 0.32, 1.25],
      [0.92, 0.32, 1.25],
      [-0.92, 0.32, -1.25],
      [0.92, 0.32, -1.25],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, wy, wz);
      taxi.add(w);
    });

    // Headlights & Crimson Taillights
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfff0c9 });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
    [-0.64, 0.64].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.08), headMat);
      hl.position.set(lx, 0.6, 2.16);
      taxi.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.08), tailMat);
      tl.position.set(lx, 0.62, -2.16);
      taxi.add(tl);
    });

    // Volumetric headlight beams
    const beamGeo = new THREE.ConeGeometry(1.4, 5.2, 16, 1, true);
    beamGeo.rotateX(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe09c,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    [-0.62, 0.62].forEach((lx) => {
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(lx, 0.56, 4.7);
      taxi.add(beam);
    });

    this.zone0Taxi = taxi;
    group.add(taxi);

    // Local warm taxi & crimson back-alley lights
    const taxiGlow = new THREE.PointLight(0xffb44c, 16, 15, 1.6);
    taxiGlow.position.set(0, 3.6, 3.5);
    group.add(taxiGlow);

    const alleyRed = new THREE.PointLight(0xd92828, 18, 18, 1.5);
    alleyRed.position.set(2.4, 2.4, -7.5);
    group.add(alleyRed);

    this.scene.add(group);
    this.zones[0] = group;
  }

  // ZONE 1: Dual-Camera Auto-Shop Tactical Diorama (Isometric 45° <-> Side-View)
  buildZone1DualCamera() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(1), 0, 0);

    // Floating tactical plinth
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.45, 9.5),
      new THREE.MeshStandardMaterial({ color: 0x101218, roughness: 0.45, metalness: 0.4 })
    );
    plinth.position.y = -0.225;
    group.add(plinth);

    // Subtle perimeter rim line
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(11.54, 0.48, 9.54)),
      new THREE.LineBasicMaterial({ color: 0xe09132, transparent: true, opacity: 0.35 })
    );
    edges.position.y = -0.225;
    group.add(edges);

    // Garage back wall (allows clear side-view and isometric view)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1b1e25, roughness: 0.8 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 3.8, 0.4), wallMat);
    backWall.position.set(0, 1.9, -4.3);
    group.add(backWall);

    // Glowing garage bay opening
    const bayGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 2.6),
      new THREE.MeshBasicMaterial({ color: 0xe09132, transparent: true, opacity: 0.24 })
    );
    bayGlow.position.set(-2.6, 1.35, -4.08);
    group.add(bayGlow);

    // Side structural pillar
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.6, 4.4), wallMat);
    sideWall.position.set(-5.3, 1.8, -2.1);
    group.add(sideWall);

    // Tactical cover crates & barrels
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x2a2e38, roughness: 0.72, metalness: 0.25 });
    [
      [-1.5, 0.55, 0.8, 1.3, 1.1, 1.1],
      [-0.3, 0.45, 1.3, 0.9, 0.9, 0.9],
      [2.6, 0.65, -1.6, 1.8, 1.3, 1.1],
    ].forEach(([x, y, z, w, h, d]) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), crateMat);
      c.position.set(x, y, z);
      group.add(c);
    });

    // Ethan ("Vector") stylized operative silhouette behind cover
    const ethanGroup = new THREE.Group();
    ethanGroup.position.set(-2.2, 0, 1.4);
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.6 });
    const ethanTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.15, 10), coatMat);
    ethanTorso.position.y = 0.62;
    ethanGroup.add(ethanTorso);
    const ethanHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), coatMat);
    ethanHead.position.y = 1.42;
    ethanGroup.add(ethanHead);
    // Glowing amber visor accent
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.08, 0.16),
      new THREE.MeshBasicMaterial({ color: 0xffb347 })
    );
    visor.position.set(0.08, 1.44, 0.15);
    ethanGroup.add(visor);
    // Ground tactical ring under Ethan
    const ethanRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.55, 24),
      new THREE.MeshBasicMaterial({ color: 0xe09132, side: THREE.DoubleSide })
    );
    ethanRing.rotation.x = -Math.PI / 2;
    ethanRing.position.y = 0.03;
    ethanGroup.add(ethanRing);
    group.add(ethanGroup);
    this.zone1Ethan = ethanGroup;

    // Two Syndicate guards with sweeping crimson vision cones
    this.visionCones = [];
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xd93025,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const guardConfigs = [
      { pos: [2.2, 0, 1.2], baseRot: -2.35 },
      { pos: [0.6, 0, -2.1], baseRot: -1.3 },
    ];
    guardConfigs.forEach((cfg) => {
      const g = new THREE.Group();
      g.position.set(...cfg.pos);
      g.rotation.y = cfg.baseRot;

      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.28, 1.28, 8),
        new THREE.MeshStandardMaterial({ color: 0x3b1719, roughness: 0.65 })
      );
      body.position.y = 0.68;
      g.add(body);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0x261012, roughness: 0.6 })
      );
      head.position.y = 1.5;
      g.add(head);

      // Vision wedge on floor
      const wedge = new THREE.Mesh(new THREE.CircleGeometry(3.5, 16, -0.35, 0.7), coneMat);
      wedge.rotation.x = -Math.PI / 2;
      wedge.position.y = 0.04;
      g.add(wedge);

      group.add(g);
      this.visionCones.push({ group: g, baseRot: cfg.baseRot, wedge });
    });

    // Warm garage lamp post
    const lampPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 4.0, 8),
      new THREE.MeshStandardMaterial({ color: 0x333742, metalness: 0.7 })
    );
    lampPost.position.set(-4.6, 2.0, 3.6);
    group.add(lampPost);
    const lampBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffb357 })
    );
    lampBulb.position.set(-4.6, 4.05, 3.6);
    group.add(lampBulb);

    this.zone1TacticalLight = new THREE.PointLight(0xd93025, 22, 18, 1.5);
    this.zone1TacticalLight.position.set(3, 5, 2);
    group.add(this.zone1TacticalLight);

    this.zone1WarmLight = new THREE.PointLight(0xe09132, 20, 18, 1.5);
    this.zone1WarmLight.position.set(-4.2, 4.2, 3.2);
    group.add(this.zone1WarmLight);

    this.scene.add(group);
    this.zones[1] = group;
  }

  // ZONE 2: "The Creator" 2010 Burner Phone + Signal Oscilloscope + Fire Embers
  buildZone2CreatorPhone() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(2), 0, 0);

    const phoneRig = new THREE.Group();
    phoneRig.position.set(0, 1.9, 0);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x17191f,
      roughness: 0.36,
      metalness: 0.72,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.65, 3.55, 0.34), chassisMat);
    phoneRig.add(body);

    // Antenna stub (2010 tactical burner phone feel)
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.62, 10), chassisMat);
    antenna.position.set(0.58, 2.05, -0.02);
    phoneRig.add(antenna);

    // Illuminated screen
    this.phoneTexIdle = createPhoneScreenTexture(false);
    this.phoneTexActive = createPhoneScreenTexture(true);
    this.phoneScreenMat = new THREE.MeshBasicMaterial({ map: this.phoneTexIdle });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.62), this.phoneScreenMat);
    screen.position.set(0, 0.68, 0.18);
    phoneRig.add(screen);

    // Physical keypad grid (3x4 tactile buttons)
    const keyMat = new THREE.MeshStandardMaterial({ color: 0x262a34, roughness: 0.45, metalness: 0.5 });
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const key = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.06), keyMat);
        key.position.set((c - 1) * 0.46, -0.45 - r * 0.3, 0.19);
        phoneRig.add(key);
      }
    }

    this.phoneRig = phoneRig;
    group.add(phoneRig);

    // 4 Concentric Signal Oscilloscope Rings
    this.signalRings = [];
    for (let i = 0; i < 4; i++) {
      const ringMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xd93025 : 0xe09132,
        transparent: true,
        opacity: 0.45 - i * 0.08,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.8 + i * 0.65, 1.86 + i * 0.65, 48), ringMat);
      ring.position.set(0, 1.9, -0.4 - i * 0.2);
      group.add(ring);
      this.signalRings.push(ring);
    }

    // Rising fire embers (arson at Ethan's auto-shop)
    const emberCount = 110;
    const emberPos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (Math.random() - 0.5) * 10;
      emberPos[i * 3 + 1] = Math.random() * 8 - 2;
      emberPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    this.embers = new THREE.Points(
      emberGeo,
      new THREE.PointsMaterial({
        color: 0xff6b2b,
        map: this.bokehTex,
        size: 0.28,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    group.add(this.embers);

    this.zone2PhoneLight = new THREE.PointLight(0xe09132, 24, 16, 1.5);
    this.zone2PhoneLight.position.set(0, 2.2, 3.2);
    group.add(this.zone2PhoneLight);

    this.scene.add(group);
    this.zones[2] = group;
  }

  // ZONE 3: Character Evidence Turntable with 6 Bespoke 3D Artifacts
  buildZone3Artifacts() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(3), 0, 0);

    // Pedestal base
    const pedMat = new THREE.MeshStandardMaterial({ color: 0x14161c, metalness: 0.65, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.38, 36), pedMat);
    base.position.y = 0.19;
    group.add(base);

    this.pedestalRingMat = new THREE.MeshBasicMaterial({
      color: CHARACTER_COLORS[0],
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.65, 2.75, 48), this.pedestalRingMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.4;
    group.add(ring);

    this.artifactStage = new THREE.Group();
    this.artifactStage.position.set(0, 2.15, 0);
    group.add(this.artifactStage);

    this.artifacts = [];

    // 0: Ethan — Tactical Glasses + Pocket Notepad
    const ethanArt = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1c1f27, metalness: 0.85, roughness: 0.25 });
    const leftLens = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.56, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xe09132, emissive: 0x5c3408, roughness: 0.12, metalness: 0.85 })
    );
    leftLens.position.set(-0.62, 0.35, 0.35);
    ethanArt.add(leftLens);
    const rightLens = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.56, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x181b22, roughness: 0.82, metalness: 0.2 })
    );
    rightLens.position.set(0.62, 0.35, 0.35);
    ethanArt.add(rightLens);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.1), frameMat);
    bridge.position.set(0, 0.42, 0.35);
    ethanArt.add(bridge);
    [-1.12, 1.12].forEach((tx) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 1.55), frameMat);
      arm.position.set(tx, 0.42, -0.4);
      ethanArt.add(arm);
    });
    // Worn Pocket Notepad underneath
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.16, 2.1),
      new THREE.MeshStandardMaterial({ color: 0xd9cfb8, roughness: 0.88 })
    );
    pad.position.set(0, -0.75, 0);
    pad.rotation.y = 0.25;
    ethanArt.add(pad);
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 0.05, 2.16),
      new THREE.MeshStandardMaterial({ color: 0x26211c, roughness: 0.7 })
    );
    cover.position.set(0, -0.86, 0);
    cover.rotation.y = 0.25;
    ethanArt.add(cover);
    this.artifacts.push(ethanArt);

    // 1: Claire — Medical Trauma Hardcase with Cross
    const claireArt = new THREE.Group();
    const caseBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 1.65, 0.85),
      new THREE.MeshStandardMaterial({ color: 0xded9ce, roughness: 0.42, metalness: 0.18 })
    );
    claireArt.add(caseBox);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.07, 8, 20, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x22262e, metalness: 0.7, roughness: 0.3 })
    );
    handle.position.set(0, 0.85, 0);
    claireArt.add(handle);
    const crossMat = new THREE.MeshStandardMaterial({
      color: 0xc92a2a,
      emissive: 0x521010,
      roughness: 0.35,
    });
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 0.08), crossMat);
    crossV.position.z = 0.45;
    claireArt.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.08), crossMat);
    crossH.position.z = 0.45;
    claireArt.add(crossH);
    this.artifacts.push(claireArt);

    // 2: Sam — 2003 Engraved Aluminum MP3 Player
    const samArt = new THREE.Group();
    const mp3Body = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 2.45, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x9fa9b5, metalness: 0.88, roughness: 0.26 })
    );
    samArt.add(mp3Body);
    const oled = new THREE.Mesh(
      new THREE.PlaneGeometry(1.16, 0.78),
      new THREE.MeshBasicMaterial({ color: 0x7cb7e8 })
    );
    oled.position.set(0, 0.56, 0.2);
    samArt.add(oled);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.06, 28),
      new THREE.MeshStandardMaterial({ color: 0x20252f, metalness: 0.5, roughness: 0.35 })
    );
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(0, -0.48, 0.2);
    samArt.add(wheel);
    const centerBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.08, 20),
      new THREE.MeshStandardMaterial({ color: 0xbac4cf, metalness: 0.9, roughness: 0.2 })
    );
    centerBtn.rotation.x = Math.PI / 2;
    centerBtn.position.set(0, -0.48, 0.21);
    samArt.add(centerBtn);
    this.artifacts.push(samArt);

    // 3: Dave — Warm Golden Protective Lantern & Orbiting Arcs
    const daveArt = new THREE.Group();
    const lanternCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.82, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffd275,
        emissive: 0xe09132,
        emissiveIntensity: 0.85,
        roughness: 0.3,
      })
    );
    daveArt.add(lanternCore);
    const cage = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.08, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe4a3, wireframe: true, transparent: true, opacity: 0.45 })
    );
    daveArt.add(cage);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.035, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0xe8b959, transparent: true, opacity: 0.7 })
    );
    halo.rotation.x = 1.1;
    daveArt.add(halo);
    this.artifacts.push(daveArt);

    // 4: Father — Heavy Garage Wrench & Ignition Key
    const fatherArt = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x8f877e, metalness: 0.88, roughness: 0.32 });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.4, 0.16), steelMat);
    shaft.rotation.z = -0.35;
    fatherArt.add(shaft);
    const jawTop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 10, 18, Math.PI * 1.45), steelMat);
    jawTop.position.set(0.46, 1.18, 0);
    jawTop.rotation.z = 0.8;
    fatherArt.add(jawTop);
    const jawBot = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.12, 10, 18, Math.PI * 1.45), steelMat);
    jawBot.position.set(-0.46, -1.16, 0);
    jawBot.rotation.z = -2.3;
    fatherArt.add(jawBot);
    const brassKey = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.06, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xd99b43, metalness: 0.85, roughness: 0.25 })
    );
    brassKey.position.set(-0.7, 0.4, 0.3);
    fatherArt.add(brassKey);
    const keyBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.9, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xd99b43, metalness: 0.85, roughness: 0.25 })
    );
    keyBlade.position.set(-0.7, -0.25, 0.3);
    fatherArt.add(keyBlade);
    this.artifacts.push(fatherArt);

    // 5: Creator — Signalis Crimson Signal Monolith
    const creatorArt = new THREE.Group();
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 2.85, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x0d0e12, metalness: 0.75, roughness: 0.25 })
    );
    creatorArt.add(slab);
    const fissure = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 2.35, 0.46),
      new THREE.MeshBasicMaterial({ color: 0xff2b2b })
    );
    creatorArt.add(fissure);
    [0.5, -0.65].forEach((tilt, i) => {
      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.55 + i * 0.25, 0.03, 8, 48),
        new THREE.MeshBasicMaterial({ color: 0xd93025, transparent: true, opacity: 0.75 })
      );
      orbit.rotation.set(tilt, i * 0.7, 0.3);
      creatorArt.add(orbit);
    });
    this.artifacts.push(creatorArt);

    this.artifacts.forEach((art, idx) => {
      art.visible = idx === 0;
      this.artifactStage.add(art);
    });

    this.zone3Spot = new THREE.PointLight(CHARACTER_COLORS[0], 30, 18, 1.4);
    this.zone3Spot.position.set(1.5, 4.8, 3.6);
    group.add(this.zone3Spot);

    this.scene.add(group);
    this.zones[3] = group;
  }

  // ZONE 4: 1993 -> 2010 Spatial Chronology Highway Tunnel
  buildZone4TimelineTunnel() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(4), 0, 0);

    // Wet highway deck
    const deck = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 46),
      new THREE.MeshStandardMaterial({ color: 0x0c0e13, roughness: 0.22, metalness: 0.62 })
    );
    deck.rotation.x = -Math.PI / 2;
    deck.position.z = -12;
    group.add(deck);

    this.timelineGates = [];
    const gateZPositions = [0, -7.5, -15, -22.5];
    const gateColors = [0xd93025, 0x7d99b8, 0xe09132, 0x5ea8a7];

    gateZPositions.forEach((zPos, i) => {
      const gate = new THREE.Group();
      gate.position.set(0, 0, zPos);

      const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1b1e26, metalness: 0.6, roughness: 0.45 });
      const leftP = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.8, 0.42), pillarMat);
      leftP.position.set(-3.1, 2.4, 0);
      gate.add(leftP);

      const rightP = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.8, 0.42), pillarMat);
      rightP.position.set(3.1, 2.4, 0);
      gate.add(rightP);

      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(6.56, 0.34, 0.42), pillarMat);
      topBeam.position.set(0, 4.8, 0);
      gate.add(topBeam);

      // Luminous inner rim strip
      const stripMat = new THREE.MeshBasicMaterial({
        color: gateColors[i],
        transparent: true,
        opacity: i === 0 ? 0.95 : 0.32,
      });
      const stripTop = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.08, 0.08), stripMat);
      stripTop.position.set(0, 4.58, 0.22);
      gate.add(stripTop);

      const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.5, 0.08), stripMat);
      stripL.position.set(-2.88, 2.28, 0.22);
      gate.add(stripL);

      const stripR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.5, 0.08), stripMat);
      stripR.position.set(2.88, 2.28, 0.22);
      gate.add(stripR);

      // Floating central milestone crystal
      const marker = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshStandardMaterial({
          color: gateColors[i],
          emissive: gateColors[i],
          emissiveIntensity: 0.7,
          roughness: 0.3,
        })
      );
      marker.position.set(0, 2.4, 0);
      gate.add(marker);

      group.add(gate);
      this.timelineGates.push({ gate, stripMat, marker, z: zPos, color: gateColors[i] });
    });

    this.zone4Light = new THREE.PointLight(0xd93025, 28, 24, 1.4);
    this.zone4Light.position.set(0, 3.6, 2);
    group.add(this.zone4Light);

    this.scene.add(group);
    this.zones[4] = group;
  }

  // ZONE 5: 8-Floor Brutalist High-Rise Tower (Prologue + Stages 1-7)
  buildZone5RaidTower() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(5), 0, 0);

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x191b21, roughness: 0.82, metalness: 0.18 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x2c303a, metalness: 0.7, roughness: 0.4 });

    // Ground concrete plaza
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(6, 6.5, 0.4, 24),
      new THREE.MeshStandardMaterial({ color: 0x0e1015, roughness: 0.4, metalness: 0.45 })
    );
    plaza.position.y = -0.2;
    group.add(plaza);

    this.towerFloors = [];
    const floorHeight = 1.65;

    for (let f = 0; f < 8; f++) {
      const y = f * floorHeight;
      const floorGroup = new THREE.Group();
      floorGroup.position.y = y;

      // Floor concrete slab
      const slab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 4.4), concreteMat);
      slab.position.y = 0.12;
      floorGroup.add(slab);

      // Corner structural pillars
      [
        [-2.55, -1.95],
        [2.55, -1.95],
        [-2.55, 1.95],
        [2.55, 1.95],
      ].forEach(([px, pz]) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, floorHeight, 0.32), concreteMat);
        col.position.set(px, floorHeight / 2, pz);
        floorGroup.add(col);
      });

      // Glowing story core room inside each floor
      const roomMat = new THREE.MeshStandardMaterial({
        color: STORY_MOOD_COLORS[f],
        emissive: STORY_MOOD_COLORS[f],
        emissiveIntensity: f === 0 ? 1.2 : 0.14,
        transparent: true,
        opacity: f === 0 ? 0.85 : 0.25,
        roughness: 0.3,
      });
      const roomCore = new THREE.Mesh(new THREE.BoxGeometry(4.5, floorHeight - 0.34, 3.2), roomMat);
      roomCore.position.y = floorHeight / 2 + 0.08;
      floorGroup.add(roomCore);

      // Exterior fire-escape staircase diagonal bar (Raid vibe)
      const stair = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.55), railMat);
      stair.position.set(3.05, floorHeight / 2, 0);
      stair.rotation.z = f % 2 === 0 ? 0.58 : -0.58;
      floorGroup.add(stair);

      group.add(floorGroup);
      this.towerFloors.push({ group: floorGroup, roomMat, y });
    }

    // Roof cap & communications mast
    const roofY = 8 * floorHeight;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.32, 4.6), concreteMat);
    roof.position.y = roofY + 0.16;
    group.add(roof);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 3.2, 8), railMat);
    mast.position.set(-1.6, roofY + 1.7, -0.8);
    group.add(mast);
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff2b2b })
    );
    beacon.position.set(-1.6, roofY + 3.35, -0.8);
    group.add(beacon);

    this.zone5Light = new THREE.PointLight(STORY_MOOD_COLORS[0], 32, 18, 1.4);
    this.zone5Light.position.set(0, 1.5, 5.2);
    group.add(this.zone5Light);

    this.scene.add(group);
    this.zones[5] = group;
  }

  // ZONE 6: Lakeside Park Twilight Bench & Rippling Dark Water Finale
  buildZone6Lakeside() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(6), 0, 0);

    // Rippling lake plane
    const lakeGeo = new THREE.PlaneGeometry(34, 26, 36, 28);
    lakeGeo.rotateX(-Math.PI / 2);
    this.lakeGeo = lakeGeo;
    this.lakeBaseY = Float32Array.from(lakeGeo.attributes.position.array);

    const lakeMat = new THREE.MeshStandardMaterial({
      color: 0x0b121c,
      roughness: 0.16,
      metalness: 0.78,
    });
    const lake = new THREE.Mesh(lakeGeo, lakeMat);
    lake.position.set(0, 0, -4);
    group.add(lake);

    // Stone embankment foreground
    const bank = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.65, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x17181d, roughness: 0.85 })
    );
    bank.position.set(0, 0.22, 5.6);
    group.add(bank);

    // Claire's Wooden Park Bench
    const bench = new THREE.Group();
    bench.position.set(-0.5, 0.56, 4.4);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.8 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x16181e, metalness: 0.7, roughness: 0.4 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 0.62), woodMat);
    seat.position.y = 0.48;
    bench.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.48, 0.08), woodMat);
    back.position.set(0, 0.88, 0.28);
    back.rotation.x = -0.18;
    bench.add(back);
    [-0.95, 0.95].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.58), ironMat);
      leg.position.set(lx, 0.24, 0);
      bench.add(leg);
    });
    group.add(bench);

    // Warm Amber Park Streetlamp next to the bench
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.8, 8), ironMat);
    lampPole.position.set(-2.5, 2.9, 4.2);
    group.add(lampPole);
    const lampGlobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xffcc70 })
    );
    lampGlobe.position.set(-2.5, 5.35, 4.2);
    group.add(lampGlobe);

    // Distant LA skyline silhouettes across the lake
    const skyTex = createWindowTexture('#f0b65a', '#e09132');
    const farSkyMat = new THREE.MeshStandardMaterial({
      color: 0x101520,
      emissive: 0xffffff,
      emissiveMap: skyTex,
      emissiveIntensity: 0.45,
      roughness: 0.8,
    });
    [-9, -6.2, -3.5, -0.8, 2.2, 5.0, 8.2].forEach((bx, idx) => {
      const h = 3.5 + ((idx * 3.1) % 6.2);
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.1, h, 2.2), farSkyMat);
      b.position.set(bx, h / 2 - 0.1, -15.5);
      group.add(b);
    });

    // Floating warm golden dawn dust motes
    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 14;
      motePos[i * 3 + 1] = 0.5 + Math.random() * 6;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    this.lakeMotes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        color: 0xffce73,
        map: this.bokehTex,
        size: 0.22,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    group.add(this.lakeMotes);

    const parkLight = new THREE.PointLight(0xffb85c, 28, 22, 1.4);
    parkLight.position.set(-2.3, 5.1, 4.2);
    group.add(parkLight);

    const moonLight = new THREE.PointLight(0x527aa6, 16, 28, 1.3);
    moonLight.position.set(4, 7, -8);
    group.add(moonLight);

    this.scene.add(group);
    this.zones[6] = group;
  }

  // Public state setters driven by presentation UI
  setSlide(index) {
    this.slideIndex = index;
    this.transitPulse = 1.0;
    this.dragTargetX = 0;
    this.dragTargetY = 0;
    this.inspectZoomTarget = 1;
    this.updateCameraTargets();
  }

  setCameraMode(mode) {
    this.cameraMode = mode;
    this.updateCameraTargets();
  }

  setCallActive(active) {
    this.callActive = active;
    if (this.phoneScreenMat) {
      this.phoneScreenMat.map = active ? this.phoneTexActive : this.phoneTexIdle;
      this.phoneScreenMat.needsUpdate = true;
    }
    if (this.zone2PhoneLight) {
      this.zone2PhoneLight.color.setHex(active ? 0xff332b : 0xe09132);
      this.zone2PhoneLight.intensity = active ? 36 : 24;
    }
  }

  setCharacter(index) {
    this.characterIndex = index;
    this.artifacts.forEach((art, i) => {
      art.visible = i === index;
      if (i === index) {
        art.scale.setScalar(0.55);
      }
    });
    const col = CHARACTER_COLORS[index] || 0xe09132;
    if (this.pedestalRingMat) this.pedestalRingMat.color.setHex(col);
    if (this.zone3Spot) this.zone3Spot.color.setHex(col);
  }

  setTimelineIndex(index) {
    this.timelineIndex = index;
    this.timelineGates.forEach((g, i) => {
      g.stripMat.opacity = i === index ? 0.98 : 0.24;
    });
    const active = this.timelineGates[index];
    if (active && this.zone4Light) {
      this.zone4Light.color.setHex(active.color);
      this.zone4Light.position.z = active.z + 2.2;
    }
    this.updateCameraTargets();
  }

  setStoryFloor(floorIndex) {
    this.storyFloor = floorIndex;
    this.towerFloors.forEach((fl, i) => {
      const isCurrent = i === floorIndex;
      fl.roomMat.emissiveIntensity = isCurrent ? 1.35 : 0.12;
      fl.roomMat.opacity = isCurrent ? 0.88 : 0.22;
    });
    const activeY = floorIndex * 1.65 + 0.85;
    if (this.zone5Light) {
      this.zone5Light.color.setHex(STORY_MOOD_COLORS[floorIndex] || 0xe09132);
      this.zone5Light.position.y = activeY + 0.5;
    }
    this.updateCameraTargets();
  }

  setInspectMode(enabled) {
    this.inspectMode = enabled;
    if (!enabled) {
      this.dragTargetX = 0;
      this.dragTargetY = 0;
      this.inspectZoomTarget = 1;
    }
    this.updateCameraTargets();
  }

  updateCameraTargets() {
    const ox = this.zoneOriginX(this.slideIndex);
    // In normal mobile presentation mode, aim slightly lower so the 3D focal object sits
    // cleanly in the open upper 42% window above the glass editorial sheet.
    const mobileLift = this.inspectMode ? 0 : -1.35;

    switch (this.slideIndex) {
      case 0: // Midnight LA Street & Taxi
        this.camPosTarget.set(ox + 0.6, 3.2, 11.2);
        this.camLookTarget.set(ox - 0.3, 1.85 + mobileLift, -2.5);
        this.fovTarget = 50;
        this.fogColorTarget.setHex(0x07080c);
        this.keyLight.color.setHex(0xe09132);
        this.rimLight.color.setHex(0xd93025);
        break;

      case 1: // Dual Camera Auto-Shop Diorama
        if (this.cameraMode === 'isometric') {
          this.camPosTarget.set(ox + 7.2, 8.2, 8.6);
          this.camLookTarget.set(ox - 0.2, 0.7 + mobileLift * 0.9, 0.2);
          this.fovTarget = 42;
          this.fogColorTarget.setHex(0x09070a);
        } else {
          this.camPosTarget.set(ox - 0.4, 1.9, 9.6);
          this.camLookTarget.set(ox - 0.2, 1.2 + mobileLift * 0.6, -1.2);
          this.fovTarget = 46;
          this.fogColorTarget.setHex(0x0a0907);
        }
        this.keyLight.color.setHex(this.cameraMode === 'isometric' ? 0xd93025 : 0xe09132);
        this.rimLight.color.setHex(0xe09132);
        break;

      case 2: // Creator Burner Phone & Embers
        this.camPosTarget.set(ox + 0.4, 2.3, 6.8);
        this.camLookTarget.set(ox, 1.85 + mobileLift * 0.75, 0);
        this.fovTarget = 46;
        this.fogColorTarget.setHex(0x0d0607);
        this.keyLight.color.setHex(0xd93025);
        this.rimLight.color.setHex(0xe86a2c);
        break;

      case 3: // Character 3D Artifact Pedestal
        this.camPosTarget.set(ox, 3.1, 6.9);
        this.camLookTarget.set(ox, 2.0 + mobileLift * 0.75, 0);
        this.fovTarget = 44;
        this.fogColorTarget.setHex(0x07090d);
        this.keyLight.color.setHex(CHARACTER_COLORS[this.characterIndex] || 0xe09132);
        this.rimLight.color.setHex(0x4b5c74);
        break;

      case 4: {
        // Chronology Highway Tunnel
        const targetZ = this.timelineGates[this.timelineIndex]?.z ?? 0;
        this.camPosTarget.set(ox, 2.7, targetZ + 6.9);
        this.camLookTarget.set(ox, 2.25 + mobileLift * 0.7, targetZ - 3.5);
        this.fovTarget = 52;
        this.fogColorTarget.setHex(0x06080c);
        this.keyLight.color.setHex(this.timelineGates[this.timelineIndex]?.color || 0xe09132);
        this.rimLight.color.setHex(0xd93025);
        break;
      }

      case 5: {
        // 8-Floor Brutalist Raid Tower
        const floorY = this.storyFloor * 1.65 + 0.9;
        this.camPosTarget.set(ox + 4.4, floorY + 1.8, 9.4);
        this.camLookTarget.set(ox, floorY + mobileLift * 0.85, 0);
        this.fovTarget = 46;
        this.fogColorTarget.setHex(0x080709);
        this.keyLight.color.setHex(STORY_MOOD_COLORS[this.storyFloor] || 0xd93025);
        this.rimLight.color.setHex(0xe09132);
        break;
      }

      case 6: // Lakeside Park Twilight Finale
        this.camPosTarget.set(ox + 2.4, 3.2, 11.4);
        this.camLookTarget.set(ox - 0.8, 0.9 + mobileLift * 1.15, 0.8);
        this.fovTarget = 48;
        this.fogColorTarget.setHex(0x090d14);
        this.keyLight.color.setHex(0xffb85c);
        this.rimLight.color.setHex(0x527aa6);
        break;
    }
  }

  bindEvents() {
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let pinchStartDist = 0;

    const onPointerDown = (e) => {
      // Allow dragging on canvas directly or in inspect mode anywhere on canvas
      if (e.target !== this.canvas && !this.inspectMode) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      const dx = (e.clientX - lastX) / Math.max(window.innerWidth, 1);
      const dy = (e.clientY - lastY) / Math.max(window.innerHeight, 1);
      lastX = e.clientX;
      lastY = e.clientY;

      const sensitivity = this.inspectMode ? 3.8 : 2.1;
      const maxAngle = this.inspectMode ? 2.4 : 0.75;
      this.dragTargetX = THREE.MathUtils.clamp(this.dragTargetX + dx * sensitivity, -maxAngle, maxAngle);
      this.dragTargetY = THREE.MathUtils.clamp(this.dragTargetY + dy * sensitivity * 0.65, -0.55, 0.55);
    };

    const onPointerUp = () => {
      dragging = false;
      if (!this.inspectMode) {
        // Gentle elastic spring back in normal slide mode
        this.dragTargetX *= 0.25;
        this.dragTargetY *= 0.25;
      }
    };

    const onTouchStart = (e) => {
      if (this.inspectMode && e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchStartDist = Math.hypot(dx, dy);
      }
    };

    const onTouchMove = (e) => {
      if (this.inspectMode && e.touches.length === 2 && pinchStartDist > 0) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const ratio = pinchStartDist / Math.max(dist, 1);
        this.inspectZoomTarget = THREE.MathUtils.clamp(ratio, 0.65, 1.55);
      }
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h, false);
    };

    const onVisibility = () => {
      this.isVisible = !document.hidden;
      if (this.isVisible) {
        this.clock.getDelta();
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
  }

  animate = () => {
    this.rafId = requestAnimationFrame(this.animate);
    if (!this.isVisible) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    const damp = 1 - Math.exp(-5.4 * dt);

    // Smooth camera position & target interpolation
    this.camPosCurrent.lerp(this.camPosTarget, damp);
    this.camLookCurrent.lerp(this.camLookTarget, damp);

    // Transit FOV subtle warp kick
    this.transitPulse = Math.max(0, this.transitPulse - dt * 2.2);
    const dynamicFov = this.fovTarget + Math.sin(this.transitPulse * Math.PI) * 7.5;
    this.fovCurrent = THREE.MathUtils.lerp(this.fovCurrent, dynamicFov, damp);
    this.camera.fov = this.fovCurrent;
    this.camera.updateProjectionMatrix();

    // Smooth touch orbit / idle breathing
    this.dragCurrentX = THREE.MathUtils.lerp(this.dragCurrentX, this.dragTargetX, 1 - Math.exp(-7 * dt));
    this.dragCurrentY = THREE.MathUtils.lerp(this.dragCurrentY, this.dragTargetY, 1 - Math.exp(-7 * dt));
    this.inspectZoomCurrent = THREE.MathUtils.lerp(
      this.inspectZoomCurrent,
      this.inspectZoomTarget,
      1 - Math.exp(-7 * dt)
    );

    const idleYaw = Math.sin(t * 0.42) * 0.11;
    const idlePitch = Math.cos(t * 0.31) * 0.05;

    const offset = this.camPosCurrent.clone().sub(this.camLookCurrent);
    offset.multiplyScalar(this.inspectMode ? this.inspectZoomCurrent : 1);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), -this.dragCurrentX + idleYaw);
    offset.y += this.dragCurrentY * 2.6 + idlePitch * 1.4;

    this.camera.position.copy(this.camLookCurrent).add(offset);
    this.camera.lookAt(this.camLookCurrent);

    // Follow global key/rim lights with active zone
    const activeX = this.camLookCurrent.x;
    this.keyLight.position.set(activeX + 3.5, this.camLookCurrent.y + 6.2, this.camLookCurrent.z + 5.5);
    this.rimLight.position.set(activeX - 5.2, this.camLookCurrent.y + 3.8, this.camLookCurrent.z - 4.5);

    // Smooth fog morph
    this.fogColorCurrent.lerp(this.fogColorTarget, damp);
    this.scene.fog.color.copy(this.fogColorCurrent);
    this.scene.background.copy(this.fogColorCurrent);

    // Animate Rain around camera
    if (this.rainLines) {
      const showRain = this.slideIndex !== 6;
      this.rainLines.visible = showRain;
      if (showRain) {
        this.rainLines.position.set(this.camLookCurrent.x, this.camLookCurrent.y - 2, this.camLookCurrent.z);
        const pos = this.rainLines.geometry.attributes.position.array;
        const speed = this.slideIndex === 2 ? 12 : 16;
        for (let i = 0; i < this.rainSeeds.length / 3; i++) {
          this.rainSeeds[i * 3 + 1] -= dt * speed;
          if (this.rainSeeds[i * 3 + 1] < -5) {
            this.rainSeeds[i * 3 + 1] = 15;
          }
          const x = this.rainSeeds[i * 3];
          const y = this.rainSeeds[i * 3 + 1];
          const z = this.rainSeeds[i * 3 + 2];
          const idx = i * 6;
          pos[idx] = x;
          pos[idx + 1] = y;
          pos[idx + 2] = z;
          pos[idx + 3] = x - 0.06;
          pos[idx + 4] = y - 0.78;
          pos[idx + 5] = z;
        }
        this.rainLines.geometry.attributes.position.needsUpdate = true;
      }
    }

    // Zone-specific animations
    if (this.zone0Taxi) {
      this.zone0Taxi.position.y = 0.16 + Math.sin(t * 9.5) * 0.008; // subtle engine idle vibration
    }

    if (this.visionCones) {
      const coneTargetOpacity = this.cameraMode === 'isometric' ? 0.28 : 0.07;
      this.visionCones.forEach((item, idx) => {
        item.group.rotation.y = item.baseRot + Math.sin(t * (1.1 + idx * 0.35)) * 0.55;
        item.wedge.material.opacity = THREE.MathUtils.lerp(item.wedge.material.opacity, coneTargetOpacity, damp);
      });
    }

    if (this.phoneRig) {
      const vib = this.callActive ? Math.sin(t * 26) * 0.02 : Math.sin(t * 18) * 0.012;
      this.phoneRig.rotation.y = Math.sin(t * 0.75) * 0.32 + vib;
      this.phoneRig.rotation.z = Math.cos(t * 0.6) * 0.06;
      this.phoneRig.position.y = 1.9 + Math.sin(t * 1.4) * 0.12;
    }

    if (this.signalRings) {
      this.signalRings.forEach((ring, i) => {
        const pulseSpeed = this.callActive ? 3.2 : 1.1;
        const s = 0.92 + ((t * pulseSpeed + i * 0.35) % 1.4) * (this.callActive ? 0.45 : 0.18);
        ring.scale.setScalar(s);
        ring.rotation.z = t * (i % 2 === 0 ? 0.25 : -0.2);
      });
    }

    if (this.embers && this.slideIndex === 2) {
      const ePos = this.embers.geometry.attributes.position.array;
      for (let i = 0; i < ePos.length; i += 3) {
        ePos[i + 1] += dt * (1.2 + (i % 5) * 0.25);
        ePos[i] += Math.sin(t * 2 + i) * dt * 0.25;
        if (ePos[i + 1] > 6.5) ePos[i + 1] = -2;
      }
      this.embers.geometry.attributes.position.needsUpdate = true;
    }

    if (this.artifactStage) {
      this.artifactStage.rotation.y = t * 0.55;
      this.artifactStage.position.y = 2.15 + Math.sin(t * 1.6) * 0.1;
      const activeArt = this.artifacts[this.characterIndex];
      if (activeArt) {
        const nextScale = THREE.MathUtils.lerp(activeArt.scale.x, 1, 1 - Math.exp(-8 * dt));
        activeArt.scale.setScalar(nextScale);
      }
    }

    if (this.timelineGates) {
      this.timelineGates.forEach((g, i) => {
        g.marker.rotation.y = t * 0.9 + i;
        g.marker.rotation.x = t * 0.45;
      });
    }

    if (this.towerFloors && this.slideIndex === 5) {
      // Emergency crimson strobe on Raid (floor 4) & Hospital (floor 5)
      if (this.storyFloor === 4 || this.storyFloor === 5) {
        const pulse = 1.0 + Math.sin(t * 6.5) * 0.35;
        this.towerFloors[this.storyFloor].roomMat.emissiveIntensity = pulse;
      }
    }

    if (this.lakeGeo && this.slideIndex === 6) {
      const pos = this.lakeGeo.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        const x = this.lakeBaseY[i];
        const z = this.lakeBaseY[i + 2];
        pos[i + 1] = Math.sin(x * 0.45 + t * 1.1) * 0.055 + Math.cos(z * 0.55 + t * 0.9) * 0.045;
      }
      this.lakeGeo.attributes.position.needsUpdate = true;
    }

    if (this.lakeMotes && this.slideIndex === 6) {
      this.lakeMotes.rotation.y = t * 0.04;
    }

    this.renderer.render(this.scene, this.camera);
  };

  start() {
    if (!this.rafId) {
      this.animate();
    }
  }
}
