class ParticleSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
    }

    createExplosion(x, y, color, count = 12) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = 2 + Math.random() * 4;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                age: 0,
                life: 0.6,
                color: color,
                size: 2 + Math.random() * 3,
                type: 'spark'
            });
        }
    }

    createMist(x, y, color, count = 8) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x,
                y: y + Math.random() * 10,
                vx: (Math.random() - 0.5) * 3,
                vy: -1 - Math.random() * 2,
                age: 0,
                life: 0.8,
                color: color,
                size: 1 + Math.random() * 2,
                type: 'mist',
                opacity: 0.6
            });
        }
    }

    createLineFlash(rows) {
        rows.forEach(row => {
            for (let col = 0; col < 10; col++) {
                this.particles.push({
                    x: col * 30 + 15,
                    y: row * 30 + 15,
                    vx: (Math.random() - 0.5) * 2,
                    vy: -2 - Math.random() * 2,
                    age: 0,
                    life: 0.5,
                    color: '#ffff00',
                    size: 1,
                    type: 'flash',
                    opacity: 1
                });
            }
        });
    }

    update(deltaTime) {
        this.particles.forEach(p => {
            p.age += deltaTime;
            p.x += p.vx;
            p.y += p.vy;

            if (p.type === 'spark') {
                p.vy += 0.15;
            } else if (p.type === 'mist') {
                p.vy -= 0.02;
                p.opacity = Math.max(0, p.opacity - 0.02);
            } else if (p.type === 'flash') {
                p.opacity = Math.max(0, 1 - p.age / p.life);
            }
        });

        this.particles = this.particles.filter(p => p.age < p.life);
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach(p => {
            const alpha = Math.max(0, 1 - p.age / p.life);
            this.ctx.save();
            this.ctx.globalAlpha = alpha * (p.opacity || 1);
            this.ctx.fillStyle = p.color;

            if (p.type === 'spark' || p.type === 'flash') {
                this.ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
            } else if (p.type === 'mist') {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                this.ctx.fill();
            }

            this.ctx.restore();
        });
    }
}

class FloatingText {
    constructor(container) {
        this.container = container;
        this.texts = [];
    }

    add(text, x, y, color = '#00ffff', fontSize = 16) {
        const el = document.createElement('div');
        el.className = 'score-float';
        el.textContent = text;
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.color = color;
        el.style.fontSize = fontSize + 'px';
        this.container.appendChild(el);

        setTimeout(() => el.remove(), 1000);
    }
}
