class Player {
    constructor(x, y, aircraftType = 'qingfeng') {
        this.x = x;
        this.y = y;
        this.aircraftType = aircraftType;
        this.active = true;
        
        this.setupByAircraftType(aircraftType);
        
        this.aircraftImage = new Image();
        this.aircraftImage.src = this.image;
        this.imageLoaded = false;
        this.aircraftImage.onload = () => {
            this.imageLoaded = true;
            console.log('Aircraft image loaded:', this.aircraftType);
        };
        this.aircraftImage.onerror = () => {
            console.error('Failed to load aircraft image:', this.image);
            this.imageLoaded = false;
        };
        
        this.vx = 0;
        this.vy = 0;
        
        this.weaponLevel = 1;
        this.maxWeaponLevel = 5;
        this.shootCooldown = 0;
        
        this.bombs = 3;
        this.bombCooldown = 0;
        this.bombInterval = 5;
        this.bombsUsed = 0;
        
        this.invincibleTime = 0;
        this.invincibleDuration = 1;
        
        this.scoreMultiplier = 1;
        this.scoreMultiplierTime = 0;
        this.scoreMultiplierDuration = 10;
        
        this.speedBoostTime = 0;
        this.speedBoostDuration = 10;
        
        this.surrenderCooldown = 0;
        this.surrenderInterval = 30;
        
        this.engineParticles = [];
        this.trail = [];
        
        this.specialAbilityCooldown = 0;
        this.specialAbilityInterval = 10;
        this.energy = 100;
        this.maxEnergy = 100;
        
        this.isDashing = false;
        this.dashTime = 0;
        this.dashDuration = 0.2;
        
        this.isStealth = false;
        this.stealthTime = 0;
        this.stealthDuration = 3;
        
        this.healingAura = false;
        this.healingTime = 0;
        this.healingDuration = 5;
    }

    setupByAircraftType(type) {
        const aircraftConfig = {
            'qingfeng': {
                width: 50,
                height: 50,
                baseSpeed: 300,
                baseHealth: 100,
                lives: 3,
                weaponType: 'single',
                bulletColor: '#00ff88',
                shootInterval: 0.15,
                damage: 10,
                specialAbility: 'none',
                engineColor1: '#00ff88',
                engineColor2: '#ccff00',
                color: '#00ff88',
                glowColor: 'rgba(0, 255, 136, 0.5)',
                image: 'assets/images/454e2d5920a742369c050e01d4d9db97.jpeg~tplv-a9rns2rl98-downsize_watermark_1_5_b.png'
            },
            'lueying': {
                width: 45,
                height: 45,
                baseSpeed: 400,
                baseHealth: 60,
                lives: 2,
                weaponType: 'double',
                bulletColor: '#00ccff',
                shootInterval: 0.1,
                damage: 6,
                specialAbility: 'dash',
                engineColor1: '#00ccff',
                engineColor2: '#0099ff',
                color: '#00ccff',
                glowColor: 'rgba(0, 204, 255, 0.5)',
                image: 'assets/images/d9ce6918073b4b9a89a8a12f687841b0.jpeg~tplv-a9rns2rl98-downsize_watermark_1_5_b.png'
            },
            'leidi': {
                width: 60,
                height: 60,
                baseSpeed: 250,
                baseHealth: 150,
                lives: 5,
                weaponType: 'heavy',
                bulletColor: '#ff8800',
                shootInterval: 0.3,
                damage: 25,
                specialAbility: 'shield',
                engineColor1: '#ff8800',
                engineColor2: '#ff4400',
                color: '#ff8800',
                glowColor: 'rgba(255, 136, 0, 0.5)',
                image: 'assets/images/083a4edfe64b4302bd6aa73fc7b300f8.jpeg~tplv-a9rns2rl98-downsize_watermark_1_5_b.png'
            },
            'lengjing': {
                width: 50,
                height: 50,
                baseSpeed: 300,
                baseHealth: 100,
                lives: 3,
                weaponType: 'split',
                bulletColor: '#ff00ff',
                shootInterval: 0.2,
                damage: 12,
                specialAbility: 'heal',
                engineColor1: '#cc88ff',
                engineColor2: '#9944ff',
                color: '#ff00ff',
                glowColor: 'rgba(255, 0, 255, 0.5)',
                image: 'assets/images/3ecaa35011424b5499eb602566f99e9b.jpeg~tplv-a9rns2rl98-downsize_watermark_1_5_b.png'
            },
            'youying': {
                width: 45,
                height: 45,
                baseSpeed: 350,
                baseHealth: 60,
                lives: 2,
                weaponType: 'homing',
                bulletColor: '#00ff00',
                shootInterval: 0.25,
                damage: 8,
                specialAbility: 'stealth',
                engineColor1: '#004400',
                engineColor2: '#006600',
                color: '#008800',
                glowColor: 'rgba(0, 136, 0, 0.5)',
                image: 'assets/images/623f29db70524c8f8ac6026375504180.jpeg~tplv-a9rns2rl98-downsize_watermark_1_5_b.png'
            }
        };

        const config = aircraftConfig[type] || aircraftConfig['qingfeng'];
        
        this.width = config.width;
        this.height = config.height;
        this.baseSpeed = config.baseSpeed;
        this.speed = this.baseSpeed;
        this.baseHealth = config.baseHealth;
        this.health = this.baseHealth;
        this.maxHealth = this.baseHealth;
        this.lives = config.lives;
        this.weaponType = config.weaponType;
        this.bulletColor = config.bulletColor;
        this.shootInterval = config.shootInterval;
        this.damage = config.damage;
        this.specialAbility = config.specialAbility;
        this.engineColor1 = config.engineColor1;
        this.engineColor2 = config.engineColor2;
        this.color = config.color;
        this.glowColor = config.glowColor;
        this.image = config.image;
    }

