class Enemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.active = true;
        this.setupByType(type);
        this.shootTimer = 0;
        this.shootInterval = 2;
        this.moveTimer = 0;
        this.particles = [];
    }

    setupByType(type) {
        switch (type) {
            case 'small':
                this.width = 30;
                this.height = 30;
                this.health = 20;
                this.maxHealth = 20;
                this.speed = 150;
                this.score = 10;
                this.color = '#ff4444';
                this.glowColor = 'rgba(255, 68, 68, 0.5)';
                this.movePattern = 'straight';
                this.shootInterval = 2.5;
                break;
            case 'medium':
                this.width = 40;
                this.height = 40;
                this.health = 50;
                this.maxHealth = 50;
                this.speed = 100;
                this.score = 20;
                this.color = '#ff8844';
                this.glowColor = 'rgba(255, 136, 68, 0.5)';
                this.movePattern = 'straight';
                this.shootInterval = 2;
                break;
            case 'large':
                this.width = 60;
                this.height = 60;
                this.health = 100;
                this.maxHealth = 100;
                this.speed = 80;
                this.score = 50;
                this.color = '#ffaa44';
                this.glowColor = 'rgba(255, 170, 68, 0.5)';
                this.movePattern = 'straight';
                this.shootInterval = 1.5;
                break;
            case 'sniper':
                this.width = 45;
                this.height = 45;
                this.health = 60;
                this.maxHealth = 60;
                this.speed = 120;
                this.score = 30;
                this.color = '#ff44ff';
                this.glowColor = 'rgba(255, 68, 255, 0.5)';
                this.movePattern = 'zigzag';
                this.shootInterval = 1.5;
                break;
            case 'bomber':
                this.width = 50;
                this.height = 50;
                this.health = 80;
                this.maxHealth = 80;
                this.speed = 90;
                this.score = 40;
                this.color = '#ff44aa';
                this.glowColor = 'rgba(255, 68, 170, 0.5)';
                this.movePattern = 'straight';
                this.shootInterval = 2;
                break;
            case 'shield':
                this.width = 55;
                this.height = 55;
                this.health = 100;
                this.maxHealth = 100;
                this.speed = 70;
                this.score = 60;
                this.color = '#44aaff';
                this.glowColor = 'rgba(68, 170, 255, 0.5)';
                this.movePattern = 'straight';
                this.shootInterval = 2;
                this.hasShield = true;
                this.shieldHealth = 50;
                break;
            case 'chaser':
                this.width = 35;
                this.height = 35;
                this.health = 40;
                this.maxHealth = 40;
                this.speed = 180;
                this.score = 25;
                this.color = '#ff00ff';
                this.glowColor = 'rgba(255, 0, 255, 0.5)';
                this.movePattern = 'chase';
                this.shootInterval = 2;
                break;
            case 'elite':
                this.width = 70;
                this.height = 70;
                this.health = 200;
                this.maxHealth = 200;
                this.speed = 60;
                this.score = 100;
                this.color = '#ffff00';
                this.glowColor = 'rgba(255, 255, 0, 0.5)';
                this.movePattern = 'figure8';
                this.shootInterval = 1;
                break;
        }
    }

    update(deltaTime, player) {
        this.moveTimer += deltaTime;
        this.shootTimer += deltaTime;

        this.updateMovement(deltaTime, player);
        this.updateShooting(deltaTime);

        if (this.y > 1000) {
            this.active = false;
        }
    }

    updateMovement(deltaTime, player) {
        switch (this.movePattern) {
            case 'straight':
                this.vy = this.speed;
                this.vx = 0;
                break;
            case 'zigzag':
                this.vy = this.speed;
                this.vx = Math.sin(this.moveTimer * 3) * 100;
                break;
            case 'chase':
                if (player && player.active) {
                    const dx = player.x - this.x;
                    const dy = player.y - this.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    this.vx = (dx / dist) * this.speed;
                    this.vy = (dy / dist) * this.speed;
                }
                break;
            case 'figure8':
                this.x = 400 + Math.sin(this.moveTimer * 2) * 150;
                this.y += this.speed * deltaTime * 0.5;
                this.vx = 0;
                this.vy = this.speed * 0.5;
                break;
            case 'circle':
                const radius = 100;
                this.x = 400 + Math.cos(this.moveTimer * 2) * radius;
                this.y += this.speed * deltaTime * 0.3;
                this.vx = 0;
                this.vy = this.speed * 0.3;
                break;
        }

        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;

        this.x = Utils.clamp(this.x, this.width / 2, 800 - this.width / 2);
    }

    updateShooting(deltaTime) {
        if (this.shootTimer >= this.shootInterval) {
            this.shoot();
            this.shootTimer = 0;
        }
    }

    shoot() {
        const bullets = [];

        switch (this.type) {
            case 'sniper':
                const sniperBullet = new Bullet(this.x, this.y + this.height / 2, 0, 300, false, '#ff0000', 5, false, true);
                sniperBullet.setTarget(game.player);
                bullets.push(sniperBullet);
                break;
            case 'bomber':
                for (let i = -2; i <= 2; i++) {
                    const angle = (i / 2) * Math.PI / 6;
                    const vx = Math.sin(angle) * 300;
                    const vy = Math.cos(angle) * 300;
                    bullets.push(new Bullet(
                        this.x + i * 10,
                        this.y + this.height / 2,
                        vx,
                        vy,
                        false
                    ));
                }
                break;
            case 'chaser':
                const chaserBullet = new Bullet(this.x, this.y + this.height / 2, 0, 250, false, '#ff00ff', 5, false, true);
                chaserBullet.setTarget(game.player);
                bullets.push(chaserBullet);
                break;
            case 'elite':
                for (let i = -3; i <= 3; i++) {
                    const angle = (i / 3) * Math.PI / 4;
                    const vx = Math.sin(angle) * 350;
                    const vy = Math.cos(angle) * 350;
                    bullets.push(new Bullet(
                        this.x + i * 15,
                        this.y + this.height / 2,
                        vx,
                        vy,
                        false
                    ));
                }
                break;
            default:
                bullets.push(new Bullet(this.x, this.y + this.height / 2, 0, 200, false));
        }

        return bullets;
    }

    takeDamage(damage) {
        if (this.hasShield && this.shieldHealth > 0) {
            this.shieldHealth -= damage;
            if (this.shieldHealth <= 0) {
                this.hasShield = false;
            }
            return;
        }

        this.health -= damage;
        if (this.health <= 0) {
            this.active = false;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.hasShield && this.shieldHealth > 0) {
            const shieldAlpha = this.shieldHealth / 50;
            ctx.shadowColor = 'rgba(100, 200, 255, 0.8)';
            ctx.shadowBlur = 20;
            ctx.strokeStyle = `rgba(100, 200, 255, ${shieldAlpha})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2 + 8, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.shadowColor = this.glowColor;
        ctx.shadowBlur = 15;
        ctx.fillStyle = this.color;

        ctx.beginPath();
        ctx.moveTo(0, this.height / 2);
        ctx.lineTo(-this.width / 2, -this.height / 4);
        ctx.lineTo(-this.width / 4, -this.height / 2);
        ctx.lineTo(this.width / 4, -this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 4);
        ctx.closePath();
        ctx.fill();

        this.renderHealthBar(ctx);
        this.renderParticles(ctx);

        ctx.restore();
    }

    renderHealthBar(ctx) {
        const healthPercent = this.health / this.maxHealth;
        const barWidth = this.width;
        const barHeight = 5;
        const barY = -this.height / 2 - 15;

        ctx.fillStyle = '#333';
        ctx.fillRect(-barWidth / 2, barY, barWidth, barHeight);

        let healthColor;
        if (healthPercent > 0.5) {
            healthColor = '#00ff00';
        } else if (healthPercent > 0.25) {
            healthColor = '#ffff00';
        } else {
            healthColor = '#ff0000';
        }

        ctx.fillStyle = healthColor;
        ctx.fillRect(-barWidth / 2, barY, barWidth * healthPercent, barHeight);
    }

    renderParticles(ctx) {
        for (const particle of this.particles) {
            ctx.globalAlpha = particle.life;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x - this.x, particle.y - this.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height
        };
    }
}

class EnemyManager {
    constructor() {
        this.enemies = [];
        this.wave = 1;
        this.enemiesInWave = 0;
        this.enemiesKilled = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 2;
        this.difficulty = 'normal';
    }

    spawnEnemy(type = null, x = null, y = null) {
        if (!type) {
            const types = this.getEnemyTypesForWave();
            type = types[Math.floor(Math.random() * types.length)];
        }

        const enemyX = x !== null ? x : Math.random() * 700 + 50;
        const enemyY = y !== null ? y : -50;

        const enemy = new Enemy(enemyX, enemyY, type);
        this.enemies.push(enemy);
        this.enemiesInWave++;
    }

    getEnemyTypesForWave() {
        const types = ['small', 'medium'];

        if (this.wave >= 2) {
            types.push('large');
        }
        if (this.wave >= 3) {
            types.push('sniper', 'bomber');
        }
        if (this.wave >= 4) {
            types.push('shield', 'chaser');
        }
        if (this.wave >= 5) {
            types.push('elite');
        }

        return types;
    }

    update(deltaTime, player) {
        this.spawnTimer += deltaTime;

        if (this.spawnTimer >= this.spawnInterval && this.enemiesInWave < this.getEnemiesPerWave()) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }

        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(deltaTime, player);

            if (!enemy.active) {
                this.enemies.splice(i, 1);
                this.enemiesKilled++;
            }
        }

        if (this.enemiesKilled >= this.getEnemiesPerWave() && this.enemies.length === 0) {
            this.nextWave();
        }
    }

    getEnemiesPerWave() {
        const baseCount = 5 + this.wave * 3;
        
        switch (this.difficulty) {
            case 'easy':
                return Math.floor(baseCount * 0.7);
            case 'hard':
                return Math.floor(baseCount * 1.3);
            default:
                return baseCount;
        }
    }

    nextWave() {
        this.wave++;
        this.enemiesInWave = 0;
        this.enemiesKilled = 0;
        this.spawnTimer = 0;
        audioManager.playSound('levelup');
    }

    render(ctx) {
        for (const enemy of this.enemies) {
            enemy.render(ctx);
        }
    }

    clear() {
        this.enemies = [];
        this.wave = 1;
        this.enemiesInWave = 0;
        this.enemiesKilled = 0;
        this.spawnTimer = 0;
    }

    getEnemies() {
        return this.enemies;
    }

    getActiveCount() {
        return this.enemies.length;
    }

    getWave() {
        return this.wave;
    }

    setDifficulty(difficulty) {
        this.difficulty = difficulty;
    }

    shouldSpawnBoss() {
        return this.wave > 1 && this.wave % 3 === 0 && this.enemies.length === 0;
    }

    getCount() {
        return this.enemiesKilled;
    }
}