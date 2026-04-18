/**
 * Cross-Game Combo Streak System
 * Tracks achievements and streaks across all games
 */
class ComboTracker {
    constructor() {
        this.storageKey = 'combo_tracker';
        this.data = this.loadData();
    }

    loadData() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : {
                totalCombos: 0,
                longestCombo: 0,
                comboGames: {},
                achievements: [],
                streakDays: 0,
                lastPlayDate: null
            };
        } catch {
            return {
                totalCombos: 0,
                longestCombo: 0,
                comboGames: {},
                achievements: [],
                streakDays: 0,
                lastPlayDate: null
            };
        }
    }

    saveData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.data));
        } catch (e) {
            console.warn('Failed to save combo data:', e);
        }
    }

    recordCombo(gameName, comboCount, bonusPoints) {
        if (!this.data.comboGames[gameName]) {
            this.data.comboGames[gameName] = { count: 0, best: 0, totalPoints: 0 };
        }

        this.data.comboGames[gameName].count++;
        this.data.comboGames[gameName].totalPoints += bonusPoints;

        if (comboCount > this.data.comboGames[gameName].best) {
            this.data.comboGames[gameName].best = comboCount;
        }

        this.data.totalCombos++;
        if (comboCount > this.data.longestCombo) {
            this.data.longestCombo = comboCount;
            this.unlockAchievement('mega_combo', 'Mega Combo!', `${comboCount}x combo`);
        }

        this.updateStreak();
        this.saveData();
    }

    unlockAchievement(id, title, description) {
        if (!this.data.achievements.find(a => a.id === id)) {
            const achievement = {
                id,
                title,
                description,
                unlockedAt: new Date().toISOString(),
                icon: this.getAchievementIcon(id)
            };
            this.data.achievements.push(achievement);
            this.saveData();
            return achievement;
        }
        return null;
    }

    getAchievementIcon(id) {
        const icons = {
            mega_combo: '🔥',
            high_score: '⭐',
            speed_demon: '⚡',
            marathon: '🏃',
            collector: '🏆'
        };
        return icons[id] || '✨';
    }

    updateStreak() {
        const today = new Date().toDateString();
        const lastPlay = this.data.lastPlayDate;

        if (lastPlay !== today) {
            const lastDate = lastPlay ? new Date(this.data.lastPlayDate) : null;
            const todayDate = new Date();

            if (!lastDate || (todayDate - lastDate) / (1000 * 60 * 60 * 24) === 1) {
                this.data.streakDays++;
            } else if ((todayDate - lastDate) / (1000 * 60 * 60 * 24) > 1) {
                this.data.streakDays = 1;
            }

            this.data.lastPlayDate = today;
        }

        if (this.data.streakDays === 7) {
            this.unlockAchievement('week_warrior', 'Week Warrior', '7-day playing streak');
        }
    }

    getStats() {
        return {
            totalCombos: this.data.totalCombos,
            longestCombo: this.data.longestCombo,
            gamesPlayed: Object.keys(this.data.comboGames).length,
            achievements: this.data.achievements.length,
            currentStreak: this.data.streakDays,
            topGames: this.getTopGames()
        };
    }

    getTopGames() {
        return Object.entries(this.data.comboGames)
            .sort((a, b) => b[1].totalPoints - a[1].totalPoints)
            .slice(0, 5)
            .map(([game, stats]) => ({ game, ...stats }));
    }

    renderStatsPanel() {
        const stats = this.getStats();
        const topGames = stats.topGames;

        let html = `
            <div class="combo-stats-panel">
                <h3>📊 Combo Statistics</h3>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-value">${stats.totalCombos}</div>
                        <div class="stat-label">Total Combos</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${stats.longestCombo}x</div>
                        <div class="stat-label">Longest Combo</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${stats.gamesPlayed}</div>
                        <div class="stat-label">Games Played</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${stats.currentStreak}</div>
                        <div class="stat-label">Day Streak</div>
                    </div>
                </div>

                ${topGames.length > 0 ? `
                    <h4>🎮 Top Games</h4>
                    <div class="top-games-list">
                        ${topGames.map((g, i) => `
                            <div class="game-ranking">
                                <span class="rank">#${i + 1}</span>
                                <span class="game-name">${g.game}</span>
                                <span class="points">${g.totalPoints}pts</span>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                ${stats.achievements > 0 ? `
                    <h4>🏆 Achievements (${stats.achievements})</h4>
                    <div class="achievements-list">
                        ${this.data.achievements.map(ach => `
                            <div class="achievement">
                                <span class="ach-icon">${ach.icon}</span>
                                <div class="ach-info">
                                    <div class="ach-title">${ach.title}</div>
                                    <div class="ach-desc">${ach.description}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>

            <style>
                .combo-stats-panel { background: rgba(0,255,255,0.08); border: 1px solid #00ffff; padding: 1.5rem; border-radius: 8px; margin: 1rem 0; }
                .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1rem; margin: 1rem 0; }
                .stat-card { background: rgba(0,255,255,0.1); padding: 1rem; border-radius: 4px; text-align: center; border: 1px solid #00ffff; }
                .stat-value { font-size: 1.8rem; font-weight: bold; color: #00ffff; }
                .stat-label { font-size: 0.8rem; color: rgba(0,255,255,0.6); margin-top: 0.3rem; }
                .top-games-list { margin: 1rem 0; }
                .game-ranking { display: flex; gap: 1rem; padding: 0.5rem; background: rgba(0,255,255,0.05); border-left: 2px solid #00ffff; margin: 0.3rem 0; }
                .rank { color: #ffff00; font-weight: bold; min-width: 20px; }
                .game-name { flex: 1; color: #00ffff; }
                .points { color: #00ff41; font-weight: bold; }
                .achievements-list { display: grid; gap: 0.5rem; margin: 1rem 0; }
                .achievement { display: flex; gap: 0.8rem; padding: 0.8rem; background: rgba(255,255,0,0.05); border-left: 2px solid #ffff00; }
                .ach-icon { font-size: 1.5rem; }
                .ach-title { color: #ffff00; font-weight: bold; }
                .ach-desc { font-size: 0.8rem; color: rgba(255,255,0,0.7); }
                h4 { color: #00ffff; margin: 1rem 0 0.5rem 0; }
            </style>
        `;
        return html;
    }
}

const comboTracker = new ComboTracker();
