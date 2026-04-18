class Confetti {
    constructor() {
        this.canvas = document.getElementById('confettiCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    burst(x, y, count = 30, color = '#00ffff') {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const velocity = 5 + Math.random() * 8;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity - 3,
                age: 0,
                life: 1.5,
                color: color,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.3,
                size: 3 + Math.random() * 3
            });
        }
    }

    superBurst(x, y) {
        this.burst(x, y - 100, 50, '#00ffff');
        this.burst(x - 50, y - 50, 50, '#ff00ff');
        this.burst(x + 50, y - 50, 50, '#ffff00');
        this.burst(x, y, 40, '#00ff41');
    }

    update(deltaTime) {
        this.particles = this.particles.filter(p => {
            p.age += deltaTime;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1;
            p.rotation += p.rotationSpeed;
            return p.age < p.life;
        });
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach(p => {
            const alpha = Math.max(0, 1 - p.age / p.life);
            this.ctx.save();
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation);
            this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            this.ctx.restore();
        });
    }

    animate() {
        if (this.particles.length > 0) {
            this.update(1 / 60);
            this.draw();
            requestAnimationFrame(() => this.animate());
        }
    }
}

const confetti = new Confetti();
