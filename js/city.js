// RUNNER KING 3D - Premium Stylized Cartoon City Environment Module
window.RKCity = (function () {
  'use strict';

  const PALETTE = [
    { wall: 0xffca28, trim: 0xfff8e1, accent: 0xf57c00 }, // Warm Yellow
    { wall: 0xff8a65, trim: 0xfff3e0, accent: 0xd84315 }, // Coral Orange
    { wall: 0x42a5f5, trim: 0xe3f2fd, accent: 0x1565c0 }, // Sky Blue
    { wall: 0x26c6da, trim: 0xe0f7fa, accent: 0x00838f }, // Turquoise
    { wall: 0x66bb6a, trim: 0xe8f5e9, accent: 0x2e7d32 }, // Fresh Green
    { wall: 0xef5350, trim: 0xffebee, accent: 0xb71c1c }, // Candy Red
    { wall: 0xfff5d6, trim: 0xffffff, accent: 0x8d6e63 }, // Warm Cream
    { wall: 0xab47bc, trim: 0xf3e5f5, accent: 0x6a1b9a }  // Playful Purple
  ];

  const SHOPS = [
    { name: 'GROCERY', wall: 0x81c784, stripeA: 0x2e7d32, stripeB: 0xffffff, signBg: '#2e7d32', signFg: '#fff59d', light: 0xfff59d },
    { name: 'RESTAURANT', wall: 0xff8a65, stripeA: 0xc62828, stripeB: 0xfff8e1, signBg: '#c62828', signFg: '#ffe082', light: 0xffcc80 },
    { name: 'CAFE', wall: 0xd7ccc8, stripeA: 0x5d4037, stripeB: 0xffecb3, signBg: '#4e342e', signFg: '#ffd54f', light: 0xffe0b2 },
    { name: 'TEA STALL', wall: 0xffd54f, stripeA: 0xef6c00, stripeB: 0xffffff, signBg: '#e65100', signFg: '#ffffff', light: 0xfff176 },
    { name: 'FRUITS', wall: 0xaed581, stripeA: 0xf9a825, stripeB: 0xffffff, signBg: '#558b2f', signFg: '#fff59d', light: 0xf4ff81 },
    { name: 'FASHION', wall: 0xf48fb1, stripeA: 0xad1457, stripeB: 0xffffff, signBg: '#ad1457', signFg: '#fce4ec', light: 0xf8bbd0 },
    { name: 'MOBILES', wall: 0x64b5f6, stripeA: 0x1565c0, stripeB: 0xe3f2fd, signBg: '#0d47a1', signFg: '#80d8ff', light: 0x80d8ff },
    { name: 'BAKERY', wall: 0xffe082, stripeA: 0xd84315, stripeB: 0xfff8e1, signBg: '#bf360c', signFg: '#fff59d', light: 0xffecb3 }
  ];

  // --- Procedural Canvas Textures ---
  function makeGravelTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#78909c';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = 1.5 + Math.random() * 3.5;
      const shades = ['#90a4ae', '#607d8b', '#b0bec5', '#546e7a'];
      ctx.fillStyle = shades[i % shades.length];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 8);
    return tex;
  }

  function makeSidewalkTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e0e7ec';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#b0bec5';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 60, 60);
    ctx.strokeRect(66, 2, 60, 60);
    ctx.strokeRect(2, 66, 60, 60);
    ctx.strokeRect(66, 66, 60, 60);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 10);
    return tex;
  }

  function makeAwningTexture(colA, colB) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    const a = '#' + colA.toString(16).padStart(6, '0');
    const b = '#' + colB.toString(16).padStart(6, '0');
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? a : b;
      ctx.fillRect(i * 16, 0, 16, 64);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeSignTexture(text, bg, fg) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, 248, 56);
    ctx.fillStyle = fg;
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 34);
    return new THREE.CanvasTexture(c);
  }

  function initMaterials(matBallast, matSidewalk) {
    matBallast.map = makeGravelTexture();
    matBallast.needsUpdate = true;
    matSidewalk.map = makeSidewalkTexture();
    matSidewalk.needsUpdate = true;
  }

  function createStylizedTree(scale = 1) {
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.9 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 2.2 * scale, 8), trunkMat);
    trunk.position.y = 1.1 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    const greens = [0x43a047, 0x66bb6a, 0x2e7d32];
    const puffData = [
      [0, 2.8, 0, 1.35],
      [0.65, 2.55, 0.35, 0.85],
      [-0.65, 2.6, -0.25, 0.9],
      [0.15, 3.6, -0.15, 0.85]
    ];
    puffData.forEach((p, idx) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(p[3] * scale, 10, 8),
        new THREE.MeshStandardMaterial({ color: greens[idx % greens.length], roughness: 0.82 })
      );
      m.position.set(p[0] * scale, p[1] * scale, p[2] * scale);
      m.castShadow = true;
      g.add(m);
    });
    return g;
  }

  function createFlowerBed() {
    const g = new THREE.Group();
    const bed = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.32, 3.0),
      new THREE.MeshStandardMaterial({ color: 0x558b2f, roughness: 0.9 })
    );
    bed.position.y = 0.16;
    g.add(bed);
    const colors = [0xff4081, 0xffd54f, 0x40c4ff, 0xff7043, 0xea80fc];
    for (let i = 0; i < 6; i++) {
      const f = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 6, 6),
        new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.6 })
      );
      f.position.set((Math.random() - 0.5) * 0.9, 0.36, -1.1 + i * 0.44);
      g.add(f);
    }
    return g;
  }

  function createVehicle() {
    const g = new THREE.Group();
    const colors = [0xef5350, 0x42a5f5, 0xffca28, 0x66bb6a, 0xab47bc];
    const col = colors[Math.floor(Math.random() * colors.length)];
    const isCar = Math.random() < 0.6;
    const matBody = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.2 });
    const matWheel = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.9 });
    if (isCar) {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 2.8), matBody);
      body.position.y = 0.55;
      body.castShadow = true;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 1.5), new THREE.MeshStandardMaterial({ color: 0xe3f2fd, roughness: 0.2 }));
      cab.position.set(0, 1.05, -0.1);
      g.add(body, cab);
      for (const [wx, wz] of [[-0.78, 0.9], [0.78, 0.9], [-0.78, -0.9], [0.78, -0.9]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 8), matWheel);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.28, wz);
        g.add(w);
      }
    } else {
      // Stylized Scooter
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 1.35), matBody);
      seat.position.y = 0.5;
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.12), matWheel);
      handle.position.set(0, 0.95, -0.5);
      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), matBody);
      stem.position.set(0, 0.72, -0.5);
      g.add(seat, handle, stem);
    }
    return g;
  }

  function createTallBuilding(side, z, pal) {
    const g = new THREE.Group();
    const floors = 3 + Math.floor(Math.random() * 5);
    const bw = 5.6 + Math.random() * 1.8;
    const bd = 6.2 + Math.random() * 1.8;
    const bh = floors * 2.75 + 1.2;

    const wallMat = new THREE.MeshStandardMaterial({ color: pal.wall, roughness: 0.72 });
    const trimMat = new THREE.MeshStandardMaterial({ color: pal.trim, roughness: 0.55 });
    const accMat = new THREE.MeshStandardMaterial({ color: pal.accent, roughness: 0.5 });
    const winMat = new THREE.MeshStandardMaterial({ color: 0x81d4fa, metalness: 0.45, roughness: 0.18, emissive: 0x0288d1, emissiveIntensity: 0.12 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), wallMat);
    body.position.y = bh / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Rounded-feel roof parapet & decorative border
    const roofRim = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.35, 0.42, bd + 0.35), trimMat);
    roofRim.position.y = bh + 0.12;
    g.add(roofRim);
    const topBand = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.2, 0.3, bd + 0.2), accMat);
    topBand.position.y = bh - 0.15;
    g.add(topBand);

    // Windows & balconies facing the railway track
    const faceX = -side * (bw / 2 + 0.05);
    for (let f = 0; f < floors; f++) {
      const fy = 1.9 + f * 2.75;
      for (const wz of [-bd * 0.26, bd * 0.26]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 1.45), winMat);
        win.position.set(faceX, fy, wz);
        g.add(win);
      }
      if (f > 0 && f % 2 === 1) {
        const balc = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, bd * 0.72), trimMat);
        balc.position.set(faceX - side * 0.35, fy - 0.75, 0);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, bd * 0.72), accMat);
        rail.position.set(faceX - side * 0.72, fy - 0.4, 0);
        g.add(balc, rail);
      }
    }

    // Rooftop AC unit & water tank
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 1.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x0288d1, roughness: 0.4 })
    );
    tank.position.set(side * 0.9, bh + 0.9, -1.2);
    const ac = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.7, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xb0bec5, roughness: 0.5 })
    );
    ac.position.set(-side * 0.9, bh + 0.65, 1.2);
    g.add(tank, ac);

    g.position.set(side * (9.2 + bw * 0.42), 0, z);
    return g;
  }

  function createShopBuilding(side, z, shop) {
    const g = new THREE.Group();
    const bw = 5.4;
    const bd = 6.8;
    const bh = 5.6;

    const wallMat = new THREE.MeshStandardMaterial({ color: shop.wall, roughness: 0.7 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), wallMat);
    body.position.y = bh / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(bw + 0.45, 0.45, bd + 0.45),
      new THREE.MeshStandardMaterial({ color: shop.stripeA, roughness: 0.5 })
    );
    roof.position.y = bh + 0.15;
    g.add(roof);

    const faceX = -side * (bw / 2);

    // Striped Awning
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.2, bd - 0.5),
      new THREE.MeshStandardMaterial({ map: makeAwningTexture(shop.stripeA, shop.stripeB), roughness: 0.65 })
    );
    awning.position.set(faceX - side * 0.7, 3.05, 0);
    awning.rotation.z = side * 0.28;
    awning.castShadow = true;
    g.add(awning);

    // Glowing Signboard
    const signMat = new THREE.MeshBasicMaterial({ map: makeSignTexture(shop.name, shop.signBg, shop.signFg) });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 4.8), signMat);
    sign.position.set(faceX - side * 0.14, 4.15, 0);
    g.add(sign);

    // Display glass window + warm glowing interior
    const disp = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 2.0, 4.0),
      new THREE.MeshStandardMaterial({ color: shop.light, emissive: shop.light, emissiveIntensity: 0.4, roughness: 0.2 })
    );
    disp.position.set(faceX - side * 0.04, 1.35, 0);
    g.add(disp);

    g.position.set(side * (8.6 + bw * 0.42), 0, z);
    return { group: g, sign };
  }

  function createHouse(side, z, pal) {
    const g = new THREE.Group();
    const bw = 5.4;
    const bd = 6.2;
    const bh = Math.random() < 0.5 ? 4.4 : 6.8;

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bd),
      new THREE.MeshStandardMaterial({ color: pal.wall, roughness: 0.78 })
    );
    wall.position.y = bh / 2;
    wall.castShadow = true;
    wall.receiveShadow = true;
    g.add(wall);

    // Sloping pitched roof
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(4.6, 2.6, 4),
      new THREE.MeshStandardMaterial({ color: pal.accent, roughness: 0.65 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = bh + 1.25;
    roof.castShadow = true;
    g.add(roof);

    // Door & window
    const faceX = -side * (bw / 2 + 0.04);
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.75, 1.05),
      new THREE.MeshStandardMaterial({ color: pal.accent, roughness: 0.6 })
    );
    door.position.set(faceX, 0.88, 0);
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.15, 1.15),
      new THREE.MeshStandardMaterial({ color: 0xb3e5fc, emissive: 0x0288d1, emissiveIntensity: 0.2 })
    );
    win.position.set(faceX, 2.15, 1.65);
    g.add(door, win);

    // Small boundary fence in front
    const fence = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.75, bd + 0.6),
      new THREE.MeshStandardMaterial({ color: pal.trim, roughness: 0.7 })
    );
    fence.position.set(faceX - side * 1.15, 0.38, 0);
    g.add(fence);

    g.position.set(side * (9.0 + bw * 0.42), 0, z);
    return g;
  }

  function populateChunkSide(group, side, chunkLen, animRefs, matDark) {
    // Low colorful railway boundary wall
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.85, chunkLen),
      new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.8 })
    );
    wall.position.set(side * 6.05, 0.42, 0);
    group.add(wall);
    const wallTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.16, chunkLen),
      new THREE.MeshStandardMaterial({ color: 0xffb300, roughness: 0.5 })
    );
    wallTop.position.set(side * 6.05, 0.9, 0);
    group.add(wallTop);

    // Front row: 4 slots along each side of the chunk (visible right next to tracks!)
    const slots = [-13.5, -4.5, 4.5, 13.5];
    slots.forEach((sz, idx) => {
      const r = Math.random();
      const pal = PALETTE[(Math.floor(Math.random() * PALETTE.length) + idx) % PALETTE.length];
      if (r < 0.42) {
        group.add(createTallBuilding(side, sz, pal));
      } else if (r < 0.76) {
        const shop = SHOPS[Math.floor(Math.random() * SHOPS.length)];
        const sObj = createShopBuilding(side, sz, shop);
        group.add(sObj.group);
        animRefs.signs.push(sObj.sign);
      } else {
        group.add(createHouse(side, sz, pal));
      }

      // Natural greenery between buildings
      if (Math.random() < 0.8) {
        const tree = createStylizedTree(0.95 + Math.random() * 0.45);
        tree.position.set(side * 7.2, 0, sz + 3.6);
        group.add(tree);
        animRefs.trees.push(tree);
      }
      if (Math.random() < 0.55) {
        const fb = createFlowerBed();
        fb.position.set(side * 6.9, 0, sz - 2.6);
        group.add(fb);
      }
    });

    // Back row skyline towers for rich city depth
    for (const tz of [-10, 10]) {
      const bPal = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const h = 18 + Math.random() * 14;
      const bw = 9 + Math.random() * 4;
      const bd = 9 + Math.random() * 4;
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(bw, h, bd),
        new THREE.MeshStandardMaterial({ color: bPal.wall, roughness: 0.75 })
      );
      tower.position.set(side * 22.5, h / 2, tz);
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(bw + 0.5, 0.7, bd + 0.5),
        new THREE.MeshStandardMaterial({ color: bPal.accent, roughness: 0.55 })
      );
      cap.position.set(side * 22.5, h + 0.3, tz);
      group.add(tower, cap);
    }

    // Parked car or scooter along the side road
    if (Math.random() < 0.8) {
      const v = createVehicle();
      v.position.set(side * 7.9, 0.2, (Math.random() - 0.5) * 18);
      group.add(v);
    }

    // Street lamp with glowing globe
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 6.2, 6), matDark);
    pole.position.set(side * 6.35, 3.1, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.14), matDark);
    arm.position.set(side * 5.75, 6.1, 0);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff59d }));
    lamp.position.set(side * 5.15, 5.9, 0);
    group.add(pole, arm, lamp);
  }

  return { initMaterials, populateChunkSide };
})();
