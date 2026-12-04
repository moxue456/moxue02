class Boss {
    constructor(x, y, level) {
        this.x = x;
        this.y = y;
        this.level = level;
        this.active = true;
        this.setupByLevel(level);
        
        this.phase = 1;
        this.maxPhases = 3;
        this.moveTimer = 0;
        this.attackTimer = 0;
        this.attackInterval = 1;
        this.particles = [];
        this.warningTimer = 0;
        this.isWarning = false;
        
        this.entryAnimation = {
            active: false,
            progress: 0,
            duration: 3,
            startY: -200,
            endY: 100
        };
    }

    setupByLevel(level) {
        switch (level) {
            case 1:
                this.width = 150;
                this.height = 150;
                this.health = 500;
                this.maxHealth = 500;
                this.score = 1000;
                this.color = '#ff0000';
                this.glowColor = 'rgba(255, 0, 0, 0.5)';
                this.movePattern = 'circle';
                this.attackPattern = 'spread';
                this.attackInterval = 1.5;
                break;
            case 2:
                this.width = 180;
                this.height = 180;
                this.health = 1000;
                this.maxHealth = 1000;
                this.score = 2000;
                this.color = '#ff4400';
                this.glowColor = 'rgba(255, 68, 0, 0.5)';
                this.movePattern = 'figure8';
                this.attackPattern = 'summon';
                this.attackInterval = 1.2;
                break;
            case 3:
                this.width = 200;
                this.height = 200;
                this.health = 2000;
                this.maxHealth = 2000;
                this.score = 3000;
                this.color = '#ff8800';
                this.glowColor = 'rgba(255, 136, 0, 0.5)';
                this.movePattern = 'chase';
                this.attackPattern = 'spiral';
                this.attackInterval = 1;
                break;
            case 4:
                this.width = 250;
                this.height = 250;
                this.health = 3000;
                this.maxHealth = 3000;
                this.score = 5000;
                this.color = '#ff00ff';
                this.glowColor = 'rgba(255, 0, 255, 0.5)';
                this.movePattern = 'complex';
                this.attackPattern = 'ultimate';
                this.attackInterval = 0.8;
                break;
        }
    }

    update(deltaTime, player) {
        if (this.entryAnimation.active) {
            this.updateEntryAnimation(deltaTime);
            return;
        }
        
        this.moveTimer += deltaTime;
        this.attackTimer += deltaTime;

        this.updatePhase();
        this.updateMovement(deltaTime, player);
        this.updateAttack(deltaTime, player);

        if (this.health <= 0) {
            this.active = false;
        }
    }

    updateEntryAnimation(deltaTime) {
        this.entryAnimation.progress += deltaTime / this.entryAnimation.duration;
        
        if (this.entryAnimation.progress >= 1) {
            this.entryAnimation.progress = 1;
            this.entryAnimation.active = false;
            this.active = true;
            return;
        }
        
        const easedProgress = Utils.easeOutCubic(this.entryAnimation.progress);
        this.y = this.entryAnimation.startY + 
                  (this.entryAnimation.endY - this.entryAnimation.startY) * easedProgress;
        
        if (this.entryAnimation.progress < 0.5) {
            game.screenShake.shake(10 * this.entryAnimation.progress * 2, 0.1);
        }
    }

    startEntryAnimation() {
        this.entryAnimation.active = true;
        this.entryAnimation.progress = 0;
        this.y = this.entryAnimation.startY;
        this.active = false;
        
        game.screenShake.shake(30, 0.5);
        audioManager.playSound('boss');
    }

    updatePhase() {
        const healthPercent = this.health / this.maxHealth;
        
        if (healthPercent < 0.33 && this.phase < 3) {
            this.phase = 3;
            this.attackInterval *= 0.7;
            this.triggerPhaseChange();
        } else if (healthPercent < 0.66 && this.phase < 2) {
            this.phase = 2;
            this.attackInterval *= 0.8;
            this.triggerPhaseChange();
        }
    }

    triggerPhaseChange() {
        this.warningTimer = 1;
        this.isWarning = true;
        audioManager.playSound('boss');
    }

    updateMovement(deltaTime, player) {
        switch (this.movePattern) {
            case 'circle':
                const radius = 100;
                this.x = 400 + Math.cos(this.moveTimer * 2) * radius;
                this.y = 150 + Math.sin(this.moveTimer * 2) * 50;
                break;
            case 'figure8':
                this.x = 400 + Math.sin(this.moveTimer) * 150;
                this.y = 150 + Math.sin(this.moveTimer * 2) * 50;
                break;
            case 'chase':
                if (player && player.active) {
                    const dx = player.x - this.x;
                    const dy = player.y - this.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    this.x += (dx / dist) * 50 * deltaTime;
                    this.y += (dy / dist) * 30 * deltaTime;
                }
                break;
            case 'complex':
                const complexRadius = 120;
                this.x = 400 + Math.cos(this.moveTimer * 1.5) * complexRadius;
                this.y = 150 + Math.sin(this.moveTimer * 2.5) * 60;
                break;
        }

        this.x = Utils.clamp(this.x, this.width / 2, 800 - this.width / 2);
        this.y = Utils.clamp(this.y, this.height / 2, 400);
    }

    updateAttack(deltaTime, player) {
        if (this.warningTimer > 0) {
            this.warningTimer -= deltaTime;
            if (this.warningTimer <= 0) {
                this.isWarning = false;
            }
            return;
        }

        if (this.attackTimer >= this.attackInterval) {
            const bullets = this.attack(player);
            if (bullets && bullets.length > 0) {
                game.bulletManager.addBullets(bullets);
            }
            this.attackTimer = 0;
        }
    }

    attack(player) {
        const bullets = [];

        switch (this.level) {
            case 1:
                bullets.push(...this.attackLevel1(player));
                break;
            case 2:
                bullets.push(...this.attackLevel2(player));
                break;
            case 3:
                bullets.push(...this.attackLevel3(player));
                break;
            case 4:
                bullets.push(...this.attackLevel4(player));
                break;
        }

        return bullets;
    }

    attackLevel1(player) {
        const bullets = [];

        for (let i = -3; i <= 3; i++) {
            const angle = (i / 3) * Math.PI / 6;
            const vx = Math.sin(angle) * 300;
            const vy = Math.cos(angle) * 300;
            bullets.push(new Bullet(
                this.x + i * 20,
                this.y + this.height / 2,
                vx,
                vy,
                false
            ));
        }

        return bullets;
    }

    attackLevel2(player) {
        const bullets = [];

        if (Math.random() < 0.3) {
            game.enemyManager.spawnEnemy('small', this.x - 50, this.y);
            game.enemyManager.spawnEnemy('small', this.x + 50, this.y);
        }

        if (Math.random() < 0.2) {
            const laserBullet = new Bullet(this.x, this.y + this.height / 2, 0, 400, false, '#ff0000', 6);
            bullets.push(laserBullet);
        }

        for (let i = -4; i <= 4; i++) {
            const angle = (i / 4) * Math.PI / 4;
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

        return bullets;
    }

    attackLevel3(player) {
        const bullets = [];

        switch (this.phase) {
            case 1:
                for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2 + this.moveTimer * 2;
                    const vx = Math.cos(angle) * 200;
                    const vy = Math.sin(angle) * 200;
                    bullets.push(new Bullet(
                        this.x,
                        this.y + this.height / 2,
                        vx,
                        vy,
                        false
                    ));
                }
                break;
            case 2:
                for (let i = 0; i < 4; i++) {
                    const trackingBullet = new Bullet(
                        this.x + (i - 1.5) * 40,
                        this.y + this.height / 2,
                        0,
                        250,
                        false,
                        '#ff00ff',
                        5,
                        false,
                        true
                    );
                    trackingBullet.setTarget(player);
                    bullets.push(trackingBullet);
                }
                break;
            case 3:
                for (let i = 0; i < 16; i++) {
                    const angle = (i / 16) * Math.PI * 2;
                    const vx = Math.cos(angle) * 250;
                    const vy = Math.sin(angle) * 250;
                    bullets.push(new Bullet(
                        this.x,
                        this.y + this.height / 2,
                        vx,
                        vy,
                        false
                    ));
                }
                break;
        }

        return bullets;
    }

    attackLevel4(player) {
        const bullets = [];

        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2 + this.moveTimer * 3;
            const vx = Math.cos(angle) * 300;
            const vy = Math.sin(angle) * 300;
            bullets.push(new Bullet(
                this.x,
                this.y + this.height / 2,
                vx,
                vy,
                false
            ));
        }

        if (Math.random() < 0.5) {
            const trackingBullet1 = new Bullet(this.x - 40, this.y + this.height / 2, 0, 350, false, '#ff00ff', 5, false, true);
            trackingBullet1.setTarget(player);
            bullets.push(trackingBullet1);
            
            const trackingBullet2 = new Bullet(this.x + 40, this.y + this.height / 2, 0, 350, false, '#ff00ff', 5, false, true);
            trackingBullet2.setTarget(player);
            bullets.push(trackingBullet2);
        }

        if (Math.random() < 0.3) {
            const laserBullet = new Bullet(this.x, this.y + this.height / 2, 0, 400, false, '#ff0000', 6);
            bullets.push(laserBullet);
        }

        if (Math.random() < 0.2) {
            game.enemyManager.spawnEnemy('medium', this.x - 60, this.y);
            game.enemyManager.spawnEnemy('medium', this.x + 60, this.y);
        }

        return bullets;
    }

    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.active = false;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        const pulse = Math.sin(this.moveTimer * 5) * 5;

        ctx.shadowColor = this.glowColor;
        ctx.shadowBlur = 20 + pulse;

        const gradient = ctx.createLinearGradient(0, -this.height / 2, 0, this.height / 2);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(0.5, this.adjustColor(this.color, -30));
        gradient.addColorStop(1, this.adjustColor(this.color, -60));

        ctx.fillStyle = gradient;

        ctx.beginPath();
        ctx.moveTo(0, this.height / 2);
        ctx.lineTo(-this.width / 2, -this.height / 4);
        ctx.lineTo(-this.width / 4, -this.height / 2);
        ctx.lineTo(this.width / 4, -this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 4);
        ctx.closePath();
        ctx.fill();

        this.renderEyes(ctx);
        this.renderHealthBar(ctx);
        this.renderPhaseIndicator(ctx);
        this.renderWarning(ctx);
        this.renderParticles(ctx);

        ctx.restore();
    }

    renderEyes(ctx) {
        ctx.fillStyle = '#ffff00';
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.arc(-this.width / 6, -this.height / 6, 8, 0, Math.PI * 2);
        ctx.arc(this.width / 6, -this.height / 6, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(-this.width / 6, -this.height / 6, 4, 0, Math.PI * 2);
        ctx.arc(this.width / 6, -this.height / 6, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    renderHealthBar(ctx) {
        const healthPercent = this.health / this.maxHealth;
        const barWidth = this.width;
        const barHeight = 10;
        const barY = -this.height / 2 - 30;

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

    renderPhaseIndicator(ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`阶段 ${this.phase}/${this.maxPhases}`, 0, -this.height / 2 - 45);
    }

    renderWarning(ctx) {
        if (this.isWarning) {
            const alpha = Math.sin(this.warningTimer * 10) * 0.5 + 0.5;
            
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#ff0000';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('警告！', 0, 0);
            ctx.globalAlpha = 1;
        }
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

    adjustColor(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
        const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
        const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
        return `rgb(${r}, ${g}, ${b})`;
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

class BossManager {
    constructor() {
        this.boss = null;
        this.bossLevel = 1;
        this.bossActive = false;
        this.bossWarningTimer = 0;
    }

    spawnBoss(level) {
        this.bossLevel = level;
        this.boss = new Boss(400, 100, level);
        this.bossActive = false;
        this.bossWarningTimer = 3;
        this.boss.startEntryAnimation();
        audioManager.playMusic('boss');
    }

    update(deltaTime, player) {
        if (this.bossWarningTimer > 0) {
            this.bossWarningTimer -= deltaTime;
            if (this.bossWarningTimer <= 0 && this.boss) {
                this.bossActive = true;
            }
        }

        if (this.boss && this.bossActive) {
            this.boss.update(deltaTime, player);

            if (!this.boss.active) {
                this.bossDefeated();
            }
        }
    }

    render(ctx) {
        if (this.bossWarningTimer > 0) {
            this.renderWarning(ctx);
        }

        if (this.boss && this.bossActive) {
            this.boss.render(ctx);
        }
    }

    renderWarning(ctx) {
        const alpha = Math.sin(this.bossWarningTimer * 5) * 0.5 + 0.5;
        
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ff0000';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BOSS 警告！', 400, 300);
        
        ctx.font = 'bold 24px Arial';
        ctx.fillText(`BOSS Lv.${this.bossLevel} 即将出现`, 400, 350);
        ctx.restore();
    }

    bossDefeated() {
        const score = this.boss.score;
        this.boss = null;
        this.bossActive = false;
        this.bossLevel++;
        
        audioManager.playSound('explosion');
        audioManager.playMusic('game');
        
        game.addScore(score);
        game.powerUpManager.spawnSpecific(400, 200, 'life');
        game.powerUpManager.spawnSpecific(400, 250, 'weapon');
        
        game.screenShake.shake(20, 0.5);
    }

    clear() {
        this.boss = null;
        this.bossActive = false;
        this.bossLevel = 1;
        this.bossWarningTimer = 0;
    }

    getBoss() {
        return this.boss;
    }

    isActive() {
        return this.bossActive;
    }

    getLevel() {
        return this.bossLevel;
    }
}