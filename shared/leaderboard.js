/**
 * Cross-game Leaderboard System
 * Persists high scores to LocalStorage
 */
class Leaderboard {
    constructor(gameName) {
        this.gameName = gameName;
        this.storageKey = `leaderboard_${gameName}`;
        this.scores = this.loadScores();
    }

    loadScores() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    saveScores() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.scores));
        } catch (e) {
            console.warn('Failed to save scores:', e);
        }
    }

    addScore(playerName, score, metadata = {}) {
        const entry = {
            name: playerName || 'Anonymous',
            score: score,
            date: new Date().toISOString(),
            difficulty: metadata.difficulty || 'normal',
            time: metadata.time || 0,
            ...metadata
        };

        this.scores.push(entry);
        this.scores.sort((a, b) => b.score - a.score);
        this.scores = this.scores.slice(0, 10); // Keep top 10
        this.saveScores();
        return entry;
    }

    getTopScores(limit = 10) {
        return this.scores.slice(0, limit);
    }

    isHighScore(score) {
        if (this.scores.length < 10) return true;
        return score > this.scores[this.scores.length - 1].score;
    }

    clearScores() {
        this.scores = [];
        this.saveScores();
    }

    renderHTML() {
        const scores = this.getTopScores();
        if (scores.length === 0) {
            return '<p style="color: rgba(0,255,255,0.5);">No scores yet</p>';
        }

        let html = '<div class="leaderboard">';
        scores.forEach((entry, idx) => {
            html += `
                <div class="leaderboard-entry">
                    <span class="rank">#${idx + 1}</span>
                    <span class="name">${entry.name}</span>
                    <span class="score">${entry.score}</span>
                </div>
            `;
        });
        html += '</div>';
        return html;
    }
}

// Global leaderboard manager
class LeaderboardManager {
    constructor() {
        this.boards = {};
    }

    get(gameName) {
        if (!this.boards[gameName]) {
            this.boards[gameName] = new Leaderboard(gameName);
        }
        return this.boards[gameName];
    }

    addScore(gameName, playerName, score, metadata) {
        return this.get(gameName).addScore(playerName, score, metadata);
    }

    getAllScores() {
        const all = {};
        Object.keys(this.boards).forEach(game => {
            all[game] = this.boards[game].getTopScores();
        });
        return all;
    }
}

const leaderboardManager = new LeaderboardManager();
