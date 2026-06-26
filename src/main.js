// Game entry point — Phaser config + scene registration.

import BootScene     from './scenes/BootScene.js';
import MenuScene     from './scenes/MenuScene.js';
import GameScene     from './scenes/GameScene.js';
import CompleteScene from './scenes/CompleteScene.js';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 450,
  parent: 'game-container',
  backgroundColor: '#0d0521',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 900 },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, MenuScene, GameScene, CompleteScene],
  render: {
    pixelArt: false,
    antialias: true,
  },
};

const game = new Phaser.Game(config);

// Unlock AudioContext on first user interaction (iOS requirement)
document.addEventListener('touchstart', () => {
  if (game.sound?.context?.state === 'suspended') {
    game.sound.context.resume();
  }
}, { once: true });

export default game;
