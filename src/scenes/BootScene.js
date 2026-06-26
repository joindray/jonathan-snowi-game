// BootScene — generates all sprite textures procedurally using Phaser Graphics.
// No external image files required. All art is drawn with canvas shapes.

export default class BootScene extends Phaser.Scene {
  constructor() { super({ key: 'BootScene' }); }

  create() {
    this._makeJonathan();
    this._makeSnowi();
    this._makeMonster();
    this._makeCollectible();
    this._makeHeart();
    this._makePlatformTiles();
    this._makeGround();
    this._makePortal();
    this._makeSwitch();
    this._makeGate();
    this._makeTree();
    this._makeParticle();
    this._makeSnowball();

    this.scene.start('MenuScene');
  }

  // ── Jonathan player ─────────────────────────────────────────────────────────

  _makeJonathan() {
    const poses = ['idle', 'idle2', 'run1', 'run2', 'jump', 'hurt'];
    poses.forEach(pose => {
      const g = this.add.graphics();
      this._drawJonathan(g, pose);
      g.generateTexture('jonathan_' + pose, 32, 50);
      g.destroy();
    });
  }

  _drawJonathan(g, pose) {
    const isRun1 = pose === 'run1';
    const isRun2 = pose === 'run2';
    const isJump = pose === 'jump';
    const isHurt = pose === 'hurt';

    // ── boots ──────────────────────────────────────
    g.fillStyle(0x4a2010);
    if (isRun1) {
      g.fillRect(3, 41, 12, 9); g.fillRect(18, 43, 11, 7);
    } else if (isRun2) {
      g.fillRect(3, 43, 11, 7); g.fillRect(18, 41, 12, 9);
    } else if (isJump) {
      g.fillRect(2, 40, 12, 10); g.fillRect(18, 40, 12, 10);
    } else {
      g.fillRect(4, 41, 11, 9); g.fillRect(17, 41, 11, 9);
    }

    // ── pants ──────────────────────────────────────
    g.fillStyle(0x1a2868);
    if (isRun1) {
      g.fillRect(4, 29, 10, 14); g.fillRect(17, 33, 10, 12);
    } else if (isRun2) {
      g.fillRect(4, 33, 10, 12); g.fillRect(17, 29, 10, 14);
    } else if (isJump) {
      g.fillRect(3, 30, 11, 12); g.fillRect(18, 32, 11, 10);
    } else {
      g.fillRect(5, 31, 9, 12); g.fillRect(18, 31, 9, 12);
    }

    // ── jacket body ────────────────────────────────
    g.fillStyle(isHurt ? 0xff6655 : 0x3a8ee8);
    g.fillRect(5, 20, 22, 14);

    // ── arms ───────────────────────────────────────
    g.fillStyle(isHurt ? 0xff6655 : 0x3a8ee8);
    if (isRun1) {
      g.fillRect(-1, 22, 8, 10); g.fillRect(25, 18, 8, 10);
    } else if (isRun2) {
      g.fillRect(-1, 18, 8, 10); g.fillRect(25, 22, 8, 10);
    } else if (isJump) {
      g.fillRect(-2, 17, 8, 9); g.fillRect(26, 17, 8, 9);
    } else {
      g.fillRect(0, 21, 8, 9); g.fillRect(24, 21, 8, 9);
    }

    // ── gloves ─────────────────────────────────────
    g.fillStyle(0x111133);
    if (isRun1) {
      g.fillCircle(2, 32, 4); g.fillCircle(30, 27, 4);
    } else if (isRun2) {
      g.fillCircle(2, 27, 4); g.fillCircle(30, 32, 4);
    } else if (isJump) {
      g.fillCircle(2, 25, 4); g.fillCircle(30, 25, 4);
    } else {
      g.fillCircle(3, 29, 4); g.fillCircle(29, 29, 4);
    }

    // ── scarf ──────────────────────────────────────
    g.fillStyle(0xe03030);
    g.fillRect(6, 18, 20, 4);
    g.fillStyle(0xff5555);
    g.fillRect(6, 18, 20, 1.5);

    // ── head ───────────────────────────────────────
    g.fillStyle(0xf5c89a);
    g.fillCircle(16, 12, 12);

    // ── hat ────────────────────────────────────────
    g.fillStyle(0x1a2868);
    g.fillRect(8, 1, 16, 8);
    g.fillRect(4, 7, 24, 4);
    // hat band
    g.fillStyle(0x2a3888);
    g.fillRect(4, 8, 24, 2);

    // ── eyes ───────────────────────────────────────
    g.fillStyle(0x1a1a2a);
    g.fillCircle(11, 12, 3);
    g.fillCircle(21, 12, 3);
    g.fillStyle(0xffffff);
    g.fillCircle(12, 11, 1.2);
    g.fillCircle(22, 11, 1.2);

    // ── smile ──────────────────────────────────────
    if (isHurt) {
      g.fillStyle(0x884422);
      g.fillRect(12, 17, 8, 1.5);
    } else {
      g.fillStyle(0x884422);
      g.fillRect(11, 17, 10, 1.5);
      g.fillRect(11, 17, 2, 2);
      g.fillRect(19, 17, 2, 2);
    }

    // ── cheeks ─────────────────────────────────────
    g.fillStyle(0xffaaaa, 0.5);
    g.fillCircle(8, 15, 3);
    g.fillCircle(24, 15, 3);

    // ── backpack ───────────────────────────────────
    g.fillStyle(0x8b4513);
    g.fillRect(26, 20, 5, 13);
    g.fillStyle(0xa05a20);
    g.fillRect(27, 21, 3, 2);
  }