    update(deltaTime, input) {
        this.handleInput(deltaTime, input);
        this.updatePosition(deltaTime);
        this.updateCooldowns(deltaTime);
        this.updateEffects(deltaTime);
        this.updateParticles(deltaTime);
        this.checkBounds();
        this.recoverEnergy(deltaTime);
    }

    handleInput(deltaTime, input) {
        this.vx = 0;
        this.vy = 0;

        if (input.keys['ArrowLeft'] || input.keys['a'] || input.keys['A']) {
            this.vx = -this.speed;
        }
        if (input.keys['ArrowRight'] || input.keys['d'] || input.keys['D']) {
            this.vx = this.speed;
        }
        if (input.keys['ArrowUp'] || input.keys['w'] || input.keys['W']) {
            this.vy = -this.speed;
        }
        if (input.keys['ArrowDown'] || input.keys['s'] || input.keys['S']) {
            this.vy = this.speed;
        }

        if (input.keys[' '] || input.keys['Space']) {
            this.shoot();
        }

        if (input.keys['b'] || input.keys['B']) {
            this.useBomb();
        }

        if (input.keys['r'] || input.keys['R']) {
            this.activateSurrender();
        }

        if (input.keys['e'] || input.keys['E']) {
            this.useSpecialAbility();
        }
    }

    updatePosition(deltaTime) {
        if (this.isDashing) {
            this.x += this.vx * deltaTime * 3;
            this.y += this.vy * deltaTime * 3;
        } else {
            this.x += this.vx * deltaTime;
            this.y += this.vy * deltaTime;
        }

        if (this.vx !== 0 || this.vy !== 0) {
            this.trail.push({ x: this.x, y: this.y, alpha: 1 });
            if (this.trail.length > 10) {
                this.trail.shift();
            }
        }
    }

    updateCooldowns(deltaTime) {
        if (this.shootCooldown > 0) {
            this.shootCooldown -= deltaTime;
        }
        if (this.bombCooldown > 0) {
            this.bombCooldown -= deltaTime;
        }
        if (this.surrenderCooldown > 0) {
            this.surrenderCooldown -= deltaTime;
        }
        if (this.specialAbilityCooldown > 0) {
            this.specialAbilityCooldown -= deltaTime;
        }
        if (this.dashTime > 0) {
            this.dashTime -= deltaTime;
            if (this.dashTime <= 0) {
                this.isDashing = false;
            }
        }
        if (this.stealthTime > 0) {
            this.stealthTime -= deltaTime;
            if (this.stealthTime <= 0) {
                this.isStealth = false;
            }
        }
        if (this.healingTime > 0) {
            this.healingTime -= deltaTime;
            if (this.healingTime <= 0) {
                this.healingAura = false;
            }
        }
    }

