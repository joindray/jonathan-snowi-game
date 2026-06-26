// GameScene — handles all 5 levels using the LEVELS data array.
// Characters: Jonathan (player) + Snowi (companion AI).

import { LEVELS } from '../data/levels.js';

export default class GameScene extends Phaser.Scene {
  constructor() { super({ key: 'GameScene' }); }

  init(data) {
    this.levelNum = data.level || 1;
    this.lives    = (data.lives !== undefined) ? data.lives : 3;
  }

  create() {
    this.levelData   = LEVELS[this.levelNum - 1];
    this.collected   = 0;
    this.playerAlive = true;
    this.levelDone   = false;
    this.isPaused    = false;
    this.invincible  = false;
    this._jumpJustPressed = false;
    this._coyoteTimer     = 0;
    this._snowiHappy      = false;
    this._snowiHappyTimer = 0;
    this._movingPlatforms = [];
    this._switchObjects   = [];
    this._switchCount     = 0;
    this._gateOpen        = false;

    const W = this.levelData.worldWidth;
    const H = this.levelData.worldHeight;
    this.physics.world.setBounds(0, 0, W, H);
    this.physics.world.gravity.y = 900;

    this._initAudio();
    this._createBackground(W, H);
    this._createGround(W, H);
    this._createPlatforms();
    if (this.levelData.puzzle) this._createPuzzle();
    this._createCollectibles();
    this._createEnemies();
    this._createPortal();
    this._createPlayer();
    this._createSnowi();
    this._setupCollisions();

    this.cameras.main.setBounds(0, 0, W, H);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    this._createHUD();
    this._setupInput();
    this._setupTouchControls();
    this._showLevelIntro();
  }

  // ── Audio (Web Audio API) ────────────────────────────────────────────────────

