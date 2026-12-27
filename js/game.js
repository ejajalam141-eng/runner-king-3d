// RUNNER KING 3D - Complete Upgraded Three.js Endless Runner Engine
(function () {
  'use strict';

  // --- Constants ---
  const LANE_X = [-3.2, 0, 3.2];
  const BASE_SPEED = 24;
  const MAX_SPEED = 52;
  const GRAVITY = -46;
  const JUMP_VEL = 17.5;
  const DOUBLE_JUMP_VEL = 16.0;
  const SLIDE_DURATION = 0.72;
  const TRAIN_HEIGHT = 3.35;
  const TRAIN_WIDTH = 2.65;
  const CHUNK_LENGTH = 36;
  const NUM_CHUNKS = 7;

  // --- Game State ---
  let state = 'MENU'; // MENU | PLAYING | PAUSED | GAMEOVER | PREVIEW
  let previewMode = 'none'; // none | char | board | train
  let score = 0;
  let coins = 0;
  let diamonds = 0;
  let multiplier = 1;
  let coinCombo = 0;
  let comboTimer = 0;
  let speed = BASE_SPEED;
  let distance = 0;
  let elapsed = 0;
  let screenShake = 0;

  // Player state
  let currentLane = 1;
  let targetX = LANE_X[1];
  let playerX = 0;
  let playerY = 0;
  let velY = 0;
  let isGrounded = true;
  let jumpCount = 0;
  let isSliding = false;
  let slideTimer = 0;
  let spinAngle = 0;
  let stumbleTimer = 0;
  let invulnTimer = 0;
  let groundHeight = 0;
  let hoverActive = false;
  let hoverTimer = 0;
  let lastTapTime = 0;

  // Police chase state
  let policeDist = 11.5;
  let policeTargetDist = 11.5;

  // Spawner state
  let nextSpawnZ = -48;
  let waveCount = 0;

  // DOM Elements
  const canvas = document.getElementById('game-canvas');
  const hud = document.getElementById('hud');
  const hudScore = document.getElementById('hud-score');
  const hudCoins = document.getElementById('hud-coins');
  const hudDiamonds = document.getElementById('hud-diamonds');
  const hudMultiplier = document.getElementById('hud-multiplier');
  const hudBoardBtn = document.getElementById('btn-board');
  const hudBoardCount = document.getElementById('hud-board-count');
  const policeWarning = document.getElementById('police-warning');

  const menuOverlay = document.getElementById('menu-overlay');
  const pauseOverlay = document.getElementById('pause-overlay');
  const gameoverOverlay = document.getElementById('gameover-overlay');

  const pauseScore = document.getElementById('pause-score');
  const pauseCoins = document.getElementById('pause-coins');
  const pauseDiamonds = document.getElementById('pause-diamonds');
  const gameoverScore = document.getElementById('gameover-score');
  const gameoverCoins = document.getElementById('gameover-coins');
  const gameoverDiamonds = document.getElementById('gameover-diamonds');
  const gameoverBest = document.getElementById('gameover-best');
  const gameoverReason = document.getElementById('gameover-reason');

  const btnPlay = document.getElementById('btn-play');
  const btnPause = document.getElementById('btn-pause');
  const btnResume = document.getElementById('btn-resume');
  const btnPauseRestart = document.getElementById('btn-pause-restart');
  const btnPauseMenu = document.getElementById('btn-pause-menu');
  const btnRestart = document.getElementById('btn-restart');
  const btnMenu = document.getElementById('btn-menu');
  const btnMusic = document.getElementById('btn-music');
  const btnSfx = document.getElementById('btn-sfx');

  // --- Three.js Setup (Optimized for Android phones) ---
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: window.devicePixelRatio <= 2,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x64b5f6);
  scene.fog = new THREE.FogExp2(0x90caf9, 0.0085);

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 220);
  camera.position.set(0, 6.2, 11.5);
  camera.lookAt(0, 2.2, -12);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xe1f5fe, 0x5d4037, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff8e1, 1.35);
  sunLight.position.set(18, 34, 16);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 110;
  sunLight.shadow.camera.left = -22;
  sunLight.shadow.camera.right = 22;
  sunLight.shadow.camera.top = 28;
  sunLight.shadow.camera.bottom = -28;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(6, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff59d, fog: false })
  );
  sunMesh.position.set(35, 58, -140);
  scene.add(sunMesh);

  // --- Shared Materials & Geometries ---
  const matRail = new THREE.MeshStandardMaterial({ color: 0xb0bec5, metalness: 0.75, roughness: 0.35 });
  const matSleeper = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.95 });
  const matBallast = new THREE.MeshStandardMaterial({ color: 0x78909c, roughness: 0.98 });
  const matSidewalk = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, roughness: 0.85 });
  const matCurb = new THREE.MeshStandardMaterial({ color: 0xffe082, roughness: 0.7 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.8 });
  const matGlass = new THREE.MeshStandardMaterial({ color: 0x4fc3f7, metalness: 0.6, roughness: 0.15 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.85, roughness: 0.2, emissive: 0xff8f00, emissiveIntensity: 0.25 });
  const matDiamond = new THREE.MeshStandardMaterial({ color: 0x00e5ff, metalness: 0.4, roughness: 0.1, emissive: 0x00b0ff, emissiveIntensity: 0.55 });
  const matBarrierRed = new THREE.MeshStandardMaterial({ color: 0xef5350, roughness: 0.5 });
  const matBarrierWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  const matBarrierYellow = new THREE.MeshStandardMaterial({ color: 0xffca28, roughness: 0.45 });
  const matRamp = new THREE.MeshStandardMaterial({ color: 0xffa726, roughness: 0.55 });
  const matTunnelWall = new THREE.MeshStandardMaterial({ color: 0x455a64, roughness: 0.9 });
  const matTunnelTrim = new THREE.MeshStandardMaterial({ color: 0xffb300, roughness: 0.5 });

  const BUILDING_COLORS = [0xff8a65, 0x4db6ac, 0x64b5f6, 0xffd54f, 0xba68c8, 0x81c784, 0xf06292, 0xe0e0e0];

  const coinGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.14, 14);
  coinGeo.rotateZ(Math.PI / 2);
  const diamondGeo = new THREE.OctahedronGeometry(0.55, 0);

  // --- Character Builders ---
  function createRunnerCharacter(spec) {
    const c = spec || window.RKStore.getChar();
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const matSkin = new THREE.MeshStandardMaterial({ color: c.skin, roughness: 0.65 });
    const matJacket = new THREE.MeshStandardMaterial({ color: c.jacket, roughness: 0.5 });
    const matTrim = new THREE.MeshStandardMaterial({ color: c.trim, roughness: 0.4 });
    const matPants = new THREE.MeshStandardMaterial({ color: c.pants, roughness: 0.6 });
    const matShoe = new THREE.MeshStandardMaterial({ color: c.shoe, roughness: 0.4 });
    const matHair = new THREE.MeshStandardMaterial({ color: c.hair, roughness: 0.8 });
    const matBackpack = new THREE.MeshStandardMaterial({ color: c.pack, roughness: 0.45 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.46), matJacket);
    torso.position.y = 1.48;
    torso.castShadow = true;
    body.add(torso);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.16, 0.48), matTrim);
    stripe.position.y = 1.38;
    body.add(stripe);

    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.28), matBackpack);
    pack.position.set(0, 1.5, 0.34);
    pack.castShadow = true;
    body.add(pack);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.56), matSkin);
    head.position.y = 2.28;
    head.castShadow = true;
    body.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.58), matHair);
    hair.position.set(0, 2.52, 0.02);
    body.add(hair);

    // Hat / Crown / Accessory by character design
    if (c.hat === 'crown') {
      const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.29, 0.2, 6), matGold);
      crownBase.position.y = 2.68;
      body.add(crownBase);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 4), matGold);
        spike.position.set(Math.cos(a) * 0.22, 2.84, Math.sin(a) * 0.22);
        body.add(spike);
      }
    } else if (c.hat === 'cap') {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.62), matJacket);
      cap.position.y = 2.64;
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 0.28), matTrim);
      brim.position.set(0, 2.56, -0.36);
      body.add(cap, brim);
    } else if (c.hat === 'visor') {
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.26), new THREE.MeshBasicMaterial({ color: c.trim }));
      visor.position.set(0, 2.32, -0.28);
      body.add(visor);
    } else if (c.hat === 'helmet') {
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), matJacket);
      helm.position.set(0, 2.42, 0);
      body.add(helm);
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.16), matGlass);
      shield.position.set(0, 2.34, -0.3);
      body.add(shield);
    } else if (c.hat === 'headband' || c.hat === 'bandana') {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.13, 0.6), matTrim);
      band.position.y = 2.48;
      body.add(band);
    } else if (c.hat === 'beanie') {
      const beanie = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.28, 8), matTrim);
      beanie.position.y = 2.68;
      body.add(beanie);
    }

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), eyeMat);
    leftEye.position.set(-0.14, 2.3, -0.29);
    const rightEye = leftEye.clone();
    rightEye.position.x = 0.14;
    body.add(leftEye, rightEye);

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.52, 1.82, 0);
    const armMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.24), matJacket);
    armMeshL.position.y = -0.32;
    armMeshL.castShadow = true;
    leftArm.add(armMeshL);
    const handL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), matSkin);
    handL.position.y = -0.72;
    leftArm.add(handL);
    body.add(leftArm);

    const rightArm = leftArm.clone();
    rightArm.position.x = 0.52;
    body.add(rightArm);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.2, 1.0, 0);
    const legMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.78, 0.28), matPants);
    legMeshL.position.y = -0.38;
    legMeshL.castShadow = true;
    leftLeg.add(legMeshL);
    const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.44), matShoe);
    shoeL.position.set(0, -0.84, -0.07);
    shoeL.castShadow = true;
    leftLeg.add(shoeL);
    body.add(leftLeg);

    const rightLeg = leftLeg.clone();
    rightLeg.position.x = 0.2;
    body.add(rightLeg);

    return { root, body, leftArm, rightArm, leftLeg, rightLeg, anim: c.anim || 'hero' };
  }

  function createHoverboardMesh(spec) {
    const b = spec || window.RKStore.getBoard();
    const g = new THREE.Group();
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.16, 2.35),
      new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.35, metalness: 0.4 })
    );
    deck.castShadow = true;
    g.add(deck);
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.18, 1.9),
      new THREE.MeshStandardMaterial({ color: b.accent, roughness: 0.3 })
    );
    g.add(stripe);
    const glow = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.08, 2.42),
      new THREE.MeshBasicMaterial({ color: b.glow, transparent: true, opacity: 0.75 })
    );
    glow.position.y = -0.1;
    g.add(glow);
    return g;
  }

  function createPoliceCharacter() {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const matSkin = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 });
    const matUniform = new THREE.MeshStandardMaterial({ color: 0x0d47a1, roughness: 0.55 });
    const matPants = new THREE.MeshStandardMaterial({ color: 0x102027, roughness: 0.65 });
    const matBadge = new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.8, roughness: 0.2 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.0, 0.52), matUniform);
    torso.position.y = 1.5;
    torso.castShadow = true;
    body.add(torso);

    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.05), matBadge);
    badge.position.set(-0.2, 1.68, -0.27);
    body.add(badge);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.56, 0.56), matSkin);
    head.position.y = 2.3;
    head.castShadow = true;
    body.add(head);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.24, 0.66), matUniform);
    cap.position.set(0, 2.66, -0.02);
    body.add(cap);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, 0.26), matPants);
    visor.position.set(0, 2.56, -0.36);
    body.add(visor);

    const redLight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff1744 }));
    redLight.position.set(-0.46, 2.02, 0);
    const blueLight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0x2979ff }));
    blueLight.position.set(0.46, 2.02, 0);
    body.add(redLight, blueLight);

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.58, 1.85, 0);
    const aMesh = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 0.26), matUniform);
    aMesh.position.y = -0.32;
    leftArm.add(aMesh);
    body.add(leftArm);

    const rightArm = leftArm.clone();
    rightArm.position.x = 0.58;
    body.add(rightArm);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.22, 1.0, 0);
    const lMesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.82, 0.3), matPants);
    lMesh.position.y = -0.4;
    leftLeg.add(lMesh);
    body.add(leftLeg);

    const rightLeg = leftLeg.clone();
    rightLeg.position.x = 0.22;
    body.add(rightLeg);

    return { root, body, leftArm, rightArm, leftLeg, rightLeg, redLight, blueLight };
  }

  let player = createRunnerCharacter();
  scene.add(player.root);

  let hoverboardMesh = createHoverboardMesh();
  hoverboardMesh.position.y = 0.25;
  hoverboardMesh.visible = false;
  player.root.add(hoverboardMesh);

  let trainPreviewMesh = null;

  const police = createPoliceCharacter();
  police.root.position.set(0, 0, policeDist);
  scene.add(police.root);

  function rebuildPlayer() {
    const pos = player.root.position.clone();
    scene.remove(player.root);
    player = createRunnerCharacter(window.RKStore.getChar());
    player.root.position.copy(pos);
    hoverboardMesh = createHoverboardMesh(window.RKStore.getBoard());
    hoverboardMesh.position.y = 0.25;
    hoverboardMesh.visible = hoverActive || previewMode === 'board';
    player.root.add(hoverboardMesh);
    scene.add(player.root);
  }

  function applyEventTheme() {
    const ev = window.RKStore.getEvent();
    scene.background.setHex(ev.sky);
    scene.fog.color.setHex(ev.fog);
    sunMesh.material.color.setHex(ev.sun);
    matBallast.color.setHex(ev.bed);
  }

  function updateTrainPreview() {
    if (trainPreviewMesh) {
      scene.remove(trainPreviewMesh);
      trainPreviewMesh = null;
    }
    if (previewMode === 'train') {
      const paint = window.RKStore.getPaint();
      const { group } = createTrainMesh(1, paint.colors[0], true);
      group.position.set(0, 0, -2);
      trainPreviewMesh = group;
      scene.add(trainPreviewMesh);
    }
  }

  // --- Environment Chunk Builder ---
  const chunks = [];
  const clouds = [];

  function createClouds() {
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      const n = 2 + Math.floor(Math.random() * 2);
      for (let j = 0; j < n; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.5 + Math.random() * 2, 10, 8), cloudMat);
        puff.position.set(j * 2.8, Math.random() * 1.1, Math.random() * 1.4);
        puff.scale.y = 0.58;
        g.add(puff);
      }
      g.position.set((Math.random() - 0.5) * 110, 26 + Math.random() * 16, -20 - i * 16);
      scene.add(g);
      clouds.push(g);
    }
  }
  createClouds();

  function createChunk(zPos) {
    const group = new THREE.Group();
    group.position.z = zPos;

    const bed = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.4, CHUNK_LENGTH), matBallast);
    bed.position.y = -0.2;
    bed.receiveShadow = true;
    group.add(bed);

    const sleeperGeo = new THREE.BoxGeometry(2.2, 0.12, 0.34);
    for (let l = 0; l < 3; l++) {
      const lx = LANE_X[l];
      const railL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, CHUNK_LENGTH), matRail);
      railL.position.set(lx - 0.72, 0.06, 0);
      const railR = railL.clone();
      railR.position.x = lx + 0.72;
      group.add(railL, railR);

      for (let s = -CHUNK_LENGTH / 2 + 1; s < CHUNK_LENGTH / 2; s += 2.2) {
        const sleeper = new THREE.Mesh(sleeperGeo, matSleeper);
        sleeper.position.set(lx, 0.01, s);
        sleeper.receiveShadow = true;
        group.add(sleeper);
      }
    }

    for (const side of [-1, 1]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.5, CHUNK_LENGTH), matSidewalk);
      sw.position.set(side * 9.0, -0.05, 0);
      sw.receiveShadow = true;
      group.add(sw);

      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, CHUNK_LENGTH), matCurb);
      curb.position.set(side * 5.85, -0.02, 0);
      group.add(curb);

      let bz = -CHUNK_LENGTH / 2 + 4;
      while (bz < CHUNK_LENGTH / 2 - 2) {
        const bw = 5 + Math.random() * 3.5;
        const bd = 7 + Math.random() * 4.5;
        const bh = 8 + Math.random() * 18;
        const bColor = BUILDING_COLORS[Math.floor(Math.random() * BUILDING_COLORS.length)];
        const bMat = new THREE.MeshStandardMaterial({ color: bColor, roughness: 0.75 });
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bMat);
        bldg.position.set(side * (12.8 + bw * 0.4), bh / 2 - 0.1, bz);
        bldg.castShadow = true;
        bldg.receiveShadow = true;
        group.add(bldg);

        const winMat = new THREE.MeshStandardMaterial({ color: 0xe3f2fd, roughness: 0.25, metalness: 0.4 });
        const rows = Math.min(5, Math.floor(bh / 3.4));
        for (let r = 0; r < rows; r++) {
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, bd * 0.74), winMat);
          strip.position.set(side * (12.8 + bw * 0.4 - side * (bw / 2 + 0.02)), 2.5 + r * 3.1, bz);
          group.add(strip);
        }

        if (Math.random() < 0.65) {
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 2.2, 6), matSleeper);
          trunk.position.set(side * 7.2, 1.1, bz + (Math.random() - 0.5) * 3);
          const crown = new THREE.Mesh(
            new THREE.DodecahedronGeometry(1.35, 0),
            new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.85 })
          );
          crown.position.set(trunk.position.x, 2.8, trunk.position.z);
          crown.castShadow = true;
          group.add(trunk, crown);
        }

        bz += bd + 2.2;
      }

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 6.2, 6), matDark);
      pole.position.set(side * 6.3, 3.1, 0);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.14), matDark);
      arm.position.set(side * 5.7, 6.1, 0);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 0.3), new THREE.MeshBasicMaterial({ color: 0xfff59d }));
      lamp.position.set(side * 5.15, 5.95, 0);
      group.add(pole, arm, lamp);
    }

    const gantryL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7.6, 0.35), matDark);
    gantryL.position.set(-5.9, 3.8, -CHUNK_LENGTH / 2 + 2);
    const gantryR = gantryL.clone();
    gantryR.position.x = 5.9;
    const gantryTop = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.35, 0.35), matDark);
    gantryTop.position.set(0, 7.6, -CHUNK_LENGTH / 2 + 2);
    group.add(gantryL, gantryR, gantryTop);

    scene.add(group);
    return group;
  }

  for (let i = 0; i < NUM_CHUNKS; i++) {
    chunks.push(createChunk(18 - i * CHUNK_LENGTH));
  }

  // --- Dynamic Entities ---
  const obstacles = [];
  const collectibles = [];
  const particles = [];

  function spawnParticles(pos, color, count = 10) {
    const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      scene.add(m);
      particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 9,
        vy: 3 + Math.random() * 7,
        vz: (Math.random() - 0.5) * 9,
        life: 0.45 + Math.random() * 0.25
      });
    }
  }

  function createTrainMesh(coaches, colorHex, withHeadlight = true) {
    const model = window.RKStore.getTrain();
    const group = new THREE.Group();
    const coachLen = model.coachLen || 10.5;
    const gap = 0.7;
    const totalLen = coaches * coachLen + (coaches - 1) * gap;
    const matBody = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.42, metalness: 0.15 });
    const matRoof = new THREE.MeshStandardMaterial({ color: model.roofColor, roughness: 0.55 });
    const matStripe = new THREE.MeshStandardMaterial({ color: model.stripeColor, roughness: 0.4 });

    for (let c = 0; c < coaches; c++) {
      const cz = -totalLen / 2 + coachLen / 2 + c * (coachLen + gap);
      const body = new THREE.Mesh(new THREE.BoxGeometry(TRAIN_WIDTH, TRAIN_HEIGHT - 0.55, coachLen), matBody);
      body.position.set(0, 0.55 + (TRAIN_HEIGHT - 0.55) / 2, cz);
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(TRAIN_WIDTH + 0.04, 0.24, coachLen + 0.02), matStripe);
      stripe.position.set(0, 1.55, cz);
      group.add(stripe);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(TRAIN_WIDTH - 0.1, 0.26, coachLen - 0.1), matRoof);
      roof.position.set(0, TRAIN_HEIGHT - 0.13, cz);
      roof.receiveShadow = true;
      group.add(roof);

      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 1.6), matDark);
      ac.position.set(0, TRAIN_HEIGHT + 0.08, cz);
      group.add(ac);

      for (let w = -3.4; w <= 3.4; w += 2.25) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(TRAIN_WIDTH + 0.06, 0.85, 1.55), matGlass);
        win.position.set(0, 2.25, cz + w);
        group.add(win);
      }

      const bogie = new THREE.Mesh(new THREE.BoxGeometry(TRAIN_WIDTH - 0.45, 0.55, coachLen - 0.8), matDark);
      bogie.position.set(0, 0.275, cz);
      group.add(bogie);
    }

    if (withHeadlight) {
      const frontZ = totalLen / 2 + 0.03;
      const wind = new THREE.Mesh(new THREE.BoxGeometry(TRAIN_WIDTH - 0.45, 1.05, 0.08), matGlass);
      wind.position.set(0, 2.35, frontZ);
      group.add(wind);

      const lightMat = new THREE.MeshBasicMaterial({ color: 0xffff8d });
      const l1 = new THREE.Mesh(new THREE.CircleGeometry(0.24, 10), lightMat);
      l1.position.set(-0.75, 1.15, frontZ + 0.02);
      const l2 = l1.clone();
      l2.position.x = 0.75;
      group.add(l1, l2);
    }

    return { group, totalLen };
  }

  function spawnTrain(lane, zCenter, coaches = 2, moving = true, withRamp = false) {
    const paint = window.RKStore.getPaint();
    const color = paint.colors[Math.floor(Math.random() * paint.colors.length)];
    const { group, totalLen } = createTrainMesh(coaches, color, moving);
    group.position.set(LANE_X[lane], 0, zCenter);
    scene.add(group);

    obstacles.push({
      type: 'train',
      lane,
      mesh: group,
      halfLen: totalLen / 2,
      halfW: TRAIN_WIDTH / 2,
      height: TRAIN_HEIGHT,
      extraSpeed: moving ? 8 + Math.random() * 6 : 0,
      hit: false
    });

    if (withRamp && !moving) {
      const rampLen = 7.5;
      const rampGroup = new THREE.Group();
      const rampGeo = new THREE.BoxGeometry(TRAIN_WIDTH - 0.1, 0.25, rampLen);
      const slopeAngle = Math.atan2(TRAIN_HEIGHT, rampLen);
      const rampMesh = new THREE.Mesh(rampGeo, matRamp);
      rampMesh.rotation.x = slopeAngle;
      rampMesh.position.set(0, TRAIN_HEIGHT / 2 - 0.1, 0);
      rampMesh.castShadow = true;
      rampMesh.receiveShadow = true;
      rampGroup.add(rampMesh);

      for (let i = -2; i <= 2; i++) {
        const s = new THREE.Mesh(new THREE.BoxGeometry(TRAIN_WIDTH - 0.4, 0.27, 0.35), matBarrierWhite);
        s.rotation.x = slopeAngle;
        const frac = (i + 2.5) / 5;
        s.position.set(0, frac * TRAIN_HEIGHT - 0.08, (0.5 - frac) * rampLen);
        rampGroup.add(s);
      }

      const rampZ = zCenter + totalLen / 2 + rampLen / 2 - 0.2;
      rampGroup.position.set(LANE_X[lane], 0, rampZ);
      scene.add(rampGroup);

      obstacles.push({
        type: 'ramp',
        lane,
        mesh: rampGroup,
        halfLen: rampLen / 2,
        halfW: TRAIN_WIDTH / 2,
        height: TRAIN_HEIGHT,
        extraSpeed: 0,
        hit: false
      });

      spawnCoinLine(lane, zCenter - totalLen / 2 + 2, zCenter + totalLen / 2 - 2, 3.2, TRAIN_HEIGHT + 1.0);
      if (Math.random() < 0.7) {
        spawnDiamond(lane, zCenter, TRAIN_HEIGHT + 1.45);
      }
    }
  }

  function spawnBarrier(lane, zPos, variant) {
    const group = new THREE.Group();
    group.position.set(LANE_X[lane], 0, zPos);

    let height = 1.25;
    let clearance = 0;

    if (variant === 'low') {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.9, 0.38), matBarrierRed);
      bar.position.y = 0.8;
      bar.castShadow = true;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.22, 0.4), matBarrierWhite);
      stripe.position.y = 0.82;
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.85, 0.36), matDark);
      legL.position.set(-1.05, 0.42, 0);
      const legR = legL.clone();
      legR.position.x = 1.05;
      group.add(bar, stripe, legL, legR);
      height = 1.25;
      spawnCoinArc(lane, zPos, 2.8);
    } else if (variant === 'high') {
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.2, 0.32), matDark);
      legL.position.set(-1.22, 1.6, 0);
      const legR = legL.clone();
      legR.position.x = 1.22;
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.15, 0.35), matBarrierYellow);
      board.position.y = 2.3;
      board.castShadow = true;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.26, 0.37), matBarrierRed);
      stripe.position.y = 2.3;
      group.add(legL, legR, board, stripe);
      clearance = 1.55;
      height = 3.2;
      spawnCoinLine(lane, zPos - 3, zPos + 3, 2.4, 0.65);
    } else {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 0.7), matBarrierRed);
      wall.position.y = 1.3;
      wall.castShadow = true;
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.35, 0.74), matBarrierYellow);
      top.position.y = 2.45;
      group.add(wall, top);
      height = 2.7;
    }

    scene.add(group);
    obstacles.push({
      type: 'barrier_' + variant,
      lane,
      mesh: group,
      halfLen: 0.45,
      halfW: 1.25,
      height,
      clearance,
      extraSpeed: 0,
      hit: false
    });
  }

  function spawnTunnel(zPos) {
    const tLen = 22;
    const group = new THREE.Group();
    group.position.set(0, 0, zPos);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.2, tLen), matTunnelWall);
    wallL.position.set(-5.8, 3.1, 0);
    const wallR = wallL.clone();
    wallR.position.x = 5.8;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(12.7, 1.1, tLen), matTunnelWall);
    roof.position.set(0, 6.2, 0);
    const trimF = new THREE.Mesh(new THREE.BoxGeometry(12.9, 0.65, 0.5), matTunnelTrim);
    trimF.position.set(0, 6.3, tLen / 2);
    group.add(wallL, wallR, roof, trimF);

    for (let lz = -7; lz <= 7; lz += 7) {
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.7), new THREE.MeshBasicMaterial({ color: 0xfff9c4 }));
      bulb.position.set(0, 5.58, lz);
      group.add(bulb);
    }

    scene.add(group);
    obstacles.push({
      type: 'tunnel',
      lane: -1,
      mesh: group,
      halfLen: tLen / 2,
      halfW: 6,
      height: 6.2,
      extraSpeed: 0,
      hit: false
    });
  }

  function spawnCoinLine(lane, zStart, zEnd, spacing = 3.0, y = 1.1) {
    for (let z = zStart; z <= zEnd; z += spacing) {
      const mesh = new THREE.Mesh(coinGeo, matGold);
      mesh.position.set(LANE_X[lane], y, z);
      scene.add(mesh);
      collectibles.push({ type: 'coin', mesh, collected: false, baseY: y });
    }
  }

  function spawnCoinArc(lane, zCenter, maxY = 2.9) {
    const offsets = [-3.6, -1.8, 0, 1.8, 3.6];
    offsets.forEach((dz) => {
      const frac = 1 - Math.abs(dz) / 4.2;
      const y = 1.0 + frac * (maxY - 1.0);
      const mesh = new THREE.Mesh(coinGeo, matGold);
      mesh.position.set(LANE_X[lane], y, zCenter + dz);
      scene.add(mesh);
      collectibles.push({ type: 'coin', mesh, collected: false, baseY: y });
    });
  }

  function spawnDiamond(lane, zPos, y = 1.35) {
    const mesh = new THREE.Mesh(diamondGeo, matDiamond);
    mesh.position.set(LANE_X[lane], y, zPos);
    scene.add(mesh);
    collectibles.push({ type: 'diamond', mesh, collected: false, baseY: y });
  }

  function spawnWave() {
    waveCount++;
    const z = nextSpawnZ;

    if (waveCount % 7 === 0) {
      spawnTunnel(z);
    }

    const pattern = Math.random();
    if (pattern < 0.34) {
      const rampLane = Math.floor(Math.random() * 3);
      spawnTrain(rampLane, z, 2, false, true);
      const otherLanes = [0, 1, 2].filter(l => l !== rampLane);
      const pick = otherLanes[Math.floor(Math.random() * otherLanes.length)];
      if (Math.random() < 0.55) {
        spawnBarrier(pick, z + 6, Math.random() < 0.5 ? 'low' : 'high');
      } else {
        spawnCoinLine(pick, z - 8, z + 8, 3.2, 1.1);
      }
      nextSpawnZ -= 38;
    } else if (pattern < 0.66) {
      const safeLane = Math.floor(Math.random() * 3);
      const trainLanes = [0, 1, 2].filter(l => l !== safeLane);
      const count = Math.random() < 0.45 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        spawnTrain(trainLanes[i], z - i * 8, 1 + Math.floor(Math.random() * 2), true, false);
      }
      spawnCoinLine(safeLane, z - 10, z + 10, 3.0, 1.1);
      if (Math.random() < 0.35) spawnDiamond(safeLane, z, 1.45);
      nextSpawnZ -= 34;
    } else {
      const safeLane = Math.floor(Math.random() * 3);
      for (let l = 0; l < 3; l++) {
        if (l === safeLane) {
          spawnCoinLine(l, z - 7, z + 7, 3.0, 1.1);
          if (Math.random() < 0.3) spawnDiamond(l, z, 1.45);
        } else {
          const r = Math.random();
          const v = r < 0.4 ? 'low' : (r < 0.8 ? 'high' : 'full');
          spawnBarrier(l, z, v);
        }
      }
      nextSpawnZ -= 24;
    }
  }

  function clearEntities() {
    for (const o of obstacles) scene.remove(o.mesh);
    obstacles.length = 0;
    for (const c of collectibles) scene.remove(c.mesh);
    collectibles.length = 0;
    for (const p of particles) scene.remove(p.mesh);
    particles.length = 0;
  }

  // --- Controls ---
  function moveLane(dir) {
    if (state !== 'PLAYING') return;
    const next = Math.max(0, Math.min(2, currentLane + dir));
    if (next !== currentLane) {
      currentLane = next;
      targetX = LANE_X[currentLane];
      window.soundEngine.playLaneSwitch();
    }
  }

  function jump() {
    if (state !== 'PLAYING') return;
    if (isGrounded) {
      isGrounded = false;
      isSliding = false;
      slideTimer = 0;
      velY = JUMP_VEL;
      jumpCount = 1;
      window.soundEngine.playJump();
    } else if (jumpCount < 2) {
      velY = DOUBLE_JUMP_VEL;
      jumpCount = 2;
      spinAngle = Math.PI * 2;
      window.soundEngine.playDoubleJump();
    }
  }

  function slide() {
    if (state !== 'PLAYING') return;
    if (!isGrounded) velY = -36;
    if (!isSliding) {
      isSliding = true;
      slideTimer = SLIDE_DURATION;
      window.soundEngine.playSlide();
    }
  }

  function activateHoverboard() {
    if (state !== 'PLAYING' || hoverActive) return;
    const s = window.RKStore.get();
    if (s.boardCount <= 0) return;
    s.boardCount -= 1;
    window.RKStore.save();
    hoverActive = true;
    hoverTimer = 15;
    hoverboardMesh.visible = true;
    window.soundEngine.playDiamond();
    updateHud();
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') moveLane(-1);
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') moveLane(1);
    else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
      e.preventDefault();
      jump();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      slide();
    } else if (e.code === 'KeyH') {
      activateHoverboard();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state === 'PLAYING') pauseGame();
      else if (state === 'PAUSED') resumeGame();
    } else if (e.code === 'Enter' && state === 'MENU') {
      startGame();
    }
  });

  // Mobile Touch Swipe + Double-Tap Hoverboard
  let touchStartX = 0;
  let touchStartY = 0;
  let touchHandled = false;

  canvas.addEventListener('touchstart', (e) => {
    if (state !== 'PLAYING') return;
    const now = performance.now();
    if (now - lastTapTime < 260) {
      activateHoverboard();
    }
    lastTapTime = now;
    const t = e.touches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
    touchHandled = false;
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (state !== 'PLAYING' || touchHandled) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    const threshold = window.RKStore.get().settings.sensitivity === 'high' ? 20 : 28;
    if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
      touchHandled = true;
      if (Math.abs(dx) > Math.abs(dy)) moveLane(dx > 0 ? 1 : -1);
      else if (dy < 0) jump();
      else slide();
    }
  }, { passive: true });

  // --- UI & Game Lifecycle ---
  function updateHud() {
    hudScore.textContent = Math.floor(score).toLocaleString();
    hudCoins.textContent = coins;
    hudDiamonds.textContent = diamonds;
    hudMultiplier.textContent = 'x' + multiplier;
    if (hudBoardCount) hudBoardCount.textContent = window.RKStore.get().boardCount;
    if (hudBoardBtn) hudBoardBtn.classList.toggle('active-board', hoverActive);
  }

  function startGame() {
    window.soundEngine.init();
    window.soundEngine.playButton();
    window.soundEngine.startMusic();

    previewMode = 'none';
    updateTrainPreview();
    applyEventTheme();
    rebuildPlayer();

    const ev = window.RKStore.getEvent();
    clearEntities();
    score = 0;
    coins = 0;
    diamonds = 0;
    multiplier = 1;
    coinCombo = 0;
    comboTimer = 0;
    speed = BASE_SPEED * (ev.speedMult || 1);
    distance = 0;
    screenShake = 0;

    currentLane = 1;
    targetX = LANE_X[1];
    playerX = 0;
    playerY = 0;
    velY = 0;
    isGrounded = true;
    jumpCount = 0;
    isSliding = false;
    slideTimer = 0;
    spinAngle = 0;
    stumbleTimer = 0;
    invulnTimer = 0;
    groundHeight = 0;
    hoverActive = false;
    hoverTimer = 0;
    hoverboardMesh.visible = false;

    policeDist = 11.5;
    policeTargetDist = 11.5;
    police.root.visible = true;
    policeWarning.classList.remove('visible');

    nextSpawnZ = -40;
    waveCount = 0;
    for (let i = 0; i < 4; i++) spawnWave();

    player.root.position.set(0, 0, 0);
    player.body.rotation.set(0, 0, 0);
    player.body.scale.set(1, 1, 1);

    state = 'PLAYING';
    menuOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');
    if (window.RKUI) window.RKUI.hideAllPages();
    hud.classList.remove('hidden');
    updateHud();
  }

  function pauseGame() {
    if (state !== 'PLAYING') return;
    window.soundEngine.playButton();
    state = 'PAUSED';
    pauseScore.textContent = Math.floor(score).toLocaleString();
    pauseCoins.textContent = coins;
    pauseDiamonds.textContent = diamonds;
    pauseOverlay.classList.remove('hidden');
  }

  function resumeGame() {
    if (state !== 'PAUSED') return;
    window.soundEngine.playButton();
    state = 'PLAYING';
    pauseOverlay.classList.add('hidden');
  }

  function goToMenu() {
    window.soundEngine.playButton();
    state = 'MENU';
    previewMode = 'none';
    updateTrainPreview();
    police.root.visible = true;
    hud.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');
    policeWarning.classList.remove('visible');
    menuOverlay.classList.remove('hidden');
    if (window.RKUI) window.RKUI.refresh();
  }

  function handleCrash(reason) {
    if (hoverActive) {
      // Hoverboard absorbs the crash!
      hoverActive = false;
      hoverTimer = 0;
      hoverboardMesh.visible = false;
      invulnTimer = 1.6;
      screenShake = 0.45;
      window.soundEngine.playStumble();
      spawnParticles(new THREE.Vector3(playerX, playerY + 0.8, 0), 0x00e5ff, 18);
      return;
    }
    gameOver(reason);
  }

  function gameOver(reason = 'BUSTED!') {
    if (state === 'GAMEOVER') return;
    state = 'GAMEOVER';
    window.soundEngine.playCrash();
    policeWarning.classList.remove('visible');
    screenShake = 0.7;

    const ev = window.RKStore.getEvent();
    window.RKStore.recordRun(score, coins, diamonds, distance, ev.id);

    const finalScore = Math.floor(score);
    const saved = window.RKStore.get();
    gameoverReason.textContent = reason;
    gameoverScore.textContent = finalScore.toLocaleString();
    gameoverCoins.textContent = coins;
    gameoverDiamonds.textContent = diamonds;
    gameoverBest.textContent = saved.bestScore.toLocaleString();
    gameoverOverlay.classList.remove('hidden');
    if (window.RKUI) window.RKUI.refresh();
  }

  function triggerStumble() {
    if (invulnTimer > 0) return;
    if (hoverActive) {
      handleCrash('STUMBLE');
      return;
    }
    window.soundEngine.playStumble();
    window.soundEngine.playSiren();
    stumbleTimer = 0.45;
    invulnTimer = 0.9;
    screenShake = 0.4;

    if (policeDist < 5.5) {
      policeTargetDist = 1.6;
      gameOver('CAUGHT BY POLICE!');
    } else {
      policeTargetDist = 3.2;
      policeDist = Math.min(policeDist, 4.2);
      policeWarning.classList.add('visible');
    }
  }

  // Button bindings
  btnPlay.addEventListener('click', startGame);
  btnPause.addEventListener('click', pauseGame);
  btnResume.addEventListener('click', resumeGame);
  btnPauseRestart.addEventListener('click', startGame);
  btnPauseMenu.addEventListener('click', goToMenu);
  btnRestart.addEventListener('click', startGame);
  btnMenu.addEventListener('click', goToMenu);
  if (hudBoardBtn) hudBoardBtn.addEventListener('click', activateHoverboard);

  btnMusic.addEventListener('click', () => {
    window.soundEngine.init();
    const next = !window.soundEngine.musicEnabled;
    window.soundEngine.setMusicEnabled(next);
    window.RKStore.get().settings.music = next;
    window.RKStore.save();
    btnMusic.classList.toggle('muted', !next);
    btnMusic.textContent = next ? '🎵' : '🔇';
  });

  btnSfx.addEventListener('click', () => {
    window.soundEngine.init();
    const next = !window.soundEngine.sfxEnabled;
    window.soundEngine.setSfxEnabled(next);
    window.RKStore.get().settings.sfx = next;
    window.RKStore.save();
    btnSfx.classList.toggle('muted', !next);
    btnSfx.textContent = next ? '🔊' : '🔕';
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Expose API for 15-page UI hub
  window.RKGame = {
    startGame,
    goToMenu,
    rebuildPlayer,
    applyEventTheme,
    setPreview(mode) {
      previewMode = mode; // 'none' | 'char' | 'board' | 'train'
      state = mode === 'none' ? 'MENU' : 'PREVIEW';
      police.root.visible = mode === 'none';
      player.root.visible = mode !== 'train';
      hoverboardMesh.visible = mode === 'board';
      rebuildPlayer();
      updateTrainPreview();
    },
    setGraphicsQuality(q) {
      renderer.setPixelRatio(q === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = q !== 'low';
    }
  };

  // --- Main Loop ---
  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    if (state === 'PREVIEW') {
      if (previewMode === 'train' && trainPreviewMesh) {
        trainPreviewMesh.rotation.y = elapsed * 0.65;
        camera.position.set(0, 4.4, 13.5);
        camera.lookAt(0, 1.8, -2);
      } else {
        player.root.position.set(0, 0, 0);
        player.root.rotation.y = elapsed * 0.9;
        const t = elapsed * 5;
        player.leftLeg.rotation.x = Math.sin(t) * 0.25;
        player.rightLeg.rotation.x = -Math.sin(t) * 0.25;
        camera.position.set(0, 2.5, 6.2);
        camera.lookAt(0, 1.5, 0);
      }
      renderer.render(scene, camera);
      return;
    }

    if (state === 'MENU') {
      player.root.rotation.y = 0;
      const runT = elapsed * 10;
      player.leftLeg.rotation.x = Math.sin(runT) * 0.7;
      player.rightLeg.rotation.x = -Math.sin(runT) * 0.7;
      player.leftArm.rotation.x = -Math.sin(runT) * 0.65;
      player.rightArm.rotation.x = Math.sin(runT) * 0.65;
      camera.position.set(Math.sin(elapsed * 0.45) * 2.2, 5.2, 9.6);
      camera.lookAt(0, 2.0, -6);

      for (const ch of chunks) {
        ch.position.z += 12 * dt;
        if (ch.position.z > 34) ch.position.z -= NUM_CHUNKS * CHUNK_LENGTH;
      }
      renderer.render(scene, camera);
      return;
    }

    if (state === 'PAUSED') {
      renderer.render(scene, camera);
      return;
    }

    if (state === 'PLAYING') {
      speed = Math.min(MAX_SPEED, speed + dt * 0.42);
      const dz = speed * dt;
      distance += dz;
      score += dz * 0.65 * multiplier;

      if (hoverActive) {
        hoverTimer -= dt;
        if (hoverTimer <= 0) {
          hoverActive = false;
          hoverboardMesh.visible = false;
        }
      }
      if (comboTimer > 0) {
        comboTimer -= dt;
        if (comboTimer <= 0) coinCombo = 0;
      }
      if (stumbleTimer > 0) stumbleTimer -= dt;
      if (invulnTimer > 0) invulnTimer -= dt;

      for (const ch of chunks) {
        ch.position.z += dz;
        if (ch.position.z > 34) ch.position.z -= NUM_CHUNKS * CHUNK_LENGTH;
      }

      for (const cl of clouds) {
        cl.position.z += dz * 0.14;
        if (cl.position.z > 25) cl.position.z -= 210;
      }

      const prevX = playerX;
      playerX += (targetX - playerX) * Math.min(1, dt * 15);
      const bank = (playerX - prevX) * -1.1;

      if (isSliding) {
        slideTimer -= dt;
        if (slideTimer <= 0) isSliding = false;
      }

      nextSpawnZ += dz;
      while (nextSpawnZ > -135) spawnWave();

      let supportedY = 0;
      const pHalfW = 0.36;
      const pHeight = isSliding ? 1.05 : 2.55;

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.mesh.position.z += dz + (o.extraSpeed || 0) * dt;

        const ox = o.mesh.position.x;
        const oz = o.mesh.position.z;
        const withinX = Math.abs(playerX - ox) < (o.halfW + pHalfW - 0.12);
        const withinZ = Math.abs(oz) < (o.halfLen + 0.35);

        if (o.type === 'ramp' && withinX && withinZ) {
          const progress = Math.max(0, Math.min(1, (o.halfLen - oz) / (o.halfLen * 2)));
          const rY = progress * o.height;
          if (rY > supportedY) supportedY = rY;
        } else if (o.type === 'train' && withinX && withinZ) {
          if (playerY >= o.height - 0.85) {
            if (o.height > supportedY) supportedY = o.height;
          } else if (!o.hit) {
            if (oz > o.halfLen - 1.25 && Math.abs(playerX - ox) < o.halfW - 0.25) {
              o.hit = true;
              spawnParticles(new THREE.Vector3(playerX, playerY + 1.2, 0), 0xffab00, 16);
              handleCrash('CRASHED INTO TRAIN!');
            } else if (Math.abs(playerX - ox) > o.halfW - 0.38) {
              o.hit = true;
              triggerStumble();
            } else {
              o.hit = true;
              spawnParticles(new THREE.Vector3(playerX, playerY + 1.2, 0), 0xff5252, 16);
              handleCrash('CRASHED INTO TRAIN!');
            }
          }
        } else if (o.type.startsWith('barrier_') && withinX && withinZ && !o.hit) {
          const hitTop = playerY < o.height - 0.15;
          const hitBottom = (o.clearance || 0) === 0 || (playerY + pHeight) > o.clearance;
          if (hitTop && hitBottom) {
            o.hit = true;
            spawnParticles(new THREE.Vector3(playerX, playerY + 1.1, 0), 0xff5252, 14);
            if (o.type === 'barrier_full') handleCrash('SMASHED BARRIER!');
            else triggerStumble();
          }
        }

        if (oz > 42 + o.halfLen) {
          scene.remove(o.mesh);
          obstacles.splice(i, 1);
        }
      }

      groundHeight = supportedY;

      if (!isGrounded || playerY > groundHeight) {
        velY += GRAVITY * dt;
        playerY += velY * dt;
        if (playerY <= groundHeight) {
          playerY = groundHeight;
          velY = 0;
          isGrounded = true;
          jumpCount = 0;
          spinAngle = 0;
        }
      } else {
        playerY = groundHeight;
      }

      for (let i = collectibles.length - 1; i >= 0; i--) {
        const c = collectibles[i];
        c.mesh.position.z += dz;
        c.mesh.rotation.y += dt * (c.type === 'diamond' ? 4.2 : 3.2);
        c.mesh.position.y = c.baseY + Math.sin(elapsed * 5 + i) * 0.12;

        if (!c.collected) {
          const dx = Math.abs(c.mesh.position.x - playerX);
          const dy = Math.abs(c.mesh.position.y - (playerY + (isSliding ? 0.7 : 1.35)));
          const dzC = Math.abs(c.mesh.position.z);
          if (dx < 1.1 && dy < 1.25 && dzC < 1.25) {
            c.collected = true;
            c.mesh.visible = false;
            if (c.type === 'coin') {
              coins++;
              coinCombo++;
              comboTimer = 2.0;
              score += 15 * multiplier;
              window.soundEngine.playCoin(coinCombo);
              spawnParticles(c.mesh.position, 0xffd54f, 6);
            } else {
              diamonds++;
              multiplier = Math.min(8, multiplier + 1);
              score += 200 * multiplier;
              window.soundEngine.playDiamond();
              spawnParticles(c.mesh.position, 0x00e5ff, 12);
            }
          }
        }

        if (c.mesh.position.z > 16 || c.collected) {
          scene.remove(c.mesh);
          collectibles.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.vy -= 22 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.scale.setScalar(Math.max(0.01, p.life * 1.8));
        if (p.life <= 0) {
          scene.remove(p.mesh);
          particles.splice(i, 1);
        }
      }

      player.root.position.set(playerX, playerY, 0);
      player.root.rotation.y = 0;
      player.body.rotation.z = Math.max(-0.28, Math.min(0.28, bank));

      if (spinAngle > 0) {
        spinAngle = Math.max(0, spinAngle - dt * 14);
        player.body.rotation.x = -spinAngle;
      } else {
        player.body.rotation.x = isSliding ? 0.55 : (stumbleTimer > 0 ? -0.3 : 0);
      }

      if (isSliding) {
        player.body.scale.set(1.12, 0.5, 1.12);
        player.leftLeg.rotation.x = 0.8;
        player.rightLeg.rotation.x = -0.3;
      } else {
        player.body.scale.set(1, 1, 1);
        const runFreq = 12 + (speed - BASE_SPEED) * 0.25;
        const swing = isGrounded ? Math.sin(elapsed * runFreq) * 0.85 : 0.45;
        player.leftLeg.rotation.x = hoverActive ? 0.25 : swing;
        player.rightLeg.rotation.x = hoverActive ? -0.25 : -swing;
        player.leftArm.rotation.x = -swing * 0.9;
        player.rightArm.rotation.x = swing * 0.9;
      }

      policeTargetDist = Math.min(11.5, policeTargetDist + dt * 0.55);
      policeDist += (policeTargetDist - policeDist) * Math.min(1, dt * 3.5);
      if (policeDist > 5.2 && policeWarning.classList.contains('visible')) {
        policeWarning.classList.remove('visible');
      }
      police.root.position.x += (playerX - police.root.position.x) * Math.min(1, dt * 6.5);
      police.root.position.y += (playerY * 0.55 - police.root.position.y) * Math.min(1, dt * 5);
      police.root.position.z = policeDist;

      const pRun = elapsed * 15;
      police.leftLeg.rotation.x = Math.sin(pRun) * 0.8;
      police.rightLeg.rotation.x = -Math.sin(pRun) * 0.8;
      police.leftArm.rotation.x = -Math.sin(pRun) * 0.75;
      police.rightArm.rotation.x = Math.sin(pRun) * 0.75;

      const flash = Math.floor(elapsed * 8) % 2 === 0;
      police.redLight.visible = flash;
      police.blueLight.visible = !flash;

      const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
      const shakeY = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
      if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 1.8);

      camera.position.x += (playerX * 0.58 - camera.position.x) * Math.min(1, dt * 6.5) + shakeX;
      camera.position.y += (6.1 + playerY * 0.72 - camera.position.y) * Math.min(1, dt * 6.5) + shakeY;
      camera.position.z = 11.4;
      camera.lookAt(playerX * 0.35, 2.0 + playerY * 0.45, -14);

      updateHud();
    } else if (state === 'GAMEOVER') {
      police.root.position.z += (1.9 - police.root.position.z) * Math.min(1, dt * 5);
      if (screenShake > 0) {
        screenShake = Math.max(0, screenShake - dt * 1.6);
        camera.position.x += (Math.random() - 0.5) * screenShake;
        camera.position.y += (Math.random() - 0.5) * screenShake;
      }
    }

    renderer.render(scene, camera);
  }

  applyEventTheme();
  requestAnimationFrame(animate);
})();
