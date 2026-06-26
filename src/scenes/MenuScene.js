// MenuScene — main menu with title, start, level select, and how-to-play.

export default class MenuScene extends Phaser.Scene {
  constructor() { super({ key: 'MenuScene' }); }

  init() {
    this.selectedLevel = parseInt(localStorage.getItem('js_lastLevel') || '1', 10);
    this.maxUnlocked = parseInt(localStorage.getItem('js_maxLevel') || '1', 10);
    this.screen = 'main'; // 'main' | 'levelselect' | 'howtoplay'
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // ── Background ──────────────────────────────────────────────────────────
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a0a4a, 0x1a0a4a, 0x0a2080, 0x0a2080, 1);
    bg.fillRect(0, 0, W, H);

    // Snow particles
    this._snowEmitter = this.add.particles(0, 0, 'particle', {
      x: { min: 0, max: W },
      y: -10,
      speedY: { min: 40, max: 100 },
      speedX: { min: -20, max: 20 },
      scale: { start: 0.6, end: 0.1 },
      alpha: { start: 0.8, end: 0 },
      lifespan: { min: 3000, max: 6000 },
      quantity: 1,
      frequency: 120,
      tint: 0xaaddff,
    });

    // Stars background
    for (let i = 0; i < 60; i++) {
      const x = Phaser.Math.Between(0, W);
      const y = Phaser.Math.Between(0, H * 0.7);
      const s = Phaser.Math.FloatBetween(0.5, 1.5);
      const star = this.add.rectangle(x, y, s * 2, s * 2, 0xffffff);
      this.tweens.add({
        targets: star,
        alpha: { from: 0.3, to: 1 },
        duration: Phaser.Math.Between(800, 2000),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 2000),
      });
    }

    // ── Title ───────────────────────────────────────────────────────────────
    this._titleGroup = this.add.group();

    const titleShadow = this.add.text(W / 2 + 3, 78, 'Jonathan & Snowi', {
      fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif',
      fontSize: '38px',
      color: '#000033',
    }).setOrigin(0.5);
    const title = this.add.text(W / 2, 75, 'Jonathan & Snowi', {
      fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif',
      fontSize: '38px',
      color: '#ffffff',
      stroke: '#3355cc',
      strokeThickness: 6,
    }).setOrigin(0.5);

    const subtitle = this.add.text(W / 2, 118, 'Adventure! ⭐', {
      fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif',
      fontSize: '28px',
      color: '#ffdd44',
      stroke: '#cc8800',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [title, titleShadow],
      y: { from: 70, to: 78 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.tweens.add({
      targets: subtitle,
      y: { from: 115, to: 123 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
      delay: 200,
    });

    // Jonathan & Snowi sprites on menu
    this._jonathan = this.add.image(W / 2 - 60, 185, 'jonathan_idle').setScale(2.8);
    this._snowi = this.add.image(W / 2 + 60, 190, 'snowi_happy').setScale(2.8);

    this.tweens.add({
      targets: this._jonathan,
      y: { from: 180, to: 192 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.tweens.add({
      targets: this._snowi,
      y: { from: 185, to: 197 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
      delay: 300,
    });

    // ── Main menu buttons (visual only) ────────────────────────────────────
    this._btnDefs = [
      { y: 268, label: '🎮  Mulai Petualangan!', color: 0x2266ee },
      { y: 318, label: '🗺️  Pilih Level',        color: 0x226622 },
      { y: 368, label: '❓  Cara Bermain',        color: 0x882266 },
    ];

    this._btnDefs.forEach(b => {
      const bg = this.add.graphics();
      bg.fillStyle(b.color, 0.85);
      bg.fillRoundedRect(W / 2 - 160, b.y - 22, 320, 44, 10);
      bg.lineStyle(2, 0xffffff, 0.4);
      bg.strokeRoundedRect(W / 2 - 160, b.y - 22, 320, 44, 10);
      b.bg = bg;
      this.add.text(W / 2, b.y, b.label, {
        fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif',
        fontSize: '18px', color: '#ffffff',
      }).setOrigin(0.5);
    });

    // ── Debug coordinate display ──────────────────────────────────────────
    this._dbg = this.add.text(W / 2, H - 30, 'Ketuk tombol di atas', {
      fontFamily: 'monospace', fontSize: '13px', color: '#ffff44',
      stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(400);

    // ── Scene-level tap handler — works reliably on iOS Safari ───────────
    this._tapping = false;
    this.input.on('pointerdown', (pointer) => {
      const { x, y } = pointer;
      this._dbg.setText(`x=${Math.round(x)} y=${Math.round(y)}`);

      if (this._tapping) return;

      // Visual tap feedback
      const dot = this.add.circle(x, y, 18, 0xffffff, 0.5).setDepth(300);
      this.tweens.add({ targets: dot, alpha: 0, scaleX: 2, scaleY: 2, duration: 350,
        onComplete: () => { if (dot.active) dot.destroy(); } });

      // Skip if an overlay is open
      if (this._levelSelectContainer?.visible || this._howToPlayContainer?.visible) return;

      // Hit-test main buttons (generous margin for touch)
      const hw = 250, margin = 40;
      if (Math.abs(x - W / 2) < hw) {
        for (const b of this._btnDefs) {
          if (y >= b.y - margin && y <= b.y + margin) {
            this._tapping = true;
            b.bg.setAlpha(0.4);
            this._dbg.setText(`HIT! y=${Math.round(y)} → Btn ${b.y}`);
            this.time.delayedCall(120, () => {
              b.bg.setAlpha(0.85);
              this._tapping = false;
              if (b.y === 268) this.scene.start('GameScene', { level: 1, lives: 3 });
              else if (b.y === 318) this._showLevelSelect();
              else if (b.y === 368) this._showHowToPlay();
            });
            return;
          }
        }
      }
      this._dbg.setText(`x=${Math.round(x)} y=${Math.round(y)} [miss]`);
    });

    // ── Credits ──────────────────────────────────────────────────────────────
    this.add.text(W / 2, H - 18, 'Jonathan & Snowi Adventure  |  Gunakan keyboard atau layar sentuh', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: '#8888bb',
    }).setOrigin(0.5);

    // Level select overlay (hidden initially)
    this._buildLevelSelect(W, H);
    this._levelSelectContainer.setVisible(false);

    // How to play overlay (hidden initially)
    this._buildHowToPlay(W, H);
    this._howToPlayContainer.setVisible(false);
  }

  _makeBtn(x, y, label, color, callback) {
    const bg = this.add.graphics();
    bg.fillStyle(color, 0.85);
    bg.fillRoundedRect(x - 160, y - 22, 320, 44, 10);
    bg.lineStyle(2, 0xffffff, 0.5);
    bg.strokeRoundedRect(x - 160, y - 22, 320, 44, 10);

    const txt = this.add.text(x, y, label, {
      fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Zone covers the full button area — reliable on mobile touch
    const zone = this.add.zone(x, y, 330, 52).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => { bg.setAlpha(1); txt.setScale(1.04); });
    zone.on('pointerout',  () => { bg.setAlpha(0.85); txt.setScale(1); });
    zone.on('pointerdown', () => {
      bg.setAlpha(0.4); txt.setScale(0.96);
      this.time.delayedCall(120, () => { bg.setAlpha(0.85); txt.setScale(1); callback(); });
    });

    return { bg, txt, zone };
  }

  _buildLevelSelect(W, H) {
    this._levelSelectContainer = this.add.container(0, 0);

    const overlay = this.add.graphics();
    overlay.fillStyle(0x000022, 0.88);
    overlay.fillRect(0, 0, W, H);
    this._levelSelectContainer.add(overlay);

    const title = this.add.text(W / 2, 50, '🗺️ Pilih Level', {
      fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif',
      fontSize: '28px',
      color: '#ffffff',
    }).setOrigin(0.5);
    this._levelSelectContainer.add(title);

    const levelNames = [
      'Snowy Forest 🌲',
      'Frozen Lake ❄️',
      'Candy Village 🍬',
      'Ice Mountain ⛰️',
      'Snow Castle 🏰',
    ];

    levelNames.forEach((name, i) => {
      const unlocked = i + 1 <= this.maxUnlocked;
      const col = i % 3;
      const row = Math.floor(i / 3);
      const bx = W / 2 - 200 + col * 200;
      const by = 145 + row * 120;

      const card = this.add.graphics();
      card.fillStyle(unlocked ? 0x224488 : 0x333344, 0.9);
      card.fillRoundedRect(bx - 80, by - 50, 160, 100, 10);
      card.lineStyle(2, unlocked ? 0x88aaff : 0x555566, 1);
      card.strokeRoundedRect(bx - 80, by - 50, 160, 100, 10);
      this._levelSelectContainer.add(card);

      const numTxt = this.add.text(bx, by - 18, `Level ${i + 1}`, {
        fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif',
        fontSize: '16px',
        color: unlocked ? '#ffffff' : '#666688',
      }).setOrigin(0.5);
      this._levelSelectContainer.add(numTxt);

      const nameTxt = this.add.text(bx, by + 6, name, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '12px',
        color: unlocked ? '#aaccff' : '#555566',
        wordWrap: { width: 140 },
      }).setOrigin(0.5);
      this._levelSelectContainer.add(nameTxt);

      if (unlocked) {
        const playBtn = this.add.text(bx, by + 34, '▶ Main', {
          fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif',
          fontSize: '14px',
          color: '#ffffff',
          backgroundColor: '#2255cc',
          padding: { x: 12, y: 5 },
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        playBtn.on('pointerdown', () => {
          this._levelSelectContainer.setVisible(false);
          this.scene.start('GameScene', { level: i + 1, lives: 3 });
        });
        this._levelSelectContainer.add(playBtn);
      } else {
        const lock = this.add.text(bx, by + 34, '🔒 Terkunci', {
          fontFamily: 'Arial, sans-serif',
          fontSize: '12px',
          color: '#555566',
        }).setOrigin(0.5);
        this._levelSelectContainer.add(lock);
      }
    });

    const backBtn = this._makeBtn(W / 2, H - 50, '← Kembali', 0x553388, () => {
      this._levelSelectContainer.setVisible(false);
    });
    this._levelSelectContainer.add([backBtn.bg, backBtn.txt]);
  }

  _buildHowToPlay(W, H) {
    this._howToPlayContainer = this.add.container(0, 0);

    const overlay = this.add.graphics();
    overlay.fillStyle(0x000022, 0.92);
    overlay.fillRect(0, 0, W, H);
    this._howToPlayContainer.add(overlay);

    const title = this.add.text(W / 2, 45, '❓ Cara Bermain', {
      fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif',
      fontSize: '26px',
      color: '#ffffff',
    }).setOrigin(0.5);
    this._howToPlayContainer.add(title);

    const lines = [
      ['⬅ ➡  atau  A D', 'Bergerak kiri / kanan'],
      ['⬆  atau  W  atau  SPASI', 'Lompat'],
      ['❤ ❤ ❤  Tiga nyawa', 'Kena monster = kehilangan 1 nyawa'],
      ['✨  Kumpulkan semua item', 'Lalu masuk portal untuk ke level berikutnya!'],
      ['📱  Layar sentuh', 'Gunakan tombol ◀ ▶ ▲ di layar'],
      ['⭐  Snowi selalu bersamamu!', 'Dia bahagia saat kamu mengambil item'],
    ];

    lines.forEach(([key, val], i) => {
      const y = 95 + i * 50;

      const keyTxt = this.add.text(W / 2 - 30, y, key, {
        fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif',
        fontSize: '15px',
        color: '#ffdd66',
        align: 'right',
      }).setOrigin(1, 0.5);
      this._howToPlayContainer.add(keyTxt);

      const valTxt = this.add.text(W / 2, y, '—  ' + val, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '14px',
        color: '#ccddff',
      }).setOrigin(0, 0.5);
      this._howToPlayContainer.add(valTxt);
    });

    const backBtn = this._makeBtn(W / 2, H - 50, '← Kembali', 0x553388, () => {
      this._howToPlayContainer.setVisible(false);
    });
    this._howToPlayContainer.add([backBtn.bg, backBtn.txt]);
  }

  _showLevelSelect() {
    this._levelSelectContainer.setVisible(true);
  }

  _showHowToPlay() {
    this._howToPlayContainer.setVisible(true);
  }
}