  _initAudio() {
    try { this._ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch(e) { this._ctx = null; }
  }

  _beep(type) {
    const ctx = this._ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const play = (freq, dur, wavetype, vol, delay = 0) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = wavetype;
      o.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(vol, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      o.start(now + delay); o.stop(now + delay + dur);
    };
    switch(type) {
      case 'jump':    play(320, 0.12, 'square', 0.07); play(640, 0.08, 'square', 0.04, 0.06); break;
      case 'collect': [523, 659, 784].forEach((f, i) => play(f, 0.18, 'sine', 0.09, i * 0.07)); break;
      case 'hit':     play(200, 0.28, 'sawtooth', 0.14); play(100, 0.18, 'sawtooth', 0.08, 0.1); break;
      case 'switch':  play(440, 0.12, 'sine', 0.08); play(880, 0.2, 'sine', 0.08, 0.12); break;
      case 'gate':    [220, 330, 440, 660].forEach((f, i) => play(f, 0.35, 'sine', 0.1, i * 0.08)); break;
      case 'complete': [523,587,659,784,880,1046].forEach((f,i) => play(f, 0.3, 'sine', 0.1, i*0.09)); break;
    }
  }

  // ── Background ───────────────────────────────────────────────────────────────

  _createBackground(W, H) {
    const ld = this.levelData;
    const bg = this.add.graphics().setDepth(0);
    bg.fillGradientStyle(ld.bgTop, ld.bgTop, ld.bgBottom, ld.bgBottom, 1);
    bg.fillRect(0, 0, W, H);

    // Snow particles
    this.add.particles(0, -10, 'particle', {
      x: { min: 0, max: W },
      y: -10,
      speedY: { min: 50, max: 130 },
      speedX: { min: -25, max: 25 },
      scale: { start: 0.7, end: 0.1 },
      alpha: { start: 0.7, end: 0 },
      lifespan: { min: 3500, max: 7000 },
      quantity: 1,
      frequency: 150,
      tint: 0xddeeff,
    }).setDepth(1);

    // Trees (level 1 only for now, but decorations work for all)
    if (ld.decorations) {
      ld.decorations.forEach(d => {
        if (d.type === 'tree') this.add.image(d.x, d.y, 'tree').setOrigin(0.5, 1).setDepth(2);
      });
    }
  }

  // ── Ground ───────────────────────────────────────────────────────────────────

  _createGround(W, H) {
    const ld = this.levelData;
    const gndKey = `gnd_${ld.theme}`;
    this._ground = this.physics.add.staticGroup();
    const tileW = 64;
    const count = Math.ceil(W / tileW) + 2;
    for (let i = 0; i < count; i++) {
      const tile = this._ground.create(i * tileW + 32, ld.groundY + 32, gndKey);
      tile.setDepth(5).refreshBody();
    }
  }

  // ── Platforms ────────────────────────────────────────────────────────────────

  _createPlatforms() {
    const ld = this.levelData;
    const platKey = `plat_${ld.theme}`;
    const iceKey = 'plat_ice';
    this._platforms = this.physics.add.staticGroup();

    ld.platforms.forEach(p => {
      const tileW = 64;
      const count = Math.ceil(p.w / tileW);
      const key = p.slippery ? iceKey : platKey;

      if (p.moving) {
        // Moving platform — use dynamic physics image
        const mp = this.physics.add.image(p.x, p.y, key);
        mp.setImmovable(true).setAllowGravity(false).setDepth(5);
        mp.setDisplaySize(p.w, 20);
        mp.body.setSize(p.w, 20);
        mp.isSlippery = false;
        mp.isMoving   = true;
        mp.moveAxis   = p.moveAxis;
        mp.moveRange  = p.moveRange;
        mp.moveSpeed  = p.moveSpeed;
        mp.startX     = p.x;
        mp.startY     = p.y;
        mp.moveDir    = 1;
        this._movingPlatforms.push(mp);
      } else {
        // Static platform — tile horizontally
        for (let i = 0; i < count; i++) {
          const tx = p.x - p.w / 2 + i * tileW + tileW / 2;
          const tile = this._platforms.create(tx, p.y, key);
          tile.setDepth(5).refreshBody();
          tile.isSlippery = !!p.slippery;
        }
      }
    });
  }

  // ── Puzzle (switches + gate) ──────────────────────────────────────────────────

  _createPuzzle() {
    const puz = this.levelData.puzzle;
    if (puz.type !== 'switches') return;

    puz.switchPositions.forEach((sp, i) => {
      const sw = this.physics.add.staticImage(sp.x, sp.y - 10, 'switch_off');
      sw.setDepth(6).refreshBody();
      sw.switchIndex = i;
      sw.activated = false;
      this._switchObjects.push(sw);
    });

    // Gate
    const g = puz.gate;
    this._gate = this.physics.add.staticImage(g.x, g.y, 'gate_closed');
    this._gate.setDepth(6);
    this._gate.setDisplaySize(g.w, g.h);
    this._gate.body.setSize(g.w, g.h);
    this._gate.refreshBody();
  }

  // ── Collectibles ──────────────────────────────────────────────────────────────

  _createCollectibles() {
    const ld = this.levelData;
    this._collectibles = this.physics.add.staticGroup();
    ld.collectibles.forEach(c => {
      const col = this._collectibles.create(c.x, c.y, 'collectible');
      col.setDepth(7);
      col.setTint(ld.collectibleColor);
      col.refreshBody();
      col._baseY = c.y;
    });
  }

  // ── Enemies ───────────────────────────────────────────────────────────────────

  _createEnemies() {
    this._enemies = this.physics.add.group();
    this.levelData.enemies.forEach(e => {
      const monster = this._enemies.create(e.x, e.y, 'monster_walk1');
      monster.setDepth(8);
      monster.setGravityY(200);
      monster.setCollideWorldBounds(true);
      monster.patrolRange = e.patrol;
      monster.startX      = e.x;
      monster.startY      = e.y;
      monster.monsterType = e.type;
      monster.moveDir     = 1;
      monster.bounceDir   = -1;
      monster._frame      = 0;
      monster._frameTimer = 0;
      if (e.type === 'bouncer') {
        monster.setVelocityY(-200);
        monster.setBounceY(0.85);
      } else {
        monster.setVelocityX(60);
      }
    });
  }

  // ── Portal ────────────────────────────────────────────────────────────────────

  _createPortal() {
    const p = this.levelData.portalPos;
    this._portal = this.physics.add.staticImage(p.x, p.y, 'portal');
    this._portal.setDepth(6).refreshBody();
    // Pulse animation
    this.tweens.add({
      targets: this._portal,
      alpha: { from: 0.7, to: 1 },
      duration: 800,
      yoyo: true,
      repeat: -1,
    });
  }

  // ── Player (Jonathan) ─────────────────────────────────────────────────────────

  _createPlayer() {
    const s = this.levelData.playerStart;
    this.player = this.physics.add.sprite(s.x, s.y, 'jonathan_idle');
    this.player.setDepth(10);
    this.player.setCollideWorldBounds(true);
    this.player.setGravityY(200);  // extra gravity on top of world gravity
    this.player.body.setSize(18, 38);
    this.player.body.setOffset(7, 10);
    this._pFrame = 'idle';
    this._pFrameTimer = 0;
    this._pRunAlt = 0;
  }

  // ── Snowi companion ───────────────────────────────────────────────────────────

  _createSnowi() {
    const s = this.levelData.playerStart;
    this._snowi = this.add.image(s.x - 40, s.y + 4, 'snowi_idle').setDepth(9).setScale(1.05);
    this._snowiPosHistory = [];
    this._snowiFrameTimer = 0;
    this._snowiFrameIdx   = 0;
    this._snowi._prevX    = s.x - 40;
  }

  // ── Collisions ────────────────────────────────────────────────────────────────

  _setupCollisions() {
    // Player <-> ground & platforms
    this.physics.add.collider(this.player, this._ground);
    this.physics.add.collider(this.player, this._platforms);
    this.physics.add.collider(this.player, this._movingPlatforms);

    // Enemies <-> ground & platforms
    this.physics.add.collider(this._enemies, this._ground);
    this.physics.add.collider(this._enemies, this._platforms);

    // Player <-> collectibles
    this.physics.add.overlap(this.player, this._collectibles, this._onCollect, null, this);

    // Player <-> enemies
    this.physics.add.overlap(this.player, this._enemies, this._onEnemyHit, null, this);

    // Player <-> portal
    this.physics.add.overlap(this.player, this._portal, this._onPortal, null, this);

    // Player <-> switches
    if (this._switchObjects.length) {
      this._switchObjects.forEach(sw => {
        this.physics.add.overlap(this.player, sw, (player, swObj) => {
          this._onSwitch(swObj);
        });
      });
    }

    // Player <-> gate
    if (this._gate && !this._gateOpen) {
      this._gateCollider = this.physics.add.collider(this.player, this._gate);
    }
  }

  // ── Event Handlers ────────────────────────────────────────────────────────────

  _onCollect(player, item) {
    item.destroy();
    this.collected++;
    this._beep('collect');
    this._updateCollectibleHUD();

    // Sparkle effect (Phaser 3.60 emitter API)
    const emitter = this.add.particles(item.x, item.y, 'particle', {
      speed: { min: 60, max: 150 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 500,
      tint: this.levelData.collectibleColor,
    });
    emitter.explode(12);
    this.time.delayedCall(800, () => { if (emitter?.active) emitter.destroy(); });

    // Snowi happy reaction
    this._snowiHappy = true;
    this._snowiHappyTimer = 1200;
    this._snowi.setTexture('snowi_happy');
    this.tweens.add({
      targets: this._snowi,
      y: this._snowi.y - 20,
      duration: 200,
      yoyo: true,
      ease: 'Power2',
    });

    // Check win condition (collect all AND reach portal)
    if (this.collected >= this.levelData.collectibleCount) {
      // Flash the portal to indicate readiness
      this.tweens.add({
        targets: this._portal,
        tint: 0xffffff,
        duration: 200,
        yoyo: true,
        repeat: 3,
      });
      const tip = this.add.text(
        this.player.x, this.player.y - 60,
        '✨ Cari portal!',
        { fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '16px', color: '#ffff88', stroke: '#000044', strokeThickness: 3 }
      ).setDepth(30).setOrigin(0.5);
      this.tweens.add({ targets: tip, y: tip.y - 30, alpha: 0, duration: 2000, onComplete: () => tip.destroy() });
    }
  }

  _onEnemyHit(player, enemy) {
    if (this.invincible || !this.playerAlive) return;
    this.lives = Math.max(0, this.lives - 1);
    this._updateHeartsHUD();
    this._beep('hit');

    // Knockback
    const knockDir = player.x < enemy.x ? -1 : 1;
    player.setVelocityX(knockDir * 220);
    player.setVelocityY(-300);

    this.invincible = true;
    player.setTexture('jonathan_hurt');

    this.tweens.add({
      targets: player,
      alpha: 0.2,
      duration: 80,
      yoyo: true,
      repeat: 6,
      onComplete: () => {
        player.alpha = 1;
        this.invincible = false;
      },
    });

    if (this.lives <= 0) {
      this._gameOver();
    }
  }

  _onPortal(player, portal) {
    if (this.levelDone) return;
    if (this.collected < this.levelData.collectibleCount) {
      // Not ready — show reminder
      if (!this._portalMsgShown) {
        this._portalMsgShown = true;
        const remain = this.levelData.collectibleCount - this.collected;
        const tip = this.add.text(
          this.player.x, this.player.y - 60,
          `Kumpulkan ${remain} lagi! ⭐`,
          { fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '16px', color: '#ffaa44', stroke: '#000044', strokeThickness: 3 }
        ).setDepth(30).setOrigin(0.5);
        this.tweens.add({
          targets: tip, y: tip.y - 30, alpha: 0, duration: 2000,
          onComplete: () => { tip.destroy(); this._portalMsgShown = false; }
        });
      }
      return;
    }
    this._levelComplete();
  }

  _onSwitch(sw) {
    if (sw.activated) return;
    sw.activated = true;
    sw.setTexture('switch_on');
    sw.refreshBody();
    this._switchCount++;
    this._beep('switch');

    // Flash
    this.tweens.add({ targets: sw, alpha: 0.5, duration: 60, yoyo: true, repeat: 2 });

    if (this._switchCount >= this.levelData.puzzle.switchPositions.length) {
      this._openGate();
    }
  }

  _openGate() {
    if (this._gateOpen) return;
    this._gateOpen = true;
    this._beep('gate');

    if (this._gateCollider) this._gateCollider.active = false;

    this.tweens.add({
      targets: this._gate,
      alpha: 0,
      y: this._gate.y - 60,
      duration: 600,
      ease: 'Power2',
      onComplete: () => {
        this._gate.destroy();
        const tip = this.add.text(this.scale.width / 2, 80, '🏰 Gerbang terbuka! Terus maju!', {
          fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '18px',
          color: '#ffdd88', stroke: '#330066', strokeThickness: 4,
        }).setScrollFactor(0).setDepth(50).setOrigin(0.5);
        this.tweens.add({ targets: tip, alpha: 0, duration: 2500, delay: 1500, onComplete: () => tip.destroy() });
      },
    });
  }

  // ── Level Complete / Game Over ────────────────────────────────────────────────

  _levelComplete() {
    if (this.levelDone) return;
    this.levelDone = true;
    this._beep('complete');

    // Unlock next level
    const nextLevel = this.levelNum + 1;
    const curMax = parseInt(localStorage.getItem('js_maxLevel') || '1', 10);
    if (nextLevel > curMax) localStorage.setItem('js_maxLevel', String(Math.min(nextLevel, 5)));
    localStorage.setItem('js_lastLevel', String(this.levelNum));

    // Snowi super happy
    this._snowi.setTexture('snowi_happy');
    this.tweens.add({ targets: this._snowi, y: this._snowi.y - 30, duration: 300, yoyo: true, repeat: 2 });

    // Player celebrate
    this.player.setVelocityY(-500);

    // Celebration particles
    this.time.delayedCall(200, () => {
      this.add.particles(this.player.x, this.player.y - 30, 'particle', {
        speed: { min: 80, max: 200 },
        scale: { start: 1, end: 0 },
        alpha: { start: 1, end: 0 },
        angle: { min: -180, max: 0 },
        lifespan: 800,
        tint: [0xffdd44, 0xff88cc, 0x44ffaa, 0x88aaff],
      }).explode(30, this.player.x, this.player.y - 30);
    });

    // Show complete overlay
    this.time.delayedCall(600, () => {
      this.scene.start('CompleteScene', {
        level: this.levelNum,
        lives: this.lives,
        isGameComplete: this.levelNum >= 5,
      });
    });
  }

  _gameOver() {
    this.playerAlive = false;
    this.player.setTexture('jonathan_hurt');
    this.player.setVelocityX(0);

    const W = this.scale.width;
    const overlay = this.add.graphics().setScrollFactor(0).setDepth(80);
    overlay.fillStyle(0x000011, 0);
    overlay.fillRect(0, 0, W, this.scale.height);
    this.tweens.add({ targets: overlay, alpha: 0.75, duration: 500 });

    const msg = this.add.text(W / 2, 170, 'Coba Lagi, Jonathan! 💪', {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '28px',
      color: '#ffffff', stroke: '#cc2244', strokeThickness: 5,
    }).setScrollFactor(0).setDepth(90).setOrigin(0.5).setAlpha(0);

    const sub = this.add.text(W / 2, 215, 'Snowi percaya kamu bisa!', {
      fontFamily: 'Arial, sans-serif', fontSize: '16px', color: '#aaddff',
    }).setScrollFactor(0).setDepth(90).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: [msg, sub], alpha: 1, duration: 400, delay: 300 });

    this.time.delayedCall(2200, () => {
      this.scene.start('GameScene', { level: this.levelNum, lives: 3 });
    });
  }

