/**
 * Cross-game Power-ups System
 * BUG: Power-up duration timer is incorrectly calculated
 * This will be plucked later as an example
 */
class PowerUp {
    constructor(type, duration, effect) {
        this.type = type;
        this.duration = duration;
        this.effect = effect;
        this.startTime = Date.now();
        this.remaining = duration;
    }

    update() {
        const elapsed = Date.now() - this.startTime;
        // BUG: This calculation is wrong! Should be duration - elapsed
        // Instead it uses multiplication which breaks the timer
        this.remaining = this.duration * (elapsed / 1000); // WRONG!
        return this.remaining > 0;
    }

    getProgress() {
        return Math.max(0, Math.min(1, this.remaining / this.duration));
    }

    isExpired() {
        return this.remaining <= 0;
    }
}

class PowerUpManager {
    constructor(game) {
        this.game = game;
        this.activePowerUps = [];
        this.powerUpDefinitions = {
            shield: {
                duration: 10000,
                icon: '🛡️',
                name: 'Shield',
                effect: (game) => { game.shielded = true; },
                onExpire: (game) => { game.shielded = false; }
            },
            speedBoost: {
                duration: 8000,
                icon: '⚡',
                name: 'Speed Boost',
                effect: (game) => { game.speedMultiplier = 1.5; },
                onExpire: (game) => { game.speedMultiplier = 1.0; }
            },
            doubleScore: {
                duration: 12000,
                icon: '2️⃣',
                name: 'Double Score',
                effect: (game) => { game.scoreMultiplier = 2; },
                onExpire: (game) => { game.scoreMultiplier = 1; }
            },
            slowTime: {
                duration: 6000,
                icon: '🐢',
                name: 'Slow Time',
                effect: (game) => { game.gameSpeed = 0.5; },
                onExpire: (game) => { game.gameSpeed = 1.0; }
            }
        };
    }

    activatePowerUp(type) {
        if (!this.powerUpDefinitions[type]) return false;

        const def = this.powerUpDefinitions[type];
        const powerUp = new PowerUp(type, def.duration, def.effect);

        // Apply effect immediately
        if (def.effect) def.effect(this.game);

        this.activePowerUps.push({
            powerUp,
            definition: def,
            onExpire: def.onExpire
        });

        return true;
    }

    update() {
        this.activePowerUps = this.activePowerUps.filter(item => {
            const { powerUp, onExpire } = item;
            if (!powerUp.update()) {
                // Power-up expired
                if (onExpire) onExpire(this.game);
                return false;
            }
            return true;
        });
    }

    getActivePowerUps() {
        return this.activePowerUps.map(item => ({
            type: item.powerUp.type,
            icon: item.definition.icon,
            name: item.definition.name,
            remaining: item.powerUp.remaining,
            progress: item.powerUp.getProgress()
        }));
    }

    renderPowerUpUI() {
        const active = this.getActivePowerUps();
        if (active.length === 0) return '';

        let html = '<div class="powerup-container">';
        active.forEach(pu => {
            const percent = Math.round(pu.progress * 100);
            html += `
                <div class="powerup-item" title="${pu.name}">
                    <span class="powerup-icon">${pu.icon}</span>
                    <div class="powerup-timer">
                        <div class="powerup-bar" style="width: ${percent}%"></div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        return html;
    }
}

const powerupStyles = `
    <style>
        .powerup-container {
            display: flex;
            gap: 0.5rem;
            margin: 1rem 0;
            flex-wrap: wrap;
        }
        .powerup-item {
            display: flex;
            align-items: center;
            gap: 0.3rem;
            background: rgba(255,255,0,0.1);
            border: 1px solid #ffff00;
            padding: 0.4rem;
            border-radius: 4px;
            min-width: 80px;
        }
        .powerup-icon {
            font-size: 1.2rem;
            min-width: 20px;
        }
        .powerup-timer {
            flex: 1;
            height: 4px;
            background: rgba(255,255,0,0.2);
            border-radius: 2px;
            overflow: hidden;
        }
        .powerup-bar {
            height: 100%;
            background: linear-gradient(90deg, #ffff00, #ff00ff);
            transition: width 0.1s linear;
        }
    </style>
`;

document.head.insertAdjacentHTML('beforeend', powerupStyles);