    updateEffects(deltaTime) {
        if (this.hasShield) {
            this.shieldTime -= deltaTime;
            if (this.shieldTime <= 0) {
                this.hasShield = false;
            }
        }

        if (this.invincibleTime > 0) {
            this.invincibleTime -= deltaTime;
        }

        if (this.scoreMultiplierTime > 0) {
            this.scoreMultiplierTime -= deltaTime;
            if (this.scoreMultiplierTime <= 0) {
                this.scoreMultiplier = 1;
            }
        }

        if (this.speedBoostTime > 0) {
            this.speedBoostTime -= deltaTime;
            if (this.speedBoostTime <= 0) {
                this.speed = this.baseSpeed;
            }
        }

        if (this.healingAura) {
            this.health = Math.min(this.maxHealth, this.health + deltaTime * 10);
        }
    }

    recoverEnergy(deltaTime) {
        if (this.energy < this.maxEnergy) {
            this.energy = Math.min(this.maxEnergy, this.energy + deltaTime * 10);
        }
    }

    shoot() {
        if (this.shootCooldown > 0 || !this.active) return;
        
        const bullets = this.getWeaponBullets();
        game.bulletManager.addBullets(bullets);
        this.shootCooldown = this.shootInterval;
        audioManager.playSound('shoot');
    }

    getWeaponBullets() {
        const bullets = [];
        
        switch (this.weaponType) {
            case 'single':
                bullets.push(new Bullet(this.x, this.y - 20, 0, -500, this.damage, 'player', this.bulletColor));
                break;
            case 'double':
                bullets.push(new Bullet(this.x - 15, this.y - 20, 0, -500, this.damage, 'player', this.bulletColor));
                bullets.push(new Bullet(this.x + 15, this.y - 20, 0, -500, this.damage, 'player', this.bulletColor));
                break;
            case 'heavy':
                bullets.push(new Bullet(this.x, this.y - 20, 0, -400, this.damage, 'player', this.bulletColor, 8));
                break;
            case 'split':
                bullets.push(new Bullet(this.x, this.y - 20, 0, -500, this.damage, 'player', this.bulletColor, 4, true));
                break;
            case 'homing':
                const nearestEnemy = this.findNearestEnemy();
                if (nearestEnemy) {
                    const angle = Math.atan2(nearestEnemy.y - this.y, nearestEnemy.x - this.x);
                    const vx = Math.cos(angle) * 400;
                    const vy = Math.sin(angle) * 400;
                    const homingBullet = new Bullet(this.x, this.y - 20, vx, vy, this.damage, 'player', this.bulletColor, 5, false, true);
                    homingBullet.setTarget(nearestEnemy);
                    bullets.push(homingBullet);
                } else {
                    bullets.push(new Bullet(this.x, this.y - 20, 0, -400, this.damage, 'player', this.bulletColor, 5, false, true));
                }
                break;
        }
        
        return bullets;
    }

    findNearestEnemy() {
        const enemies = game.enemyManager.getEnemies();
        let nearest = null;
        let minDist = Infinity;
        
        for (const enemy of enemies) {
            const dist = Math.hypot(enemy.x - this.x, enemy.y - this.y);
            if (dist < minDist) {
                minDist = dist;
                nearest = enemy;
            }
        }
        
        return nearest;
    }

    useBomb() {
        if (this.bombCooldown > 0 || this.bombs <= 0 || !this.active) return;

        this.bombs--;
        this.bombsUsed++;
        this.bombCooldown = this.bombInterval;

        game.bulletManager.clearEnemyBullets();
        
        const enemies = game.enemyManager.getEnemies();
        for (const enemy of enemies) {
            enemy.takeDamage(100);
            game.particleSystem.emit(enemy.x, enemy.y, 20, {
                color: '#ff0000',
                size: 8,
                speed: 150,
                life: 0.8
            });
        }

        if (game.bossManager.getBoss()) {
            game.bossManager.getBoss().takeDamage(200);
            game.particleSystem.emit(400, 200, 30, {
                color: '#ff0000',
                size: 10,
                speed: 200,
                life: 1
            });
        }

        game.screenShake.shake(30, 0.8);
        audioManager.playSound('bomb');
    }

