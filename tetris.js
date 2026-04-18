const ROWS = 20;
const COLS = 10;
const BLOCK_SIZE = 30;

const TETROMINOS = {
    I: { shape: [[1, 1, 1, 1]], color: '#00ffff' },
    O: { shape: [[1, 1], [1, 1]], color: '#ffff00' },
    T: { shape: [[0, 1, 0], [1, 1, 1]], color: '#ff00ff' },
    S: { shape: [[0, 1, 1], [1, 1, 0]], color: '#00ff41' },
    Z: { shape: [[1, 1, 0], [0, 1, 1]], color: '#ff0000' },
    J: { shape: [[1, 0, 0], [1, 1, 1]], color: '#0000ff' },
    L: { shape: [[0, 0, 1], [1, 1, 1]], color: '#ff8800' }
};

const POWER_UP_TYPES = {
    BOMB: { char: '💣', name: 'bomb', duration: 5000 },
    SPEED: { char: '⚡', name: 'speed', duration: 8000 },
    CLEAR: { char: '×', name: 'clear', duration: 0 }
};

class Tetris {
    constructor() {
        this.gameCanvas = document.getElementById('gameCanvas');
        this.nextCanvas = document.getElementById('nextCanvas');
        this.ctx = this.gameCanvas.getContext('2d');
        this.nextCtx = this.nextCanvas.getContext('2d');

        this.particleSystem = new ParticleSystem(document.getElementById('particleCanvas'));
        this.floatingText = new FloatingText(document.getElementById('floatingTexts'));

        this.board = this.createBoard();
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.combo = 0;
        this.gameOver = false;
        this.isPaused = false;
        this.gameActive = false;
        this.gameMode = 'classic';

        this.currentPiece = null;
        this.nextPiece = null;
        this.dropCounter = 0;
        this.dropInterval = 1000;
        this.lastTime = 0;

        this.powerUps = [];
        this.activePowerUps = {};
        this.piecesPlaced = 0;

        this.setupEventListeners();
        this.nextPiece = this.randomPiece();
        this.draw();
    }

    createBoard() {
        return Array(ROWS).fill(0).map(() => Array(COLS).fill(0));
    }

    setupEventListeners() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('modeSelect').addEventListener('change', (e) => {
            this.gameMode = e.target.value;
        });

