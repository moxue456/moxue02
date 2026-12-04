class Achievement {
    constructor(id, name, description, icon, condition, reward) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.icon = icon;
        this.condition = condition;
        this.reward = reward;
        this.unlocked = false;
        this.unlockDate = null;
    }
}

class AchievementManager {
    constructor() {
        this.achievements = [];
        this.initAchievements();
        this.loadAchievements();
    }

    initAchievements() {
        this.achievements = [
            new Achievement(
                'first_blood',
                '初次击杀',
                '击落第一个敌人',
                '⚔️',
                (game) => game.score >= 10,
                100
            ),
            new Achievement(
                'score_100',
                '百战百胜',
                '累计得分达到100分',
                '💯',
                (game) => game.score >= 100,
                200
            ),
            new Achievement(
                'score_500',
                '战斗专家',
                '累计得分达到500分',
                '🎖️',
                (game) => game.score >= 500,
                500
            ),
            new Achievement(
                'score_1000',
                '战争英雄',
                '累计得分达到1000分',
                '🏅',
                (game) => game.score >= 1000,
                1000
            ),
            new Achievement(
                'score_5000',
                '星际传说',
                '累计得分达到5000分',
                '⭐',
                (game) => game.score >= 5000,
                5000
            ),
            new Achievement(
                'wave_5',
                '久经沙场',
                '通过第5波敌人',
                '🌊',
                (game) => game.enemyManager && game.enemyManager.getWave() >= 5,
                300
            ),
            new Achievement(
                'wave_10',
                '战场老兵',
                '通过第10波敌人',
                '🎖️',
                (game) => game.enemyManager && game.enemyManager.getWave() >= 10,
                800
            ),
            new Achievement(
                'boss_killer',
                'BOSS终结者',
                '击败一个BOSS',
                '👹',
                (game) => game.bossManager && game.bossManager.getLevel() > 1,
                1500
            ),
            new Achievement(
                'boss_master',
                'BOSS大师',
                '击败3个BOSS',
                '👑',
                (game) => game.bossManager && game.bossManager.getLevel() > 3,
                3000
            ),
            new Achievement(
                'no_damage',
                '完美防御',
                '在不受伤的情况下通过一整波',
                '🛡️',
                (game) => game.player && game.player.getHealth() === game.player.getMaxHealth() && game.enemyManager && game.enemyManager.getWave() > 1,
                400
            ),
            new Achievement(
                'bomb_master',
                '炸弹专家',
                '使用炸弹消灭10个敌人',
                '💣',
                (game) => game.player && game.player.getBombsUsed() >= 10,
                600
            ),
            new Achievement(
                'weapon_max',
                '火力全开',
                '将武器升级到最高等级',
                '🔫',
                (game) => game.player && game.player.getWeaponLevel() >= 5,
                800
            ),
            new Achievement(
                'survivor',
                '生存专家',
                '连续存活10分钟',
                '⏱️',
                (game) => game.running && game.lastTime - game.startTime >= 600000,
                1000
            ),
            new Achievement(
                'combo_killer',
                '连击大师',
                '在10秒内击落10个敌人',
                '💥',
                (game) => game.comboCount >= 10,
                700
            ),
            new Achievement(
                'powerup_collector',
                '道具收集者',
                '收集20个道具',
                '🎁',
                (game) => game.powerUpManager && game.powerUpManager.getCount() >= 20,
                500
            ),
            new Achievement(
                'perfect_game',
                '完美游戏',
                '在不损失生命的情况下击败BOSS',
                '🏆',
                (game) => game.player && game.player.getLives() === 3 && game.bossManager && game.bossManager.getLevel() > 1,
                2000
            ),
            new Achievement(
                'speed_demon',
                '速度恶魔',
                '在30秒内获得1000分',
                '⚡',
                (game) => game.score >= 1000 && (game.lastTime - game.startTime) <= 30000,
                1500
            ),
            new Achievement(
                'shield_master',
                '护盾大师',
                '使用护盾抵挡10次攻击',
                '🔰',
                (game) => game.player && game.player.shieldHits >= 10,
                600
            ),
            new Achievement(
                'multiplayer_champion',
                '双人冠军',
                '在双人模式下获胜',
                '🏆',
                (game) => game.multiplayer && game.multiplayer.mode === 'multi' && game.score >= 2000,
                2000
            ),
            new Achievement(
                'pk_winner',
                'PK之王',
                '在PK模式下击败对手',
                '👑',
                (game) => game.multiplayer && game.multiplayer.pkMode && game.player && game.player.active && !game.multiplayer.player2.active,
                2500
            ),
            new Achievement(
                'achievement_collector',
                '成就收集者',
                '解锁10个成就',
                '🎖️',
                (game) => this.getUnlockedCount() >= 10,
                3000
            ),
            new Achievement(
                'ultimate_warrior',
                '终极战士',
                '解锁所有成就',
                '👑',
                (game) => this.getUnlockedCount() >= this.achievements.length,
                10000
            )
        ];
    }

    checkAchievements(game) {
        for (const achievement of this.achievements) {
            if (!achievement.unlocked && achievement.condition(game)) {
                this.unlockAchievement(achievement);
            }
        }
    }

    unlockAchievement(achievement) {
        achievement.unlocked = true;
        achievement.unlockDate = new Date().toISOString();
        
        this.saveAchievements();
        
        game.addScore(achievement.reward);
        game.screenShake.shake(15, 0.5);
        audioManager.playSound('powerup');
        
        this.showAchievementNotification(achievement);
    }

    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-icon">${achievement.icon}</div>
            <div class="achievement-info">
                <div class="achievement-name">${achievement.name}</div>
                <div class="achievement-reward">+${achievement.reward} 分</div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 500);
        }, 3000);
    }

    saveAchievements() {
        const unlockedAchievements = this.achievements
            .filter(a => a.unlocked)
            .map(a => ({
                id: a.id,
                unlockDate: a.unlockDate
            }));
        
        Utils.setLocalStorage('achievements', unlockedAchievements);
    }

    loadAchievements() {
        const savedAchievements = Utils.getLocalStorage('achievements', []);
        
        for (const saved of savedAchievements) {
            const achievement = this.achievements.find(a => a.id === saved.id);
            if (achievement) {
                achievement.unlocked = true;
                achievement.unlockDate = saved.unlockDate;
            }
        }
    }

    getUnlockedAchievements() {
        return this.achievements.filter(a => a.unlocked);
    }

    getUnlockedCount() {
        return this.getUnlockedAchievements().length;
    }

    getTotalCount() {
        return this.achievements.length;
    }

    getProgress() {
        return Math.floor((this.getUnlockedCount() / this.getTotalCount()) * 100);
    }

    getAchievementById(id) {
        return this.achievements.find(a => a.id === id);
    }

    reset() {
        for (const achievement of this.achievements) {
            achievement.unlocked = false;
            achievement.unlockDate = null;
        }
        this.saveAchievements();
    }
}

const achievementManager = new AchievementManager();