    useSpecialAbility() {
        if (this.specialAbilityCooldown > 0 || this.energy < 30 || !this.active) return;

        this.energy -= 30;
        this.specialAbilityCooldown = this.specialAbilityInterval;

        switch (this.specialAbility) {
            case 'dash':
                this.activateDash();
                break;
            case 'shield':
                this.activateShield();
                break;
            case 'heal':
                this.activateHealing();
                break;
            case 'stealth':
                this.activateStealth();
                break;
        }
    }

    activateDash() {
        this.isDashing = true;
        this.dashTime = this.dashDuration;
        this.invincibleTime = this.dashDuration;
        audioManager.playSound('powerup');
    }

    activateShield() {
        this.hasShield = true;
        this.shieldTime = this.shieldDuration;
        this.shieldHits = 0;
        audioManager.playSound('shield');
    }

    activateHealing() {
        this.healingAura = true;
        this.healingTime = this.healingDuration;
        audioManager.playSound('powerup');
    }

    activateStealth() {
        this.isStealth = true;
        this.stealthTime = this.stealthDuration;
        this.invincibleTime = this.stealthDuration;
        audioManager.playSound('powerup');
    }

    activateSurrender() {
        if (this.surrenderCooldown > 0 || !this.active) return;

        this.surrenderCooldown = this.surrenderInterval;

        const enemies = game.enemyManager.getEnemies();
        for (const enemy of enemies) {
            enemy.takeDamage(1000);
            game.particleSystem.emit(enemy.x, enemy.y, 30, {
                color: '#ff0000',
                size: 10,
                speed: 200,
                life: 1.2
            });
        }

        if (game.bossManager.getBoss()) {
            game.bossManager.getBoss().takeDamage(500);
            game.particleSystem.emit(400, 200, 50, {
                color: '#ff0000',
                size: 15,
                speed: 250,
                life: 1.5
            });
        }

        this.takeDamage(50);
        this.lives = Math.max(1, this.lives - 1);

        game.screenShake.shake(40, 1.0);
        audioManager.playSound('bomb');
    }

    upgradeWeapon() {
        if (this.weaponLevel < this.maxWeaponLevel) {
            this.weaponLevel++;
            this.damage *= 1.2;
        }
    }

    upgradeSpeed() {
        this.speed = this.baseSpeed * 1.5;
        this.speedBoostTime = this.speedBoostDuration;
    }

    restoreHealth() {
        this.health = Math.min(this.maxHealth, this.health + 30);
    }

    activateScoreMultiplier() {
        this.scoreMultiplier = 2;
        this.scoreMultiplierTime = this.scoreMultiplierDuration;
    }

    addBomb() {
        this.bombs = Math.min(5, this.bombs + 1);
    }

    addLife() {
        this.lives++;
    }

    takeDamage(damage) {
        if (this.hasShield) {
            this.shieldHits++;
            if (this.shieldHits >= 1) {
                this.hasShield = false;
                this.shieldTime = 0;
                game.particleSystem.emit(this.x, this.y, 20, {
                    color: '#00ffff',
                    size: 8,
                    speed: 150,
                    life: 0.8
                });
                audioManager.playSound('shield');
            }
            return;
        }

        if (this.invincibleTime > 0) {
            return;
        }

        this.health -= damage;
        this.invincibleTime = this.invincibleDuration;

        game.screenShake.shake(10, 0.3);
        audioManager.playSound('hit');

        if (this.health <= 0) {
            this.lives--;
            this.health = this.maxHealth;
            this.weaponLevel = 1;
            this.damage = this.getBaseDamage();
            this.bombs = Math.max(1, this.bombs - 1);

            console.log('Player health depleted, lives remaining:', this.lives);

            if (this.lives <= 0) {
                this.active = false;
                console.log('Player died, triggering game over');
                if (game && typeof game.gameOver === 'function') {
                    game.gameOver();
                }
            }
        }
    }

