class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 30;
        this.height = 30;
        this.vy = 100;
        this.active = true;
        this.pulsePhase = 0;
        this.rotation = 0;
        this.setupByType(type);
    }

    setupByType(type) {
        switch (type) {
            case 'weapon':
                this.color = '#00ff00';
                this.icon = 'W';
                this.glowColor = 'rgba(0, 255, 0, 0.5)';
                break;
            case 'speed':
                this.color = '#00aaff';
                this.icon = 'S';
                this.glowColor = 'rgba(0, 170, 255, 0.5)';
                break;
            case 'shield':
                this.color = '#00ffff';
                this.icon = 'D';
                this.glowColor = 'rgba(0, 255, 255, 0.5)';
                break;
            case 'health':
                this.color = '#ff0000';
                this.icon = '+';
                this.glowColor = 'rgba(255, 0, 0, 0.5)';
                break;
            case 'score':
                this.color = '#ffff00';
                this.icon = 'x2';
                this.glowColor = 'rgba(255, 255, 0, 0.5)';
                break;
            case 'bomb':
                this.color = '#ff00ff';
                this.icon = 'B';
                this.glowColor = 'rgba(255, 0, 255, 0.5)';
                break;
            case 'life':
                this.color = '#ff8800';
                this.icon = '♥';
                this.glowColor = 'rgba(255, 136, 0, 0.5)';
                break;
            case 'surrender':
                this.color = '#ffffff';
                this.icon = '⚑';
                this.glowColor = 'rgba(255, 255, 255, 0.5)';
                break;
            default:
                this.color = '#ffffff';
                this.icon = '?';
                this.glowColor = 'rgba(255, 255, 255, 0.5)';
        }
    }

    update(deltaTime) {
        this.pulsePhase += deltaTime * 5;
        this.rotation += deltaTime * 2;
        this.y += this.vy * deltaTime;

        if (this.y > 1000) {
            this.active = false;
        }
    }

    render(ctx) {
        const pulse = Math.sin(this.pulsePhase) * 3;
        const scale = 1 + Math.sin(this.pulsePhase) * 0.1;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.scale(scale, scale);

        ctx.shadowColor = this.glowColor;
        ctx.shadowBlur = 15;

        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width / 2 + pulse);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(0.7, this.color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2 + pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.icon, 0, 0);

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

    applyToPlayer(player) {
        switch (this.type) {
            case 'weapon':
                player.upgradeWeapon();
                break;
            case 'speed':
                player.upgradeSpeed();
                break;
            case 'shield':
                player.activateShield();
                break;
            case 'health':
                player.restoreHealth();
                break;
            case 'score':
                player.activateScoreMultiplier();
                break;
            case 'bomb':
                player.addBomb();
                break;
            case 'life':
                player.addLife();
                break;
            case 'surrender':
                player.activateSurrender();
                break;
        }

        this.active = false;
    }
}

class PowerUpManager {
    constructor() {
        this.powerUps = [];
        this.dropChance = 0.2;
        this.powerUpTypes = ['weapon', 'speed', 'shield', 'health', 'score', 'bomb', 'life', 'surrender'];
    }

    spawn(x, y, type = null) {
        if (Math.random() > this.dropChance) return;

        const powerUpType = type || this.getRandomType();
        const powerUp = new PowerUp(x, y, powerUpType);
        this.powerUps.push(powerUp);
    }

    spawnSpecific(x, y, type) {
        const powerUp = new PowerUp(x, y, type);
        this.powerUps.push(powerUp);
    }

    getRandomType() {
        const weights = {
            'weapon': 25,
            'speed': 15,
            'shield': 15,
            'health': 20,
            'score': 10,
            'bomb': 10,
            'life': 3,
            'surrender': 2
        };

        const totalWeight = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
        let random = Math.random() * totalWeight;

        for (const [type, weight] of Object.entries(weights)) {
            random -= weight;
            if (random <= 0) {
                return type;
            }
        }

        return 'weapon';
    }

    update(deltaTime) {
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            this.powerUps[i].update(deltaTime);
            if (!this.powerUps[i].active) {
                this.powerUps.splice(i, 1);
            }
        }
    }

    render(ctx) {
        for (const powerUp of this.powerUps) {
            powerUp.render(ctx);
        }
    }

    checkCollision(player) {
        for (const powerUp of this.powerUps) {
            if (Utils.checkCollision(player.getBounds(), powerUp.getBounds())) {
                powerUp.applyToPlayer(player);
                audioManager.playSound('powerup');
                this.collectedCount = (this.collectedCount || 0) + 1;
            }
        }
    }

    clear() {
        this.powerUps = [];
    }

    getCount() {
        return this.collectedCount || 0;
    }

    setDropChance(chance) {
        this.dropChance = Utils.clamp(chance, 0, 1);
    }
}

class PowerUpEffect {
    constructor(type, duration) {
        this.type = type;
        this.duration = duration;
        this.remaining = duration;
        this.active = true;
    }

    update(deltaTime) {
        this.remaining -= deltaTime;
        if (this.remaining <= 0) {
            this.active = false;
        }
    }

    getProgress() {
        return this.remaining / this.duration;
    }

    isActive() {
        return this.active;
    }
}

class PowerUpEffectManager {
    constructor() {
        this.effects = [];
    }

    addEffect(type, duration) {
        const existingEffect = this.effects.find(e => e.type === type);
        if (existingEffect) {
            existingEffect.remaining = duration;
        } else {
            this.effects.push(new PowerUpEffect(type, duration));
        }
    }

    update(deltaTime) {
        for (let i = this.effects.length - 1; i >= 0; i--) {
            this.effects[i].update(deltaTime);
            if (!this.effects[i].isActive()) {
                this.effects.splice(i, 1);
            }
        }
    }

    hasEffect(type) {
        return this.effects.some(e => e.type === type && e.isActive());
    }

    getEffect(type) {
        return this.effects.find(e => e.type === type && e.isActive());
    }

    clear() {
        this.effects = [];
    }

    getActiveEffects() {
        return this.effects.filter(e => e.isActive());
    }
}