  // ── HUD ───────────────────────────────────────────────────────────────────────

  _createHUD() {
    const W = this.scale.width;
    // Hearts
    this._heartImgs = [];
    for (let i = 0; i < 3; i++) {
      const h = this.add.image(20 + i * 24, 22, 'heart_full')
        .setScrollFactor(0).setDepth(100);
      this._heartImgs.push(h);
    }

    // Collectible counter
    this._colIcon = this.add.text(W / 2 - 36, 12, '✨', { fontSize: '22px' })
      .setScrollFactor(0).setDepth(100);
    this._colTxt = this.add.text(W / 2 - 8, 14, `0 / ${this.levelData.collectibleCount}`, {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '18px',
      color: '#ffffff', stroke: '#000044', strokeThickness: 3,
    }).setScrollFactor(0).setDepth(100);

    // Level name
    this._lvlTxt = this.add.text(W - 16, 14, `Level ${this.levelNum}: ${this.levelData.name}`, {
      fontFamily: 'Arial, sans-serif', fontSize: '13px',
      color: '#ffffff', stroke: '#000033', strokeThickness: 2,
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    // Pause button
    this._pauseBtn = this.add.text(W - 16, 36, '⏸', { fontSize: '22px' })
      .setOrigin(1, 0).setScrollFactor(0).setDepth(100).setInteractive({ useHandCursor: true });
    this._pauseBtn.on('pointerdown', () => this._togglePause());

    // Switches indicator (level 5)
    if (this.levelData.puzzle?.type === 'switches') {
      const total = this.levelData.puzzle.switchPositions.length;
      this._switchTxt = this.add.text(16, 44, `🔲 Switch: 0 / ${total}`, {
        fontFamily: 'Arial, sans-serif', fontSize: '13px',
        color: '#ffcc88', stroke: '#000033', strokeThickness: 2,
      }).setScrollFactor(0).setDepth(100);
    }

    this._buildPauseMenu();
  }

  _updateHeartsHUD() {
    this._heartImgs.forEach((h, i) => {
      h.setTexture(i < this.lives ? 'heart_full' : 'heart_empty');
    });
  }

  _updateCollectibleHUD() {
    this._colTxt.setText(`${this.collected} / ${this.levelData.collectibleCount}`);
    if (this._switchTxt) this._switchTxt.setText(`🔲 Switch: ${this._switchCount} / ${this.levelData.puzzle.switchPositions.length}`);
  }

  _buildPauseMenu() {
    const W = this.scale.width, H = this.scale.height;
    this._pauseOverlay = this.add.container(0, 0).setScrollFactor(0).setDepth(150).setVisible(false);

    const bg = this.add.graphics().setScrollFactor(0);
    bg.fillStyle(0x000033, 0.85);
    bg.fillRect(0, 0, W, H);
    this._pauseOverlay.add(bg);

    const title = this.add.text(W / 2, 120, '⏸ Dijeda', {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '32px', color: '#ffffff',
    }).setOrigin(0.5).setScrollFactor(0);
    this._pauseOverlay.add(title);

    const makePBtn = (y, label, color, fn) => {
      const pbg = this.add.graphics().setScrollFactor(0);
      pbg.fillStyle(color, 0.9);
      pbg.fillRoundedRect(W / 2 - 130, y - 20, 260, 40, 8);
      const ptxt = this.add.text(W / 2, y, label, {
        fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '18px', color: '#ffffff',
      }).setOrigin(0.5).setScrollFactor(0);
      // Zone for reliable touch hit area
      const pzone = this.add.zone(W / 2, y, 270, 48).setScrollFactor(0).setInteractive({ useHandCursor: true });
      pzone.on('pointerdown', () => { pbg.setAlpha(0.4); this.time.delayedCall(100, () => { pbg.setAlpha(0.9); fn(); }); });
      this._pauseOverlay.add([pbg, ptxt, pzone]);
    };

    makePBtn(200, '▶  Lanjutkan', 0x226622, () => this._togglePause());
    makePBtn(252, '🔄  Mulai Ulang Level', 0x884400, () => {
      this._cleanupTouchControls();
      this.scene.start('GameScene', { level: this.levelNum, lives: 3 });
    });
    makePBtn(304, '🏠  Menu Utama', 0x553388, () => {
      this._cleanupTouchControls();
      this.scene.start('MenuScene');
    });
  }

  _togglePause() {
    this.isPaused = !this.isPaused;
    this._pauseOverlay.setVisible(this.isPaused);
    this._pauseBtn.setTexture && null;
    this._pauseBtn.setText(this.isPaused ? '▶' : '⏸');
    if (this.isPaused) this.physics.pause();
    else this.physics.resume();
  }

  // ── Input ─────────────────────────────────────────────────────────────────────

  _setupInput() {
    this._cursors = this.input.keyboard.createCursorKeys();
    this._wasd = this.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.W,
      left:  Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      esc:   Phaser.Input.Keyboard.KeyCodes.ESC,
      p:     Phaser.Input.Keyboard.KeyCodes.P,
    });
    this._touch = { left: false, right: false };
    this.input.keyboard.on('keydown-ESC', () => this._togglePause());
    this.input.keyboard.on('keydown-P',   () => this._togglePause());
  }