    getBaseDamage() {
        const damageMap = {
            'qingfeng': 10,
            'lueying': 6,
            'leidi': 25,
            'lengjing': 12,
            'youying': 8
        };
        return damageMap[this.aircraftType] || 10;
    }

    updateParticles(deltaTime) {
        const particleDensity = this.aircraftType === 'leidi' ? 0.6 : 0.3;
        
        if (this.active && Math.random() < particleDensity) {
            this.engineParticles.push({
                x: this.x + (Math.random() - 0.5) * 20,
                y: this.y + this.height / 2 + Math.random() * 10,
                vx: (Math.random() - 0.5) * 20,
                vy: Math.random() * 50 + 50,
                size: Math.random() * 3 + 2,
                life: 1,
                color: Math.random() < 0.5 ? this.engineColor1 : this.engineColor2
            });
        }

        for (let i = this.engineParticles.length - 1; i >= 0; i--) {
            const p = this.engineParticles[i];
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            p.life -= deltaTime * 2;
            p.size *= 0.98;

            if (p.life <= 0) {
                this.engineParticles.splice(i, 1);
            }
        }

        for (let i = this.trail.length - 1; i >= 0; i--) {
            this.trail[i].alpha -= deltaTime * 2;
            if (this.trail[i].alpha <= 0) {
                this.trail.splice(i, 1);
            }
        }
    }

