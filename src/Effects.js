class Effects {
    static starExplosion(scene, x, y) {
        // Create the particle emitter
        const emitter = scene.add.particles(0, 0, 'star', {
            x: x,
            y: y,
            speed: { min: 100, max: 300 }, // Explode faster!
            angle: { min: 0, max: 360 },
            scale: { start: 0.5, end: 0 },
            lifespan: 800,
            blendMode: 'ADD',
            quantity: 30
        });

        // Stop it after a short burst
        scene.time.delayedCall(200, () => {
            emitter.stop();
        });

        // Optional: Shake the camera a tiny bit for impact
        scene.cameras.main.shake(100, 0.005);
    }

    static playerDeath(scene, player) {
        // Turn red
        player.setTint(0xff0000);

        // Spin and shrink
        scene.tweens.add({
            targets: player,
            angle: 360,
            scaleX: 0,
            scaleY: 0,
            duration: 500
        });

        // Add a "Poof" effect (using the star texture for now)
        const emitter = scene.add.particles(0, 0, 'star', {
            x: player.x,
            y: player.y,
            speed: { min: 50, max: 150 },
            lifespan: 400,
            scale: { start: 0.2, end: 0 },
            quantity: 10,
            tint: 0xff0000 // Red particles
        });

        scene.time.delayedCall(200, () => emitter.stop());
    }
}