class Player2 extends Player {
    constructor(x, y, aircraftType = 'qingfeng') {
        super(x, y, aircraftType);
        this.color = '#ff88ff';
        this.glowColor = 'rgba(255, 136, 255, 0.5)';
        this.engineColor1 = '#ff00ff';
        this.engineColor2 = '#ff88ff';
    }

    handleInput(deltaTime, input) {
        this.vx = 0;
        this.vy = 0;

        if (input.keys['ArrowLeft']) {
            this.vx = -this.speed;
        }
        if (input.keys['ArrowRight']) {
            this.vx = this.speed;
        }
        if (input.keys['ArrowUp']) {
            this.vy = -this.speed;
        }
        if (input.keys['ArrowDown']) {
            this.vy = this.speed;
        }

        if (input.keys['Enter'] || input.keys['Control']) {
            this.shoot();
        }

        if (input.keys['Shift']) {
            this.useBomb();
        }

        if (input.keys['Escape']) {
            this.activateSurrender();
        }

        if (input.keys['/'] || input.keys['?']) {
            this.useSpecialAbility();
        }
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
                        ctx.beginPath();
                        ctx.moveTo(0, -this.height / 2);
                        ctx.lineTo(-this.width / 2, this.height / 2);
                        ctx.lineTo(this.width / 2, this.height / 2);
                        ctx.closePath();
                        ctx.fill();
                }
            }
        } catch (error) {
            console.error('Error rendering player2 ship:', error);
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.moveTo(0, -this.height / 2);
            ctx.lineTo(-this.width / 2, this.height / 2);
            ctx.lineTo(this.width / 2, this.height / 2);
            ctx.closePath();
            ctx.fill();
        }

        ctx.globalAlpha = 1;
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
}

class MultiplayerManager {
    constructor() {
        this.mode = 'single';
        this.player2 = null;
        this.gameMode = 'coop';
        this.pkMode = false;
        this.player1Aircraft = 'qingfeng';
        this.player2Aircraft = 'qingfeng';
    }

    setMode(mode) {
        this.mode = mode;
        if (mode === 'multi') {
            this.player2 = new Player2(200, 800, this.player2Aircraft);
        } else {
            this.player2 = null;
        }
    }

    setGameMode(gameMode) {
        this.gameMode = gameMode;
        this.pkMode = (gameMode === 'pk');
    }

    setPlayer1Aircraft(aircraft) {
        this.player1Aircraft = aircraft;
    }

    setPlayer2Aircraft(aircraft) {
        this.player2Aircraft = aircraft;
        if (this.player2) {
            this.player2 = new Player2(200, 800, aircraft);
        }
    }

    update(deltaTime, input, player1) {
        if (this.mode === 'multi' && this.player2) {
            this.player2.update(deltaTime, input);
            
            if (this.pkMode) {
                this.checkPKCollisions(player1, this.player2);
            }
        }
    }

    checkPKCollisions(player1, player2) {
        if (player1.active && player2.active) {
            if (Utils.checkCollision(player1.getBounds(), player2.getBounds())) {
                const damage = 10;
                player1.takeDamage(damage);
                player2.takeDamage(damage);
                
                game.particleSystem.emit(
                    (player1.x + player2.x) / 2,
                    (player1.y + player2.y) / 2,
                    20,
                    {
                        color: '#ffffff',
                        size: 8,
                        speed: 150,
                        life: 0.6
                    }
                );
                
                game.screenShake.shake(10, 0.2);
                audioManager.playSound('hit');
            }
        }
    }

    render(ctx) {
        if (this.mode === 'multi' && this.player2) {
            this.player2.render(ctx);
        }
    }

    getPlayer2() {
        return this.player2;
    }

    getPlayers() {
        const players = [];
        if (game.player && game.player.active) {
            players.push(game.player);
        }
        if (this.player2 && this.player2.active) {
            players.push(this.player2);
        }
        return players;
    }

    getTotalScore() {
        let totalScore = 0;
        if (game.player) {
            totalScore += game.score;
        }
        if (this.player2 && this.pkMode) {
            totalScore += this.player2.score || 0;
        }
        return totalScore;
    }

    reset() {
        if (this.player2) {
            this.player2.reset();
            this.player2.x = 200;
            this.player2.y = 800;
        }
    }
}