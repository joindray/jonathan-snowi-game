// CompleteScene — handles both Level Complete and Game Complete screens.

export default class CompleteScene extends Phaser.Scene {
  constructor() { super({ key: 'CompleteScene' }); }

  init(data) {
    this.levelNum     = data.level || 1;
    this.lives        = data.lives || 3;
    this.isGameComplete = !!data.isGameComplete;
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // Background gradient
    const bg = this.add.graphics();
    if (this.isGameComplete) {
      bg.fillGradientStyle(0x1a0a4a, 0x1a0a4a, 0x400090, 0x400090, 1);
    } else {
      bg.fillGradientStyle(0x0a2a5a, 0x0a2a5a, 0x0a5a2a, 0x0a5a2a, 1);
    }
    bg.fillRect(0, 0, W, H);

    // Confetti / sparkles
    this.add.particles(0, 0, 'particle', {
      x: { min: 0, max: W },
      y: -10,
      speedY: { min: 60, max: 150 },
      speedX: { min: -40, max: 40 },
      scale: { start: 1, end: 0 },
      alpha: { start: 0.9, end: 0 },
      lifespan: { min: 2000, max: 4000 },
      quantity: 2,
      frequency: 80,
      tint: this.isGameComplete
        ? [0xffdd44, 0xff88cc, 0x44ffaa, 0x88aaff, 0xff6644, 0x44ddff]
        : [0xffdd44, 0x88aaff, 0x44ffaa],
    });

    if (this.isGameComplete) {
      this._showGameComplete(W, H);
    } else {
      this._showLevelComplete(W, H);
    }

    // Jonathan & Snowi celebrating
    const jx = W / 2 - 50, sy = H / 2 + 40;
    const jonathan = this.add.image(jx, sy, 'jonathan_idle').setScale(2.5).setDepth(10);
    const snowi    = this.add.image(W / 2 + 50, sy, 'snowi_happy').setScale(2.5).setDepth(10);

    this.tweens.add({
      targets: jonathan,
      y: { from: sy, to: sy - 18 },
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.tweens.add({
      targets: snowi,
      y: { from: sy, to: sy - 22 },
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
      delay: 150,
    });
    // Snowi spin on game complete
    if (this.isGameComplete) {
      this.tweens.add({
        targets: snowi,
        angle: 360,
        duration: 900,
        repeat: -1,
        ease: 'Linear',
      });
    }
  }

  _showLevelComplete(W, H) {
    const nextLevel = this.levelNum + 1;

    // "Great job!" title
    const titleShadow = this.add.text(W / 2 + 3, 78, 'Hebat, Jonathan! 🎉', {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '36px', color: '#000033',
    }).setOrigin(0.5);
    const title = this.add.text(W / 2, 75, 'Hebat, Jonathan! 🎉', {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '36px',
      color: '#ffffff', stroke: '#2266cc', strokeThickness: 5,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [title, titleShadow],
      scaleX: { from: 0.8, to: 1 },
      scaleY: { from: 0.8, to: 1 },
      duration: 400,
      ease: 'Back.out',
    });

    // Level name
    const LEVEL_NAMES = ['Snowy Forest', 'Frozen Lake', 'Candy Village', 'Ice Mountain', 'Snow Castle'];
    this.add.text(W / 2, 120, `Level ${this.levelNum} — ${LEVEL_NAMES[this.levelNum - 1]} selesai! ⭐`, {
      fontFamily: 'Arial, sans-serif', fontSize: '16px', color: '#aaccff',
    }).setOrigin(0.5);

    // Snowi says...
    const bubble = this.add.graphics();
    bubble.fillStyle(0xffffff, 0.9);
    bubble.fillRoundedRect(W / 2 - 170, 155, 340, 50, 10);
    bubble.fillTriangle(W / 2 + 30, 200, W / 2 + 60, 215, W / 2 + 50, 200);
    this.add.text(W / 2 - 8, 180, '"Snowi bangga padamu! 🦊💕"', {
      fontFamily: 'Arial, sans-serif', fontSize: '14px', color: '#224466',
    }).setOrigin(0.5);

    // Next level button
    if (nextLevel <= 5) {
      this._makeBtn(W / 2, 290, `🌟  Level ${nextLevel} →`, 0x2266cc, () => {
        this.scene.start('GameScene', { level: nextLevel, lives: this.lives });
      });
    }

    // Restart & menu buttons
    this._makeBtn(W / 2, 340, '🔄  Main Lagi Level Ini', 0x448822, () => {
      this.scene.start('GameScene', { level: this.levelNum, lives: 3 });
    });
    this._makeBtn(W / 2, 388, '🏠  Menu Utama', 0x553388, () => {
      this.scene.start('MenuScene');
    });
  }

  _showGameComplete(W, H) {
    // Epic title
    const titleShadow = this.add.text(W / 2 + 4, 56, 'Selamat, Pahlawan Kecil!', {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '34px', color: '#000033',
    }).setOrigin(0.5);
    const title = this.add.text(W / 2, 53, 'Selamat, Pahlawan Kecil!', {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '34px',
      color: '#ffdd44', stroke: '#884400', strokeThickness: 5,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [title, titleShadow],
      scaleX: { from: 0.7, to: 1 },
      scaleY: { from: 0.7, to: 1 },
      duration: 500,
      ease: 'Back.out',
    });

    const messages = [
      { y: 98,  text: '"Kamu lakukan, Jonathan!" ⭐', size: '18px', color: '#ffffff' },
      { y: 128, text: '"Snowi bangga padamu!" 🦊💕', size: '17px', color: '#ffbbff' },
      { y: 158, text: '"Snow Kingdom telah terselamatkan!" ❄️🏰', size: '16px', color: '#aaddff' },
    ];

    messages.forEach((m, i) => {
      const txt = this.add.text(W / 2, m.y, m.text, {
        fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: m.size,
        color: m.color, stroke: '#000033', strokeThickness: 3,
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: txt, alpha: 1, duration: 400, delay: 300 + i * 200 });
    });

    // Victory banner
    const banner = this.add.graphics();
    banner.fillStyle(0xffdd44, 0.2);
    banner.fillRoundedRect(W / 2 - 200, 180, 400, 60, 12);
    banner.lineStyle(2, 0xffdd44, 0.6);
    banner.strokeRoundedRect(W / 2 - 200, 180, 400, 60, 12);
    const bannerTxt = this.add.text(W / 2, 210, '🏆 Petualangan Selesai! 🏆', {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '22px',
      color: '#ffdd44', stroke: '#664400', strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: bannerTxt, alpha: 1, duration: 500, delay: 800 });

    // Play again (from level 1)
    this._makeBtn(W / 2, 310, '🎮  Main Dari Awal', 0x2266cc, () => {
      localStorage.removeItem('js_maxLevel');
      this.scene.start('GameScene', { level: 1, lives: 3 });
    });
    this._makeBtn(W / 2, 360, '🗺️  Pilih Level', 0x553388, () => {
      this.scene.start('MenuScene');
    });

    // Stars rating
    const stars = '⭐⭐⭐';
    this.add.text(W / 2, 410, stars, { fontSize: '36px' }).setOrigin(0.5).setAlpha(0);
    this.time.delayedCall(800, () => {
      const starTxt = this.add.text(W / 2, 410, stars, { fontSize: '36px' }).setOrigin(0.5);
      this.tweens.add({ targets: starTxt, scaleX: { from: 0, to: 1.2 }, scaleY: { from: 0, to: 1.2 }, duration: 500, ease: 'Back.out',
        onComplete: () => this.tweens.add({ targets: starTxt, scaleX: 1, scaleY: 1, duration: 200 }) });
    });
  }

  _makeBtn(x, y, label, color, callback) {
    const bg = this.add.graphics();
    bg.fillStyle(color, 0.88);
    bg.fillRoundedRect(x - 150, y - 20, 300, 40, 9);
    bg.lineStyle(2, 0xffffff, 0.4);
    bg.strokeRoundedRect(x - 150, y - 20, 300, 40, 9);

    const txt = this.add.text(x, y, label, {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '17px', color: '#ffffff',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    txt.on('pointerover', () => { bg.setAlpha(1); this.tweens.add({ targets: txt, scaleX: 1.05, scaleY: 1.05, duration: 70 }); });
    txt.on('pointerout',  () => { bg.setAlpha(0.88); this.tweens.add({ targets: txt, scaleX: 1, scaleY: 1, duration: 70 }); });
    txt.on('pointerdown', () => {
      this.tweens.add({ targets: [bg, txt], alpha: 0.4, duration: 60, yoyo: true, onComplete: callback });
    });
  }
}
