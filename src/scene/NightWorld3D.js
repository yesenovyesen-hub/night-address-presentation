import * as THREE from 'three';

function createFacadeTexture(accentHex = '#e09132', secondaryHex = '#d93025', seedOffset = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Concrete base with architectural floor seams
  ctx.fillStyle = '#0d0f14';
  ctx.fillRect(0, 0, 256, 512);

  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, y, 256, 3);
  }

  const cols = 6;
  const rows = 15;
  const padX = 12;
  const padY = 12;
  const cellW = (256 - padX * 2) / cols;
  const cellH = (512 - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const s = Math.sin((r + seedOffset) * 19.37 + (c + seedOffset) * 11.73) * 43758.5453;
      const rnd = s - Math.floor(s);
      const wx = padX + c * cellW + 4;
      const wy = padY + r * cellH + 5;
      const ww = cellW - 8;
      const wh = cellH - 10;

      // Window recess frame
      ctx.fillStyle = '#06070a';
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

      if (rnd > 0.64) {
        const isCrimson = rnd > 0.92;
        const isWarmWhite = rnd > 0.82 && rnd <= 0.92;
        ctx.fillStyle = isCrimson ? secondaryHex : isWarmWhite ? '#f4d3a1' : accentHex;
        ctx.globalAlpha = 0.35 + (rnd - 0.64) * 1.6;
        ctx.fillRect(wx, wy, ww, wh);
        // Subtle window mullion crossbars & blinds
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = '#0a0b0f';
        ctx.fillRect(wx, wy + wh * 0.48, ww, 2);
        ctx.fillRect(wx + ww * 0.48, wy, 1.5, wh);
      } else {
        ctx.fillStyle = '#161a24';
        ctx.globalAlpha = 0.55;
        ctx.fillRect(wx, wy, ww, wh);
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
  ctx.fillStyle = '#5c5c5c';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle gritty asphalt aggregate noise
  for (let i = 0; i < 900; i++) {
    const x = (Math.sin(i * 43.13) * 0.5 + 0.5) * 256;
    const y = (Math.cos(i * 91.77) * 0.5 + 0.5) * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Glossy wet rain puddles
  for (let i = 0; i < 42; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 256;
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * 256;
    const rad = 14 + (i % 30);
    const grad = ctx.createRadialGradient(x, y, 2, x, y, rad);
    grad.addColorStop(0, '#080808');
    grad.addColorStop(0.7, '#1b1b1b');
    grad.addColorStop(1, 'rgba(92,92,92,0)');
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

function createNeonSignTexture(lines, color = '#e09132', bg = '#120a08') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 256);
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 112, 240);

  ctx.fillStyle = color;
  ctx.font = 'bold 42px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const step = 220 / Math.max(lines.length, 1);
  lines.forEach((ch, idx) => {
    ctx.fillText(ch, 64, 26 + step * idx + step * 0.45);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createYearPlaqueTexture(year, sub, color = '#e09132') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = color;
  ctx.font = 'bold 60px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(year, 256, 72);

  ctx.fillStyle = '#eae2d3';
  ctx.font = '600 20px monospace';
  ctx.fillText(sub, 256, 104);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111319';
  ctx.fillRect(0, 0, 512, 512);

  ctx.translate(256, 256);
  ctx.strokeStyle = 'rgba(234,226,211,0.22)';
  ctx.lineWidth = 2;
  [185, 225, 244].forEach((r) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    ctx.strokeStyle = major ? 'rgba(224,145,50,0.75)' : 'rgba(234,226,211,0.25)';
    ctx.lineWidth = major ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (major ? 202 : 214), Math.sin(a) * (major ? 202 : 214));
    ctx.lineTo(Math.cos(a) * 238, Math.sin(a) * 238);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNotepadPageTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e4d8be';
  ctx.fillRect(0, 0, 256, 320);

  ctx.strokeStyle = 'rgba(60,52,42,0.22)';
  ctx.lineWidth = 2;
  for (let y = 44; y < 300; y += 26) {
    ctx.beginPath();
    ctx.moveTo(18, y);
    ctx.lineTo(238, y);
    ctx.stroke();
  }
  // Margin red line
  ctx.strokeStyle = 'rgba(180,55,45,0.35)';
  ctx.beginPath();
  ctx.moveTo(42, 14);
  ctx.lineTo(42, 306);
  ctx.stroke();

  // Simulated handwritten pencil strokes
  ctx.strokeStyle = '#25211c';
  ctx.lineWidth = 3;
  [66, 92, 118, 170, 196].forEach((y, idx) => {
    ctx.beginPath();
    ctx.moveTo(52, y);
    const endX = 165 + ((idx * 29) % 58);
    for (let x = 58; x < endX; x += 12) {
      ctx.lineTo(x, y + Math.sin(x * 0.4 + idx) * 3.5);
    }
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMp3ScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0c1b29';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#7cb7e8';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 148);

  ctx.fillStyle = '#9fd0f7';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('ETHAN · 2003', 20, 46);
  ctx.fillStyle = '#6da6d4';
  ctx.font = '18px monospace';
  ctx.fillText('TRACK 04  02:47', 20, 82);

  // Progress bar
  ctx.fillStyle = 'rgba(159,208,247,0.22)';
  ctx.fillRect(20, 108, 216, 14);
  ctx.fillStyle = '#9fd0f7';
  ctx.fillRect(20, 108, 142, 14);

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
  grad.addColorStop(0.32, 'rgba(255, 232, 185, 0.82)');
  grad.addColorStop(0.72, 'rgba(255, 190, 120, 0.22)');
  grad.addColorStop(1, 'rgba(255, 160, 80, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorNumberTexture(numStr, colorHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(10,12,16,0.75)';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 112, 112);
  ctx.fillStyle = '#eae2d3';
  ctx.font = 'bold 56px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(numStr, 64, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ZONE_SPACING = 60;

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

const STORY_HEX = [
  '#e86a2c',
  '#e09132',
  '#5f85ad',
  '#4f9d9c',
  '#e02828',
  '#d43535',
  '#9a3636',
  '#e8b959',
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
    this.cameraMode = 'isometric';
    this.callActive = false;
    this.characterIndex = 0;
    this.timelineIndex = 0;
    this.storyFloor = 0;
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

    this.blinkingBeacons = [];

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
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06070a);
    this.scene.fog = new THREE.FogExp2(0x07080b, 0.032);

    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    this.camera = new THREE.PerspectiveCamera(48, aspect, 0.2, 170);
  }

  initGlobalLights() {
    this.ambientLight = new THREE.AmbientLight(0x2e3648, 0.92);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0x42516e, 0x1a110d, 0.72);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.PointLight(0xe09132, 38, 38, 1.5);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.PointLight(0xd93025, 24, 32, 1.5);
    this.scene.add(this.rimLight);
  }

  initRain() {
    const count = 380;
    const positions = new Float32Array(count * 6);
    this.rainSeeds = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 28;
      const y = Math.random() * 20 - 4;
      const z = (Math.random() - 0.5) * 28;
      this.rainSeeds[i * 3] = x;
      this.rainSeeds[i * 3 + 1] = y;
      this.rainSeeds[i * 3 + 2] = z;

      const idx = i * 6;
      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;
      positions[idx + 3] = x - 0.05;
      positions[idx + 4] = y - 0.78;
      positions[idx + 5] = z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xb6c4d8,
      transparent: true,
      opacity: 0.25,
    });
    this.rainLines = new THREE.LineSegments(geo, mat);
    this.scene.add(this.rainLines);
  }

  zoneOriginX(index) {
    return index * ZONE_SPACING;
  }

  // =========================================================================
  // ZONE 0: High-Detail Midnight LA Street Canyon + Yellow Cab + Neon + Steam
  // =========================================================================
  buildZone0Street() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(0), 0, 0);

    const roughnessMap = createAsphaltRoughnessTexture();
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x0d0f14,
      roughness: 0.22,
      metalness: 0.62,
      roughnessMap,
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 52), roadMat);
    road.rotation.x = -Math.PI / 2;
    group.add(road);

    // Double yellow center line & crosswalk zebra bars
    const laneMat = new THREE.MeshStandardMaterial({
      color: 0xe09132,
      emissive: 0x6b4111,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    for (let z = -20; z <= 14; z += 3.2) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 1.45), laneMat);
      dash.position.set(0, 0.015, z);
      group.add(dash);
    }

    const crosswalkMat = new THREE.MeshStandardMaterial({ color: 0xb8b0a2, roughness: 0.65 });
    for (let cx = -3.4; cx <= 3.4; cx += 0.95) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 2.2), crosswalkMat);
      bar.position.set(cx, 0.014, -5.8);
      group.add(bar);
    }

    // Raised sidewalks + curb edges
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x191c23, roughness: 0.72 });
    const curbTrimMat = new THREE.MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.55 });
    [-6.2, 6.2].forEach((x) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 50), curbMat);
      curb.position.set(x, 0.12, 0);
      group.add(curb);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 50), curbTrimMat);
      trim.position.set(x > 0 ? 4.0 : -4.0, 0.13, 0);
      group.add(trim);
    });

    // Detailed LA buildings with rooftop HVAC, water tower, antennas & fire escapes
    const texA = createFacadeTexture('#e09132', '#d93025', 1);
    const texB = createFacadeTexture('#d8a05a', '#c92a2a', 7);
    const roofPropMat = new THREE.MeshStandardMaterial({ color: 0x1c1f27, roughness: 0.7, metalness: 0.4 });
    const buildingDefs = [
      [-7.9, -15, 4.6, 17, 6.2],
      [-7.4, -6.5, 4.3, 12.2, 5.5],
      [-7.9, 1.8, 4.6, 15.0, 5.8],
      [-7.5, 9.8, 4.2, 9.8, 5.0],
      [7.9, -16, 4.8, 19.5, 6.2],
      [7.4, -6.8, 4.3, 13.4, 5.4],
      [7.7, 1.6, 4.6, 15.6, 5.6],
      [7.5, 9.5, 4.1, 10.6, 5.0],
      [-3.1, -24, 5.4, 23, 5.2],
      [3.5, -26, 6.0, 26, 5.2],
    ];
    buildingDefs.forEach(([x, z, w, h, d], idx) => {
      const bMat = new THREE.MeshStandardMaterial({
        color: 0x151820,
        emissive: 0xffffff,
        emissiveMap: idx % 2 === 0 ? texA : texB,
        emissiveIntensity: 0.72,
        roughness: 0.76,
        metalness: 0.22,
      });
      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
      bMesh.position.set(x, h / 2, z);
      group.add(bMesh);

      // Rooftop cornice + HVAC box
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.28, d + 0.25), roofPropMat);
      cornice.position.set(x, h + 0.14, z);
      group.add(cornice);

      const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 1.0), roofPropMat);
      hvac.position.set(x + (idx % 2 === 0 ? 0.5 : -0.5), h + 0.55, z);
      group.add(hvac);

      // Blinking red aviation lights on tall buildings
      if (h >= 15) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 2.8, 6), roofPropMat);
        ant.position.set(x, h + 1.5, z);
        group.add(ant);
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.12, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xff2b2b })
        );
        bulb.position.set(x, h + 2.95, z);
        group.add(bulb);
        this.blinkingBeacons.push({ mesh: bulb, phase: idx * 1.4 });
      }
    });

    // Hanging vintage LA neon vertical signs ("AUTO" & "24H")
    const signAuto = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 2.8, 1.15),
      new THREE.MeshBasicMaterial({ map: createNeonSignTexture(['A', 'U', 'T', 'O'], '#e09132') })
    );
    signAuto.position.set(-4.95, 5.2, -3.2);
    group.add(signAuto);

    const sign24 = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 2.1, 0.95),
      new THREE.MeshBasicMaterial({ map: createNeonSignTexture(['2', '4', 'H'], '#d93025', '#180708') })
    );
    sign24.position.set(4.95, 6.2, -8.5);
    group.add(sign24);

    // Sodium-vapor streetlamps with volumetric light cones & overhead utility wires
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x262a33, metalness: 0.75, roughness: 0.35 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffc066 });
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.085,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const lampDefs = [
      [-4.2, -9.5, 1],
      [4.2, -2.5, -1],
      [-4.2, 4.8, 1],
    ];
    lampDefs.forEach(([x, z, dir]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 6.6, 10), poleMat);
      pole.position.set(x, 3.3, z);
      group.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.09), poleMat);
      arm.position.set(x + dir * 0.7, 6.5, z);
      group.add(arm);

      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.28), poleMat);
      hood.position.set(x + dir * 1.32, 6.48, z);
      group.add(hood);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.22), bulbMat);
      lamp.position.set(x + dir * 1.32, 6.38, z);
      group.add(lamp);

      const poolCone = new THREE.Mesh(new THREE.ConeGeometry(2.5, 6.3, 18, 1, true), coneMat);
      poolCone.position.set(x + dir * 1.32, 3.22, z);
      group.add(poolCone);
    });

    // Overhead sagging utility wires crisscrossing street
    const wireMat = new THREE.LineBasicMaterial({ color: 0x2e3440, transparent: true, opacity: 0.55 });
    [-11, -4, 3].forEach((wz) => {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        const wx = -5.4 + u * 10.8;
        const sag = Math.sin(u * Math.PI) * 0.65;
        pts.push(new THREE.Vector3(wx, 6.8 - sag, wz));
      }
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    });

    // Distant Traffic Light Gantry (red glowing signal)
    const gantryPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.2, 8), poleMat);
    gantryPole.position.set(4.1, 3.1, -13.5);
    group.add(gantryPole);
    const gantryBar = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 0.12), poleMat);
    gantryBar.position.set(1.0, 5.9, -13.5);
    group.add(gantryBar);
    const signalBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.36), poleMat);
    signalBox.position.set(-1.1, 5.4, -13.5);
    group.add(signalBox);
    const redTrafficLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff2b2b })
    );
    redTrafficLight.position.set(-1.1, 5.68, -13.28);
    group.add(redTrafficLight);

    // Street fire hydrant on curb
    const hydrant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.62, 10),
      new THREE.MeshStandardMaterial({ color: 0x8f2622, roughness: 0.55, metalness: 0.3 })
    );
    hydrant.position.set(-4.35, 0.55, 2.6);
    group.add(hydrant);

    // Rising Manhole Steam Plume (classic Taxi Driver / LA midnight street detail)
    const steamCount = 26;
    const steamPos = new Float32Array(steamCount * 3);
    for (let i = 0; i < steamCount; i++) {
      steamPos[i * 3] = 1.9 + (Math.random() - 0.5) * 0.7;
      steamPos[i * 3 + 1] = Math.random() * 3.4;
      steamPos[i * 3 + 2] = -2.8 + (Math.random() - 0.5) * 0.7;
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
    this.streetSteam = new THREE.Points(
      steamGeo,
      new THREE.PointsMaterial({
        color: 0xc8c0b4,
        map: this.bokehTex,
        size: 1.45,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      })
    );
    group.add(this.streetSteam);

    // Sculpted 2010 LA Yellow Cab
    const taxi = new THREE.Group();
    taxi.position.set(-0.95, 0.14, 1.5);
    taxi.rotation.y = 0.24;

    const cabBodyMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.3, metalness: 0.48 });
    const cabGlassMat = new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.12, metalness: 0.9 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xaab2bd, roughness: 0.2, metalness: 0.92 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.54, 4.45), cabBodyMat);
    chassis.position.y = 0.54;
    taxi.add(chassis);

    // Hood & trunk subtle taper
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 1.45), cabBodyMat);
    hood.position.set(0, 0.84, 1.42);
    hood.rotation.x = 0.06;
    taxi.add(hood);

    // Chrome bumpers & front grille
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.16, 0.16), chromeMat);
    frontBumper.position.set(0, 0.36, 2.26);
    taxi.add(frontBumper);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.24, 0.08), chromeMat);
    grille.position.set(0, 0.62, 2.24);
    taxi.add(grille);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.16, 0.14), chromeMat);
    rearBumper.position.set(0, 0.36, -2.25);
    taxi.add(rearBumper);

    // Cabin + pillars + warm interior glow
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.56, 2.15), cabGlassMat);
    cabin.position.set(0, 1.08, -0.18);
    taxi.add(cabin);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.09, 1.88), cabBodyMat);
    roof.position.set(0, 1.38, -0.18);
    taxi.add(roof);

    // Side mirrors
    [-1.02, 1.02].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.12), cabBodyMat);
      mirror.position.set(mx, 0.92, 0.62);
      taxi.add(mirror);
    });

    // Illuminated TAXI roof sign
    const beaconBase = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, 0.26), chromeMat);
    beaconBase.position.set(0, 1.44, -0.06);
    taxi.add(beaconBase);
    const beacon = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.18, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xffcb66 })
    );
    beacon.position.set(0, 1.54, -0.06);
    taxi.add(beacon);

    // Wheels with metallic hubcaps
    const tireGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16);
    tireGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12);
    hubGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.88 });
    [
      [-0.95, 0.34, 1.32],
      [0.95, 0.34, 1.32],
      [-0.95, 0.34, -1.32],
      [0.95, 0.34, -1.32],
    ].forEach(([wx, wy, wz]) => {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.set(wx, wy, wz);
      taxi.add(tire);
      const hub = new THREE.Mesh(hubGeo, chromeMat);
      hub.position.set(wx, wy, wz);
      taxi.add(hub);
    });

    // Headlights, turn blinkers & crimson taillights
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfff2cc });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2626 });
    const blinkerMat = new THREE.MeshBasicMaterial({ color: 0xff9d2b });
    [-0.68, 0.68].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), headMat);
      hl.position.set(lx, 0.62, 2.24);
      taxi.add(hl);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), blinkerMat);
      bl.position.set(lx * 1.24, 0.6, 2.23);
      taxi.add(bl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.08), tailMat);
      tl.position.set(lx, 0.63, -2.24);
      taxi.add(tl);
    });

    // Volumetric headlight cones
    const beamGeo = new THREE.ConeGeometry(1.5, 5.8, 18, 1, true);
    beamGeo.rotateX(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe3a3,
      transparent: true,
      opacity: 0.09,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    [-0.66, 0.66].forEach((lx) => {
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(lx, 0.56, 5.05);
      taxi.add(beam);
    });

    this.zone0Taxi = taxi;
    group.add(taxi);

    const taxiGlow = new THREE.PointLight(0xffb44c, 18, 16, 1.5);
    taxiGlow.position.set(-0.2, 3.6, 4.2);
    group.add(taxiGlow);

    const alleyRed = new THREE.PointLight(0xd92828, 22, 20, 1.4);
    alleyRed.position.set(2.4, 2.8, -8.5);
    group.add(alleyRed);

    this.scene.add(group);
    this.zones[0] = group;
  }

  // =========================================================================
  // ZONE 1: High-Detail Dual-Camera Auto-Shop Courtyard (Isometric <-> Side)
  // =========================================================================
  buildZone1DualCamera() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(1), 0, 0);

    // Floating tactical concrete diorama plinth
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.52, 10.0),
      new THREE.MeshStandardMaterial({ color: 0x10131a, roughness: 0.34, metalness: 0.45 })
    );
    plinth.position.y = -0.26;
    group.add(plinth);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(12.24, 0.56, 10.04)),
      new THREE.LineBasicMaterial({ color: 0xe09132, transparent: true, opacity: 0.42 })
    );
    edges.position.y = -0.26;
    group.add(edges);

    // Subtle tactical grid overlay (fades in during Isometric combat mode!)
    this.tacticalGrid = new THREE.GridHelper(11.6, 12, 0xd93025, 0x2b303c);
    this.tacticalGrid.position.y = 0.02;
    this.tacticalGrid.material.transparent = true;
    this.tacticalGrid.material.opacity = 0.28;
    group.add(this.tacticalGrid);

    // Auto-Shop Back Wall with Corrugated Roll-Up Bay & Glowing Interior
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.82 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x2e3340, metalness: 0.65, roughness: 0.35 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.1, 0.45), wallMat);
    backWall.position.set(0, 2.05, -4.5);
    group.add(backWall);

    // Half-open corrugated garage shutter
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0x3b404c, metalness: 0.72, roughness: 0.45 });
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.35, 0.14), shutterMat);
    shutter.position.set(-2.5, 2.55, -4.24);
    group.add(shutter);

    // Warm glowing interior bay + red taillight of car inside garage
    const bayInterior = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 2.0),
      new THREE.MeshBasicMaterial({ color: 0x452210 })
    );
    bayInterior.position.set(-2.5, 1.0, -4.26);
    group.add(bayInterior);
    [-3.1, -1.9].forEach((tx) => {
      const carTail = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.12, 0.06),
        new THREE.MeshBasicMaterial({ color: 0xff2b2b })
      );
      carTail.position.set(tx, 0.65, -4.22);
      group.add(carTail);
    });

    // Amber neon bar over garage bay
    const neonBar = new THREE.Mesh(
      new THREE.BoxGeometry(3.9, 0.14, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xffb347 })
    );
    neonBar.position.set(-2.5, 3.45, -4.2);
    group.add(neonBar);

    // Side brick wall + rooftop vent pipe
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.9, 4.8), wallMat);
    sideWall.position.set(-5.55, 1.95, -2.2);
    group.add(sideWall);

    // Stacked Oil Drums, Rubber Tires & Concrete Jersey Barriers
    const drumMat = new THREE.MeshStandardMaterial({ color: 0x5c2b22, metalness: 0.55, roughness: 0.5 });
    const drumGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.96, 14);
    [
      [-4.6, 0.48, -1.2],
      [-4.6, 0.48, -0.35],
      [-3.85, 0.48, -0.8],
    ].forEach(([x, y, z]) => {
      const d = new THREE.Mesh(drumGeo, drumMat);
      d.position.set(x, y, z);
      group.add(d);
    });

    // Tactical crates & Jersey cover barrier
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.72, metalness: 0.28 });
    [
      [-1.3, 0.55, 0.85, 1.45, 1.1, 1.1],
      [-0.05, 0.44, 1.35, 0.95, 0.88, 0.95],
      [2.8, 0.68, -1.5, 2.0, 1.35, 1.15],
      [3.8, 0.45, 2.8, 2.2, 0.88, 0.42],
    ].forEach(([x, y, z, w, h, d]) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), crateMat);
      c.position.set(x, y, z);
      group.add(c);
    });

    // Ethan ("Vector") Detailed Stealth Operative Behind Cover
    const ethanGroup = new THREE.Group();
    ethanGroup.position.set(-2.3, 0, 1.45);
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x1e232d, roughness: 0.55 });
    const ethanTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.18, 12), coatMat);
    ethanTorso.position.y = 0.64;
    ethanGroup.add(ethanTorso);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.22), trimMat);
    pack.position.set(-0.18, 0.78, -0.18);
    ethanGroup.add(pack);
    const ethanHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), coatMat);
    ethanHead.position.y = 1.44;
    ethanGroup.add(ethanHead);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.08, 0.16),
      new THREE.MeshBasicMaterial({ color: 0xffb84d })
    );
    visor.position.set(0.08, 1.46, 0.15);
    ethanGroup.add(visor);
    // Concentric stealth radius ring
    const ethanRing = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.56, 32),
      new THREE.MeshBasicMaterial({ color: 0xe09132, side: THREE.DoubleSide })
    );
    ethanRing.rotation.x = -Math.PI / 2;
    ethanRing.position.y = 0.035;
    ethanGroup.add(ethanRing);
    group.add(ethanGroup);
    this.zone1Ethan = ethanGroup;

    // Two Syndicate Patrol Guards with Sweeping Vision Cones + Red Laser Sights
    this.visionCones = [];
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xd93025,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const laserMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.7 });
    [
      { pos: [2.2, 0, 1.3], baseRot: -2.35 },
      { pos: [0.6, 0, -2.1], baseRot: -1.35 },
    ].forEach((cfg) => {
      const g = new THREE.Group();
      g.position.set(...cfg.pos);
      g.rotation.y = cfg.baseRot;

      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.29, 1.3, 10),
        new THREE.MeshStandardMaterial({ color: 0x3f181b, roughness: 0.62 })
      );
      body.position.y = 0.68;
      g.add(body);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x271012, roughness: 0.6 })
      );
      head.position.y = 1.52;
      g.add(head);

      const wedge = new THREE.Mesh(new THREE.CircleGeometry(3.8, 20, -0.35, 0.7), coneMat);
      wedge.rotation.x = -Math.PI / 2;
      wedge.position.y = 0.045;
      g.add(wedge);

      const laser = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 3.6), laserMat);
      laser.position.set(0, 1.05, 1.85);
      laser.rotation.y = Math.PI / 2;
      g.add(laser);

      group.add(g);
      this.visionCones.push({ group: g, baseRot: cfg.baseRot, wedge, laser });
    });

    // Alley Floodlight Post with Volumetric Cone
    const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.3, 10), trimMat);
    lampPost.position.set(-4.8, 2.15, 3.7);
    group.add(lampPost);
    const lampBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffc066 })
    );
    lampBulb.position.set(-4.8, 4.3, 3.7);
    group.add(lampBulb);
    const lampCone = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 4.2, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffb347,
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    lampCone.position.set(-4.8, 2.15, 3.7);
    group.add(lampCone);

    this.zone1TacticalLight = new THREE.PointLight(0xd93025, 24, 18, 1.5);
    this.zone1TacticalLight.position.set(3.2, 5.2, 2.2);
    group.add(this.zone1TacticalLight);

    this.zone1WarmLight = new THREE.PointLight(0xe09132, 24, 18, 1.5);
    this.zone1WarmLight.position.set(-4.3, 4.4, 3.4);
    group.add(this.zone1WarmLight);

    this.scene.add(group);
    this.zones[1] = group;
  }

  // =========================================================================
  // ZONE 2: Detailed 2010 Burner Phone (Live Canvas LCD) + Charred Rafters
  // =========================================================================
  buildZone2CreatorPhone() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(2), 0, 0);

    const phoneRig = new THREE.Group();
    phoneRig.position.set(0, 2.0, 0);

    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.34, metalness: 0.78 });
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x3b404c, roughness: 0.24, metalness: 0.9 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.72, 3.68, 0.34), chassisMat);
    phoneRig.add(body);

    // Metallic rim bezel frame
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.78, 3.74, 0.24), bezelMat);
    phoneRig.add(bezel);

    // Earpiece speaker grille
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.06), bezelMat);
    grille.position.set(0, 1.65, 0.18);
    phoneRig.add(grille);

    // Blinking red notification LED
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff2b2b })
    );
    led.position.set(-0.58, 1.65, 0.19);
    phoneRig.add(led);
    this.blinkingBeacons.push({ mesh: led, phase: 0.4 });

    // Rugged antenna stub
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.72, 10), chassisMat);
    antenna.position.set(0.6, 2.15, -0.02);
    phoneRig.add(antenna);

    // Live-animated LCD screen canvas
    this.phoneCanvas = document.createElement('canvas');
    this.phoneCanvas.width = 256;
    this.phoneCanvas.height = 280;
    this.phoneCtx = this.phoneCanvas.getContext('2d');
    this.phoneLiveTex = new THREE.CanvasTexture(this.phoneCanvas);
    this.phoneLiveTex.colorSpace = THREE.SRGBColorSpace;
    this.phoneScreenMat = new THREE.MeshBasicMaterial({ map: this.phoneLiveTex });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.62), this.phoneScreenMat);
    screen.position.set(0, 0.68, 0.19);
    phoneRig.add(screen);

    // Illuminated backlit keypad buttons (3x4 + call/end softkeys)
    const callKey = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.18, 0.07),
      new THREE.MeshBasicMaterial({ color: 0x3ea86b })
    );
    callKey.position.set(-0.42, -0.26, 0.19);
    phoneRig.add(callKey);
    const endKey = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.18, 0.07),
      new THREE.MeshBasicMaterial({ color: 0xd93025 })
    );
    endKey.position.set(0.42, -0.26, 0.19);
    phoneRig.add(endKey);

    const keyMat = new THREE.MeshStandardMaterial({
      color: 0x262b36,
      emissive: 0x45280b,
      emissiveIntensity: 0.6,
      roughness: 0.4,
      metalness: 0.55,
    });
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const key = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.06), keyMat);
        key.position.set((c - 1) * 0.47, -0.56 - r * 0.29, 0.19);
        phoneRig.add(key);
      }
    }

    this.phoneRig = phoneRig;
    group.add(phoneRig);

    // 4 Concentric Signal Oscilloscope Rings + Angled Gyro Arc
    this.signalRings = [];
    for (let i = 0; i < 4; i++) {
      const ringMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xd93025 : 0xe09132,
        transparent: true,
        opacity: 0.52 - i * 0.09,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.85 + i * 0.68, 1.92 + i * 0.68, 56), ringMat);
      ring.position.set(0, 2.0, -0.45 - i * 0.22);
      group.add(ring);
      this.signalRings.push(ring);
    }

    // Charred burning auto-shop rafter beams silhouette glowing beneath phone
    const charredMat = new THREE.MeshStandardMaterial({
      color: 0x151110,
      emissive: 0x70220a,
      emissiveIntensity: 0.75,
      roughness: 0.9,
    });
    [
      [-2.2, -1.6, -2.5, 0.3, 0.22, 0.45],
      [1.8, -1.7, -2.2, -0.35, -0.18, -0.4],
      [0, -1.9, -3.1, 0.15, 0.05, 0.18],
    ].forEach(([bx, by, bz, rx, ry, rz]) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 0.26), charredMat);
      beam.position.set(bx, by, bz);
      beam.rotation.set(rx, ry, rz);
      group.add(beam);
    });

    // 150 Soft Bokeh Fire Embers rising from the arsonized garage
    const emberCount = 150;
    const emberPos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (Math.random() - 0.5) * 11;
      emberPos[i * 3 + 1] = Math.random() * 8.5 - 2.2;
      emberPos[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    this.embers = new THREE.Points(
      emberGeo,
      new THREE.PointsMaterial({
        color: 0xff702e,
        map: this.bokehTex,
        size: 0.3,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    group.add(this.embers);

    this.zone2PhoneLight = new THREE.PointLight(0xe09132, 26, 16, 1.4);
    this.zone2PhoneLight.position.set(0, 2.3, 3.4);
    group.add(this.zone2PhoneLight);

    this.zone2FireLight = new THREE.PointLight(0xff4d1a, 24, 14, 1.5);
    this.zone2FireLight.position.set(0, -1.2, -1.2);
    group.add(this.zone2FireLight);

    this.scene.add(group);
    this.zones[2] = group;
  }

  redrawPhoneLCD(t) {
    if (!this.phoneCtx) return;
    const ctx = this.phoneCtx;
    const active = this.callActive;
    const accent = active ? '#ff3b30' : '#e09132';

    ctx.fillStyle = active ? '#1a0608' : '#110b08';
    ctx.fillRect(0, 0, 256, 280);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 260);

    // Top status bar + signal bars
    ctx.fillStyle = accent;
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    const secs = String(Math.floor(t) % 60).padStart(2, '0');
    ctx.fillText(`02:47:${secs}`, 22, 42);

    for (let b = 0; b < 4; b++) {
      ctx.fillStyle = b < 3 || active ? accent : 'rgba(255,255,255,0.2)';
      ctx.fillRect(198 + b * 10, 40 - (b + 1) * 5, 6, (b + 1) * 5);
    }

    ctx.fillStyle = '#eae2d3';
    ctx.font = 'bold 21px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(active ? 'CREATOR LINK' : 'UNKNOWN CALL', 128, 86);

    ctx.fillStyle = 'rgba(234,226,211,0.65)';
    ctx.font = '15px monospace';
    ctx.fillText(active ? 'ENCRYPTED · LA-04' : 'INCOMING 02:47', 128, 112);

    // Live animated voice waveform bars
    const bars = 15;
    for (let i = 0; i < bars; i++) {
      const freq = active ? 7.5 : 2.6;
      const amp = active ? 46 : 16;
      const h = 10 + Math.abs(Math.sin(t * freq + i * 0.65)) * amp;
      ctx.fillStyle = accent;
      ctx.fillRect(26 + i * 13.8, 184 - h / 2, 8, h);
    }

    ctx.fillStyle = accent;
    ctx.font = 'bold 16px monospace';
    ctx.fillText(active ? '● ADDRESS LOCKED' : '○ PRESS ACCEPT', 128, 248);

    this.phoneLiveTex.needsUpdate = true;
  }

  // =========================================================================
  // ZONE 3: Forensic Calibrated Turntable + 6 Ultra-Detailed 3D Artifacts
  // =========================================================================
  buildZone3Artifacts() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(3), 0, 0);

    const dialTex = createDialTexture();
    const pedSideMat = new THREE.MeshStandardMaterial({ color: 0x151820, metalness: 0.72, roughness: 0.32 });
    const pedTopMat = new THREE.MeshStandardMaterial({ map: dialTex, metalness: 0.4, roughness: 0.45 });

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(2.7, 3.15, 0.44, 48),
      [pedSideMat, pedTopMat, pedSideMat]
    );
    base.position.y = 0.22;
    group.add(base);

    // Lower tier rim
    const subBase = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.45, 0.16, 48), pedSideMat);
    subBase.position.y = 0.08;
    group.add(subBase);

    this.pedestalRingMat = new THREE.MeshBasicMaterial({
      color: CHARACTER_COLORS[0],
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.74, 2.86, 56), this.pedestalRingMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.45;
    group.add(ring);

    // Subtle upward forensic light shaft cone
    this.pedestalConeMat = new THREE.MeshBasicMaterial({
      color: CHARACTER_COLORS[0],
      transparent: true,
      opacity: 0.065,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.65, 4.2, 32, 1, true), this.pedestalConeMat);
    shaft.position.y = 2.55;
    group.add(shaft);

    this.artifactStage = new THREE.Group();
    this.artifactStage.position.set(0, 2.2, 0);
    group.add(this.artifactStage);

    this.artifacts = [];

    // 0: ETHAN — Sculpted Aviator Mechanic Glasses + Spiral Pocket Notepad + Pencil
    const ethanArt = new THREE.Group();
    const metalRimMat = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, metalness: 0.9, roughness: 0.22 });
    const leftLens = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.58, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xe09132, emissive: 0x6b3c08, roughness: 0.1, metalness: 0.88 })
    );
    leftLens.position.set(-0.62, 0.4, 0.36);
    ethanArt.add(leftLens);
    const leftRim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 0.64, 0.09)),
      new THREE.LineBasicMaterial({ color: 0x9aa4b2 })
    );
    leftRim.position.copy(leftLens.position);
    ethanArt.add(leftRim);

    const rightLens = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.58, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.85, metalness: 0.2 })
    );
    rightLens.position.set(0.62, 0.4, 0.36);
    ethanArt.add(rightLens);
    const rightRim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 0.64, 0.09)),
      new THREE.LineBasicMaterial({ color: 0x6d7480 })
    );
    rightRim.position.copy(rightLens.position);
    ethanArt.add(rightRim);

    // Double aviator bridge + temples
    const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.08), metalRimMat);
    bridgeTop.position.set(0, 0.58, 0.36);
    ethanArt.add(bridgeTop);
    const bridgeMid = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.08), metalRimMat);
    bridgeMid.position.set(0, 0.44, 0.36);
    ethanArt.add(bridgeMid);
    [-1.14, 1.14].forEach((tx) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.6), metalRimMat);
      arm.position.set(tx, 0.48, -0.42);
      ethanArt.add(arm);
    });

    // Pocket Notepad with lined paper texture + wire spiral binding + yellow pencil
    const padTex = createNotepadPageTexture();
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.18, 2.25),
      [
        new THREE.MeshStandardMaterial({ color: 0xc9be9f, roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: 0xc9be9f, roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.82 }),
        new THREE.MeshStandardMaterial({ color: 0x241f1a, roughness: 0.7 }),
        new THREE.MeshStandardMaterial({ color: 0xc9be9f, roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: 0xc9be9f, roughness: 0.9 }),
      ]
    );
    pad.position.set(0, -0.74, 0);
    pad.rotation.y = 0.24;
    ethanArt.add(pad);

    // Spiral rings along top of notepad
    for (let s = -3; s <= 3; s++) {
      const spiral = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 12), metalRimMat);
      spiral.position.set(s * 0.22, -0.68, -1.1);
      spiral.rotation.y = Math.PI / 2 + 0.24;
      ethanArt.add(spiral);
    }

    // Yellow pencil resting diagonally on notepad
    const pencil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 1.9, 6),
      new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.5 })
    );
    pencil.rotation.set(Math.PI / 2, 0, -0.45);
    pencil.position.set(0.45, -0.58, 0.15);
    ethanArt.add(pencil);
    this.artifacts.push(ethanArt);

    // 1: CLAIRE — Beveled Medical Trauma Hardcase + Gauze Roll + Vial
    const claireArt = new THREE.Group();
    const caseBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 1.65, 0.86),
      new THREE.MeshStandardMaterial({ color: 0xded9ce, roughness: 0.38, metalness: 0.18 })
    );
    claireArt.add(caseBox);
    const caseBand = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.12, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x38434f, metalness: 0.7, roughness: 0.3 })
    );
    claireArt.add(caseBand);
    [-0.68, 0.68].forEach((lx) => {
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.14), metalRimMat);
      clasp.position.set(lx, 0.82, 0.44);
      claireArt.add(clasp);
    });
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.075, 10, 22, Math.PI), metalRimMat);
    handle.position.set(0, 0.85, 0);
    claireArt.add(handle);
    const crossMat = new THREE.MeshStandardMaterial({ color: 0xc92a2a, emissive: 0x5c1212, roughness: 0.3 });
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.94, 0.1), crossMat);
    crossV.position.z = 0.46;
    claireArt.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.28, 0.1), crossMat);
    crossH.position.z = 0.46;
    claireArt.add(crossH);
    // Gauze bandage roll beside kit
    const gauze = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.62, 18),
      new THREE.MeshStandardMaterial({ color: 0xede7d9, roughness: 0.88 })
    );
    gauze.position.set(1.55, -0.5, 0.35);
    claireArt.add(gauze);
    this.artifacts.push(claireArt);

    // 2: SAM — Engraved 2003 Brushed Aluminum MP3 Player + OLED + Badge
    const samArt = new THREE.Group();
    const mp3Body = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 2.52, 0.38),
      new THREE.MeshStandardMaterial({ color: 0xaab4c0, metalness: 0.9, roughness: 0.24 })
    );
    samArt.add(mp3Body);
    const mp3Screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.26, 0.82),
      new THREE.MeshBasicMaterial({ map: createMp3ScreenTexture() })
    );
    mp3Screen.position.set(0, 0.6, 0.205);
    samArt.add(mp3Screen);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, 0.06, 32),
      new THREE.MeshStandardMaterial({ color: 0x1e242e, metalness: 0.55, roughness: 0.3 })
    );
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(0, -0.5, 0.2);
    samArt.add(wheel);
    const centerBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.09, 24),
      new THREE.MeshStandardMaterial({ color: 0xc5cfd9, metalness: 0.92, roughness: 0.18 })
    );
    centerBtn.rotation.x = Math.PI / 2;
    centerBtn.position.set(0, -0.5, 0.21);
    samArt.add(centerBtn);
    // Headphone plug on top
    const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.36, 10), metalRimMat);
    jack.position.set(-0.45, 1.4, 0);
    samArt.add(jack);
    // Tactical shadow-police shield beside player
    const badge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.44, 0.1, 6),
      new THREE.MeshStandardMaterial({ color: 0x8ea3bd, metalness: 0.92, roughness: 0.22 })
    );
    badge.rotation.x = Math.PI / 2;
    badge.position.set(1.25, -0.45, 0.25);
    badge.rotation.z = -0.2;
    samArt.add(badge);
    this.artifacts.push(samArt);

    // 3: DAVE — Warm Wooden-Framed Glowing Paper Lantern + Protective Rings
    const daveArt = new THREE.Group();
    const lanternCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.86, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffd782,
        emissive: 0xe09132,
        emissiveIntensity: 0.95,
        roughness: 0.28,
      })
    );
    daveArt.add(lanternCore);
    const cage = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.12, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe6ab, wireframe: true, transparent: true, opacity: 0.5 })
    );
    daveArt.add(cage);
    [1.1, -0.8].forEach((rotX, idx) => {
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(1.48 + idx * 0.22, 0.032, 10, 48),
        new THREE.MeshBasicMaterial({ color: 0xe8b959, transparent: true, opacity: 0.72 })
      );
      halo.rotation.set(rotX, idx * 0.6, 0.25);
      daveArt.add(halo);
    });
    this.artifacts.push(daveArt);

    // 4: FATHER — Forged Mechanic Wrench + Brass Ignition Key Ring
    const fatherArt = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x999187, metalness: 0.9, roughness: 0.28 });
    const wrenchShaft = new THREE.Mesh(new THREE.BoxGeometry(0.34, 2.5, 0.16), steelMat);
    wrenchShaft.rotation.z = -0.35;
    fatherArt.add(wrenchShaft);
    const jawTop = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.15, 12, 20, Math.PI * 1.45), steelMat);
    jawTop.position.set(0.48, 1.24, 0);
    jawTop.rotation.z = 0.8;
    fatherArt.add(jawTop);
    const jawBot = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.13, 12, 20, Math.PI * 1.45), steelMat);
    jawBot.position.set(-0.48, -1.2, 0);
    jawBot.rotation.z = -2.3;
    fatherArt.add(jawBot);
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xe0a448, metalness: 0.88, roughness: 0.22 });
    const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 10, 24), brassMat);
    keyRing.position.set(-0.75, 0.45, 0.34);
    fatherArt.add(keyRing);
    const keyBlade = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.96, 0.06), brassMat);
    keyBlade.position.set(-0.75, -0.25, 0.34);
    fatherArt.add(keyBlade);
    const fob = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.68, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x4a2c1b, roughness: 0.78 })
    );
    fob.position.set(-1.12, -0.1, 0.38);
    fob.rotation.z = 0.3;
    fatherArt.add(fob);
    this.artifacts.push(fatherArt);

    // 5: CREATOR — Signalis Obsidian Broadcast Monolith + Triple Gyro Rings
    const creatorArt = new THREE.Group();
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 2.95, 0.44),
      new THREE.MeshStandardMaterial({ color: 0x0d0e13, metalness: 0.82, roughness: 0.22 })
    );
    creatorArt.add(slab);
    const fissure = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 2.45, 0.48),
      new THREE.MeshBasicMaterial({ color: 0xff2b2b })
    );
    creatorArt.add(fissure);
    [0.52, -0.68, 1.15].forEach((tilt, i) => {
      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.52 + i * 0.24, 0.032, 10, 52),
        new THREE.MeshBasicMaterial({
          color: i === 2 ? 0xe09132 : 0xd93025,
          transparent: true,
          opacity: 0.76,
        })
      );
      orbit.rotation.set(tilt, i * 0.7, 0.3);
      creatorArt.add(orbit);
    });
    this.artifacts.push(creatorArt);

    this.artifacts.forEach((art, idx) => {
      art.visible = idx === 0;
      this.artifactStage.add(art);
    });

    this.zone3Spot = new THREE.PointLight(CHARACTER_COLORS[0], 34, 18, 1.4);
    this.zone3Spot.position.set(1.6, 5.0, 3.8);
    group.add(this.zone3Spot);

    this.scene.add(group);
    this.zones[3] = group;
  }

  // =========================================================================
  // ZONE 4: 1993 -> 2010 Chronological Highway Tunnel + Year Signage + Traffic
  // =========================================================================
  buildZone4TimelineTunnel() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(4), 0, 0);

    const roughnessMap = createAsphaltRoughnessTexture();
    const deck = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 52),
      new THREE.MeshStandardMaterial({ color: 0x0c0e14, roughness: 0.2, metalness: 0.65, roughnessMap })
    );
    deck.rotation.x = -Math.PI / 2;
    deck.position.z = -12;
    group.add(deck);

    // Highway center dashes & metal guardrails
    const railMat = new THREE.MeshStandardMaterial({ color: 0x262a34, metalness: 0.7, roughness: 0.4 });
    [-4.3, 4.3].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 48), railMat);
      rail.position.set(rx, 0.5, -12);
      group.add(rail);
    });

    const dashMat = new THREE.MeshBasicMaterial({ color: 0xe09132 });
    for (let z = 6; z >= -32; z -= 2.8) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 1.2), dashMat);
      d.position.set(0, 0.02, z);
      group.add(d);
    }

    // Passing midnight traffic light streaks
    this.trafficStreaks = [];
    for (let i = 0; i < 14; i++) {
      const isLeft = i % 2 === 0;
      const streak = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.08, 2.2),
        new THREE.MeshBasicMaterial({ color: isLeft ? 0xff2b2b : 0xffe4a8 })
      );
      streak.position.set(isLeft ? -2.0 : 2.0, 0.62, 6 - i * 3.1);
      group.add(streak);
      this.trafficStreaks.push({ mesh: streak, dir: isLeft ? -1 : 1, speed: 12 + (i % 4) * 3 });
    }

    // 4 Illuminated Architectural Year Portals with Crisp Glowing Overhead Plaques
    this.timelineGates = [];
    const gateDefs = [
      { z: 0, color: 0xd93025, hex: '#d93025', year: '1993', sub: 'АВТОКАТАСТРОФА · МАСКА' },
      { z: -8.2, color: 0x7d99b8, hex: '#7d99b8', year: '2003', sub: 'УХОД СЭМА · MP3-ПЛЕЕР' },
      { z: -16.4, color: 0xe09132, hex: '#e09132', year: '2006', sub: 'ГИБЕЛЬ ОТЦА · КУРАТОР' },
      { z: -24.6, color: 0x5ea8a7, hex: '#5ea8a7', year: '2010', sub: 'МИНИ-КОМИКС · КЛЭР' },
    ];

    gateDefs.forEach((def, i) => {
      const gate = new THREE.Group();
      gate.position.set(0, 0, def.z);

      const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1b1f29, metalness: 0.65, roughness: 0.42 });
      const leftP = new THREE.Mesh(new THREE.BoxGeometry(0.42, 5.1, 0.46), pillarMat);
      leftP.position.set(-3.3, 2.55, 0);
      gate.add(leftP);

      const rightP = new THREE.Mesh(new THREE.BoxGeometry(0.42, 5.1, 0.46), pillarMat);
      rightP.position.set(3.3, 2.55, 0);
      gate.add(rightP);

      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(7.02, 0.38, 0.46), pillarMat);
      topBeam.position.set(0, 5.1, 0);
      gate.add(topBeam);

      // Overhead Illuminated Highway Year Sign Board
      const signTex = createYearPlaqueTexture(def.year, def.sub, def.hex);
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 1.05, 0.16),
        new THREE.MeshBasicMaterial({ map: signTex })
      );
      signBoard.position.set(0, 4.35, 0.25);
      gate.add(signBoard);

      const stripMat = new THREE.MeshBasicMaterial({
        color: def.color,
        transparent: true,
        opacity: i === 0 ? 0.96 : 0.26,
      });
      const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 4.8, 0.09), stripMat);
      stripL.position.set(-3.04, 2.4, 0.24);
      gate.add(stripL);

      const stripR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 4.8, 0.09), stripMat);
      stripR.position.set(3.04, 2.4, 0.24);
      gate.add(stripR);

      const marker = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({
          color: def.color,
          emissive: def.color,
          emissiveIntensity: 0.75,
          roughness: 0.25,
        })
      );
      marker.position.set(0, 2.15, 0);
      gate.add(marker);

      group.add(gate);
      this.timelineGates.push({ gate, stripMat, marker, z: def.z, color: def.color });
    });

    this.zone4Light = new THREE.PointLight(0xd93025, 30, 24, 1.4);
    this.zone4Light.position.set(0, 3.8, 2.2);
    group.add(this.zone4Light);

    this.scene.add(group);
    this.zones[4] = group;
  }

  // =========================================================================
  // ZONE 5: 8-Floor Brutalist Raid High-Rise + Helicopter Searchlight Cone
  // =========================================================================
  buildZone5RaidTower() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(5), 0, 0);

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.84, metalness: 0.2 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x333845, metalness: 0.78, roughness: 0.36 });

    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(6.6, 7.2, 0.45, 28),
      new THREE.MeshStandardMaterial({ color: 0x0e1016, roughness: 0.35, metalness: 0.5 })
    );
    plaza.position.y = -0.22;
    group.add(plaza);

    this.towerFloors = [];
    const floorHeight = 1.72;

    for (let f = 0; f < 8; f++) {
      const y = f * floorHeight;
      const floorGroup = new THREE.Group();
      floorGroup.position.y = y;

      // Concrete slab + overhanging balcony ledge
      const slab = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.26, 4.6), concreteMat);
      slab.position.y = 0.13;
      floorGroup.add(slab);

      // Balcony steel safety rail along front
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.06, 0.06), railMat);
      railTop.position.set(0, 0.65, 2.26);
      floorGroup.add(railTop);

      // Corner concrete pillars + center mullion
      [
        [-2.7, -2.05],
        [2.7, -2.05],
        [-2.7, 2.05],
        [2.7, 2.05],
        [0, 2.05],
      ].forEach(([px, pz]) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.34, floorHeight, 0.34), concreteMat);
        col.position.set(px, floorHeight / 2, pz);
        floorGroup.add(col);
      });

      // Floor Number Plaque mounted on left concrete pillar
      const badgeTex = createFloorNumberTexture(`0${f}`, STORY_HEX[f]);
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 0.62),
        new THREE.MeshBasicMaterial({ map: badgeTex })
      );
      plaque.position.set(-2.7, floorHeight * 0.56, 2.24);
      floorGroup.add(plaque);

      // Glowing Story Core Interior
      const roomMat = new THREE.MeshStandardMaterial({
        color: STORY_MOOD_COLORS[f],
        emissive: STORY_MOOD_COLORS[f],
        emissiveIntensity: f === 0 ? 1.3 : 0.14,
        transparent: true,
        opacity: f === 0 ? 0.86 : 0.24,
        roughness: 0.28,
      });
      const roomCore = new THREE.Mesh(new THREE.BoxGeometry(4.8, floorHeight - 0.36, 3.4), roomMat);
      roomCore.position.y = floorHeight / 2 + 0.08;
      floorGroup.add(roomCore);

      // Exterior Steel Fire-Escape Landing & Zig-Zag Stairs
      const landing = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 1.3), railMat);
      landing.position.set(3.35, 0.2, 0);
      floorGroup.add(landing);
      const stair = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 0.58), railMat);
      stair.position.set(3.3, floorHeight / 2, 0);
      stair.rotation.z = f % 2 === 0 ? 0.55 : -0.55;
      floorGroup.add(stair);

      group.add(floorGroup);
      this.towerFloors.push({ group: floorGroup, roomMat, y });
    }

    // Detailed Rooftop (Water Tank, HVAC Unit, Comms Mast + Blinking Beacon)
    const roofY = 8 * floorHeight;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.36, 4.8), concreteMat);
    roof.position.y = roofY + 0.18;
    group.add(roof);

    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.25, 14), railMat);
    tank.position.set(1.5, roofY + 1.25, -0.7);
    group.add(tank);
    const tankCap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.45, 14), railMat);
    tankCap.position.set(1.5, roofY + 2.1, -0.7);
    group.add(tankCap);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 3.6, 8), railMat);
    mast.position.set(-1.7, roofY + 1.9, -0.9);
    group.add(mast);
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff2b2b })
    );
    beacon.position.set(-1.7, roofY + 3.75, -0.9);
    group.add(beacon);
    this.blinkingBeacons.push({ mesh: beacon, phase: 2.1 });

    // Sweeping Police Helicopter Searchlight Cone cutting diagonally across tower
    this.heliLightPivot = new THREE.Group();
    this.heliLightPivot.position.set(-7.5, 12.5, 7.5);
    const searchCone = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 16, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xdce8ff,
        transparent: true,
        opacity: 0.065,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    searchCone.rotation.z = -1.05;
    searchCone.rotation.y = 0.4;
    searchCone.position.set(5.5, -3.4, -3.5);
    this.heliLightPivot.add(searchCone);
    group.add(this.heliLightPivot);

    this.zone5Light = new THREE.PointLight(STORY_MOOD_COLORS[0], 34, 20, 1.4);
    this.zone5Light.position.set(0, 1.5, 5.4);
    group.add(this.zone5Light);

    this.scene.add(group);
    this.zones[5] = group;
  }

  // =========================================================================
  // ZONE 6: Detailed Lakeside Park Twilight Bench + LA Palms + Water Shimmer
  // =========================================================================
  buildZone6Lakeside() {
    const group = new THREE.Group();
    group.position.set(this.zoneOriginX(6), 0, 0);

    // Animated Rippling Dark Lake Plane
    const lakeGeo = new THREE.PlaneGeometry(38, 28, 42, 32);
    lakeGeo.rotateX(-Math.PI / 2);
    this.lakeGeo = lakeGeo;
    this.lakeBaseY = Float32Array.from(lakeGeo.attributes.position.array);

    const lakeMat = new THREE.MeshStandardMaterial({ color: 0x0b131e, roughness: 0.14, metalness: 0.82 });
    const lake = new THREE.Mesh(lakeGeo, lakeMat);
    lake.position.set(0, 0, -4);
    group.add(lake);

    // Stone Embankment Promenade + Waterfront Curb + Iron Railing
    const bank = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.72, 5.6),
      new THREE.MeshStandardMaterial({ color: 0x181a21, roughness: 0.84 })
    );
    bank.position.set(0, 0.24, 5.7);
    group.add(bank);

    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.18, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.75 })
    );
    curb.position.set(0, 0.65, 3.05);
    group.add(curb);

    // Multi-slat Wooden & Wrought-Iron Park Bench (Claire & Grandfather's bench)
    const bench = new THREE.Group();
    bench.position.set(-0.4, 0.6, 4.4);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.76 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x15181f, metalness: 0.78, roughness: 0.35 });

    // 3 individual wooden seat slats
    [-0.22, 0, 0.22].forEach((sz) => {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.06, 0.16), woodMat);
      slat.position.set(0, 0.48, sz);
      bench.add(slat);
    });
    // 3 individual wooden backrest slats
    [0.72, 0.9, 1.08].forEach((sy, idx) => {
      const bSlat = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.12, 0.05), woodMat);
      bSlat.position.set(0, sy, 0.28 + idx * 0.035);
      bSlat.rotation.x = -0.18;
      bench.add(bSlat);
    });
    // Iron legs & armrests
    [-1.02, 0, 1.02].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52, 0.58), ironMat);
      leg.position.set(lx, 0.24, 0);
      bench.add(leg);
      if (lx !== 0) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.58), ironMat);
        arm.position.set(lx, 0.72, 0.02);
        bench.add(arm);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 0.07), ironMat);
        post.position.set(lx, 0.58, -0.22);
        bench.add(post);
      }
    });
    group.add(bench);

    // Ornate Vintage Park Lamp with Soft Halo & Volumetric Warm Cone
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 4.9, 10), ironMat);
    lampPole.position.set(-2.55, 3.0, 4.15);
    group.add(lampPole);
    const lampCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.42, 10), ironMat);
    lampCollar.position.set(-2.55, 0.8, 4.15);
    group.add(lampCollar);
    const lampGlobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffd07a })
    );
    lampGlobe.position.set(-2.55, 5.48, 4.15);
    group.add(lampGlobe);

    const lampHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.bokehTex,
        color: 0xffbe59,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
      })
    );
    lampHalo.position.set(-2.55, 5.48, 4.15);
    lampHalo.scale.set(2.8, 2.8, 1);
    group.add(lampHalo);

    const parkCone = new THREE.Mesh(
      new THREE.ConeGeometry(2.8, 5.2, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffc066,
        transparent: true,
        opacity: 0.075,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    parkCone.position.set(-2.55, 2.85, 4.15);
    group.add(parkCone);

    // Iconic California Palm Tree Silhouettes along the LA Lake Shore
    const palmMat = new THREE.MeshStandardMaterial({ color: 0x10141c, roughness: 0.9 });
    [
      [-5.6, 3.6, 5.8, 0.1],
      [4.9, 3.8, 6.4, -0.12],
      [6.4, 2.5, 5.2, -0.06],
    ].forEach(([px, pz, h, lean]) => {
      const palm = new THREE.Group();
      palm.position.set(px, 0.55, pz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, h, 8), palmMat);
      trunk.position.y = h / 2;
      trunk.rotation.z = lean;
      palm.add(trunk);

      const crownX = -Math.sin(lean) * h * 0.5;
      for (let f = 0; f < 6; f++) {
        const a = (f / 6) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 0.28), palmMat);
        frond.position.set(crownX + Math.cos(a) * 0.72, h - 0.1, Math.sin(a) * 0.72);
        frond.rotation.y = -a;
        frond.rotation.z = -0.35;
        palm.add(frond);
      }
      group.add(palm);
    });

    // Distant LA Downtown Skyline Silhouettes + Red Rooftop Beacons
    const skyTex = createFacadeTexture('#f0b65a', '#e09132', 13);
    const farSkyMat = new THREE.MeshStandardMaterial({
      color: 0x111724,
      emissive: 0xffffff,
      emissiveMap: skyTex,
      emissiveIntensity: 0.52,
      roughness: 0.8,
    });
    [-9.5, -6.6, -3.8, -1.0, 2.1, 5.2, 8.6].forEach((bx, idx) => {
      const h = 4.0 + ((idx * 3.1) % 6.8);
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, h, 2.2), farSkyMat);
      b.position.set(bx, h / 2 - 0.1, -15.8);
      group.add(b);
      if (h > 7) {
        const rb = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xff3b30 })
        );
        rb.position.set(bx, h + 0.15, -15.8);
        group.add(rb);
        this.blinkingBeacons.push({ mesh: rb, phase: idx * 0.9 });
      }
    });

    // Soft Floating Golden Dawn Bokeh Motes
    const moteCount = 100;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 15;
      motePos[i * 3 + 1] = 0.6 + Math.random() * 6.5;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 13;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    this.lakeMotes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        color: 0xffd078,
        map: this.bokehTex,
        size: 0.24,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    group.add(this.lakeMotes);

    const parkLight = new THREE.PointLight(0xffb85c, 32, 24, 1.4);
    parkLight.position.set(-2.3, 5.2, 4.2);
    group.add(parkLight);

    const moonLight = new THREE.PointLight(0x527aa6, 18, 30, 1.3);
    moonLight.position.set(4, 7.5, -8);
    group.add(moonLight);

    this.scene.add(group);
    this.zones[6] = group;
  }

  // Public UI State Drivers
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
    if (this.zone2PhoneLight) {
      this.zone2PhoneLight.color.setHex(active ? 0xff332b : 0xe09132);
      this.zone2PhoneLight.intensity = active ? 38 : 26;
    }
  }

  setCharacter(index) {
    this.characterIndex = index;
    this.artifacts.forEach((art, i) => {
      art.visible = i === index;
      if (i === index) art.scale.setScalar(0.55);
    });
    const col = CHARACTER_COLORS[index] || 0xe09132;
    if (this.pedestalRingMat) this.pedestalRingMat.color.setHex(col);
    if (this.pedestalConeMat) this.pedestalConeMat.color.setHex(col);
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
      this.zone4Light.position.z = active.z + 2.4;
    }
    this.updateCameraTargets();
  }

  setStoryFloor(floorIndex) {
    this.storyFloor = floorIndex;
    this.towerFloors.forEach((fl, i) => {
      const isCurrent = i === floorIndex;
      fl.roomMat.emissiveIntensity = isCurrent ? 1.4 : 0.14;
      fl.roomMat.opacity = isCurrent ? 0.88 : 0.22;
    });
    const activeY = floorIndex * 1.72 + 0.9;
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
    const mobileLift = this.inspectMode ? 0 : -1.35;

    switch (this.slideIndex) {
      case 0:
        this.camPosTarget.set(ox + 0.7, 3.2, 11.4);
        this.camLookTarget.set(ox - 0.3, 1.85 + mobileLift, -2.5);
        this.fovTarget = 50;
        this.fogColorTarget.setHex(0x07080c);
        this.keyLight.color.setHex(0xe09132);
        this.rimLight.color.setHex(0xd93025);
        break;

      case 1:
        if (this.cameraMode === 'isometric') {
          this.camPosTarget.set(ox + 7.4, 8.4, 8.8);
          this.camLookTarget.set(ox - 0.2, 0.7 + mobileLift * 0.9, 0.2);
          this.fovTarget = 42;
          this.fogColorTarget.setHex(0x09070a);
        } else {
          this.camPosTarget.set(ox - 0.4, 2.0, 9.8);
          this.camLookTarget.set(ox - 0.2, 1.25 + mobileLift * 0.6, -1.2);
          this.fovTarget = 46;
          this.fogColorTarget.setHex(0x0a0907);
        }
        this.keyLight.color.setHex(this.cameraMode === 'isometric' ? 0xd93025 : 0xe09132);
        this.rimLight.color.setHex(0xe09132);
        break;

      case 2:
        this.camPosTarget.set(ox + 0.45, 2.35, 6.9);
        this.camLookTarget.set(ox, 1.9 + mobileLift * 0.75, 0);
        this.fovTarget = 46;
        this.fogColorTarget.setHex(0x0d0607);
        this.keyLight.color.setHex(0xd93025);
        this.rimLight.color.setHex(0xe86a2c);
        break;

      case 3:
        this.camPosTarget.set(ox, 3.15, 7.0);
        this.camLookTarget.set(ox, 2.05 + mobileLift * 0.75, 0);
        this.fovTarget = 44;
        this.fogColorTarget.setHex(0x07090d);
        this.keyLight.color.setHex(CHARACTER_COLORS[this.characterIndex] || 0xe09132);
        this.rimLight.color.setHex(0x4b5c74);
        break;

      case 4: {
        const targetZ = this.timelineGates[this.timelineIndex]?.z ?? 0;
        this.camPosTarget.set(ox, 2.9, targetZ + 7.4);
        this.camLookTarget.set(ox, 2.4 + mobileLift * 0.72, targetZ - 3.5);
        this.fovTarget = 52;
        this.fogColorTarget.setHex(0x06080c);
        this.keyLight.color.setHex(this.timelineGates[this.timelineIndex]?.color || 0xe09132);
        this.rimLight.color.setHex(0xd93025);
        break;
      }

      case 5: {
        const floorY = this.storyFloor * 1.72 + 0.95;
        this.camPosTarget.set(ox + 4.5, floorY + 1.85, 9.7);
        this.camLookTarget.set(ox, floorY + mobileLift * 0.85, 0);
        this.fovTarget = 46;
        this.fogColorTarget.setHex(0x080709);
        this.keyLight.color.setHex(STORY_MOOD_COLORS[this.storyFloor] || 0xd93025);
        this.rimLight.color.setHex(0xe09132);
        break;
      }

      case 6:
        this.camPosTarget.set(ox + 2.4, 3.3, 11.4);
        this.camLookTarget.set(ox - 0.7, 1.0 + mobileLift * 1.15, 0.8);
        this.fovTarget = 48;
        this.fogColorTarget.setHex(0x090d15);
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
      const maxAngle = this.inspectMode ? 2.4 : 0.78;
      this.dragTargetX = THREE.MathUtils.clamp(this.dragTargetX + dx * sensitivity, -maxAngle, maxAngle);
      this.dragTargetY = THREE.MathUtils.clamp(this.dragTargetY + dy * sensitivity * 0.65, -0.55, 0.55);
    };

    const onPointerUp = () => {
      dragging = false;
      if (!this.inspectMode) {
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
      if (this.isVisible) this.clock.getDelta();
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

    this.camPosCurrent.lerp(this.camPosTarget, damp);
    this.camLookCurrent.lerp(this.camLookTarget, damp);

    this.transitPulse = Math.max(0, this.transitPulse - dt * 2.2);
    const dynamicFov = this.fovTarget + Math.sin(this.transitPulse * Math.PI) * 7.5;
    this.fovCurrent = THREE.MathUtils.lerp(this.fovCurrent, dynamicFov, damp);
    this.camera.fov = this.fovCurrent;
    this.camera.updateProjectionMatrix();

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

    const activeX = this.camLookCurrent.x;
    this.keyLight.position.set(activeX + 3.5, this.camLookCurrent.y + 6.2, this.camLookCurrent.z + 5.5);
    this.rimLight.position.set(activeX - 5.2, this.camLookCurrent.y + 3.8, this.camLookCurrent.z - 4.5);

    this.fogColorCurrent.lerp(this.fogColorTarget, damp);
    this.scene.fog.color.copy(this.fogColorCurrent);
    this.scene.background.copy(this.fogColorCurrent);

    // Blinking red aviation / notification beacons
    this.blinkingBeacons.forEach((b) => {
      b.mesh.visible = Math.sin(t * 3.2 + b.phase) > -0.15;
    });

    // Rain streaks
    if (this.rainLines) {
      const showRain = this.slideIndex !== 6;
      this.rainLines.visible = showRain;
      if (showRain) {
        this.rainLines.position.set(this.camLookCurrent.x, this.camLookCurrent.y - 2, this.camLookCurrent.z);
        const pos = this.rainLines.geometry.attributes.position.array;
        const speed = this.slideIndex === 2 ? 12 : 16.5;
        for (let i = 0; i < this.rainSeeds.length / 3; i++) {
          this.rainSeeds[i * 3 + 1] -= dt * speed;
          if (this.rainSeeds[i * 3 + 1] < -5) this.rainSeeds[i * 3 + 1] = 15;
          const x = this.rainSeeds[i * 3];
          const y = this.rainSeeds[i * 3 + 1];
          const z = this.rainSeeds[i * 3 + 2];
          const idx = i * 6;
          pos[idx] = x;
          pos[idx + 1] = y;
          pos[idx + 2] = z;
          pos[idx + 3] = x - 0.06;
          pos[idx + 4] = y - 0.82;
          pos[idx + 5] = z;
        }
        this.rainLines.geometry.attributes.position.needsUpdate = true;
      }
    }

    // Zone 0 Taxi idle vibration & rising manhole steam
    if (this.zone0Taxi && this.slideIndex === 0) {
      this.zone0Taxi.position.y = 0.14 + Math.sin(t * 9.5) * 0.008;
    }
    if (this.streetSteam && this.slideIndex === 0) {
      const sPos = this.streetSteam.geometry.attributes.position.array;
      for (let i = 0; i < sPos.length; i += 3) {
        sPos[i + 1] += dt * 0.68;
        sPos[i] += Math.sin(t * 1.4 + i) * dt * 0.14;
        if (sPos[i + 1] > 3.5) {
          sPos[i + 1] = 0.1;
          sPos[i] = 1.9 + (Math.random() - 0.5) * 0.45;
        }
      }
      this.streetSteam.geometry.attributes.position.needsUpdate = true;
    }

    // Zone 1 Tactical vision cones & grid fade
    if (this.visionCones && this.slideIndex === 1) {
      const coneTargetOpacity = this.cameraMode === 'isometric' ? 0.28 : 0.06;
      const gridTarget = this.cameraMode === 'isometric' ? 0.3 : 0.03;
      this.tacticalGrid.material.opacity = THREE.MathUtils.lerp(
        this.tacticalGrid.material.opacity,
        gridTarget,
        damp
      );
      this.visionCones.forEach((item, idx) => {
        item.group.rotation.y = item.baseRot + Math.sin(t * (1.1 + idx * 0.35)) * 0.55;
        item.wedge.material.opacity = THREE.MathUtils.lerp(item.wedge.material.opacity, coneTargetOpacity, damp);
        item.laser.material.opacity = THREE.MathUtils.lerp(
          item.laser.material.opacity,
          this.cameraMode === 'isometric' ? 0.72 : 0.15,
          damp
        );
      });
    }

    // Zone 2 Live Phone LCD, Signal Rings, Fire Flicker & Embers
    if (this.slideIndex === 2) {
      this.redrawPhoneLCD(t);
      if (this.phoneRig) {
        const vib = this.callActive ? Math.sin(t * 28) * 0.018 : Math.sin(t * 22) * 0.024;
        this.phoneRig.rotation.y = Math.sin(t * 0.75) * 0.3 + vib;
        this.phoneRig.rotation.z = Math.cos(t * 0.6) * 0.05;
        this.phoneRig.position.y = 2.0 + Math.sin(t * 1.4) * 0.12;
      }
      if (this.zone2FireLight) {
        this.zone2FireLight.intensity = 22 + Math.sin(t * 14) * 5 + Math.cos(t * 23) * 3;
      }
      if (this.signalRings) {
        this.signalRings.forEach((ring, i) => {
          const pulseSpeed = this.callActive ? 3.2 : 1.2;
          const s = 0.92 + ((t * pulseSpeed + i * 0.35) % 1.4) * (this.callActive ? 0.45 : 0.18);
          ring.scale.setScalar(s);
          ring.rotation.z = t * (i % 2 === 0 ? 0.25 : -0.2);
        });
      }
      if (this.embers) {
        const ePos = this.embers.geometry.attributes.position.array;
        for (let i = 0; i < ePos.length; i += 3) {
          ePos[i + 1] += dt * (1.35 + (i % 5) * 0.25);
          ePos[i] += Math.sin(t * 2.2 + i) * dt * 0.28;
          if (ePos[i + 1] > 6.6) ePos[i + 1] = -2.1;
        }
        this.embers.geometry.attributes.position.needsUpdate = true;
      }
    }

    // Zone 3 Character Artifact Pedestal
    if (this.artifactStage && this.slideIndex === 3) {
      this.artifactStage.rotation.y = t * 0.55;
      this.artifactStage.position.y = 2.2 + Math.sin(t * 1.6) * 0.09;
      const activeArt = this.artifacts[this.characterIndex];
      if (activeArt) {
        const nextScale = THREE.MathUtils.lerp(activeArt.scale.x, 1, 1 - Math.exp(-8 * dt));
        activeArt.scale.setScalar(nextScale);
      }
    }

    // Zone 4 Timeline Highway Traffic Streaks & Crystal Markers
    if (this.slideIndex === 4) {
      this.timelineGates.forEach((g, i) => {
        g.marker.rotation.y = t * 0.9 + i;
        g.marker.rotation.x = t * 0.45;
      });
      this.trafficStreaks.forEach((st) => {
        st.mesh.position.z += st.dir * st.speed * dt;
        if (st.mesh.position.z < -34) st.mesh.position.z = 8;
        if (st.mesh.position.z > 9) st.mesh.position.z = -33;
      });
    }

    // Zone 5 High-Rise Raid Strobe & Sweeping Helicopter Searchlight
    if (this.slideIndex === 5) {
      if (this.heliLightPivot) {
        this.heliLightPivot.rotation.y = Math.sin(t * 0.65) * 0.42;
        this.heliLightPivot.rotation.x = Math.cos(t * 0.48) * 0.14;
      }
      if (this.towerFloors && (this.storyFloor === 4 || this.storyFloor === 5)) {
        this.towerFloors[this.storyFloor].roomMat.emissiveIntensity = 1.05 + Math.sin(t * 6.5) * 0.38;
      }
    }

    // Zone 6 Rippling Twilight Lake & Dawn Motes
    if (this.slideIndex === 6) {
      if (this.lakeGeo) {
        const pos = this.lakeGeo.attributes.position.array;
        for (let i = 0; i < pos.length; i += 3) {
          const x = this.lakeBaseY[i];
          const z = this.lakeBaseY[i + 2];
          pos[i + 1] = Math.sin(x * 0.45 + t * 1.1) * 0.06 + Math.cos(z * 0.55 + t * 0.9) * 0.048;
        }
        this.lakeGeo.attributes.position.needsUpdate = true;
      }
      if (this.lakeMotes) this.lakeMotes.rotation.y = t * 0.045;
    }

    this.renderer.render(this.scene, this.camera);
  };

  start() {
    if (!this.rafId) this.animate();
  }
}
