class Bullet {
    constructor(x, y, vx, vy, damage, isPlayer = true, color = null, size = 5, canSplit = false, isHoming = false) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.width = size;
        this.height = size * 3;
        this.isPlayer = isPlayer;
        this.damage = damage;
        this.active = true;
        this.trail = [];
        this.maxTrailLength = 5;
        this.color = color || (isPlayer ? '#00ffff' : '#ff0000');
        this.glowColor = isPlayer ? `rgba(${this.hexToRgb(this.color)}, 0.5)` : 'rgba(255, 0, 0, 0.5)';
        this.canSplit = canSplit;
        this.isHoming = isHoming;
        this.target = null;
        this.speed = Math.sqrt(vx * vx + vy * vy);
        this.splitCooldown = 0;
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? 
            `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : 
            '0, 255, 255';
    }

    update(deltaTime) {
        if (this.isHoming && this.target && this.target.active) {
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > 0) {
                this.vx = (dx / dist) * this.speed;
                this.vy = (dy / dist) * this.speed;
            }
        }

        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }

        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;

        if (this.y < -50 || this.y > 1000 || this.x < -50 || this.x > 850) {
            this.active = false;
        }

        if (this.canSplit) {
            this.splitCooldown -= deltaTime;
        }
    }

    onHit() {
        if (this.canSplit && this.splitCooldown <= 0) {
            this.split();
        }
    }

    split() {
        const splitBullets = [];
        const splitCount = 4;
        const splitSpeed = 300;

        for (let i = 0; i < splitCount; i++) {
            const angle = (Math.PI * 2 / splitCount) * i;
            const vx = Math.cos(angle) * splitSpeed;
            const vy = Math.sin(angle) * splitSpeed;
            
            const splitBullet = new Bullet(
                this.x, 
                this.y, 
                vx, 
                vy, 
                this.damage * 0.5, 
                this.isPlayer, 
                this.color, 
                3,
                false,
                false
            );
            splitBullets.push(splitBullet);
        }

        game.bulletManager.addBullets(splitBullets);

        game.particleSystem.emit(this.x, this.y, 10, {
            color: this.color,
            size: 5,
            speed: 100,
            life: 0.5
        });

        audioManager.playSound('hit');
    }

    setTarget(target) {
        this.target = target;
    }

    render(ctx) {
        ctx.save();

        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length;
            ctx.fillStyle = this.isPlayer 
                ? `rgba(${this.hexToRgb(this.color)}, ${alpha * 0.3})`
                : `rgba(255, 0, 0, ${alpha * 0.3})`;
            ctx.fillRect(
                this.trail[i].x - this.width / 2,
                this.trail[i].y - this.height / 2,
                this.width,
                this.height
            );
        }

        ctx.shadowColor = this.glowColor;
        ctx.shadowBlur = 10;
        ctx.fillStyle = this.color;
        
        if (this.isHoming) {
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-this.vx * 0.05, -this.vy * 0.05);
            ctx.stroke();
        } else {
            ctx.fillRect(
                this.x - this.width / 2,
                this.y - this.height / 2,
                this.width,
                this.height
            );
        }

        ctx.restore();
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

class BulletManager {
    constructor() {
        this.bullets = [];
    }

    addBullet(bullet) {
        this.bullets.push(bullet);
    }

    addBullets(bullets) {
        for (const bullet of bullets) {
            this.addBullet(bullet);
        }
    }

    update(deltaTime) {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            bullet.update(deltaTime);

            if (!bullet.active) {
                this.bullets.splice(i, 1);
            }
        }
    }

    render(ctx) {
        for (const bullet of this.bullets) {
            bullet.render(ctx);
        }
    }

    getPlayerBullets() {
        return this.bullets.filter(b => b.isPlayer);
    }

    getEnemyBullets() {
        return this.bullets.filter(b => !b.isPlayer);
    }

    clearPlayerBullets() {
        this.bullets = this.bullets.filter(b => !b.isPlayer);
    }

    clearEnemyBullets() {
        this.bullets = this.bullets.filter(b => b.isPlayer);
    }

    clear() {
        this.bullets = [];
    }
}