  _setupTouchControls() {
    const tc = document.getElementById('touch-controls');
    tc.classList.add('visible');

    const btnLeft  = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');
    const btnJump  = document.getElementById('btn-jump');

    const onPress = (btn, key, val) => {
      btn.addEventListener('touchstart', e => { e.preventDefault(); this._touch[key] = val; btn.classList.toggle('pressed', val); }, { passive: false });
      btn.addEventListener('touchend',   e => { e.preventDefault(); this._touch[key] = !val; btn.classList.remove('pressed'); }, { passive: false });
      btn.addEventListener('mousedown',  () => { this._touch[key] = val; btn.classList.add('pressed'); });
      btn.addEventListener('mouseup',    () => { this._touch[key] = !val; btn.classList.remove('pressed'); });
      btn.addEventListener('mouseleave', () => { this._touch[key] = !val; btn.classList.remove('pressed'); });
    };

    onPress(btnLeft,  'left',  true);
    onPress(btnRight, 'right', true);

    btnJump.addEventListener('touchstart', e => {
      e.preventDefault(); this._jumpJustPressed = true; btnJump.classList.add('pressed');
    }, { passive: false });
    btnJump.addEventListener('touchend', e => {
      e.preventDefault(); btnJump.classList.remove('pressed');
    }, { passive: false });
    btnJump.addEventListener('mousedown', () => {
      this._jumpJustPressed = true; btnJump.classList.add('pressed');
    });
    btnJump.addEventListener('mouseup', () => btnJump.classList.remove('pressed'));

    this.events.once('shutdown', () => this._cleanupTouchControls());
  }