        document.addEventListener('keydown', (e) => {
            if (!this.gameActive || this.isPaused) return;

            switch(e.key) {
                case 'ArrowLeft':
                    this.movePiece(-1);
                    e.preventDefault();
                    break;
                case 'ArrowRight':
                    this.movePiece(1);
                    e.preventDefault();
                    break;
                case 'ArrowUp':
                    this.rotatePiece();
                    e.preventDefault();
                    break;
                case 'ArrowDown':
                    this.softDrop();
                    e.preventDefault();
                    break;
                case ' ':
                    this.hardDrop();
                    e.preventDefault();
                    break;
            }
        });
    }

    startGame() {
        this.gameActive = true;
        this.gameOver = false;
        this.isPaused = false;
        this.board = this.createBoard();
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.combo = 0;
        this.dropInterval = 1000;
        this.dropCounter = 0;
        this.lastTime = Date.now();
        this.piecesPlaced = 0;
        this.powerUps = [];
        this.activePowerUps = {};

        this.currentPiece = this.nextPiece;
        this.nextPiece = this.randomPiece();

        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
        document.getElementById('pauseBtn').textContent = 'Pause';
        document.getElementById('modeSelect').disabled = true;

        this.gameLoop(0);
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        const btn = document.getElementById('pauseBtn');
        btn.textContent = this.isPaused ? 'Resume' : 'Pause';
        if (!this.isPaused) {
            this.lastTime = Date.now();
            this.gameLoop(0);
        }
    }

    gameLoop(currentTime) {
        if (!this.gameActive || this.isPaused) return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        this.dropCounter += deltaTime;
        const currentDropInterval = this.activePowerUps.speed ? this.dropInterval * 0.5 : this.dropInterval;

        if (this.dropCounter > currentDropInterval) {
            this.dropCounter = 0;
            if (!this.movePieceDown()) {
                this.placePiece();
                this.piecesPlaced++;
                this.checkLines();
                this.currentPiece = this.nextPiece;
                this.nextPiece = this.randomPiece();

                if (!this.isValidMove(this.currentPiece, this.currentPiece.x, this.currentPiece.y)) {
                    this.endGame();
                    return;
                }
            }
        }

        this.updatePowerUps();
        this.particleSystem.update(1 / 60);
        this.draw();
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    updatePowerUps() {
        Object.keys(this.activePowerUps).forEach(key => {
            const pu = this.activePowerUps[key];
            if (Date.now() - pu.startTime > pu.duration) {
                delete this.activePowerUps[key];
                this.updatePowerUpDisplay();
            }
        });
    }

    randomPiece() {
        const keys = Object.keys(TETROMINOS);
        const key = keys[Math.floor(Math.random() * keys.length)];
        const tetromino = TETROMINOS[key];

        return {
            shape: tetromino.shape,
            color: tetromino.color,
            x: Math.floor(COLS / 2) - Math.ceil(tetromino.shape[0].length / 2),
            y: 0
        };
    }

    isValidMove(piece, x, y) {
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col] === 1) {
                    const newX = x + col;
                    const newY = y + row;

                    if (newX < 0 || newX >= COLS || newY >= ROWS) return false;
                    if (newY >= 0 && this.board[newY][newX] !== 0) return false;
                }
            }
        }
        return true;
    }

    getGhostPiece() {
        const ghost = { ...this.currentPiece };
        while (this.isValidMove(ghost, ghost.x, ghost.y + 1)) {
            ghost.y++;
        }
        return ghost;
    }

    movePiece(direction) {
        if (this.isValidMove(this.currentPiece, this.currentPiece.x + direction, this.currentPiece.y)) {
            this.currentPiece.x += direction;
            this.particleSystem.createMist(
                this.currentPiece.x * BLOCK_SIZE + BLOCK_SIZE,
                this.currentPiece.y * BLOCK_SIZE,
                this.currentPiece.color,
                3
            );
        }
    }

    movePieceDown() {
        if (this.isValidMove(this.currentPiece, this.currentPiece.x, this.currentPiece.y + 1)) {
            this.currentPiece.y += 1;
            return true;
        }
        return false;
    }

    softDrop() {
        if (this.movePieceDown()) {
            this.score += 1;
        }
    }

    hardDrop() {
        while (this.movePieceDown()) {
            this.score += 2;
        }
        this.placePiece();
        this.piecesPlaced++;
        this.checkLines();
        this.currentPiece = this.nextPiece;
        this.nextPiece = this.randomPiece();

        if (!this.isValidMove(this.currentPiece, this.currentPiece.x, this.currentPiece.y)) {
            this.endGame();
        }
    }

    rotatePiece() {
        const rotated = this.rotateTetromino(this.currentPiece.shape);

        if (this.isValidMove({shape: rotated}, this.currentPiece.x, this.currentPiece.y)) {
            this.currentPiece.shape = rotated;
            this.particleSystem.createExplosion(
                this.currentPiece.x * BLOCK_SIZE + BLOCK_SIZE,
                this.currentPiece.y * BLOCK_SIZE + BLOCK_SIZE,
                this.currentPiece.color,
                6
            );
        }
    }

    rotateTetromino(shape) {
        const n = shape.length;
        const m = shape[0].length;
        const rotated = Array(m).fill(0).map(() => Array(n).fill(0));

        for (let row = 0; row < n; row++) {
            for (let col = 0; col < m; col++) {
                rotated[col][n - 1 - row] = shape[row][col];
            }
        }
        return rotated;
    }

    placePiece() {
        for (let row = 0; row < this.currentPiece.shape.length; row++) {
            for (let col = 0; col < this.currentPiece.shape[row].length; col++) {
                if (this.currentPiece.shape[row][col] === 1) {
                    const boardRow = this.currentPiece.y + row;
                    const boardCol = this.currentPiece.x + col;

                    if (boardRow >= 0 && boardRow < ROWS && boardCol >= 0 && boardCol < COLS) {
                        this.board[boardRow][boardCol] = this.currentPiece.color;

                        this.particleSystem.createExplosion(
                            boardCol * BLOCK_SIZE + BLOCK_SIZE / 2,
                            boardRow * BLOCK_SIZE + BLOCK_SIZE / 2,
                            this.currentPiece.color,
                            4
                        );
                    }
                }
            }
        }
    }

    checkLines() {
        let linesCleared = [];

        for (let row = ROWS - 1; row >= 0; row--) {
            if (this.board[row].every(cell => cell !== 0)) {
                linesCleared.push(row);
            }
        }

        if (linesCleared.length > 0) {
            this.particleSystem.createLineFlash(linesCleared);
            this.combo++;

            this.lines += linesCleared.length;
            const points = [40, 100, 300, 1200];
            const multiplier = this.combo;
            this.score += points[linesCleared.length - 1] * this.level * multiplier;

            this.level = Math.floor(this.lines / 10) + 1;
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 50);

            linesCleared.forEach(row => {
                this.board.splice(row, 1);
                this.board.unshift(Array(COLS).fill(0));
            });

            this.floatingText.add(
                `+${points[linesCleared.length - 1] * this.level * multiplier}`,
                150,
                50,
                '#ffff00',
                24
            );

            if (linesCleared.length === 4) {
                confetti.superBurst(150, 300);
            } else if (linesCleared.length >= 2) {
                confetti.burst(150, 300, 25, '#00ffff');
            }
        } else {
            this.combo = 0;
        }

        this.updateUI();
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('lines').textContent = this.lines;
        document.getElementById('combo').textContent = this.combo + 'x';
        document.getElementById('piecesPlaced').textContent = this.piecesPlaced;

        const avgHeight = this.calculateAverageHeight();
        document.getElementById('avgHeight').textContent = Math.round(avgHeight);

        const comboBar = document.getElementById('comboBar');
        comboBar.style.width = Math.min(100, this.combo * 10) + '%';

        const levelProgress = document.getElementById('levelBar');
        const progress = (this.lines % 10) / 10;
        levelProgress.style.width = (progress * 100) + '%';

        const multiplier = this.combo > 1 ? this.combo + 'x' : '1x';
        document.getElementById('multiplier').textContent = multiplier;

        const comboBox = document.querySelector('.combo-box');
        if (this.combo > 3) {
            comboBox.classList.add('active');
        } else {
            comboBox.classList.remove('active');
        }

        this.updatePowerUpDisplay();
    }

    calculateAverageHeight() {
        let totalHeight = 0;
        for (let col = 0; col < COLS; col++) {
            for (let row = 0; row < ROWS; row++) {
                if (this.board[row][col] !== 0) {
                    totalHeight += ROWS - row;
                    break;
                }
            }
        }
        return totalHeight / COLS;
    }

    updatePowerUpDisplay() {
        const display = document.getElementById('powerUpDisplay');
        display.innerHTML = '';
        Object.keys(this.activePowerUps).forEach(key => {
            const icon = document.createElement('div');
            icon.className = 'power-up-icon';
            icon.title = key;
            const type = POWER_UP_TYPES[key];
            icon.textContent = type.char;
            display.appendChild(icon);
        });
    }

    endGame() {
        this.gameActive = false;
        this.gameOver = true;
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        document.getElementById('modeSelect').disabled = false;
        document.getElementById('startBtn').textContent = 'Game Over - Restart';

        if (this.score > 0 && typeof leaderboardManager !== 'undefined') {
            const playerName = prompt('Enter your name (max 20 chars):', 'Player') || 'Anonymous';
            leaderboardManager.addScore('TETRIS', playerName.substring(0, 20), this.score, {
                difficulty: gameSettings?.get('difficulty') || 'normal',
                lines: this.lines,
                level: this.level
            });
            window.dispatchEvent(new Event('leaderboardUpdated'));
        }
    }

    draw() {
        this.ctx.fillStyle = '#0a0a15';
        this.ctx.fillRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);

        this.drawGrid();
        this.drawBoard();
        this.drawGhostPiece();
        this.drawPiece(this.currentPiece);
        this.drawNextPiece();
        this.particleSystem.draw();
    }

    drawGrid() {
        this.ctx.strokeStyle = '#1a3a3a';
        this.ctx.lineWidth = 0.5;

        for (let row = 0; row <= ROWS; row++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, row * BLOCK_SIZE);
            this.ctx.lineTo(COLS * BLOCK_SIZE, row * BLOCK_SIZE);
            this.ctx.stroke();
        }

        for (let col = 0; col <= COLS; col++) {
            this.ctx.beginPath();
            this.ctx.moveTo(col * BLOCK_SIZE, 0);
            this.ctx.lineTo(col * BLOCK_SIZE, ROWS * BLOCK_SIZE);
            this.ctx.stroke();
        }
    }

    drawBoard() {
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                if (this.board[row][col] !== 0) {
                    this.ctx.fillStyle = this.board[row][col];
                    this.ctx.fillRect(col * BLOCK_SIZE + 1, row * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);

                    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                    this.ctx.lineWidth = 1;
                    this.ctx.strokeRect(col * BLOCK_SIZE + 1, row * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);

                    const highlight = 'rgba(255, 255, 255, 0.2)';
                    this.ctx.strokeStyle = highlight;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.strokeRect(col * BLOCK_SIZE + 3, row * BLOCK_SIZE + 3, BLOCK_SIZE - 6, BLOCK_SIZE - 6);
                }
            }
        }
    }

    drawGhostPiece() {
        const ghost = this.getGhostPiece();
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.lineWidth = 1;

        for (let row = 0; row < ghost.shape.length; row++) {
            for (let col = 0; col < ghost.shape[row].length; col++) {
                if (ghost.shape[row][col] === 1) {
                    const x = (ghost.x + col) * BLOCK_SIZE;
                    const y = (ghost.y + row) * BLOCK_SIZE;
                    this.ctx.fillRect(x + 1, y + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
                    this.ctx.strokeRect(x + 1, y + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
                }
            }
        }
    }

    drawPiece(piece) {
        if (!piece) return;

        this.ctx.fillStyle = piece.color;
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col] === 1) {
                    const x = (piece.x + col) * BLOCK_SIZE;
                    const y = (piece.y + row) * BLOCK_SIZE;
                    this.ctx.fillRect(x + 1, y + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
                    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                    this.ctx.lineWidth = 1;
                    this.ctx.strokeRect(x + 1, y + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);

                    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                    this.ctx.strokeRect(x + 3, y + 3, BLOCK_SIZE - 6, BLOCK_SIZE - 6);
                }
            }
        }
    }

    drawNextPiece() {
        this.nextCtx.fillStyle = '#0a0a15';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);

        if (!this.nextPiece) return;

        const offsetX = (this.nextCanvas.width - this.nextPiece.shape[0].length * 30) / 2;
        const offsetY = (this.nextCanvas.height - this.nextPiece.shape.length * 30) / 2;

        this.nextCtx.fillStyle = this.nextPiece.color;
        for (let row = 0; row < this.nextPiece.shape.length; row++) {
            for (let col = 0; col < this.nextPiece.shape[row].length; col++) {
                if (this.nextPiece.shape[row][col] === 1) {
                    this.nextCtx.fillRect(offsetX + col * 30 + 1, offsetY + row * 30 + 1, 28, 28);
                }
            }
        }
    }
}

const game = new Tetris();
confetti.animate();
