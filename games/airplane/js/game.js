class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.canvas.width = 800;
        this.canvas.height = 900;
        
        this.running = false;
        this.paused = false;
        this.gameOver = false;
        
        this.player = null;
        this.bulletManager = null;
        this.enemyManager = null;
        this.bossManager = null;
        this.powerUpManager = null;
        this.particleSystem = null;
        this.screenShake = null;
        this.multiplayer = null;
        this.achievementManager = null;
        
        this.score = 0;
        this.highScore = this.loadHighScore();
        this.difficulty = 'normal';
        this.comboCount = 0;
        this.comboTimer = 0;
        this.startTime = 0;
        this.selectedAircraft = 'qingfeng';
        this.player2Aircraft = 'qingfeng';
        this.gameMode = 'single';
        
        this.lastTime = 0;
        this.deltaTime = 0;
        
        this.input = {
            keys: {},
            mouse: { x: 0, y: 0, down: false }
        };
        
        this.backgroundStars = [];
        this.initBackground();
        
        this.setupEventListeners();
    }

    initBackground() {
        for (let i = 0; i < 100; i++) {
            this.backgroundStars.push({
                x: Math.random() * 800,
                y: Math.random() * 900,
                size: Math.random() * 2 + 0.5,
                speed: Math.random() * 50 + 20,
                brightness: Math.random()
            });
        }
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.input.keys[e.key] = true;
            
            if (e.key === 'p' || e.key === 'P') {
                this.togglePause();
            }
            
            if (e.key === ' ' || e.key === 'Space') {
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.input.keys[e.key] = false;
        });

        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.input.mouse.x = e.clientX - rect.left;
            this.input.mouse.y = e.clientY - rect.top;
        });

        this.canvas.addEventListener('mousedown', (e) => {
            this.input.mouse.down = true;
        });

        this.canvas.addEventListener('mouseup', (e) => {
            this.input.mouse.down = false;
        });

        document.getElementById('startButton').addEventListener('click', () => {
            this.showAircraftSelection();
        });

        document.getElementById('settingsButton').addEventListener('click', () => {
            this.showSettings();
        });

        document.getElementById('leaderboardButton').addEventListener('click', () => {
            this.showLeaderboard();
        });

        document.getElementById('resumeButton').addEventListener('click', () => {
            this.togglePause();
        });

        document.getElementById('restartButton').addEventListener('click', () => {
            this.restartGame();
        });

        document.getElementById('menuButton').addEventListener('click', () => {
            this.returnToMenu();
        });

        document.getElementById('restartOverButton').addEventListener('click', () => {
            this.restartGame();
        });

        document.getElementById('menuOverButton').addEventListener('click', () => {
            this.returnToMenu();
        });

        document.getElementById('saveSettingsButton').addEventListener('click', () => {
            this.saveSettings();
        });

        document.getElementById('cancelSettingsButton').addEventListener('click', () => {
            this.hideSettings();
        });

        document.getElementById('closeLeaderboardButton').addEventListener('click', () => {
            this.hideLeaderboard();
        });

        document.getElementById('multiplayerButton').addEventListener('click', () => {
            this.showMultiplayerMenu();
        });

        document.getElementById('achievementsButton').addEventListener('click', () => {
            this.showAchievements();
        });

        document.getElementById('coopButton').addEventListener('click', () => {
            this.startMultiplayerGame('coop');
        });

        document.getElementById('pkButton').addEventListener('click', () => {
            this.startMultiplayerGame('pk');
        });

        document.getElementById('backToMenuButton').addEventListener('click', () => {
            this.hideMultiplayerMenu();
        });

        document.getElementById('confirmAircraftButton').addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('backToMenuFromAircraftButton').addEventListener('click', () => {
            this.hideAircraftSelection();
            this.showMainMenu();
        });

        document.getElementById('closeAchievementsButton').addEventListener('click', () => {
            this.hideAchievements();
        });

        document.getElementById('volumeSlider').addEventListener('input', (e) => {
            document.getElementById('volumeValue').textContent = e.target.value + '%';
        });
    }

    startGame() {
        console.log('Starting game...');
        this.running = true;
        this.paused = false;
        this.gameOver = false;
        
        this.score = 0;
        this.difficultyLevel = 1;
        this.maxDifficultyLevel = 5;
        this.difficultyProgress = 0;
        this.comboCount = 0;
        this.comboTimer = 0;
        this.startTime = performance.now();
        
        this.player = new Player(400, 800, this.selectedAircraft);
        this.bulletManager = new BulletManager();
        this.enemyManager = new EnemyManager();
        this.bossManager = new BossManager();
        this.powerUpManager = new PowerUpManager();
        this.particleSystem = new ParticleSystem();
        this.screenShake = new ScreenShake();
        this.multiplayer = new MultiplayerManager();
        this.achievementManager = new AchievementManager();
        
        this.enemyManager.setDifficulty(this.difficulty);
        
        this.hideAllScreens();
        document.getElementById('gameUI').style.display = 'flex';
        
        audioManager.init();
        audioManager.playMusic('game');
        
        this.lastTime = performance.now();
        console.log('Game started, running game loop...');
        this.gameLoop();
    }

    gameLoop(timestamp = 0) {
        if (!this.running) return;
        
        this.deltaTime = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;
        
        if (this.deltaTime > 0.1) {
            console.log('Large deltaTime:', this.deltaTime);
        }
        
        if (!this.paused && !this.gameOver) {
            this.update(this.deltaTime);
        }
        
        this.render();
        
        requestAnimationFrame(this.gameLoop.bind(this));
    }

    update(deltaTime) {
        this.updateBackground(deltaTime);
        this.screenShake.update(deltaTime);
        this.updateDifficulty(deltaTime);
        
        if (this.player && this.player.active) {
            this.player.update(deltaTime, this.input);
        }
        
        this.bulletManager.update(deltaTime);
        this.enemyManager.update(deltaTime, this.player);
        this.bossManager.update(deltaTime, this.player);
        this.powerUpManager.update(deltaTime);
        this.particleSystem.update(deltaTime);
        this.multiplayer.update(deltaTime, this.input, this.player);
        this.achievementManager.checkAchievements(this);
        
        this.checkCollisions();
        this.checkBossSpawn();
        this.updateUI();
    }

    updateDifficulty(deltaTime) {
        const scoreThresholds = [0, 500, 1500, 3000, 5000, 8000];
        
        for (let i = this.maxDifficultyLevel; i >= 1; i--) {
            if (this.score >= scoreThresholds[i]) {
                this.difficultyLevel = i;
                break;
            }
        }
        
        this.difficultyProgress = (this.score - scoreThresholds[this.difficultyLevel - 1]) / 
                             (scoreThresholds[this.difficultyLevel] - scoreThresholds[this.difficultyLevel - 1]);
        
        this.updateMusicByDifficulty();
        this.updateEnemySpawnRate();
    }

    updateMusicByDifficulty() {
        if (this.difficultyLevel <= 2) {
            audioManager.setMusicIntensity('easy');
        } else if (this.difficultyLevel <= 4) {
            audioManager.setMusicIntensity('medium');
        } else {
            audioManager.setMusicIntensity('hard');
        }
    }

    updateEnemySpawnRate() {
        const baseSpawnInterval = 2.0;
        const difficultyMultiplier = 1 - (this.difficultyLevel - 1) * 0.15;
        this.enemyManager.spawnInterval = baseSpawnInterval * difficultyMultiplier;
    }

    updateBackground(deltaTime) {
        for (const star of this.backgroundStars) {
            star.y += star.speed * deltaTime;
            
            if (star.y > 900) {
                star.y = 0;
                star.x = Math.random() * 800;
            }
        }
    }

    checkCollisions() {
        this.checkBulletEnemyCollisions();
        this.checkBulletPlayerCollisions();
        this.checkEnemyPlayerCollisions();
        this.checkPowerUpPlayerCollisions();
    }

    checkBulletEnemyCollisions() {
        const playerBullets = this.bulletManager.getPlayerBullets();
        const enemies = this.enemyManager.getEnemies();
        const boss = this.bossManager.getBoss();
        
        for (let i = playerBullets.length - 1; i >= 0; i--) {
            const bullet = playerBullets[i];
            
            for (let j = enemies.length - 1; j >= 0; j--) {
                const enemy = enemies[j];
                
                if (Utils.checkCollision(bullet.getBounds(), enemy.getBounds())) {
                    enemy.takeDamage(bullet.damage);
                    bullet.active = false;
                    
                    bullet.onHit();
                    
                    this.particleSystem.emit(bullet.x, bullet.y, 8, {
                        color: '#00ffff',
                        size: 4,
                        speed: 120,
                        life: 0.4
                    });
                    
                    this.particleSystem.emit(bullet.x, bullet.y, 3, {
                        color: '#ffffff',
                        size: 6,
                        speed: 80,
                        life: 0.2
                    });
                    
                    this.screenShake.shake(3, 0.1);
                    audioManager.playSound('hit');
                    
                    if (!enemy.active) {
                        this.addScore(enemy.score * this.player.getScoreMultiplier());
                        
                        this.particleSystem.emit(enemy.x, enemy.y, 30, {
                            color: '#ff0000',
                            size: 10,
                            speed: 200,
                            life: 1.0
                        });
                        
                        this.particleSystem.emit(enemy.x, enemy.y, 15, {
                            color: '#ff6600',
                            size: 6,
                            speed: 150,
                            life: 0.6
                        });
                        
                        this.particleSystem.emit(enemy.x, enemy.y, 10, {
                            color: '#ffff00',
                            size: 4,
                            speed: 100,
                            life: 0.4
                        });
                        
                        this.screenShake.shake(15, 0.4);
                        audioManager.playSound('explosion');
                        this.powerUpManager.spawn(enemy.x, enemy.y);
                    }
                    
                    break;
                }
            }
            
            if (boss && boss.active && Utils.checkCollision(bullet.getBounds(), boss.getBounds())) {
                boss.takeDamage(bullet.damage);
                bullet.active = false;
                
                bullet.onHit();
                
                this.particleSystem.emit(bullet.x, bullet.y, 10, {
                    color: '#00ffff',
                    size: 5,
                    speed: 140,
                    life: 0.5
                });
                
                this.particleSystem.emit(bullet.x, bullet.y, 5, {
                    color: '#ffffff',
                    size: 8,
                    speed: 100,
                    life: 0.3
                });
                
                this.screenShake.shake(5, 0.15);
                audioManager.playSound('hit');
                
                if (!boss.active) {
                    this.addScore(boss.score * this.player.getScoreMultiplier());
                    this.screenShake.shake(40, 1.2);
                    
                    this.particleSystem.emit(400, 200, 60, {
                        color: '#ff0000',
                        size: 15,
                        speed: 250,
                        life: 1.8
                    });
                    
                    this.particleSystem.emit(400, 200, 30, {
                        color: '#ff6600',
                        size: 10,
                        speed: 200,
                        life: 1.2
                    });
                    
                    this.particleSystem.emit(400, 200, 20, {
                        color: '#ffff00',
                        size: 6,
                        speed: 150,
                        life: 0.8
                    });
                }
                
                break;
            }
        }
    }

    checkBulletPlayerCollisions() {
        const enemyBullets = this.bulletManager.getEnemyBullets();
        
        for (const bullet of enemyBullets) {
            if (this.player && this.player.active && Utils.checkCollision(bullet.getBounds(), this.player.getBounds())) {
                this.player.takeDamage(bullet.damage);
                bullet.active = false;
                
                this.particleSystem.emit(bullet.x, bullet.y, 12, {
                    color: '#ff0000',
                    size: 6,
                    speed: 140,
                    life: 0.5
                });
                
                this.particleSystem.emit(bullet.x, bullet.y, 6, {
                    color: '#ff6600',
                    size: 4,
                    speed: 100,
                    life: 0.3
                });
                
                this.screenShake.shake(8, 0.2);
            }
        }
    }

    checkEnemyPlayerCollisions() {
        const enemies = this.enemyManager.getEnemies();
        const boss = this.bossManager.getBoss();
        
        for (const enemy of enemies) {
            if (this.player && this.player.active && Utils.checkCollision(enemy.getBounds(), this.player.getBounds())) {
                this.player.takeDamage(30);
                enemy.takeDamage(50);
                
                this.particleSystem.emit(enemy.x, enemy.y, 25, {
                    color: '#ff0000',
                    size: 8,
                    speed: 160,
                    life: 0.7
                });
                
                this.particleSystem.emit(enemy.x, enemy.y, 15, {
                    color: '#ff6600',
                    size: 5,
                    speed: 120,
                    life: 0.5
                });
                
                this.screenShake.shake(12, 0.3);
                audioManager.playSound('hit');
            }
        }
        
        if (boss && boss.active && this.player && this.player.active && Utils.checkCollision(boss.getBounds(), this.player.getBounds())) {
            this.player.takeDamage(50);
            this.screenShake.shake(20, 0.5);
            audioManager.playSound('hit');
        }
    }

    checkPowerUpPlayerCollisions() {
        this.powerUpManager.checkCollision(this.player);
    }

    checkBossSpawn() {
        if (this.enemyManager.shouldSpawnBoss() && !this.bossManager.isActive()) {
            this.bossManager.spawnBoss(this.bossManager.getLevel());
        }
    }

    addScore(points) {
        this.score += points;
    }

    updateUI() {
        document.getElementById('score').textContent = Math.floor(this.score);
        document.getElementById('lives').textContent = this.player ? this.player.getLives() : 0;
        document.getElementById('wave').textContent = this.enemyManager.getWave();
        document.getElementById('weapon').textContent = this.player ? this.player.getWeaponLevel() : 1;
        document.getElementById('bombs').textContent = this.player ? this.player.getBombs() : 0;
    }

    render() {
        const shakeOffset = this.screenShake.getOffset();
        
        this.ctx.save();
        this.ctx.translate(shakeOffset.x, shakeOffset.y);
        
        this.renderBackground();
        this.renderGrid();
        this.renderPowerUps();
        this.renderBullets();
        this.renderEnemies();
        this.renderBoss();
        this.renderPlayer();
        this.renderParticles();
        
        this.ctx.restore();
        
        if (this.paused) {
            this.renderPauseScreen();
        }
    }

    renderBackground() {
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, 800, 900);
        
        for (const star of this.backgroundStars) {
            const alpha = 0.3 + star.brightness * 0.7;
            this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    renderGrid() {
        this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x < 800; x += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, 900);
            this.ctx.stroke();
        }
        
        for (let y = 0; y < 900; y += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(800, y);
            this.ctx.stroke();
        }
    }

    renderPowerUps() {
        this.powerUpManager.render(this.ctx);
    }

    renderBullets() {
        this.bulletManager.render(this.ctx);
    }

    renderEnemies() {
        this.enemyManager.render(this.ctx);
    }

    renderBoss() {
        this.bossManager.render(this.ctx);
    }

    renderPlayer() {
        if (this.player) {
            this.player.render(this.ctx);
        }
        if (this.multiplayer) {
            this.multiplayer.render(this.ctx);
        }
    }

    renderParticles() {
        this.particleSystem.render(this.ctx);
    }

    renderPauseScreen() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, 800, 900);
        
        Utils.drawGlowingText(this.ctx, '暂停', 400, 450, 48, '#00ffff', '#00ffff', 20);
        Utils.drawGlowingText(this.ctx, '按 P 继续', 400, 500, 24, '#ffffff', '#ffffff', 10);
    }

    togglePause() {
        if (!this.running || this.gameOver) return;
        
        this.paused = !this.paused;
        
        if (this.paused) {
            audioManager.pauseMusic();
        } else {
            audioManager.resumeMusic();
        }
        
        if (this.paused) {
            document.getElementById('pauseMenu').style.display = 'block';
        } else {
            document.getElementById('pauseMenu').style.display = 'none';
        }
    }

    gameOver() {
        console.log('Game over called');
        this.gameOver = true;
        this.running = false;
        
        audioManager.stopMusic();
        audioManager.playSound('gameover');
        
        this.saveHighScore();
        
        document.getElementById('finalScore').textContent = Math.floor(this.score);
        document.getElementById('highScore').textContent = Math.floor(this.highScore);
        document.getElementById('gameOverScreen').style.display = 'block';
        
        console.log('Game over state set:', this.gameOver, 'Running:', this.running);
        
        if (this.player) {
            this.player.active = false;
        }
    }

    restartGame() {
        this.startGame();
    }

    returnToMenu() {
        this.running = false;
        this.paused = false;
        this.gameOver = false;
        
        audioManager.stopMusic();
        audioManager.playMusic('menu');
        
        this.hideAllScreens();
        document.getElementById('mainMenu').style.display = 'block';
    }

    showSettings() {
        document.getElementById('settingsScreen').style.display = 'block';
    }

    hideSettings() {
        document.getElementById('settingsScreen').style.display = 'none';
    }

    saveSettings() {
        const volume = document.getElementById('volumeSlider').value / 100;
        const difficulty = document.getElementById('difficultySelect').value;
        
        audioManager.setMasterVolume(volume);
        this.difficulty = difficulty;
        
        if (this.enemyManager) {
            this.enemyManager.setDifficulty(difficulty);
        }
        
        this.hideSettings();
    }

    showLeaderboard() {
        this.updateLeaderboard();
        document.getElementById('leaderboardScreen').style.display = 'block';
    }

    hideLeaderboard() {
        document.getElementById('leaderboardScreen').style.display = 'none';
    }

    updateLeaderboard() {
        const scores = this.loadLeaderboard();
        const list = document.getElementById('leaderboardList');
        list.innerHTML = '';
        
        scores.forEach((score, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';
            item.innerHTML = `
                <span class="rank">${index + 1}</span>
                <span class="score">${score}</span>
            `;
            list.appendChild(item);
        });
    }

    hideAllScreens() {
        document.getElementById('mainMenu').style.display = 'none';
        document.getElementById('gameUI').style.display = 'none';
        document.getElementById('pauseMenu').style.display = 'none';
        document.getElementById('gameOverScreen').style.display = 'none';
        document.getElementById('settingsScreen').style.display = 'none';
        document.getElementById('leaderboardScreen').style.display = 'none';
        document.getElementById('multiplayerMenu').style.display = 'none';
        document.getElementById('achievementsScreen').style.display = 'none';
        document.getElementById('aircraftSelection').style.display = 'none';
    }

    showMainMenu() {
        this.hideAllScreens();
        document.getElementById('mainMenu').style.display = 'block';
    }

    loadHighScore() {
        return Utils.getLocalStorage('highScore', 0);
    }

    saveHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            Utils.setLocalStorage('highScore', this.highScore);
            
            const leaderboard = this.loadLeaderboard();
            leaderboard.push(this.score);
            leaderboard.sort((a, b) => b - a);
            leaderboard.splice(5);
            
            Utils.setLocalStorage('leaderboard', leaderboard);
        }
    }

    loadLeaderboard() {
        return Utils.getLocalStorage('leaderboard', [0, 0, 0, 0, 0]);
    }

    startMultiplayerGame(gameMode) {
        this.running = true;
        this.paused = false;
        this.gameOver = false;
        
        this.score = 0;
        this.difficultyLevel = 1;
        this.maxDifficultyLevel = 5;
        this.difficultyProgress = 0;
        this.comboCount = 0;
        this.comboTimer = 0;
        this.startTime = performance.now();
        
        this.player = new Player(400, 800, this.selectedAircraft);
        this.bulletManager = new BulletManager();
        this.enemyManager = new EnemyManager();
        this.bossManager = new BossManager();
        this.powerUpManager = new PowerUpManager();
        this.particleSystem = new ParticleSystem();
        this.screenShake = new ScreenShake();
        this.multiplayer = new MultiplayerManager();
        this.multiplayer.setMode('multi');
        this.multiplayer.setGameMode(gameMode);
        this.multiplayer.setPlayer1Aircraft(this.selectedAircraft);
        this.multiplayer.setPlayer2Aircraft(this.player2Aircraft);
        this.achievementManager = new AchievementManager();
        
        this.enemyManager.setDifficulty(this.difficulty);
        
        this.hideAllScreens();
        document.getElementById('gameUI').style.display = 'flex';
        
        audioManager.init();
        audioManager.playMusic('game');
        
        this.lastTime = performance.now();
        this.gameLoop();
    }

    showMultiplayerMenu() {
        document.getElementById('multiplayerMenu').style.display = 'block';
    }

    hideMultiplayerMenu() {
        document.getElementById('multiplayerMenu').style.display = 'none';
    }

    showAchievements() {
        this.updateAchievements();
        document.getElementById('achievementsScreen').style.display = 'block';
    }

    hideAchievements() {
        document.getElementById('achievementsScreen').style.display = 'none';
    }

    updateAchievements() {
        const achievements = this.achievementManager.getUnlockedAchievements();
        const list = document.getElementById('achievementsList');
        list.innerHTML = '';
        
        const totalCount = this.achievementManager.getTotalCount();
        const unlockedCount = this.achievementManager.getUnlockedCount();
        const progress = this.achievementManager.getProgress();
        
        const progressDiv = document.createElement('div');
        progressDiv.className = 'achievement-progress';
        progressDiv.innerHTML = `
            <div class="progress-text">成就进度: ${unlockedCount}/${totalCount} (${progress}%)</div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
        `;
        list.appendChild(progressDiv);
        
        achievements.forEach(achievement => {
            const item = document.createElement('div');
            item.className = 'achievement-item';
            const date = achievement.unlockDate ? new Date(achievement.unlockDate).toLocaleDateString('zh-CN') : '未解锁';
            item.innerHTML = `
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-details">
                    <div class="achievement-name">${achievement.name}</div>
                    <div class="achievement-desc">${achievement.description}</div>
                    <div class="achievement-date">${date}</div>
                </div>
            `;
            list.appendChild(item);
        });
    }

    showAircraftSelection() {
        this.hideAllScreens();
        document.getElementById('aircraftSelection').style.display = 'block';
        this.setupAircraftSelection();
    }

    setupAircraftSelection() {
        const cards = document.querySelectorAll('.aircraft-card');
        cards.forEach(card => {
            card.addEventListener('click', () => {
                cards.forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.selectedAircraft = card.dataset.aircraft;
            });
        });
    }

    hideAircraftSelection() {
        document.getElementById('aircraftSelection').style.display = 'none';
    }
}

const game = new Game();