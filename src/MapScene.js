class MapScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MapScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#2d2d2d');

        // --- 1. LOAD SAVED DATA ---
        const highestLevel = parseInt(localStorage.getItem('saveFile')) || 1;

        // --- 2. GENERATE MAP NODES ---
        const mapNodes = [];
        let startX = 100;
        let startY = 500;
        let direction = 1;

        for (let i = 1; i <= 50; i++) {
            const isUnlocked = (i <= highestLevel);

            mapNodes.push({
                level: i,
                x: startX,
                y: startY,
                color: isUnlocked ? 0x00ff00 : 0xff0000,
                unlocked: isUnlocked
            });

            startX += 100 * direction;
            if (startX > 700 || startX < 100) {
                startY -= 80;
                direction *= -1;
                startX += 100 * direction;
            }
        }

        // --- 3. SETUP CAMERA SCROLLING ---
        this.cameras.main.setBounds(0, -4000, 800, 5000);

        // Center on the latest unlocked level
        const currentLevelNode = mapNodes[highestLevel - 1] || mapNodes[0];
        this.cameras.main.centerOn(400, currentLevelNode.y);

        this.input.on('pointermove', function (p) {
            if (!p.isDown) return;
            this.cameras.main.scrollY -= (p.y - p.prevPosition.y);
        }, this);

        this.add.text(20, this.cameras.main.scrollY + 550, 'Drag to Scroll', { fontSize: '20px', color: '#888' }).setScrollFactor(0);

        // --- 4. DRAW NODES ---
        const graphics = this.add.graphics();
        graphics.lineStyle(4, 0xffffff, 0.5);
        graphics.beginPath();
        graphics.moveTo(mapNodes[0].x, mapNodes[0].y);

        mapNodes.forEach(node => {
            graphics.lineTo(node.x, node.y);

            const circle = this.add.circle(node.x, node.y, 30, node.color);
            this.add.text(node.x, node.y, node.level, { fontSize: '18px', color: '#fff' }).setOrigin(0.5);

            circle.setInteractive({ useHandCursor: true });

            circle.on('pointerdown', () => {
                if (this.input.activePointer.getDistance() > 10) return; // Ignore drag clicks

                if (node.unlocked) {
                    this.scene.start('GameScene', { level: node.level });
                } else {
                    this.cameras.main.shake(100, 0.005);
                }
            });

            if (node.level === highestLevel) {
                this.tweens.add({
                    targets: circle, scaleX: 1.2, scaleY: 1.2, yoyo: true, repeat: -1, duration: 800
                });
            }
        });

        graphics.strokePath();

        // --- 5. RESET SAVE BUTTON ---
        this.add.text(650, this.cameras.main.scrollY + 50, 'Reset Save', { fontSize: '16px', color: '#ff0000' })
            .setScrollFactor(0)
            .setInteractive()
            .on('pointerdown', () => {
                localStorage.clear();
                this.scene.restart();
            });
    }
}