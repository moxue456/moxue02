class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterVolume = 0.5;
        this.musicVolume = 0.3;
        this.sfxVolume = 0.5;
        this.initialized = false;
        this.sounds = {};
        this.musicNodes = [];
        this.sfxPool = {};
        this.maxSfxInstances = 5;
    }

    init() {
        if (this.initialized) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
            console.log('Audio system initialized');
        } catch (e) {
            console.error('Failed to initialize audio system:', e);
        }
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    setMasterVolume(volume) {
        this.masterVolume = Utils.clamp(volume, 0, 1);
    }

    setMusicVolume(volume) {
        this.musicVolume = Utils.clamp(volume, 0, 1);
    }

    setSfxVolume(volume) {
        this.sfxVolume = Utils.clamp(volume, 0, 1);
    }

    createOscillator(type = 'sine') {
        if (!this.initialized) this.init();
        
        const oscillator = this.audioContext.createOscillator();
        oscillator.type = type;
        return oscillator;
    }

    createGainNode() {
        if (!this.initialized) this.init();
        
        return this.audioContext.createGain();
    }

    createFilter(type = 'lowpass', frequency = 1000) {
        if (!this.initialized) this.init();
        
        const filter = this.audioContext.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = frequency;
        return filter;
    }

    playSound(type, options = {}) {
        if (!this.initialized) this.init();
        
        const {
            volume = 1,
            pitch = 1,
            duration = 0.1
        } = options;

        const oscillator = this.createOscillator();
        const gainNode = this.createGainNode();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        const finalVolume = volume * this.sfxVolume * this.masterVolume;
        
        switch (type) {
            case 'shoot':
                this.playShootSound(oscillator, gainNode, finalVolume, pitch, duration);
                break;
            case 'explosion':
                this.playExplosionSound(oscillator, gainNode, finalVolume, pitch, duration);
                break;
            case 'powerup':
                this.playPowerUpSound(oscillator, gainNode, finalVolume, pitch, duration);
                break;
            case 'hit':
                this.playHitSound(oscillator, gainNode, finalVolume, pitch, duration);
                break;
            case 'bomb':
                this.playBombSound(oscillator, gainNode, finalVolume, pitch, duration);
                break;
            case 'shield':
                this.playShieldSound(oscillator, gainNode, finalVolume, pitch, duration);
                break;
            case 'boss':
                this.playBossSound(oscillator, gainNode, finalVolume, pitch, duration);
                break;
            case 'levelup':
                this.playLevelUpSound(oscillator, gainNode, finalVolume, pitch, duration);
                break;
            case 'gameover':
                this.playGameOverSound(oscillator, gainNode, finalVolume, pitch, duration);
                break;
            default:
                this.playDefaultSound(oscillator, gainNode, finalVolume, pitch, duration);
        }
    }

    playShootSound(oscillator, gainNode, volume, pitch, duration) {
        oscillator.frequency.setValueAtTime(800 * pitch, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(200 * pitch, this.audioContext.currentTime + duration);
        gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playExplosionSound(oscillator, gainNode, volume, pitch, duration) {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(200 * pitch, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(50 * pitch, this.audioContext.currentTime + duration);
        gainNode.gain.setValueAtTime(volume * 0.5, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playPowerUpSound(oscillator, gainNode, volume, pitch, duration) {
        oscillator.frequency.setValueAtTime(400 * pitch, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(800 * pitch, this.audioContext.currentTime + duration);
        gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playHitSound(oscillator, gainNode, volume, pitch, duration) {
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(150 * pitch, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(volume * 0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playBombSound(oscillator, gainNode, volume, pitch, duration) {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(100 * pitch, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(30 * pitch, this.audioContext.currentTime + duration);
        gainNode.gain.setValueAtTime(volume * 0.6, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playShieldSound(oscillator, gainNode, volume, pitch, duration) {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600 * pitch, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1200 * pitch, this.audioContext.currentTime + duration);
        gainNode.gain.setValueAtTime(volume * 0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playBossSound(oscillator, gainNode, volume, pitch, duration) {
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(80 * pitch, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(40 * pitch, this.audioContext.currentTime + duration);
        gainNode.gain.setValueAtTime(volume * 0.4, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playLevelUpSound(oscillator, gainNode, volume, pitch, duration) {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        const noteDuration = duration / notes.length;
        
        notes.forEach((freq, index) => {
            const noteOsc = this.createOscillator();
            const noteGain = this.createGainNode();
            
            noteOsc.connect(noteGain);
            noteGain.connect(this.audioContext.destination);
            
            noteOsc.frequency.setValueAtTime(freq * pitch, this.audioContext.currentTime + index * noteDuration);
            noteGain.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime + index * noteDuration);
            noteGain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + (index + 1) * noteDuration);
            
            noteOsc.start(this.audioContext.currentTime + index * noteDuration);
            noteOsc.stop(this.audioContext.currentTime + (index + 1) * noteDuration);
        });
    }

    playGameOverSound(oscillator, gainNode, volume, pitch, duration) {
        const notes = [392.00, 329.63, 261.63];
        const noteDuration = duration / notes.length;
        
        notes.forEach((freq, index) => {
            const noteOsc = this.createOscillator();
            const noteGain = this.createGainNode();
            
            noteOsc.connect(noteGain);
            noteGain.connect(this.audioContext.destination);
            
            noteOsc.frequency.setValueAtTime(freq * pitch, this.audioContext.currentTime + index * noteDuration);
            noteGain.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime + index * noteDuration);
            noteGain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + (index + 1) * noteDuration);
            
            noteOsc.start(this.audioContext.currentTime + index * noteDuration);
            noteOsc.stop(this.audioContext.currentTime + (index + 1) * noteDuration);
        });
    }

    playDefaultSound(oscillator, gainNode, volume, pitch, duration) {
        oscillator.frequency.setValueAtTime(440 * pitch, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playMusic(type = 'menu') {
        if (!this.initialized) this.init();
        
        this.stopMusic();
        
        const musicNode = this.createOscillator();
        const gainNode = this.createGainNode();
        const filterNode = this.createFilter('lowpass', 2000);
        
        musicNode.connect(filterNode);
        filterNode.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        const finalVolume = this.musicVolume * this.masterVolume;
        
        switch (type) {
            case 'menu':
                this.playMenuMusic(musicNode, gainNode, finalVolume);
                break;
            case 'game':
                this.playGameMusic(musicNode, gainNode, finalVolume);
                break;
            case 'boss':
                this.playBossMusic(musicNode, gainNode, finalVolume);
                break;
        }
        
        this.musicNodes.push({ oscillator: musicNode, gainNode: gainNode });
    }

    playMenuMusic(oscillator, gainNode, volume) {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        oscillator.start(this.audioContext.currentTime);
    }

    playGameMusic(oscillator, gainNode, volume) {
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(110, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        oscillator.start(this.audioContext.currentTime);
    }

    playBossMusic(oscillator, gainNode, volume) {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(55, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        oscillator.start(this.audioContext.currentTime);
    }

    stopMusic() {
        for (const node of this.musicNodes) {
            try {
                node.oscillator.stop();
                node.oscillator.disconnect();
                node.gainNode.disconnect();
            } catch (e) {
            }
        }
        this.musicNodes = [];
    }

    pauseMusic() {
        for (const node of this.musicNodes) {
            try {
                node.gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            } catch (e) {
            }
        }
    }

    resumeMusic() {
        for (const node of this.musicNodes) {
            try {
                node.gainNode.gain.setValueAtTime(this.musicVolume * this.masterVolume, this.audioContext.currentTime);
            } catch (e) {
            }
        }
    }

    fadeOutMusic(duration = 1) {
        for (const node of this.musicNodes) {
            try {
                node.gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            } catch (e) {
            }
        }
    }

    fadeInMusic(duration = 1) {
        for (const node of this.musicNodes) {
            try {
                node.gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
                node.gainNode.gain.exponentialRampToValueAtTime(
                    this.musicVolume * this.masterVolume,
                    this.audioContext.currentTime + duration
                );
            } catch (e) {
            }
        }
    }

    setMusicIntensity(intensity) {
        if (!this.initialized) return;
        
        const intensityMap = {
            'easy': { tempo: 0.8, volume: 0.7, type: 'triangle' },
            'medium': { tempo: 1.0, volume: 0.85, type: 'triangle' },
            'hard': { tempo: 1.3, volume: 1.0, type: 'sawtooth' }
        };
        
        const settings = intensityMap[intensity] || intensityMap['easy'];
        
        for (const node of this.musicNodes) {
            try {
                node.oscillator.type = settings.type;
                node.gainNode.gain.setValueAtTime(
                    this.musicVolume * this.masterVolume * settings.volume,
                    this.audioContext.currentTime
                );
            } catch (e) {
            }
        }
    }

    dispose() {
        this.stopMusic();
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        this.initialized = false;
    }
}

const audioManager = new AudioManager();