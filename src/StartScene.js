class StartScene extends Phaser.Scene {
    constructor() {
        super({ key: 'StartScene' });
    }

    preload() {
        // Load locally from the assets folder
        this.load.image('sky', 'assets/space3.png');
    }

    create() {
        // 1. Background (Scrolls slowly)
        this.bg = this.add.tileSprite(400, 300, 800, 600, 'sky');

        // 2. The Title Text
        const title = this.add.text(400, -100, 'SUPER 50 LEVELS', {
            fontSize: '64px',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 8,
            fontFamily: 'Arial Black'
        }).setOrigin(0.5);

        // Animation: Drop the title down with a bounce
        this.tweens.add({
            targets: title,
            y: 200,
            duration: 2000,
            ease: 'Bounce.easeOut'
        });

        // 3. The Play Button
        const playBtn = this.add.text(400, 400, 'CLICK TO START', {
            fontSize: '32px',
            fill: '#00ff00',
            fontFamily: 'Arial'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        // Animation: Pulse the button
        this.tweens.add({
            targets: playBtn,
            scaleX: 1.1,
            scaleY: 1.1,
            yoyo: true,
            repeat: -1,
            duration: 800
        });

        // 4. Start the Game on Click
        playBtn.on('pointerdown', () => {
            // Flash the screen white before starting
            this.cameras.main.fade(500, 255, 255, 255);

            this.time.delayedCall(500, () => {
                this.scene.start('MapScene');
            });
        });
    }

    update() {
        // Scroll background to make it feel alive
        this.bg.tilePositionX += 0.5;
    }
}