  // ── Snowi companion ─────────────────────────────────────────────────────────

  _makeSnowi() {
    const poses = ['idle', 'run1', 'run2', 'happy', 'jump'];
    poses.forEach(pose => {
      const g = this.add.graphics();
      this._drawSnowi(g, pose);
      g.generateTexture('snowi_' + pose, 30, 30);
      g.destroy();
    });
  }

  _drawSnowi(g, pose) {
    // ── tail ────────────────────────────────────────
    g.fillStyle(0xf0f4ff);
    if (pose === 'run1') {
      g.fillEllipse(24, 22, 14, 10);
    } else if (pose === 'run2') {
      g.fillEllipse(24, 18, 14, 10);
    } else {
      g.fillEllipse(23, 22, 14, 10);
    }

    // ── body ────────────────────────────────────────
    g.fillStyle(0xfafaff);
    if (pose === 'run1' || pose === 'run2') {
      g.fillEllipse(13, 20, 20, 14);
    } else if (pose === 'jump') {
      g.fillEllipse(13, 20, 18, 12);
    } else {
      g.fillEllipse(13, 21, 20, 14);
    }

    // ── head ────────────────────────────────────────
    g.fillStyle(0xfafaff);
    if (pose === 'happy') {
      g.fillCircle(14, 10, 10);
      // sparkle burst
      g.fillStyle(0xffee44, 0.7);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        g.fillRect(14 + Math.cos(a) * 13 - 2, 10 + Math.sin(a) * 13 - 2, 4, 4);
      }
      g.fillStyle(0xfafaff);
      g.fillCircle(14, 10, 10);
    } else {
      g.fillCircle(14, 10, 10);
    }

    // ── ears ────────────────────────────────────────
    g.fillStyle(0xfafaff);
    g.fillTriangle(4, 3, 10, 13, 2, 14);   // left ear
    g.fillTriangle(24, 3, 28, 14, 18, 13); // right ear
    g.fillStyle(0xffbbbb);
    g.fillTriangle(5, 5, 9, 13, 3, 13);
    g.fillTriangle(23, 5, 27, 13, 19, 13);

    // ── eyes ────────────────────────────────────────
    g.fillStyle(0x1a1a3a);
    g.fillCircle(9, 10, 3.5);
    g.fillCircle(19, 10, 3.5);
    g.fillStyle(0x5588ff);
    g.fillCircle(9, 10, 2);
    g.fillCircle(19, 10, 2);
    g.fillStyle(0xffffff);
    g.fillCircle(10, 9, 1);
    g.fillCircle(20, 9, 1);

