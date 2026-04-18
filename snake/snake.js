const GRID_SIZE = 30;
const CANVAS_SIZE = 600;
const COLS = ROWS = CANVAS_SIZE / GRID_SIZE;

class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.reset();
        this.setupEvents();
    }

    reset() {
        this.snake = [{x: 10, y: 10}];
        this.food = {x: 15, y: 15};
        this.obstacles = [];
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        this.score = 0;
        this.level = 1;
        this.timeLeft = 60;
        this.gameActive = false;
        this.isPaused = false;
        this.lastMoveTime = 0;
        this.moveDelay = 100;
        this.generateObstacles();
    }

    setupEvents() {
        document.getElementById('startBtn').addEventListener('click', () => this.start());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());

        document.addEventListener('keydown', (e) => {
            if (!this.gameActive) return;
            const key = e.key;
            if (key === 'ArrowUp' && this.direction.y === 0) this.nextDirection = {x: 0, y: -1};
            if (key === 'ArrowDown' && this.direction.y === 0) this.nextDirection = {x: 0, y: 1};
            if (key === 'ArrowLeft' && this.direction.x === 0) this.nextDirection = {x: -1, y: 0};
            if (key === 'ArrowRight' && this.direction.x === 0) this.nextDirection = {x: 1, y: 0};
        });
    }

    start() {
        this.gameActive = true;
        this.reset();
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
        this.gameLoop();
        this.timerLoop();
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        document.getElementById('pauseBtn').textContent = this.isPaused ? 'Resume' : 'Pause';
    }

    generateObstacles() {
        this.obstacles = [];
        const count = Math.min(3 + this.level, 8);
        for (let i = 0; i < count; i++) {
            let obs;
            do {
                obs = {x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS)};
            } while (this.collidesWith(obs) || obs.x === this.food.x && obs.y === this.food.y);
            this.obstacles.push(obs);
        }
    }

    collidesWith(pos) {
        return this.snake.some(seg => seg.x === pos.x && seg.y === pos.y) ||
               this.obstacles.some(obs => obs.x === pos.x && obs.y === pos.y);
    }

    gameLoop() {
        if (!this.gameActive || this.isPaused) return requestAnimationFrame(() => this.gameLoop());

        if (Date.now() - this.lastMoveTime > this.moveDelay) {
            this.direction = this.nextDirection;
            const head = this.snake[0];
            const newHead = {x: head.x + this.direction.x, y: head.y + this.direction.y};

            if (newHead.x < 0 || newHead.x >= COLS || newHead.y < 0 || newHead.y >= ROWS ||
                this.collidesWith(newHead) || this.snake.some(s => s.x === newHead.x && s.y === newHead.y)) {
                this.endGame();
                return;
            }

            this.snake.unshift(newHead);

            if (newHead.x === this.food.x && newHead.y === this.food.y) {
                this.score += 10 * this.level;
                this.generateFood();
            } else {
                this.snake.pop();
            }

            this.lastMoveTime = Date.now();
        }

        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }

    timerLoop() {
        if (!this.gameActive) return;
        if (this.timeLeft > 0 && !this.isPaused) {
            this.timeLeft--;
            if (this.timeLeft === 0) this.endGame();
        }
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('time').textContent = this.timeLeft;
        setTimeout(() => this.timerLoop(), 1000);
    }

    generateFood() {
        do {
            this.food = {x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS)};
        } while (this.collidesWith(this.food));
    }

    draw() {
        this.ctx.fillStyle = '#0a0a15';
        this.ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

        this.ctx.strokeStyle = '#1a3a2e';
        for (let i = 0; i <= COLS; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * GRID_SIZE, 0);
            this.ctx.lineTo(i * GRID_SIZE, CANVAS_SIZE);
            this.ctx.stroke();
        }

        this.ctx.fillStyle = '#00ff41';
        this.snake.forEach((seg, i) => {
            this.ctx.fillRect(seg.x * GRID_SIZE + 1, seg.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
        });

        this.ctx.fillStyle = '#ff0000';
        this.ctx.fillRect(this.food.x * GRID_SIZE + 2, this.food.y * GRID_SIZE + 2, GRID_SIZE - 4, GRID_SIZE - 4);

        this.ctx.fillStyle = '#ff8800';
        this.obstacles.forEach(obs => {
            this.ctx.fillRect(obs.x * GRID_SIZE + 3, obs.y * GRID_SIZE + 3, GRID_SIZE - 6, GRID_SIZE - 6);
        });
    }

    endGame() {
        this.gameActive = false;
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        document.getElementById('startBtn').textContent = 'Game Over - Restart';

        if (this.score > 0 && typeof leaderboardManager !== 'undefined') {
            const playerName = prompt('Enter your name (max 20 chars):', 'Player') || 'Anonymous';
            leaderboardManager.addScore('SNAKE RUSH', playerName.substring(0, 20), this.score, {
                difficulty: gameSettings?.get('difficulty') || 'normal',
                level: this.level,
                time: 60 - this.timeLeft
            });
            window.dispatchEvent(new Event('leaderboardUpdated'));
        }
    }
}

const game = new SnakeGame();
game.draw();
