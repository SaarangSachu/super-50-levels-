class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    init(data) {
        this.currentLevel = data.level || 1;
        this.isDead = false;
    }

    preload() {
        // --- LOCAL IMAGES ---
        this.load.image('sky', 'assets/space3.png');
        this.load.image('sunset', 'assets/sunset.png');
        this.load.image('forest', 'assets/sky4.png');
        this.load.image('ground', 'assets/platform.png');
        this.load.image('star', 'assets/star.png');
        this.load.image('spike', 'assets/fuji.png');
        this.load.image('bomb', 'assets/bomb.png');
        this.load.spritesheet('dude', 'assets/dude.png', { frameWidth: 32, frameHeight: 48 });

        // --- LOCAL AUDIO ---
        this.load.audio('jump', 'assets/jump.mp3');
        this.load.audio('win', 'assets/key.wav');
        this.load.audio('die', 'assets/player_death.wav');
        this.load.audio('music', 'assets/music.mp3');
    }

    create() {
        const layout = LEVEL_DATA[this.currentLevel] || LEVEL_DATA[4];

        // --- SAFE MUSIC START ---
        // We check if the 'music' key actually exists in the cache. 
        // If the file failed to load (404), this check prevents the crash.
        if (this.cache.audio.exists('music')) {
            this.sound.stopAll();
            this.sound.play('music', { loop: true, volume: 0.3 });
        }
        // ------------------------

        let bgKey = 'forest';
        if (this.currentLevel > 30) bgKey = 'sky';
        else if (this.currentLevel > 15) bgKey = 'sunset';

        // Check if background image exists, otherwise use a fallback color
        if (this.textures.exists(bgKey)) {
            const bg = this.add.image(400, 300, bgKey);
            bg.setDisplaySize(800, 600);
        } else {
            this.cameras.main.setBackgroundColor('#87CEEB'); // Blue fallback
        }

        const platforms = this.physics.add.staticGroup();
        layout.platforms.forEach(p => {
            // Check if 'ground' exists, if not, use a simple green rectangle
            if (this.textures.exists('ground')) {
                const platform = platforms.create(p.x, p.y, 'ground');
                if (p.w) platform.setDisplaySize(p.w, p.h || 32).refreshBody();
                if (bgKey === 'sunset') platform.setTint(0xffaa00);
                if (bgKey === 'sky') platform.setTint(0x8888ff);
            } else {
                // Fallback: Invisible generic platform so physics still work
                const platform = this.add.rectangle(p.x, p.y, p.w || 400, p.h || 32, 0x00ff00);
                this.physics.add.existing(platform, true);
                platforms.add(platform);
            }
        });

        const spikes = this.physics.add.staticGroup();
        if (layout.spikes) {
            layout.spikes.forEach(s => {
                if (this.textures.exists('spike')) {
                    const spike = spikes.create(s.x, s.y, 'spike');
                    spike.setScale(0.5).refreshBody();
                    spike.body.setSize(spike.width * 0.5, spike.height * 0.5);
                }
            });
        }

        const enemies = this.physics.add.group({ allowGravity: false, immovable: true });
        if (layout.enemies) {
            layout.enemies.forEach(e => {
                if (this.textures.exists('bomb')) {
                    const enemy = enemies.create(e.x, e.y, 'bomb');
                    enemy.setCircle(14);
                    this.tweens.add({
                        targets: enemy, x: e.x + e.range, duration: e.speed, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
                    });
                }
            });
        }

        // Setup Player
        if (this.textures.exists('dude')) {
            this.player = this.physics.add.sprite(layout.playerStart.x, layout.playerStart.y, 'dude');
        } else {
            // Fallback: Blue box if 'dude' is missing
            this.player = this.add.rectangle(layout.playerStart.x, layout.playerStart.y, 32, 48, 0x0000ff);
            this.physics.add.existing(this.player);
        }
        this.player.body.setBounce(0.2);
        this.player.body.setCollideWorldBounds(true);
        this.physics.add.collider(this.player, platforms);

        this.physics.add.collider(this.player, spikes, this.hitSpike, null, this);
        this.physics.add.collider(this.player, enemies, this.hitSpike, null, this);

        if (this.textures.exists('star')) {
            this.goal = this.physics.add.image(layout.goal.x, layout.goal.y, 'star');
        } else {
            this.goal = this.add.rectangle(layout.goal.x, layout.goal.y, 30, 30, 0xffff00);
            this.physics.add.existing(this.goal);
        }
        this.physics.add.collider(this.goal, platforms);
        this.physics.add.overlap(this.player, this.goal, this.winLevel, null, this);

        // Create animations only if texture exists
        if (this.textures.exists('dude') && !this.anims.exists('left')) {
            this.anims.create({ key: 'left', frames: this.anims.generateFrameNumbers('dude', { start: 0, end: 3 }), frameRate: 10, repeat: -1 });
            this.anims.create({ key: 'turn', frames: [{ key: 'dude', frame: 4 }], frameRate: 20 });
            this.anims.create({ key: 'right', frames: this.anims.generateFrameNumbers('dude', { start: 5, end: 8 }), frameRate: 10, repeat: -1 });
        }

        this.cursors = this.input.keyboard.createCursorKeys();

        this.add.text(16, 16, `Level: ${this.currentLevel}`, { fontSize: '32px', fill: '#fff', stroke: '#000', strokeThickness: 4 });

        this.add.text(750, 20, 'X', { fontSize: '32px', fill: '#ff0000' })
            .setInteractive()
            .on('pointerdown', () => {
                this.sound.stopAll();
                this.scene.start('MapScene');
            });
    }

    update() {
        if (this.isDead) return;

        // Use 'player.body' logic which works for Sprites AND Rectangles (Fallback)
        if (this.cursors.left.isDown) {
            this.player.body.setVelocityX(-160);
            if (this.player.anims) this.player.anims.play('left', true);
        }
        else if (this.cursors.right.isDown) {
            this.player.body.setVelocityX(160);
            if (this.player.anims) this.player.anims.play('right', true);
        }
        else {
            this.player.body.setVelocityX(0);
            if (this.player.anims) this.player.anims.play('turn');
        }

        if (this.cursors.up.isDown && this.player.body.touching.down) {
            this.player.body.setVelocityY(-600);

            // SAFE AUDIO PLAY
            if (this.cache.audio.exists('jump')) {
                this.sound.play('jump', { volume: 0.5 });
            }
        }
    }

    winLevel(player, goal) {
        this.sound.play('win');
        goal.disableBody(true, true);
        Effects.starExplosion(this, goal.x, goal.y);

        // --- NEW: SAVE PROGRESS ---
        // We get the current saved level (or default to 1)
        const currentSave = parseInt(localStorage.getItem('saveFile')) || 1;

        // If we just beat a new level (e.g., beat Level 5, and save was 5), update it to 6!
        if (this.currentLevel >= currentSave) {
            localStorage.setItem('saveFile', this.currentLevel + 1);
        }
        // ---------------------------

        const winText = this.add.text(400, 300, 'LEVEL COMPLETE!', {
            fontSize: '64px', fill: '#00ff00', stroke: '#000000', strokeThickness: 6
        }).setOrigin(0.5);

        this.time.delayedCall(1500, () => {
            this.scene.start('MapScene', { completed: this.currentLevel });
        });
    }

    hitSpike(player, hazard) {
        if (this.isDead) return;
        this.sound.play('die');
        this.isDead = true;
        player.setVelocity(0, 0);
        player.anims.play('turn');
        Effects.playerDeath(this, player);
        this.time.delayedCall(1000, () => this.scene.restart());
    }
}