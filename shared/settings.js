/**
 * Game Settings System
 * Persistent per-game settings with difficulty presets
 */
class GameSettings {
    constructor(gameName) {
        this.gameName = gameName;
        this.storageKey = `settings_${gameName}`;
        this.defaults = {
            difficulty: 'normal',
            soundEnabled: true,
            particlesEnabled: true,
            difficultyMultiplier: 1.0,
            autoSave: true,
            showFPS: false
        };
        this.settings = this.loadSettings();
    }

    loadSettings() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? { ...this.defaults, ...JSON.parse(data) } : { ...this.defaults };
        } catch {
            return { ...this.defaults };
        }
    }

    saveSettings() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.settings));
        } catch (e) {
            console.warn('Failed to save settings:', e);
        }
    }

    set(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        window.dispatchEvent(new CustomEvent('settingsChanged', { detail: { key, value } }));
    }

    get(key) {
        return this.settings[key] !== undefined ? this.settings[key] : this.defaults[key];
    }

    setPreset(presetName) {
        const presets = {
            easy: { difficulty: 'easy', difficultyMultiplier: 0.7 },
            normal: { difficulty: 'normal', difficultyMultiplier: 1.0 },
            hard: { difficulty: 'hard', difficultyMultiplier: 1.5 },
            insane: { difficulty: 'insane', difficultyMultiplier: 2.0 }
        };

        if (presets[presetName]) {
            Object.assign(this.settings, presets[presetName]);
            this.saveSettings();
            window.dispatchEvent(new CustomEvent('settingsChanged', { detail: { preset: presetName } }));
        }
    }

    reset() {
        this.settings = { ...this.defaults };
        this.saveSettings();
    }

    getMultiplier(baseValue) {
        return baseValue * this.get('difficultyMultiplier');
    }

    renderSettingsPanel() {
        const html = `
            <div class="settings-panel">
                <h3>⚙️ Game Settings</h3>

                <div class="setting-group">
                    <label>Difficulty Preset:</label>
                    <select id="difficultyPreset" onchange="gameSettings.setPreset(this.value)">
                        <option value="easy" ${this.get('difficulty') === 'easy' ? 'selected' : ''}>Easy (0.7x)</option>
                        <option value="normal" ${this.get('difficulty') === 'normal' ? 'selected' : ''}>Normal (1.0x)</option>
                        <option value="hard" ${this.get('difficulty') === 'hard' ? 'selected' : ''}>Hard (1.5x)</option>
                        <option value="insane" ${this.get('difficulty') === 'insane' ? 'selected' : ''}>Insane (2.0x)</option>
                    </select>
                </div>

                <div class="setting-group">
                    <label>
                        <input type="checkbox" ${this.get('soundEnabled') ? 'checked' : ''}
                               onchange="gameSettings.set('soundEnabled', this.checked)">
                        Sound Effects
                    </label>
                </div>

                <div class="setting-group">
                    <label>
                        <input type="checkbox" ${this.get('particlesEnabled') ? 'checked' : ''}
                               onchange="gameSettings.set('particlesEnabled', this.checked)">
                        Particle Effects
                    </label>
                </div>

                <div class="setting-group">
                    <label>
                        <input type="checkbox" ${this.get('showFPS') ? 'checked' : ''}
                               onchange="gameSettings.set('showFPS', this.checked)">
                        Show FPS Counter
                    </label>
                </div>

                <button onclick="gameSettings.reset()" class="reset-btn">Reset to Defaults</button>
            </div>
            <style>
                .settings-panel { background: rgba(0,0,0,0.7); padding: 1rem; border-radius: 8px; margin: 1rem 0; }
                .setting-group { margin: 0.5rem 0; }
                .setting-group label { display: block; margin: 0.3rem 0; cursor: pointer; }
                .setting-group select { width: 100%; padding: 0.3rem; }
                .reset-btn { padding: 0.5rem 1rem; background: #ff6600; color: #fff; border: none; border-radius: 4px; cursor: pointer; margin-top: 0.5rem; }
            </style>
        `;
        return html;
    }
}

let gameSettings;

function initGameSettings(gameName) {
    gameSettings = new GameSettings(gameName);
    return gameSettings;
}