    // ── nose (heart shape) ──────────────────────────
    g.fillStyle(0x1a1a3a);
    g.fillCircle(12, 15, 2.5);
    g.fillCircle(16, 15, 2.5);
    g.fillTriangle(10, 15, 18, 15, 14, 19);

    // ── scarf ───────────────────────────────────────
    g.fillStyle(0xe03030);
    g.fillRect(5, 18, 18, 3);
    g.fillStyle(0xff5555);
    g.fillRect(5, 18, 18, 1);

    // ── legs (running) ──────────────────────────────
    if (pose === 'run1') {
      g.fillStyle(0xfafaff);
      g.fillRect(7, 28, 6, 5); g.fillRect(17, 24, 6, 5);
    } else if (pose === 'run2') {
      g.fillStyle(0xfafaff);
      g.fillRect(7, 24, 6, 5); g.fillRect(17, 28, 6, 5);
    }
  }

  // ── Snow Monster ────────────────────────────────────────────────────────────

  _makeMonster() {
    ['walk1', 'walk2'].forEach(pose => {
      const g = this.add.graphics();
      this._drawMonster(g, pose);
      g.generateTexture('monster_' + pose, 30, 34);
      g.destroy();
    });
  }

  _drawMonster(g, pose) {
    // ── legs ────────────────────────────────────────
    g.fillStyle(0xddeeff);
    if (pose === 'walk1') {
      g.fillRoundedRect(6, 26, 8, 8, 3);
      g.fillRoundedRect(16, 28, 8, 6, 3);
    } else {
      g.fillRoundedRect(6, 28, 8, 6, 3);
      g.fillRoundedRect(16, 26, 8, 8, 3);
    }

    // ── body ────────────────────────────────────────
    g.fillStyle(0xeef6ff);
    g.fillCircle(15, 18, 13);

    // ── horns ───────────────────────────────────────
    g.fillStyle(0xaaccee);
    g.fillTriangle(9, 6, 12, 14, 6, 14);  // left horn
    g.fillTriangle(21, 6, 24, 14, 18, 14); // right horn
    g.fillStyle(0xbbddff);
    g.fillTriangle(9, 8, 11, 14, 7, 14);
    g.fillTriangle(21, 8, 23, 14, 19, 14);

    // ── body round ──────────────────────────────────
    g.fillStyle(0xeef6ff);
    g.fillCircle(15, 19, 12);

    // ── snow hat ────────────────────────────────────
    g.fillStyle(0xffffff);
    g.fillTriangle(15, 2, 22, 10, 8, 10);
    g.fillEllipse(15, 10, 16, 6);

    // ── eyes ────────────────────────────────────────
    g.fillStyle(0x222244);
    g.fillCircle(10, 18, 4);
    g.fillCircle(20, 18, 4);
    g.fillStyle(0xffffff);
    g.fillCircle(11, 17, 1.5);
    g.fillCircle(21, 17, 1.5);

    // ── mouth (grin) ────────────────────────────────
    g.fillStyle(0x334466);
    g.fillRect(10, 25, 10, 2);
    g.fillRect(10, 24, 2, 3);
    g.fillRect(18, 24, 2, 3);
    // teeth
    g.fillStyle(0xffffff);
    g.fillRect(12, 25, 2, 2);
    g.fillRect(15, 25, 2, 2);

    // ── cheeks ──────────────────────────────────────
    g.fillStyle(0xbbccff, 0.5);
    g.fillCircle(7, 22, 3);
    g.fillCircle(23, 22, 3);
  }

  // ── Collectible ─────────────────────────────────────────────────────────────

  _makeCollectible() {
    const g = this.add.graphics();
    // Sparkle star
    g.fillStyle(0xffffff);
    // Outer glow (circle)
    g.fillStyle(0xffffff, 0.3);
    g.fillCircle(10, 10, 10);
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(10, 10, 7);
    g.fillStyle(0xffffff);
    g.fillCircle(10, 10, 5);
    // Star rays
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const bx = 10 + Math.cos(a) * 9;
      const by = 10 + Math.sin(a) * 9;
      const cx = 10 + Math.cos(a + 0.2) * 3;
      const cy = 10 + Math.sin(a + 0.2) * 3;
      const dx = 10 + Math.cos(a - 0.2) * 3;
      const dy = 10 + Math.sin(a - 0.2) * 3;
      g.fillTriangle(bx, by, cx, cy, dx, dy);
    }
    g.generateTexture('collectible', 20, 20);
    g.destroy();
  }

  // ── Heart ───────────────────────────────────────────────────────────────────

  _makeHeart() {
    // Full heart
    const gf = this.add.graphics();
    gf.fillStyle(0xff4466);
    gf.fillCircle(5, 5, 5);
    gf.fillCircle(11, 5, 5);
    gf.fillTriangle(0, 7, 16, 7, 8, 16);
    gf.fillStyle(0xff6688);
    gf.fillRect(3, 3, 3, 2);
    gf.generateTexture('heart_full', 16, 16);
    gf.destroy();

    // Empty heart
    const ge = this.add.graphics();
    ge.lineStyle(2, 0xaaaaaa);
    ge.strokeCircle(5, 5, 5);
    ge.strokeCircle(11, 5, 5);
    ge.strokeTriangle(0, 7, 16, 7, 8, 16);
    ge.generateTexture('heart_empty', 16, 16);
    ge.destroy();
  }

  // ── Platform tiles ──────────────────────────────────────────────────────────

  _makePlatformTiles() {
    const tiles = [
      { key: 'plat_forest',   body: 0x7bb8e8, top: 0xffffff },
      { key: 'plat_lake',     body: 0x55aadd, top: 0xaaeeff },
      { key: 'plat_village',  body: 0xff88cc, top: 0xffeeaa },
      { key: 'plat_mountain', body: 0x4466aa, top: 0x88bbff },
      { key: 'plat_castle',   body: 0x7755aa, top: 0xddbbff },
      { key: 'plat_ice',      body: 0x66ccff, top: 0xeeffff }, // slippery
    ];

    tiles.forEach(t => {
      const g = this.add.graphics();
      g.fillStyle(t.body);
      g.fillRoundedRect(0, 4, 64, 16, 3);
      g.fillStyle(t.top);
      g.fillRoundedRect(0, 0, 64, 6, 3);
      // Snow drifts on top
      g.fillStyle(0xffffff, 0.6);
      g.fillCircle(12, 2, 4);
      g.fillCircle(32, 1, 5);
      g.fillCircle(52, 2, 4);
      g.generateTexture(t.key, 64, 20);
      g.destroy();
    });
  }

  // ── Ground tile ─────────────────────────────────────────────────────────────

  _makeGround() {
    const themes = [
      { key: 'gnd_forest',   body: 0x4a7c3f, top: 0xeaf6ff },
      { key: 'gnd_lake',     body: 0x3d8ec9, top: 0xaaddff },
      { key: 'gnd_village',  body: 0xe85a8a, top: 0xfffaee },
      { key: 'gnd_mountain', body: 0x334466, top: 0xccddff },
      { key: 'gnd_castle',   body: 0x553388, top: 0xccaaff },
    ];
    themes.forEach(t => {
      const g = this.add.graphics();
      g.fillStyle(t.body);
      g.fillRect(0, 8, 64, 56);
      g.fillStyle(t.top);
      g.fillRect(0, 0, 64, 10);
      g.fillStyle(0xffffff, 0.5);
      g.fillCircle(10, 3, 5); g.fillCircle(30, 2, 6); g.fillCircle(54, 3, 5);
      g.generateTexture(t.key, 64, 64);
      g.destroy();
    });
  }

  // ── Portal ──────────────────────────────────────────────────────────────────

  _makePortal() {
    const g = this.add.graphics();
    // Outer glow
    g.fillStyle(0x88ffcc, 0.2);
    g.fillCircle(20, 30, 20);
    // Portal ring
    g.lineStyle(4, 0x44ffaa, 1);
    g.strokeCircle(20, 24, 16);
    g.lineStyle(2, 0xaaffdd, 0.7);
    g.strokeCircle(20, 24, 12);
    // Inner glow
    g.fillStyle(0x00ffaa, 0.5);
    g.fillCircle(20, 24, 10);
    g.fillStyle(0xaaffdd, 0.8);
    g.fillCircle(20, 24, 6);
    // Sparkles
    g.fillStyle(0xffffff);
    g.fillRect(19, 8, 2, 4);
    g.fillRect(28, 14, 4, 2);
    g.fillRect(19, 34, 2, 4);
    g.fillRect(8, 14, 4, 2);
    // Ground base
    g.fillStyle(0x44ffaa, 0.5);
    g.fillEllipse(20, 46, 24, 8);
    g.generateTexture('portal', 40, 50);
    g.destroy();
  }

  // ── Switch (puzzle) ──────────────────────────────────────────────────────────

  _makeSwitch() {
    // Off state
    const gOff = this.add.graphics();
    gOff.fillStyle(0x886622);
    gOff.fillRoundedRect(0, 0, 28, 20, 4);
    gOff.fillStyle(0xffaa00);
    gOff.fillCircle(14, 10, 6);
    gOff.fillStyle(0xffcc44);
    gOff.fillCircle(12, 8, 2);
    gOff.generateTexture('switch_off', 28, 20);
    gOff.destroy();

    // On state
    const gOn = this.add.graphics();
    gOn.fillStyle(0x448822);
    gOn.fillRoundedRect(0, 0, 28, 20, 4);
    gOn.fillStyle(0x44ff88);
    gOn.fillCircle(14, 10, 6);
    gOn.fillStyle(0xaaffcc);
    gOn.fillCircle(12, 8, 2);
    // glow
    gOn.lineStyle(2, 0x00ff88, 0.5);
    gOn.strokeCircle(14, 10, 9);
    gOn.generateTexture('switch_on', 28, 20);
    gOn.destroy();
  }

  // ── Gate ─────────────────────────────────────────────────────────────────────

  _makeGate() {
    const g = this.add.graphics();
    g.fillStyle(0x553388);
    g.fillRect(0, 0, 40, 120);
    g.fillStyle(0x7755aa);
    for (let y = 0; y < 120; y += 12) {
      g.fillRect(0, y, 40, 2);
    }
    g.lineStyle(3, 0xddbbff);
    g.strokeRect(0, 0, 40, 120);
    // Lock
    g.fillStyle(0xcc8833);
    g.fillCircle(20, 60, 10);
    g.fillRect(14, 60, 12, 14);
    g.fillStyle(0xffaa44);
    g.fillCircle(20, 58, 6);
    g.generateTexture('gate_closed', 40, 120);
    g.destroy();
  }

  // ── Tree decoration ──────────────────────────────────────────────────────────

  _makeTree() {
    const g = this.add.graphics();
    // trunk
    g.fillStyle(0x8b5e3c);
    g.fillRect(18, 36, 8, 14);
    // canopy layers
    g.fillStyle(0x2d7a2d);
    g.fillTriangle(22, 0, 44, 28, 0, 28);
    g.fillStyle(0x44aa44);
    g.fillTriangle(22, 8, 42, 32, 2, 32);
    g.fillStyle(0x66cc66);
    g.fillTriangle(22, 16, 40, 36, 4, 36);
    // snow
    g.fillStyle(0xeef8ff, 0.8);
    g.fillTriangle(22, 2, 38, 22, 6, 22);
    g.generateTexture('tree', 44, 50);
    g.destroy();
  }

  // ── Particle (sparkle, used for collectible effects) ─────────────────────────

  _makeParticle() {
    const g = this.add.graphics();
    g.fillStyle(0xffffff);
    g.fillCircle(4, 4, 4);
    g.generateTexture('particle', 8, 8);
    g.destroy();
  }

  // ── Snowball (falling obstacle in mountain level) ─────────────────────────────

  _makeSnowball() {
    const g = this.add.graphics();
    g.fillStyle(0xeef6ff);
    g.fillCircle(8, 8, 8);
    g.fillStyle(0xffffff);
    g.fillCircle(6, 6, 3);
    g.generateTexture('snowball', 16, 16);
    g.destroy();
  }
}
