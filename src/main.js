const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 500 },
            debug: false
        }
    },
    // StartScene -> MapScene -> GameScene
    scene: [StartScene, MapScene, GameScene]
};

const game = new Phaser.Game(config);