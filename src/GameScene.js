class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    init(data) {
        this.currentLevel = data.level || 1;
        this.isDead = false;
        this.isPaused = false;
        this.health = 3;
        this.isInvincible = false;
    }

    preload() {
        // --- 1. LOAD OLD ASSETS ---
        this.load.image('sky', 'assets/space3.png');
        this.load.image('sunset', 'assets/sunset.png');
        this.load.image('forest', 'assets/sky4.png');
        this.load.image('ground', 'assets/platform.png');
        this.load.image('star', 'assets/star.png');
        this.load.image('spike', 'assets/fuji.png');
        this.load.image('bomb', 'assets/bomb.png');
        this.load.spritesheet('dude', 'assets/dude.png', { frameWidth: 32, frameHeight: 48 });

        // --- 2. LOAD NEW "REAL" GRAPHICS ---
        // The Baddie is a spritesheet (Mummy: 37x45)
        this.load.spritesheet('baddie', 'assets/baddie.png', { frameWidth: 37, frameHeight: 45 });
        this.load.image('bullet', 'assets/bullet.png');
        this.load.image('heart', 'assets/heart.png');

        // AUDIO
        this.load.audio('jump', 'assets/jump.mp3');
        this.load.audio('win', 'assets/key.wav');
        this.load.audio('die', 'assets/player_death.wav');
        this.load.audio('music', 'assets/music.mp3');
        this.load.audio('hurt', 'assets/player_death.wav');
    }

    create() {
        this.isPaused = false;
        const layout = LEVEL_DATA[this.currentLevel] || LEVEL_DATA[1];

        // --- WORLD & CAMERA ---
        const worldWidth = layout.width || 800;
        const worldHeight = 600;
        this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
        this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);

        // --- BACKGROUND ---
        let bgKey = 'forest';
        if (this.currentLevel > 10) bgKey = 'sunset';
        if (this.currentLevel > 20) bgKey = 'sky';

        if (this.textures.exists(bgKey)) {
            this.add.image(400, 300, bgKey).setDisplaySize(800, 600).setScrollFactor(0);
        } else {
            this.cameras.main.setBackgroundColor('#87CEEB');
        }

        // --- MUSIC ---
        if (this.cache.audio.exists('music')) {
            this.sound.stopAll();
            this.sound.play('music', { loop: true, volume: 0.3 });
        }

        // --- GROUPS ---
        const platforms = this.physics.add.staticGroup();
        const movers = this.physics.add.group({ allowGravity: false, immovable: true });
        const hazards = this.physics.add.group({ allowGravity: false, immovable: true });
        this.doors = this.physics.add.staticGroup();
        this.plates = this.physics.add.staticGroup();

        // 1. PLATFORMS
        if (layout.platforms) {
            layout.platforms.forEach(p => {
                const plat = platforms.create(p.x, p.y, 'ground');
                if (p.w) plat.setDisplaySize(p.w, p.h || 32).refreshBody();
                plat.setTint(0x00ff00);
            });
        }

        // 2. MOVERS
        if (layout.movingPlatforms) {
            layout.movingPlatforms.forEach(p => {
                const mover = movers.create(p.x, p.y, 'ground');
                mover.setDisplaySize(p.w || 100, 32);
                mover.setTint(0x00ffff);
                this.tweens.add({
                    targets: mover, x: p.x + (p.rangeX || 0), y: p.y + (p.rangeY || 0),
                    duration: p.speed || 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
                });
            });
        }

        // 3. DOORS & PLATES
        if (layout.doors) {
            layout.doors.forEach(d => {
                const door = this.doors.create(d.x, d.y, 'ground');
                door.setDisplaySize(32, d.h || 100).refreshBody();
                door.setTint(0x555555);
                door.setName(d.id);
            });
        }
        if (layout.plates) {
            layout.plates.forEach(p => {
                const plate = this.plates.create(p.x, p.y, 'ground');
                plate.setDisplaySize(32, 10).refreshBody();
                plate.setTint(0xffff00);
                plate.setName(p.link);
            });
        }

        // --- 4. NEW ENEMIES (Using 'baddie') ---
        const enemies = this.physics.add.group({ allowGravity: false, immovable: true });
        if (layout.enemies) {
            layout.enemies.forEach(e => {
                const enemy = enemies.create(e.x, e.y, 'baddie'); // Use new sprite
                enemy.setOrigin(0.5, 0.5);
                // The 'baddie' sprite has animation frames
                this.tweens.add({
                    targets: enemy, x: e.x + e.range, duration: e.speed, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
                    onYoyo: () => { enemy.flipX = !enemy.flipX; }, // Flip sprite when turning
                    onRepeat: () => { enemy.flipX = !enemy.flipX; }
                });
            });
        }

        // --- NEW SHOOTERS & BULLETS ---
        this.bullets = this.physics.add.group({ allowGravity: false });
        if (layout.shooters) {
            layout.shooters.forEach(s => {
                const shooter = this.physics.add.sprite(s.x, s.y, 'baddie'); // Use baddie for shooter too
                shooter.setTint(0xff5555); // Make shooter red
                shooter.body.allowGravity = false;
                if (s.dir === 'left') shooter.flipX = true; // Face left

                this.time.addEvent({
                    delay: s.rate || 2000,
                    callback: () => {
                        // Use NEW 'bullet' sprite
                        const b = this.bullets.create(shooter.x, shooter.y, 'bullet');
                        b.setCircle(10);
                        b.setVelocityX(s.dir === 'left' ? -300 : 300);
                        b.lifespan = 2000;
                    },
                    loop: true
                });
            });
        }

        // 5. SPIKES
        if (layout.spikes) {
            layout.spikes.forEach(s => {
                const spike = hazards.create(s.x, s.y, 'spike');
                spike.setScale(0.5).setOrigin(0.5, 0.5).refreshBody();
                spike.body.setSize(15, 15);
            });
        }

        // --- PLAYER ---
        this.player = this.physics.add.sprite(layout.playerStart.x, layout.playerStart.y, 'dude');
        this.player.setBounce(0.1);
        this.player.setCollideWorldBounds(true);

        if (worldWidth > 800) {
            this.cameras.main.startFollow(this.player, true, 0.05, 0.05);
        } else {
            this.cameras.main.stopFollow();
        }

        // --- GOAL ---
        this.goal = this.physics.add.image(layout.goal.x, layout.goal.y, 'star');

        // --- ANIMATIONS ---
        // Player Animations
        if (!this.anims.exists('left')) {
            this.anims.create({ key: 'left', frames: this.anims.generateFrameNumbers('dude', { start: 0, end: 3 }), frameRate: 10, repeat: -1 });
            this.anims.create({ key: 'turn', frames: [{ key: 'dude', frame: 4 }], frameRate: 20 });
            this.anims.create({ key: 'right', frames: this.anims.generateFrameNumbers('dude', { start: 5, end: 8 }), frameRate: 10, repeat: -1 });
        }

        // New Baddie Animations (Walk Left and Right)
        if (!this.anims.exists('baddie_anim')) {
            this.anims.create({
                key: 'baddie_anim',
                frames: this.anims.generateFrameNumbers('baddie', { start: 0, end: 17 }),
                frameRate: 10,
                repeat: -1
            });
        }
        // Play animation on all baddies
        enemies.children.iterate(child => {
            child.play('baddie_anim');
        });


        this.cursors = this.input.keyboard.createCursorKeys();

        // --- COLLISIONS ---
        this.physics.add.collider(this.player, platforms);
        this.physics.add.collider(this.player, movers);
        this.physics.add.collider(this.player, this.doors);
        this.physics.add.collider(this.goal, platforms);
        this.physics.add.collider(enemies, platforms);

        this.physics.add.overlap(this.player, this.plates, this.activatePlate, null, this);
        this.physics.add.overlap(this.player, this.goal, this.winLevel, null, this);

        this.physics.add.collider(this.player, hazards, this.hitDanger, null, this);
        this.physics.add.collider(this.player, enemies, this.hitDanger, null, this);
        this.physics.add.collider(this.player, this.bullets, this.hitDanger, null, this);

        // --- UI HEARTS (Using new 'heart' sprite) ---
        this.add.text(16, 16, `Level: ${this.currentLevel}`, { fontSize: '32px', fill: '#fff', stroke: '#000', strokeThickness: 4 }).setScrollFactor(0);
        this.add.text(750, 20, 'X', { fontSize: '32px', fill: '#ff0000' }).setInteractive().setScrollFactor(0).on('pointerdown', () => this.scene.start('MapScene'));

        this.hearts = [];
        for (let i = 0; i < 3; i++) {
            // New heart sprite is a bit bigger, so scale 0.5 is good
            const heart = this.add.image(600 + (i * 40), 32, 'heart').setScrollFactor(0);
            heart.setScale(1.5); // Adjust size as needed
            this.hearts.push(heart);
        }
    }

    update() {
        if (this.isDead || this.isPaused) return;

        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-160);
            this.player.anims.play('left', true);
        }
        else if (this.cursors.right.isDown) {
            this.player.setVelocityX(160);
            this.player.anims.play('right', true);
        }
        else {
            this.player.setVelocityX(0);
            this.player.anims.play('turn');
        }

        if (this.cursors.up.isDown && this.player.body.touching.down) {
            this.player.setVelocityY(-600);
            if (this.cache.audio.exists('jump')) this.sound.play('jump', { volume: 0.5 });
        }

        this.bullets.children.each(b => {
            if (b.active) {
                b.lifespan -= 16;
                if (b.lifespan <= 0) b.destroy();
            }
        });

        if (this.player.y > 650) {
            this.playerDie();
        }
    }

    activatePlate(player, plate) {
        const doorID = plate.name;
        const matchingDoor = this.doors.getChildren().find(d => d.name === doorID);

        if (matchingDoor) {
            matchingDoor.destroy();
            plate.setTint(0x00ff00);
            plate.disableBody(true, false);
            if (this.cache.audio.exists('win')) this.sound.play('win', { rate: 2.0 });
        }
    }

    hitDanger(player, hazard) {
        if (this.isDead || this.isPaused || this.isInvincible) return;

        this.health--;
        if (this.hearts[this.health]) {
            this.hearts[this.health].setVisible(false);
        }

        if (this.health <= 0) {
            this.playerDie();
        } else {
            if (this.cache.audio.exists('hurt')) this.sound.play('hurt', { rate: 1.5 });
            player.setVelocityY(-300);
            player.setVelocityX(player.x < hazard.x ? -200 : 200);

            this.isInvincible = true;
            player.setTint(0xff0000);

            this.tweens.add({
                targets: player, alpha: 0.2, duration: 100, yoyo: true, repeat: 5,
                onComplete: () => {
                    this.isInvincible = false;
                    player.clearTint();
                    player.alpha = 1;
                }
            });
        }
    }

    playerDie() {
        this.isDead = true;
        if (this.cache.audio.exists('die')) this.sound.play('die');

        this.player.setVelocity(0, 0);
        this.player.anims.play('turn');
        Effects.playerDeath(this, this.player);
        this.time.delayedCall(1000, () => this.createGameOverMenu());
    }

    winLevel(player, goal) {
        if (this.isPaused) return;
        this.isPaused = true;

        this.physics.pause();
        goal.disableBody(true, true);
        Effects.starExplosion(this, goal.x, goal.y);
        if (this.cache.audio.exists('win')) this.sound.play('win');

        const currentSave = parseInt(localStorage.getItem('saveFile')) || 1;
        if (this.currentLevel >= currentSave) {
            localStorage.setItem('saveFile', this.currentLevel + 1);
        }

        this.createLevelCompleteMenu();
    }

    createLevelCompleteMenu() {
        this.add.rectangle(400, 300, 800, 600, 0x000000, 0.8).setScrollFactor(0);
        this.add.text(400, 150, 'LEVEL COMPLETE!', {
            fontSize: '56px', fill: '#00ff00', fontStyle: 'bold', stroke: '#000', strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0);

        const createButton = (x, y, text, callback) => {
            const btn = this.add.text(x, y, text, {
                fontSize: '32px', fill: '#ffffff', backgroundColor: '#444444', padding: { x: 20, y: 10 }
            }).setOrigin(0.5).setScrollFactor(0).setInteractive({ useHandCursor: true })
                .on('pointerdown', callback)
                .on('pointerover', () => btn.setStyle({ fill: '#ffff00', backgroundColor: '#666666' }))
                .on('pointerout', () => btn.setStyle({ fill: '#ffffff', backgroundColor: '#444444' }));
            return btn;
        };

        createButton(250, 350, 'EXIT', () => { this.sound.stopAll(); this.scene.start('MapScene'); });
        createButton(550, 350, 'RETRY', () => { this.sound.stopAll(); this.scene.restart({ level: this.currentLevel }); });
        if (this.currentLevel < 50) {
            createButton(400, 450, 'NEXT LEVEL >', () => { this.sound.stopAll(); this.scene.restart({ level: this.currentLevel + 1 }); }).setStyle({ backgroundColor: '#00aa00' });
        }
    }

    createGameOverMenu() {
        this.add.rectangle(400, 300, 800, 600, 0x330000, 0.9).setScrollFactor(0);
        this.add.text(400, 150, 'GAME OVER', {
            fontSize: '64px', fill: '#ff0000', fontStyle: 'bold', stroke: '#000', strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0);

        const createButton = (x, y, text, callback) => {
            const btn = this.add.text(x, y, text, {
                fontSize: '32px', fill: '#ffffff', backgroundColor: '#444444', padding: { x: 20, y: 10 }
            }).setOrigin(0.5).setScrollFactor(0).setInteractive({ useHandCursor: true })
                .on('pointerdown', callback)
                .on('pointerover', () => btn.setStyle({ fill: '#ffff00', backgroundColor: '#666666' }))
                .on('pointerout', () => btn.setStyle({ fill: '#ffffff', backgroundColor: '#444444' }));
            return btn;
        };

        createButton(300, 350, 'EXIT', () => { this.sound.stopAll(); this.scene.start('MapScene'); });
        createButton(500, 350, 'TRY AGAIN', () => { this.sound.stopAll(); this.scene.restart({ level: this.currentLevel }); }).setStyle({ backgroundColor: '#aa0000' });
    }
}