    checkBounds() {
        this.x = Utils.clamp(this.x, this.width / 2, 800 - this.width / 2);
        this.y = Utils.clamp(this.y, this.height / 2, 900 - this.height / 2);
    }

    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height
        };
    }

    getScoreMultiplier() {
        return this.scoreMultiplier;
    }

    getHealth() {
        return this.health;
    }

    getMaxHealth() {
        return this.maxHealth;
    }

    getLives() {
        return this.lives;
    }

    getBombs() {
        return this.bombs;
    }

    getBombsUsed() {
        return this.bombsUsed;
    }

    getWeaponLevel() {
        return this.weaponLevel;
    }

    getEnergy() {
        return this.energy;
    }

    getMaxEnergy() {
        return this.maxEnergy;
    }

    reset() {
        this.x = 400;
        this.y = 800;
        this.health = this.baseHealth;
        this.weaponLevel = 1;
        this.damage = this.getBaseDamage();
        this.bombs = 3;
        this.bombsUsed = 0;
        this.hasShield = false;
        this.invincibleTime = 0;
        this.scoreMultiplier = 1;
        this.speed = this.baseSpeed;
        this.active = true;
        this.engineParticles = [];
        this.trail = [];
        this.shieldHits = 0;
        this.energy = this.maxEnergy;
        this.isDashing = false;
        this.isStealth = false;
        this.healingAura = false;
    }

    render(ctx) {
        if (!this.active) return;

        ctx.save();
        ctx.translate(this.x, this.y);

        this.renderTrail(ctx);
        this.renderShip(ctx);
        this.renderParticles(ctx);
        this.renderEffects(ctx);
        this.renderHUD(ctx);

        ctx.restore();
    }

    renderTrail(ctx) {
        for (const t of this.trail) {
            ctx.globalAlpha = t.alpha * 0.3;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(t.x - this.x, t.y - this.y, 20, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    renderShip(ctx) {
        if (this.isStealth) {
            ctx.globalAlpha = 0.3;
        }

        ctx.shadowColor = this.glowColor;
        ctx.shadowBlur = 15;
        
        try {
            if (this.imageLoaded && this.aircraftImage && this.aircraftImage.complete && this.aircraftImage.naturalWidth > 0) {
                ctx.drawImage(this.aircraftImage, -this.width / 2, -this.height / 2, this.width, this.height);
            } else {
                ctx.fillStyle = this.color;
                
                switch (this.aircraftType) {
                    case 'qingfeng':
                        this.renderQingfeng(ctx);
                        break;
                    case 'lueying':
                        this.renderLueying(ctx);
                        break;
                    case 'leidi':
                        this.renderLeidi(ctx);
                        break;
                    case 'lengjing':
                        this.renderLengjing(ctx);
                        break;
                    case 'youying':
                        this.renderYouying(ctx);
                        break;
                    default:
                        this.renderDefault(ctx);
                }
            }
        } catch (error) {
            console.error('Error rendering ship:', error);
            ctx.fillStyle = this.color;
            this.renderDefault(ctx);
        }

        ctx.globalAlpha = 1;
    }

    renderDefault(ctx) {
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(-this.width / 2, this.height / 2);
        ctx.lineTo(this.width / 2, this.height / 2);
        ctx.closePath();
        ctx.fill();
    }

    renderQingfeng(ctx) {
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(-this.width / 2, this.height / 2);
        ctx.lineTo(-this.width / 4, this.height / 2 - 5);
        ctx.lineTo(this.width / 4, this.height / 2 - 5);
        ctx.lineTo(this.width / 2, this.height / 2);
        ctx.closePath();
        ctx.fill();
    }

    renderLueying(ctx) {
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(-this.width / 3, -this.height / 4);
        ctx.lineTo(-this.width / 2, this.height / 2);
        ctx.lineTo(this.width / 2, this.height / 2);
        ctx.lineTo(this.width / 3, -this.height / 4);
        ctx.closePath();
        ctx.fill();
    }

    renderLeidi(ctx) {
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(-this.width / 2, -this.height / 4);
        ctx.lineTo(-this.width / 2, this.height / 2);
        ctx.lineTo(this.width / 2, this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 4);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = 'rgba(255, 100, 0, 0.5)';
        ctx.fillRect(-this.width / 2 - 5, -this.height / 4, 10, this.height / 2);
        ctx.fillRect(this.width / 2 - 5, -this.height / 4, 10, this.height / 2);
    }

    renderLengjing(ctx) {
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(-this.width / 2, 0);
        ctx.lineTo(-this.width / 3, this.height / 2);
        ctx.lineTo(this.width / 3, this.height / 2);
        ctx.lineTo(this.width / 2, 0);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = 'rgba(0, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 4);
        ctx.lineTo(-this.width / 4, 0);
        ctx.lineTo(0, this.height / 4);
        ctx.lineTo(this.width / 4, 0);
        ctx.closePath();
        ctx.fill();
    }

    renderYouying(ctx) {
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(-this.width / 2, this.height / 2);
        ctx.lineTo(0, this.height / 2 - 5);
        ctx.lineTo(this.width / 2, this.height / 2);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = 'rgba(0, 255, 0, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(-this.width / 2, this.height / 2);
        ctx.lineTo(this.width / 2, this.height / 2);
        ctx.closePath();
        ctx.stroke();
    }

    renderParticles(ctx) {
        for (const p of this.engineParticles) {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x - this.x, p.y - this.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    renderEffects(ctx) {
        if (this.hasShield) {
            ctx.strokeStyle = 'rgba(0, 255, 255, 0.6)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2 + 10, 0, Math.PI * 2);
            ctx.stroke();
            
            ctx.fillStyle = 'rgba(0, 255, 255, 0.1)';
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2 + 10, 0, Math.PI * 2);
            ctx.fill();
        }

        if (this.healingAura) {
            ctx.strokeStyle = 'rgba(0, 255, 0, 0.6)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2 + 20, 0, Math.PI * 2);
            ctx.stroke();
            
            ctx.fillStyle = 'rgba(0, 255, 0, 0.1)';
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2 + 20, 0, Math.PI * 2);
            ctx.fill();
        }

        if (this.isDashing) {
            ctx.strokeStyle = 'rgba(0, 204, 255, 0.8)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2 + 5, 0, Math.PI * 2);
            ctx.stroke();
        }

        if (this.invincibleTime > 0) {
            ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 50) * 0.3;
        }
    }

    renderHUD(ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        
        if (this.specialAbility !== 'none') {
            ctx.fillText(`能量: ${Math.floor(this.energy)}/${this.maxEnergy}`, 0, -this.height / 2 - 20);
        }
        
        if (this.isStealth) {
            ctx.fillStyle = '#00ff00';
            ctx.fillText('隐形', 0, -this.height / 2 - 35);
        }
        
        if (this.healingAura) {
            ctx.fillStyle = '#00ff00';
            ctx.fillText('治疗中', 0, -this.height / 2 - 35);
        }
    }
}