  _cleanupTouchControls() {
    const tc = document.getElementById('touch-controls');
    if (tc) tc.classList.remove('visible');
  }

  // ── Level Intro ───────────────────────────────────────────────────────────────

  _showLevelIntro() {
    const W = this.scale.width;
    const ld = this.levelData;

    const bg = this.add.graphics().setScrollFactor(0).setDepth(60);
    bg.fillStyle(0x000033, 0.7);
    bg.fillRoundedRect(W / 2 - 200, 150, 400, 100, 12);

    const t1 = this.add.text(W / 2, 182, `Level ${ld.id}: ${ld.name}`, {
      fontFamily: 'Arial Rounded MT Bold, Arial', fontSize: '22px',
      color: '#ffffff', stroke: '#001166', strokeThickness: 4,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(61);

    const t2 = this.add.text(W / 2, 218, ld.subtitle, {
      fontFamily: 'Arial, sans-serif', fontSize: '15px', color: '#aaccff',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(61);

    this.tweens.add({
      targets: [bg, t1, t2],
      alpha: 0,
      duration: 500,
      delay: 2000,
      onComplete: () => { bg.destroy(); t1.destroy(); t2.destroy(); },
    });
  }

  // ── Update loop ───────────────────────────────────────────────────────────────

  update(time, delta) {
    if (!this.playerAlive || this.levelDone || this.isPaused) return;
    const dt = delta / 1000;

    this._updateMovingPlatforms(dt);
    this._updatePlayer(time, dt);
    this._updateSnowi(dt);
    this._updateEnemies(time, dt);
    this._updateCollectiblesAnim(time);
    this._jumpJustPressed = false;
  }

  _updateMovingPlatforms(dt) {
    this._movingPlatforms.forEach(mp => {
      if (mp.moveAxis === 'x') {
        mp.x += mp.moveSpeed * mp.moveDir * dt;
        if (Math.abs(mp.x - mp.startX) >= mp.moveRange) mp.moveDir *= -1;
      } else {
        mp.y += mp.moveSpeed * mp.moveDir * dt;
        if (Math.abs(mp.y - mp.startY) >= mp.moveRange) mp.moveDir *= -1;
      }
      mp.body.reset(mp.x, mp.y);
    });
  }

  _updatePlayer(time, dt) {
    const p = this.player;
    const c = this._cursors;
    const w = this._wasd;
    const t = this._touch;

    const goLeft  = c.left.isDown  || w.left.isDown  || t.left;
    const goRight = c.right.isDown || w.right.isDown || t.right;
    const wantJump = Phaser.Input.Keyboard.JustDown(c.up)    ||
                     Phaser.Input.Keyboard.JustDown(c.space)  ||
                     Phaser.Input.Keyboard.JustDown(w.up)     ||
                     Phaser.Input.Keyboard.JustDown(w.space)  ||
                     this._jumpJustPressed;

    // Horizontal
    const onIce = this._isOnIce();
    if (goLeft) {
      p.setVelocityX(onIce ? Math.max(p.body.velocity.x - 320 * dt, -200) : -200);
      p.setFlipX(true);
    } else if (goRight) {
      p.setVelocityX(onIce ? Math.min(p.body.velocity.x + 320 * dt, 200) : 200);
      p.setFlipX(false);
    } else {
      p.setVelocityX(onIce ? p.body.velocity.x * 0.92 : 0);
    }

    // Coyote time
    const onGround = p.body.blocked.down;
    if (onGround) {
      this._coyoteTimer = 150;
    } else {
      this._coyoteTimer = Math.max(0, this._coyoteTimer - dt * 1000);
    }

    // Jump
    if (wantJump && this._coyoteTimer > 0) {
      p.setVelocityY(-580);
      this._coyoteTimer = 0;
      this._beep('jump');
    }

    // Fell off world
    if (p.y > this.levelData.worldHeight + 60) {
      this._onEnemyHit(p, { x: p.x + 100 }); // pretend enemy hit
    }

    // Animate
    if (!onGround) {
      p.setTexture('jonathan_jump');
    } else if (goLeft || goRight) {
      const alt = Math.floor(time / 120) % 2;
      p.setTexture(alt ? 'jonathan_run1' : 'jonathan_run2');
    } else {
      const alt = Math.floor(time / 500) % 2;
      p.setTexture(alt ? 'jonathan_idle' : 'jonathan_idle2');
    }
  }

  _isOnIce() {
    // Check if player is standing on a slippery platform
    if (!this.player.body.blocked.down) return false;
    // Simple heuristic — check overlap with ice platforms
    let icy = false;
    this._platforms.getChildren().forEach(pl => {
      if (pl.isSlippery &&
          Math.abs(this.player.x - pl.x) < 60 &&
          Math.abs(this.player.y - pl.y) < 30) {
        icy = true;
      }
    });
    return icy;
  }

  _updateSnowi(dt) {
    const p = this.player;
    // Record position history
    this._snowiPosHistory.push({ x: p.x, y: p.y });
    const DELAY = 28; // frames behind
    if (this._snowiPosHistory.length > DELAY) {
      const target = this._snowiPosHistory.shift();
      const sw = this._snowi;
      const dx = target.x - sw.x;
      const dy = target.y - sw.y;
      sw.x += dx * 0.18;
      sw.y += dy * 0.18;
      if (Math.abs(dx) > 1) sw.setFlipX(dx < 0);
    }

    // Animate Snowi
    if (this._snowiHappy) {
      this._snowiHappyTimer -= this.game.loop.delta;
      if (this._snowiHappyTimer <= 0) {
        this._snowiHappy = false;
        this._snowi.setTexture('snowi_idle');
      }
      return;
    }

    this._snowiFrameTimer += dt;
    if (this._snowiFrameTimer > 0.18) {
      this._snowiFrameTimer = 0;
      const sw = this._snowi;
      const moving = Math.abs(sw.x - sw._prevX) > 0.8;
      this._snowiFrameIdx = (this._snowiFrameIdx + 1) % 2;
      sw.setTexture(moving ? `snowi_run${this._snowiFrameIdx + 1}` : 'snowi_idle');
      sw._prevX = sw.x;
    }
  }

  _updateEnemies(time, dt) {
    this._enemies.getChildren().forEach(e => {
      if (!e.active) return;

      if (e.monsterType === 'walker') {
        // Patrol left/right
        const dist = e.x - e.startX;
        if (dist > e.patrolRange) { e.moveDir = -1; e.setFlipX(true); }
        if (dist < -e.patrolRange) { e.moveDir = 1; e.setFlipX(false); }
        e.setVelocityX(70 * e.moveDir);

        // Animate walking
        e._frameTimer += dt;
        if (e._frameTimer > 0.2) {
          e._frameTimer = 0;
          e._frame = (e._frame + 1) % 2;
          e.setTexture(e._frame === 0 ? 'monster_walk1' : 'monster_walk2');
        }
      } else {
        // Bouncer — bounces up and down, slight horizontal drift
        const dist = e.x - e.startX;
        if (dist > e.patrolRange * 0.5) e.moveDir = -1;
        if (dist < -e.patrolRange * 0.5) e.moveDir = 1;
        e.setVelocityX(30 * e.moveDir);
        // Spin/wobble
        e.angle = Math.sin(time * 0.004) * 15;
      }
    });
  }

  _updateCollectiblesAnim(time) {
    // Only animate rotation/scale — do NOT change y on static physics bodies
    this._collectibles.getChildren().forEach((c, i) => {
      c.angle = (time * 0.05 + i * 45) % 360;
      const s = 1 + Math.sin(time * 0.003 + i * 1.3) * 0.12;
      c.setScale(s);
    });
  }

  shutdown() {
    this._cleanupTouchControls();
  }
}
